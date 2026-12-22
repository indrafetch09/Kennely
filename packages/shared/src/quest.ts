import { z } from 'zod';
import rawKnowledgeBase from './data/knowledge_base_career_quest.json';

export const SPRITE_ARCHETYPES = [
  'dev',
  'lab',
  'sleuth',
  'artist',
  'chef',
  'sage',
] as const;

export const SpriteArchetypeSchema = z.enum(SPRITE_ARCHETYPES);
export type SpriteArchetype = z.infer<typeof SpriteArchetypeSchema>;

export const CAREER_GOAL_IDS = [
  'R-01',
  'R-02',
  'R-03',
  'R-04',
  'R-05',
  'R-06',
  'R-07',
  'R-08',
  'R-09',
  'R-10',
  'R-11',
  'R-12',
  'R-13',
  'R-14',
  'R-15',
  'R-16',
  'R-17',
  'R-18',
  'R-19',
  'R-20',
] as const;

export const CareerGoalIdSchema = z.enum(CAREER_GOAL_IDS);
export type CareerGoalId = z.infer<typeof CareerGoalIdSchema>;

export const CAREER_SPRITE_MAP: Record<CareerGoalId, SpriteArchetype> = {
  'R-01': 'artist',
  'R-02': 'artist',
  'R-03': 'chef',
  'R-04': 'sleuth',
  'R-05': 'sage',
  'R-06': 'dev',
  'R-07': 'lab',
  'R-08': 'artist',
  'R-09': 'sage',
  'R-10': 'sage',
  'R-11': 'sleuth',
  'R-12': 'sage',
  'R-13': 'chef',
  'R-14': 'chef',
  'R-15': 'lab',
  'R-16': 'lab',
  'R-17': 'artist',
  'R-18': 'sleuth',
  'R-19': 'dev',
  'R-20': 'dev',
};

export const STAT_AXES = [
  'tech',
  'analytics',
  'design',
  'people',
  'strategy',
  'governance',
] as const;

export const StatAxisSchema = z.enum(STAT_AXES);
export type StatAxis = z.infer<typeof StatAxisSchema>;

export const StatsProfileSchema = z.object({
  tech: z.number().min(0).max(100),
  analytics: z.number().min(0).max(100),
  design: z.number().min(0).max(100),
  people: z.number().min(0).max(100),
  strategy: z.number().min(0).max(100),
  governance: z.number().min(0).max(100),
});
export type StatsProfile = z.infer<typeof StatsProfileSchema>;

export const MYCIN_CERTAINTY_LEVELS = [
  { value: 0, key: 'none' },
  { value: 0.4, key: 'low' },
  { value: 0.7, key: 'medium' },
  { value: 1, key: 'high' },
] as const;

export const KnowledgeBaseMetadataSchema = z.object({
  systemName: z.string(),
  version: z.string(),
  inferenceMethod: z.string(),
  totalBaseFacts: z.number().int().positive(),
  totalIntermediateFacts: z.number().int().positive(),
  totalSpecializationFacts: z.number().int().positive(),
  totalCareerGoals: z.number().int().positive(),
  totalRules: z.number().int().positive(),
});

export const QuestStageSchema = z.object({
  stage: z.number().int().positive(),
  code: z.string(),
  title: z.string(),
  subtitle: z.string(),
  factIds: z.array(z.string()).min(1),
});
export type QuestStage = z.infer<typeof QuestStageSchema>;

export const BaseFactSchema = z.object({
  id: z.string(),
  category: z.string(),
  stage: z.number().int().positive(),
  statement: z.string(),
});
export type BaseFact = z.infer<typeof BaseFactSchema>;

export const IntermediateRuleSchema = z.object({
  id: z.string(),
  level: z.union([z.literal(1), z.literal(2)]),
  conditions: z.array(z.string()).min(1),
  thenCode: z.string(),
  thenKey: z.string(),
  description: z.string(),
  cf: z.number().min(0).max(1),
});
export type IntermediateRule = z.infer<typeof IntermediateRuleSchema>;

export const CareerGoalRuleSchema = z.object({
  id: CareerGoalIdSchema,
  level: z.literal(3),
  conditions: z.array(z.string()).min(1),
  careerTitle: z.string(),
  careerEn: z.string(),
  domain: z.string(),
  characterArchetype: z.string(),
  cf: z.number().min(0).max(1),
});
export type CareerGoalRule = z.infer<typeof CareerGoalRuleSchema>;

export const KnowledgeBaseSchema = z.object({
  metadata: KnowledgeBaseMetadataSchema,
  stages10: z.array(QuestStageSchema).length(10),
  baseFacts: z.array(BaseFactSchema).length(45),
  rulesLevel1: z.array(IntermediateRuleSchema).length(24),
  rulesLevel2: z.array(IntermediateRuleSchema).length(16),
  rulesLevel3: z.array(CareerGoalRuleSchema).length(20),
});
export type KnowledgeBase = z.infer<typeof KnowledgeBaseSchema>;

export const CAREER_KB: KnowledgeBase =
  KnowledgeBaseSchema.parse(rawKnowledgeBase);

export const BASE_FACT_MAP: Record<string, BaseFact> = Object.fromEntries(
  CAREER_KB.baseFacts.map((fact) => [fact.id, fact])
);

export const CAREER_GOAL_MAP: Record<CareerGoalId, CareerGoalRule> =
  Object.fromEntries(
    CAREER_KB.rulesLevel3.map((rule) => [rule.id, rule])
  ) as Record<CareerGoalId, CareerGoalRule>;

export const UserFactValuesSchema = z.record(
  z.string(),
  z.number().min(0).max(1)
);
export type UserFactValues = z.infer<typeof UserFactValuesSchema>;

export const QuestEvaluationRequestSchema = z.object({
  facts: UserFactValuesSchema,
});
export type QuestEvaluationRequest = z.infer<
  typeof QuestEvaluationRequestSchema
>;

export const FiredRuleTraceSchema = z.object({
  id: z.string(),
  level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  code: z.string(),
  description: z.string(),
  cf: z.number().min(0).max(1),
  conditions: z.array(z.string()),
});
export type FiredRuleTrace = z.infer<typeof FiredRuleTraceSchema>;

export const QuestRunnerUpSchema = z.object({
  careerId: CareerGoalIdSchema,
  spriteId: SpriteArchetypeSchema,
  careerTitle: z.string(),
  careerEn: z.string(),
  characterArchetype: z.string(),
  confidence: z.number().min(0).max(100),
});
export type QuestRunnerUp = z.infer<typeof QuestRunnerUpSchema>;

export const QuestEvaluationTraceSchema = z.object({
  activeBaseFactCount: z.number().int().min(0),
  totalBaseFacts: z.number().int().positive(),
  l1Fired: z.array(FiredRuleTraceSchema),
  l2Fired: z.array(FiredRuleTraceSchema),
  l3Fired: z.array(FiredRuleTraceSchema),
  winnerChain: z.array(FiredRuleTraceSchema),
});
export type QuestEvaluationTrace = z.infer<typeof QuestEvaluationTraceSchema>;

export const QuestEvaluationResultSchema = z.object({
  careerId: CareerGoalIdSchema,
  spriteId: SpriteArchetypeSchema,
  formNumber: z.number().int().min(1).max(CAREER_GOAL_IDS.length),
  totalForms: z.number().int().positive(),
  careerTitle: z.string(),
  careerEn: z.string(),
  domain: z.string(),
  characterArchetype: z.string(),
  confidence: z.number().min(0).max(100),
  rawCf: z.number().min(0).max(1),
  usedFallback: z.boolean(),
  stats: StatsProfileSchema,
  trace: QuestEvaluationTraceSchema,
  runnerUps: z.array(QuestRunnerUpSchema),
});
export type QuestEvaluationResult = z.infer<typeof QuestEvaluationResultSchema>;

export type QuestEvaluator = (facts: UserFactValues) => QuestEvaluationResult;
