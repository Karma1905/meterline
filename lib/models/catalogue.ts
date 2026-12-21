export type ModelTier = "frontier" | "mid-tier" | "small";

export interface ModelPrice {
  inputPerMillion: number;
  outputPerMillion: number;
  cacheReadPerMillion?: number;
  cacheWritePerMillion?: number;
  batchInputPerMillion?: number;
  batchOutputPerMillion?: number;
}

export interface ModelCatalogueEntry {
  id: string;
  name: string;
  provider:
    | "OpenAI"
    | "Anthropic"
    | "Google Gemini"
    | "Mistral"
    | "DeepSeek"
    | "Groq"
    | "Together";
  tier: ModelTier;
  price: ModelPrice;
  pricingSource: string;
  qualitySource: string;
  pricingNote?: string;
}

const OPENAI_PRICING = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC_PRICING =
  "https://platform.claude.com/docs/en/about-claude/pricing";
const GEMINI_PRICING = "https://aistudio.google.com/docs/pricing";
const MISTRAL_PRICING = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK_PRICING = "https://api-docs.deepseek.com/quick_start/pricing";
const TOGETHER_PRICING = "https://www.together.ai/pricing";
const ARTIFICIAL_ANALYSIS =
  "https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index";

export const MODEL_CATALOGUE: readonly ModelCatalogueEntry[] = [
  {
    id: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    provider: "OpenAI",
    tier: "frontier",
    price: {
      inputPerMillion: 8,
      outputPerMillion: 40,
      cacheReadPerMillion: 0.4,
      cacheWritePerMillion: 10,
      batchInputPerMillion: 4,
      batchOutputPerMillion: 20,
    },
    pricingSource: OPENAI_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },
  {
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "OpenAI",
    tier: "mid-tier",
    price: {
      inputPerMillion: 2,
      outputPerMillion: 10,
      cacheReadPerMillion: 0.1,
      cacheWritePerMillion: 2.5,
      batchInputPerMillion: 1,
      batchOutputPerMillion: 5,
    },
    pricingSource: OPENAI_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "OpenAI",
    tier: "small",
    price: {
      inputPerMillion: 0.1,
      outputPerMillion: 0.5,
      cacheReadPerMillion: 0.01,
      cacheWritePerMillion: 0.125,
      batchInputPerMillion: 0.05,
      batchOutputPerMillion: 0.25,
    },
    pricingSource: OPENAI_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },

  {
    id: "claude-opus-5-5",
    name: "Claude Opus 5.5",
    provider: "Anthropic",
    tier: "frontier",
    price: {
      inputPerMillion: 4,
      outputPerMillion: 20,
      cacheReadPerMillion: 0.2,
      cacheWritePerMillion: 5,
      batchInputPerMillion: 2,
      batchOutputPerMillion: 10,
    },
    pricingSource: ANTHROPIC_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    provider: "Anthropic",
    tier: "mid-tier",
    price: {
      inputPerMillion: 2,
      outputPerMillion: 10,
      cacheReadPerMillion: 0.1,
      cacheWritePerMillion: 2.5,
      batchInputPerMillion: 1,
      batchOutputPerMillion: 5,
    },
    pricingSource: ANTHROPIC_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    provider: "Anthropic",
    tier: "small",
    price: {
      inputPerMillion: 0.1,
      outputPerMillion: 0.5,
      cacheReadPerMillion: 0.01,
      cacheWritePerMillion: 0.125,
      batchInputPerMillion: 0.05,
      batchOutputPerMillion: 0.25,
    },
    pricingSource: ANTHROPIC_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },

  {
    id: "gemini-4-carbon",
    name: "Gemini 4 Carbon",
    provider: "Google Gemini",
    tier: "frontier",
    price: {
      inputPerMillion: 4,
      outputPerMillion: 20,
      cacheReadPerMillion: 0.2,
      batchInputPerMillion: 2,
      batchOutputPerMillion: 10,
    },
    pricingSource: GEMINI_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
    pricingNote: "TODO: verify this model ID and its published input/output rates against Google's current official pricing page.",
  },
  {
    id: "gemini-helium",
    name: "Gemini Helium",
    provider: "Google Gemini",
    tier: "mid-tier",
    price: {
      inputPerMillion: 1.5,
      outputPerMillion: 7.5,
      cacheReadPerMillion: 0.075,
      batchInputPerMillion: 0.75,
      batchOutputPerMillion: 3.75,
    },
    pricingSource: GEMINI_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
    pricingNote: "TODO: verify this model ID and its published input/output rates against Google's current official pricing page.",
  },
  {
    id: "gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash-Lite",
    provider: "Google Gemini",
    tier: "small",
    price: {
      inputPerMillion: 0.3,
      outputPerMillion: 2.5,
      cacheReadPerMillion: 0.03,
      batchInputPerMillion: 0.15,
      batchOutputPerMillion: 1.25,
    },
    pricingSource: GEMINI_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
    pricingNote: "TODO: verify this model ID and its published input/output rates against Google's current official pricing page.",
  },

  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "Mistral",
    tier: "mid-tier",
    price: {
      inputPerMillion: 0.7,
      outputPerMillion: 2.1,
      cacheReadPerMillion: 0.07,
    },
    pricingSource: MISTRAL_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },
  {
    id: "mistral-small-4",
    name: "Mistral Small 4",
    provider: "Mistral",
    tier: "mid-tier",
    price: { inputPerMillion: 0.15, outputPerMillion: 0.6 },
    pricingSource: MISTRAL_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },
  {
    id: "mistral-5-nano",
    name: "Mistral 5 Nano",
    provider: "Mistral",
    tier: "small",
    price: {
      inputPerMillion: 0.105,
      outputPerMillion: 0.3,
      cacheReadPerMillion: 0.0125,
    },
    pricingSource: MISTRAL_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },

  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "DeepSeek",
    tier: "frontier",
    price: {
      inputPerMillion: 0.66,
      outputPerMillion: 1.98,
      cacheReadPerMillion: 0.022,
    },
    pricingSource: DEEPSEEK_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },
  {
    id: "deepseek-v4-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "DeepSeek",
    tier: "mid-tier",
    price: {
      inputPerMillion: 0.15,
      outputPerMillion: 0.6,
      cacheReadPerMillion: 0.003,
    },
    pricingSource: DEEPSEEK_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },
  {
    id: "deepseek-v4.1-flash",
    name: "DeepSeek V4.1 Flash 1214",
    provider: "DeepSeek",
    tier: "small",
    price: {
      inputPerMillion: 0.15,
      outputPerMillion: 0.6,
      cacheReadPerMillion: 0.003,
    },
    pricingSource: DEEPSEEK_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },

  {
    id: "kimi-k3.1-pro",
    name: "Kimi K3.1 Pro",
    provider: "Together",
    tier: "frontier",
    price: {
      inputPerMillion: 2,
      outputPerMillion: 10,
      cacheReadPerMillion: 0.2,
    },
    pricingSource: TOGETHER_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },
  {
    id: "glm-5.3",
    name: "GLM-5.3",
    provider: "Together",
    tier: "mid-tier",
    price: {
      inputPerMillion: 1.26,
      outputPerMillion: 3.96,
      cacheReadPerMillion: 0.234,
    },
    pricingSource: TOGETHER_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },
  {
    id: "deepseek-v4.1-flash-together",
    name: "DeepSeek V4.1 Flash 1214",
    provider: "Together",
    tier: "small",
    price: {
      inputPerMillion: 0.24,
      outputPerMillion: 0.96,
      cacheReadPerMillion: 0.0048,
    },
    pricingSource: TOGETHER_PRICING,
    qualitySource: ARTIFICIAL_ANALYSIS,
  },
] as const;

export function getModelById(id: string): ModelCatalogueEntry | undefined {
  return MODEL_CATALOGUE.find((model) => model.id === id);
}

export function getModelsByProvider(
  provider: ModelCatalogueEntry["provider"],
): readonly ModelCatalogueEntry[] {
  return MODEL_CATALOGUE.filter((model) => model.provider === provider);
}

export function getModelsByTier(
  tier: ModelTier,
): readonly ModelCatalogueEntry[] {
  return MODEL_CATALOGUE.filter((model) => model.tier === tier);
}
