import type { ModelCatalogueEntry, ModelTier } from "./catalogue";
import type { TaskType } from "../validation/workload";

export interface TaskTierRule {
  allowedTiers: readonly ModelTier[];
  source: string;
  note: string;
}

const BENCHMARK_SOURCE =
  "https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index";
const PROVIDER_ROLE_SOURCE =
  "https://docs.mistral.ai/inference/model-selection";

/**
 * Tier availability by workload task. For code and agent traffic, small models
 * are excluded because repair/tool-loop costs are not represented by token price.
 * These are conservative product rules, not a claim of benchmark superiority.
 */
export const TASK_TIER_LOOKUP: Record<TaskType, TaskTierRule> = {
  chat: {
    allowedTiers: ["frontier", "mid-tier", "small"],
    source: BENCHMARK_SOURCE,
    note: "All catalogue tiers are selectable for chat.",
  },
  classification: {
    allowedTiers: ["frontier", "mid-tier", "small"],
    source: BENCHMARK_SOURCE,
    note: "All catalogue tiers are selectable for classification and extraction.",
  },
  summarisation: {
    allowedTiers: ["frontier", "mid-tier", "small"],
    source: BENCHMARK_SOURCE,
    note: "All catalogue tiers are selectable for summarisation.",
  },
  code: {
    allowedTiers: ["frontier", "mid-tier"],
    source: BENCHMARK_SOURCE,
    note: "Small models are excluded because coding repair cost is not modeled.",
  },
  rag: {
    allowedTiers: ["frontier", "mid-tier", "small"],
    source: BENCHMARK_SOURCE,
    note: "All catalogue tiers are selectable for RAG and Q&A.",
  },
  agents: {
    allowedTiers: ["frontier", "mid-tier"],
    source: BENCHMARK_SOURCE,
    note: "Small models are excluded because multi-step failure cost is not modeled.",
  },
};

export function getModelTierForTask(
  model: ModelCatalogueEntry,
  taskType: TaskType,
): ModelTier | undefined {
  return TASK_TIER_LOOKUP[taskType].allowedTiers.includes(model.tier)
    ? model.tier
    : undefined;
}

export function getTaskTierEvidence(model: ModelCatalogueEntry): string {
  // The catalogue's per-model qualitySource is the placement reference.
  return model.id === "mistral-large-4" ? PROVIDER_ROLE_SOURCE : model.qualitySource;
}
