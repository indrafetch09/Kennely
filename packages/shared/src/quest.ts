import { z } from 'zod';

export const CAREER_FORM_IDS = [
  'dev',
  'lab',
  'sleuth',
  'artist',
  'chef',
  'sage',
] as const;

export const CareerFormIdSchema = z.enum(CAREER_FORM_IDS);
export type CareerFormId = z.infer<typeof CareerFormIdSchema>;

/**
 * Placeholder radar axes until final expert-system rules and labels are authored.
 * Replace these identifiers and their i18n labels in en.json / id.json when ready.
 */
export const STAT_AXES = [
  'axis1',
  'axis2',
  'axis3',
  'axis4',
  'axis5',
  'axis6',
] as const;

export const StatAxisSchema = z.enum(STAT_AXES);
export type StatAxis = z.infer<typeof StatAxisSchema>;

export const StatsProfileSchema = z.object({
  axis1: z.number().min(0).max(100),
  axis2: z.number().min(0).max(100),
  axis3: z.number().min(0).max(100),
  axis4: z.number().min(0).max(100),
  axis5: z.number().min(0).max(100),
  axis6: z.number().min(0).max(100),
});
export type StatsProfile = z.infer<typeof StatsProfileSchema>;

export const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'] as const;
export const OptionIdSchema = z.enum(OPTION_IDS);
export type OptionId = z.infer<typeof OptionIdSchema>;

export const QuestOptionSchema = z.object({
  id: OptionIdSchema,
  labelKey: z.string(),
});
export type QuestOption = z.infer<typeof QuestOptionSchema>;

export const QuestQuestionSchema = z.object({
  id: z.string(),
  categoryKey: z.string(),
  promptKey: z.string(),
  options: z.array(QuestOptionSchema).length(5),
});
export type QuestQuestion = z.infer<typeof QuestQuestionSchema>;

export const QuestEvaluationRequestSchema = z.object({
  answers: z.record(z.string(), OptionIdSchema),
});
export type QuestEvaluationRequest = z.infer<
  typeof QuestEvaluationRequestSchema
>;

export const QuestRunnerUpSchema = z.object({
  careerId: CareerFormIdSchema,
  confidence: z.number().min(0).max(100),
});
export type QuestRunnerUp = z.infer<typeof QuestRunnerUpSchema>;

export const QuestEvaluationResultSchema = z.object({
  careerId: CareerFormIdSchema,
  formNumber: z.number().int().min(1).max(CAREER_FORM_IDS.length),
  totalForms: z.number().int().positive(),
  confidence: z.number().min(0).max(100),
  stats: StatsProfileSchema,
  reasoningKeys: z.array(z.string()).min(1),
  runnerUps: z.array(QuestRunnerUpSchema),
});
export type QuestEvaluationResult = z.infer<typeof QuestEvaluationResultSchema>;

export type QuestEvaluator = (
  answers: Record<string, OptionId>
) => QuestEvaluationResult;

export const TOTAL_PLACEHOLDER_QUESTIONS = 12;

export const PLACEHOLDER_QUESTIONS: QuestQuestion[] = Array.from(
  { length: TOTAL_PLACEHOLDER_QUESTIONS },
  (_, index) => {
    const id = `q${index + 1}`;
    return {
      id,
      categoryKey: `questions.${id}.category`,
      promptKey: `questions.${id}.prompt`,
      options: OPTION_IDS.map((optionId) => ({
        id: optionId,
        labelKey: `questions.${id}.options.${optionId}`,
      })),
    };
  }
);
