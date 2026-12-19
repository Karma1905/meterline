import { z } from "zod";

export const providerSchema = z.enum([
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Groq",
  "Together",
]);

export const taskTypeSchema = z.enum([
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agents",
]);

export const qualityRequirementSchema = z.enum([
  "must-stay-frontier",
  "good-enough",
  "cheapest",
]);

export const inferredFieldSchema = z.enum([
  "provider",
  "model",
  "requestsPerMonth",
  "averageInputTokens",
  "averageOutputTokens",
  "taskType",
  "qualityRequirement",
  "repeatedPrefixShare",
  "batchEligibleShare",
]);

export const workloadLineSchema = z.object({
  provider: providerSchema,
  model: z.string().trim().min(1).max(100),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  averageInputTokens: z.number().int().min(0).max(1_000_000),
  averageOutputTokens: z.number().int().min(0).max(1_000_000),
  taskType: taskTypeSchema,
  qualityRequirement: qualityRequirementSchema,
  repeatedPrefixShare: z.number().min(0).max(1),
  batchEligibleShare: z.number().min(0).max(1),
  inferredFields: z.array(inferredFieldSchema).optional(),
});

export const workloadSchema = z.object({
  lines: z.array(workloadLineSchema).min(1).max(20),
});

export const plainEnglishIntakeSchema = z.object({
  description: z.string().trim().min(10).max(2000),
});

export const intakeResponseSchema = z.object({
  lines: z.array(workloadLineSchema).min(1).max(20),
});

export type Provider = z.infer<typeof providerSchema>;
export type TaskType = z.infer<typeof taskTypeSchema>;
export type QualityRequirement = z.infer<typeof qualityRequirementSchema>;
export type WorkloadLine = z.infer<typeof workloadLineSchema>;
export type Workload = z.infer<typeof workloadSchema>;
export type InferredField = z.infer<typeof inferredFieldSchema>;
export type IntakeResponse = z.infer<typeof intakeResponseSchema>;
