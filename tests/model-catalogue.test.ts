import { describe, expect, it } from "vitest";
import {
  plainEnglishIntakeSchema,
  workloadLineSchema,
  workloadSchema,
} from "../lib/validation/workload";
import {
  getModelById,
  getModelsByProvider,
  getModelsByTier,
  MODEL_CATALOGUE,
} from "../lib/models/catalogue";

const REQUIRED_PROVIDERS = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Together",
] as const;

describe("model catalogue", () => {
  it("covers every required provider", () => {
    for (const provider of REQUIRED_PROVIDERS) {
      expect(getModelsByProvider(provider).length).toBeGreaterThanOrEqual(3);
    }
  });

  it("contains flagship, mid-tier, and small models for every provider", () => {
    for (const provider of REQUIRED_PROVIDERS) {
      const tiers = new Set(
        getModelsByProvider(provider).map((model) => model.tier),
      );
      expect(tiers).toEqual(new Set(["frontier", "mid-tier", "small"]));
    }
  });

  it("has unique model IDs", () => {
    const ids = MODEL_CATALOGUE.map((model) => model.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("only contains positive input and output prices", () => {
    for (const model of MODEL_CATALOGUE) {
      expect(model.price.inputPerMillion).toBeGreaterThan(0);
      expect(model.price.outputPerMillion).toBeGreaterThan(0);
      expect(model.pricingSource).toMatch(/^https:\/\//);
    }
  });

  it("supports lookup by ID and tier", () => {
    expect(getModelById("gpt-6.2-sol")?.name).toBe("GPT-6.2 Sol");
    expect(getModelsByTier("small").length).toBeGreaterThanOrEqual(6);
  });
});

describe("workload validation", () => {
  const validLine = {
    provider: "OpenAI" as const,
    model: "gpt-6.2-sol",
    requestsPerMonth: 40000,
    averageInputTokens: 1800,
    averageOutputTokens: 220,
    taskType: "chat" as const,
    qualityRequirement: "good-enough" as const,
    repeatedPrefixShare: 0.6,
    batchEligibleShare: 0.25,
  };

  it("accepts a valid workload line", () => {
    expect(workloadLineSchema.safeParse(validLine).success).toBe(true);
  });

  it("rejects invalid repeated-prefix and batch shares", () => {
    expect(
      workloadLineSchema.safeParse({ ...validLine, repeatedPrefixShare: 1.2 })
        .success,
    ).toBe(false);
    expect(
      workloadLineSchema.safeParse({ ...validLine, batchEligibleShare: -0.1 })
        .success,
    ).toBe(false);
  });

  it("rejects workloads with no lines or more than 20 lines", () => {
    expect(workloadSchema.safeParse({ lines: [] }).success).toBe(false);
    expect(
      workloadSchema.safeParse({
        lines: Array.from({ length: 21 }, () => validLine),
      }).success,
    ).toBe(false);
  });

  it("accepts plain-English input within the length limit", () => {
    expect(
      plainEnglishIntakeSchema.safeParse({
        description: "A support chatbot handling 40,000 chats each month.",
      }).success,
    ).toBe(true);
  });
});
