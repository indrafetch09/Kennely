import {
  CAREER_GOAL_IDS,
  CAREER_GOAL_MAP,
  CAREER_KB,
  CAREER_SPRITE_MAP,
  STAT_AXES,
  type CareerGoalId,
  type CareerGoalRule,
  type FiredRuleTrace,
  type IntermediateRule,
  type QuestEvaluationResult,
  type QuestEvaluator,
  type StatAxis,
  type StatsProfile,
  type UserFactValues,
} from './quest';

const AXIS_FACT_CLUSTERS: Record<StatAxis, readonly string[]> = {
  tech: ['F03', 'F15', 'F27', 'F36', 'F44', 'IF07', 'IF23'],
  analytics: ['F02', 'F10', 'F14', 'F20', 'F26', 'IF05', 'IF06', 'IF08'],
  design: [
    'F01',
    'F09',
    'F11',
    'F12',
    'F13',
    'F21',
    'F25',
    'F32',
    'F38',
    'IF01',
    'IF03',
    'IF09',
    'IF18',
  ],
  people: [
    'F04',
    'F08',
    'F16',
    'F22',
    'F28',
    'F42',
    'IF10',
    'IF11',
    'IF16',
    'IF17',
  ],
  strategy: [
    'F07',
    'F19',
    'F31',
    'F33',
    'F34',
    'F40',
    'IF14',
    'IF15',
    'IF19',
    'IF20',
  ],
  governance: [
    'F05',
    'F06',
    'F17',
    'F18',
    'F23',
    'F24',
    'F29',
    'F30',
    'F35',
    'F37',
    'F39',
    'F41',
    'F43',
    'F45',
    'IF02',
    'IF04',
    'IF12',
    'IF13',
    'IF21',
    'IF22',
    'IF24',
  ],
};

const L1_BY_CODE: Record<string, IntermediateRule> = Object.fromEntries(
  CAREER_KB.rulesLevel1.map((r) => [r.thenCode, r])
);

const L2_BY_CODE: Record<string, IntermediateRule> = Object.fromEntries(
  CAREER_KB.rulesLevel2.map((r) => [r.thenCode, r])
);

/**
 * MYCIN certainty combination formula for parallel positive evidence.
 */
export function combineMycinCf(cf1: number, cf2: number): number {
  const a = Math.max(0, Math.min(1, cf1));
  const b = Math.max(0, Math.min(1, cf2));
  return a + b * (1 - a);
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function toPercent(cf: number): number {
  return Math.max(0, Math.min(100, Math.round(clamp01(cf) * 100)));
}

function runIntermediatePass(
  rules: IntermediateRule[],
  wm: Map<string, number>,
  mode: 'strict' | 'soft'
): FiredRuleTrace[] {
  const fired: FiredRuleTrace[] = [];

  for (const rule of rules) {
    const condValues = rule.conditions.map((code) => wm.get(code) ?? 0);
    const evidenceCf =
      mode === 'strict'
        ? Math.min(...condValues)
        : condValues.reduce((sum, v) => sum + v, 0) / condValues.length;

    const rawDerived = clamp01(
      evidenceCf * rule.cf * (mode === 'soft' ? 0.85 : 1)
    );
    if (rawDerived <= 0) continue;

    const existing = wm.get(rule.thenCode);
    const nextCf =
      existing !== undefined
        ? combineMycinCf(existing, rawDerived)
        : rawDerived;
    wm.set(rule.thenCode, nextCf);

    fired.push({
      id: rule.id,
      level: rule.level,
      code: rule.thenCode,
      description: rule.description,
      cf: Number(nextCf.toFixed(4)),
      conditions: rule.conditions,
    });
  }

  return fired;
}

function runCareerPass(
  rules: CareerGoalRule[],
  wm: Map<string, number>,
  mode: 'strict' | 'soft'
): Array<{ rule: CareerGoalRule; cf: number }> {
  const scored: Array<{ rule: CareerGoalRule; cf: number }> = [];

  for (const rule of rules) {
    const condValues = rule.conditions.map((code) => wm.get(code) ?? 0);
    const evidenceCf =
      mode === 'strict'
        ? Math.min(...condValues)
        : condValues.reduce((sum, v) => sum + v, 0) / condValues.length;

    const cf = clamp01(evidenceCf * rule.cf * (mode === 'soft' ? 0.78 : 1));
    scored.push({ rule, cf: Number(cf.toFixed(4)) });
  }

  return scored.sort((a, b) => {
    if (b.cf !== a.cf) return b.cf - a.cf;
    return (
      CAREER_GOAL_IDS.indexOf(a.rule.id) - CAREER_GOAL_IDS.indexOf(b.rule.id)
    );
  });
}

function collectWinnerChain(
  winnerRule: CareerGoalRule,
  l1Map: Map<string, FiredRuleTrace>,
  l2Map: Map<string, FiredRuleTrace>
): FiredRuleTrace[] {
  const visited = new Set<string>();
  const chain: FiredRuleTrace[] = [];

  const visit = (code: string) => {
    if (visited.has(code)) return;
    visited.add(code);

    const l2Trace = l2Map.get(code);
    if (l2Trace) {
      for (const child of l2Trace.conditions) {
        visit(child);
      }
      chain.push(l2Trace);
      return;
    }

    const l1Trace = l1Map.get(code);
    if (l1Trace) {
      chain.push(l1Trace);
    }
  };

  for (const cond of winnerRule.conditions) {
    visit(cond);
  }

  return chain;
}

function computeStatsProfile(wm: Map<string, number>): StatsProfile {
  return STAT_AXES.reduce((acc, axis) => {
    const scores = AXIS_FACT_CLUSTERS[axis]
      .map((code) => wm.get(code) ?? 0)
      .sort((a, b) => b - a);
    const topSlice = scores.slice(0, 3);
    const avg =
      topSlice.length > 0
        ? topSlice.reduce((sum, v) => sum + v, 0) / topSlice.length
        : 0;
    acc[axis] = toPercent(avg);
    return acc;
  }, {} as StatsProfile);
}

/**
 * Recursively gathers all prerequisite base fact IDs (`F01..F45`) for a career goal.
 */
export function getPrerequisiteBaseFacts(careerId: CareerGoalId): string[] {
  const result = new Set<string>();
  const visited = new Set<string>();

  const walk = (code: string) => {
    if (visited.has(code)) return;
    visited.add(code);

    if (code.startsWith('F')) {
      result.add(code);
      return;
    }
    const l2 = L2_BY_CODE[code];
    if (l2) {
      for (const cond of l2.conditions) walk(cond);
      return;
    }
    const l1 = L1_BY_CODE[code];
    if (l1) {
      for (const cond of l1.conditions) walk(cond);
    }
  };

  const goal = CAREER_GOAL_MAP[careerId];
  for (const cond of goal.conditions) {
    walk(cond);
  }

  return Array.from(result).sort();
}

/**
 * 3-Level Forward Chaining + MYCIN Certainty Factor inference engine.
 * Pass 1: F01..F45 -> IF01..IF24 (24 rules)
 * Pass 2: IF/F     -> SF01..SF16 (16 rules)
 * Pass 3: SF/IF/F  -> R-01..R-20 (20 career goals)
 * Falls back to soft partial-evidence scoring only if strict AND yields 0 fired goals.
 */
export function evaluateCareerQuest(
  userFacts: UserFactValues
): QuestEvaluationResult {
  const baseWm = new Map<string, number>();
  let activeBaseFactCount = 0;

  for (const fact of CAREER_KB.baseFacts) {
    const cf = clamp01(userFacts[fact.id] ?? 0);
    baseWm.set(fact.id, cf);
    if (cf > 0) activeBaseFactCount += 1;
  }

  // Strict MYCIN forward chaining (AND = min)
  const strictWm = new Map(baseWm);
  const strictL1 = runIntermediatePass(
    CAREER_KB.rulesLevel1,
    strictWm,
    'strict'
  );
  const strictL2 = runIntermediatePass(
    CAREER_KB.rulesLevel2,
    strictWm,
    'strict'
  );
  const strictRanked = runCareerPass(CAREER_KB.rulesLevel3, strictWm, 'strict');
  const strictHasMatch = strictRanked.some((item) => item.cf > 0);

  // Soft partial-evidence pass (used for fallback & consistent runner-ups / radar)
  const softWm = new Map(baseWm);
  const softL1 = runIntermediatePass(CAREER_KB.rulesLevel1, softWm, 'soft');
  const softL2 = runIntermediatePass(CAREER_KB.rulesLevel2, softWm, 'soft');
  const softRanked = runCareerPass(CAREER_KB.rulesLevel3, softWm, 'soft');

  const usedFallback = !strictHasMatch;
  const l1Fired = usedFallback ? softL1 : strictL1;
  const l2Fired = usedFallback ? softL2 : strictL2;
  const ranked = usedFallback ? softRanked : strictRanked;

  const top = ranked[0];
  const winnerRule = top.rule;
  const formNumber = CAREER_GOAL_IDS.indexOf(winnerRule.id) + 1;

  const l1Map = new Map(l1Fired.map((item) => [item.code, item]));
  const l2Map = new Map(l2Fired.map((item) => [item.code, item]));
  const l3Fired: FiredRuleTrace[] = ranked
    .filter((item) => item.cf > 0)
    .map((item) => ({
      id: item.rule.id,
      level: 3 as const,
      code: item.rule.id,
      description: item.rule.careerTitle,
      cf: item.cf,
      conditions: item.rule.conditions,
    }));

  const winnerChain = collectWinnerChain(winnerRule, l1Map, l2Map);

  // Build 2 consistent runner-ups: strict matches first, then closest soft matches
  const runnerMap = new Map<
    CareerGoalId,
    { rule: CareerGoalRule; cf: number }
  >();
  for (const item of ranked) {
    if (item.rule.id !== winnerRule.id && item.cf > 0) {
      runnerMap.set(item.rule.id, item);
    }
  }
  for (const item of softRanked) {
    if (
      item.rule.id !== winnerRule.id &&
      item.cf > 0 &&
      !runnerMap.has(item.rule.id) &&
      runnerMap.size < 2
    ) {
      const cappedCf =
        top.cf > 0 ? Math.min(item.cf, Math.max(0, top.cf - 0.05)) : item.cf;
      runnerMap.set(item.rule.id, {
        rule: item.rule,
        cf: Number(cappedCf.toFixed(4)),
      });
    }
  }

  const runnerUps = Array.from(runnerMap.values())
    .sort((a, b) => {
      if (b.cf !== a.cf) return b.cf - a.cf;
      return (
        CAREER_GOAL_IDS.indexOf(a.rule.id) - CAREER_GOAL_IDS.indexOf(b.rule.id)
      );
    })
    .slice(0, 2)
    .map((item) => ({
      careerId: item.rule.id,
      spriteId: CAREER_SPRITE_MAP[item.rule.id],
      careerTitle: item.rule.careerTitle,
      careerEn: item.rule.careerEn,
      characterArchetype: item.rule.characterArchetype,
      confidence: toPercent(item.cf),
    }));

  return {
    careerId: winnerRule.id,
    spriteId: CAREER_SPRITE_MAP[winnerRule.id],
    formNumber,
    totalForms: CAREER_GOAL_IDS.length,
    careerTitle: winnerRule.careerTitle,
    careerEn: winnerRule.careerEn,
    domain: winnerRule.domain,
    characterArchetype: winnerRule.characterArchetype,
    confidence: toPercent(top.cf),
    rawCf: top.cf,
    usedFallback,
    stats: computeStatsProfile(softWm),
    trace: {
      activeBaseFactCount,
      totalBaseFacts: CAREER_KB.metadata.totalBaseFacts,
      l1Fired,
      l2Fired,
      l3Fired,
      winnerChain,
    },
    runnerUps,
  };
}

/**
 * Generates an authentic preview result for any career goal (`R-01..R-20`)
 * by asserting its prerequisite base facts at 1.0 and running the real engine.
 */
export function createPreviewResult(
  careerId: CareerGoalId
): QuestEvaluationResult {
  const prereqs = getPrerequisiteBaseFacts(careerId);
  const facts: UserFactValues = {};
  for (const factId of prereqs) {
    facts[factId] = 1;
  }

  const evaluated = evaluateCareerQuest(facts);
  if (evaluated.careerId === careerId) {
    return evaluated;
  }

  const goal = CAREER_GOAL_MAP[careerId];
  const l3Match = evaluated.trace.l3Fired.find((r) => r.code === careerId);
  const rawCf = l3Match?.cf ?? Number((goal.cf * 0.85).toFixed(4));
  const l1Map = new Map(
    evaluated.trace.l1Fired.map((item) => [item.code, item])
  );
  const l2Map = new Map(
    evaluated.trace.l2Fired.map((item) => [item.code, item])
  );

  return {
    ...evaluated,
    careerId,
    spriteId: CAREER_SPRITE_MAP[careerId],
    formNumber: CAREER_GOAL_IDS.indexOf(careerId) + 1,
    careerTitle: goal.careerTitle,
    careerEn: goal.careerEn,
    domain: goal.domain,
    characterArchetype: goal.characterArchetype,
    confidence: toPercent(rawCf),
    rawCf,
    trace: {
      ...evaluated.trace,
      winnerChain: collectWinnerChain(goal, l1Map, l2Map),
    },
    runnerUps: evaluated.runnerUps.filter((r) => r.careerId !== careerId),
  };
}

export const evaluateQuest: QuestEvaluator = evaluateCareerQuest;
