import {
  CAREER_FORM_IDS,
  STAT_AXES,
  type CareerFormId,
  type OptionId,
  type QuestEvaluationResult,
  type QuestEvaluator,
  type StatsProfile,
} from './quest';

interface StubCareerProfile {
  formNumber: number;
  baseStats: StatsProfile;
  reasoningKeys: string[];
}

const STUB_PROFILES: Record<CareerFormId, StubCareerProfile> = {
  dev: {
    formNumber: 1,
    baseStats: {
      axis1: 92,
      axis2: 58,
      axis3: 76,
      axis4: 86,
      axis5: 44,
      axis6: 88,
    },
    reasoningKeys: ['careers.dev.reasons.0', 'careers.dev.reasons.1'],
  },
  lab: {
    formNumber: 2,
    baseStats: {
      axis1: 88,
      axis2: 52,
      axis3: 94,
      axis4: 90,
      axis5: 50,
      axis6: 62,
    },
    reasoningKeys: ['careers.lab.reasons.0', 'careers.lab.reasons.1'],
  },
  sleuth: {
    formNumber: 3,
    baseStats: {
      axis1: 84,
      axis2: 60,
      axis3: 92,
      axis4: 94,
      axis5: 62,
      axis6: 54,
    },
    reasoningKeys: ['careers.sleuth.reasons.0', 'careers.sleuth.reasons.1'],
  },
  artist: {
    formNumber: 4,
    baseStats: {
      axis1: 48,
      axis2: 96,
      axis3: 80,
      axis4: 66,
      axis5: 82,
      axis6: 90,
    },
    reasoningKeys: ['careers.artist.reasons.0', 'careers.artist.reasons.1'],
  },
  chef: {
    formNumber: 5,
    baseStats: {
      axis1: 58,
      axis2: 84,
      axis3: 68,
      axis4: 80,
      axis5: 88,
      axis6: 94,
    },
    reasoningKeys: ['careers.chef.reasons.0', 'careers.chef.reasons.1'],
  },
  sage: {
    formNumber: 6,
    baseStats: {
      axis1: 76,
      axis2: 72,
      axis3: 82,
      axis4: 74,
      axis5: 94,
      axis6: 70,
    },
    reasoningKeys: ['careers.sage.reasons.0', 'careers.sage.reasons.1'],
  },
};

const OPTION_TO_CAREER: Record<OptionId, CareerFormId> = {
  A: 'dev',
  B: 'lab',
  C: 'sleuth',
  D: 'artist',
  E: 'chef',
};

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Deterministic preview result generator for verifying every dynamic result form
 * via `/result?form=<careerId>` before real expert-system rules are authored.
 */
export function createPreviewResult(
  careerId: CareerFormId
): QuestEvaluationResult {
  const profile = STUB_PROFILES[careerId];
  const confidenceByForm: Record<CareerFormId, number> = {
    dev: 88,
    lab: 84,
    sleuth: 79,
    artist: 76,
    chef: 82,
    sage: 86,
  };

  const runnerUps = CAREER_FORM_IDS.filter((id) => id !== careerId)
    .map((id, idx) => ({
      careerId: id,
      confidence: clampPercent(confidenceByForm[careerId] - 12 - idx * 7),
    }))
    .slice(0, 2);

  return {
    careerId,
    formNumber: profile.formNumber,
    totalForms: CAREER_FORM_IDS.length,
    confidence: confidenceByForm[careerId],
    stats: { ...profile.baseStats },
    reasoningKeys: [...profile.reasoningKeys],
    runnerUps,
  };
}

/**
 * Temporary stub evaluator used until the expert-system production rules are ready.
 * Swap this implementation in `evaluateQuest` without changing any UI code.
 */
export function evaluateQuestStub(
  answers: Record<string, OptionId>
): QuestEvaluationResult {
  const counts: Record<CareerFormId, number> = {
    dev: 0,
    lab: 0,
    sleuth: 0,
    artist: 0,
    chef: 0,
    sage: 0,
  };

  const values = Object.values(answers);
  for (const optionId of values) {
    counts[OPTION_TO_CAREER[optionId]] += 1;
  }

  const totalAnswered = Math.max(values.length, 1);
  const distinctChosen = CAREER_FORM_IDS.filter((id) => counts[id] > 0).length;
  const maxOptionCount = Math.max(...Object.values(counts));

  // Balanced answers across many paths deterministically map to the 6th form (sage)
  if (distinctChosen >= 4 && maxOptionCount <= Math.ceil(totalAnswered / 3)) {
    counts.sage = maxOptionCount + 1;
  }

  const ranked = [...CAREER_FORM_IDS].sort((a, b) => {
    const diff = counts[b] - counts[a];
    if (diff !== 0) return diff;
    return STUB_PROFILES[a].formNumber - STUB_PROFILES[b].formNumber;
  });

  const winner = ranked[0];
  const winnerProfile = STUB_PROFILES[winner];
  const rawConfidence = 52 + (counts[winner] / totalAnswered) * 44;
  const confidence = clampPercent(rawConfidence);

  const stats = STAT_AXES.reduce((acc, axis) => {
    const base = winnerProfile.baseStats[axis];
    const spreadAdjustment = (distinctChosen - 2) * 2;
    acc[axis] = clampPercent(base - spreadAdjustment);
    return acc;
  }, {} as StatsProfile);

  const runnerUps = ranked.slice(1, 3).map((careerId, index) => {
    const rawRunner = 42 + (counts[careerId] / totalAnswered) * 38 - index * 4;
    return {
      careerId,
      confidence: clampPercent(Math.min(rawRunner, confidence - 5 - index * 4)),
    };
  });

  return {
    careerId: winner,
    formNumber: winnerProfile.formNumber,
    totalForms: CAREER_FORM_IDS.length,
    confidence,
    stats,
    reasoningKeys: [...winnerProfile.reasoningKeys],
    runnerUps,
  };
}

/**
 * Active evaluator entrypoint consumed by the frontend.
 * Replace with the real rule engine once rules are finalized.
 */
export const evaluateQuest: QuestEvaluator = evaluateQuestStub;
