import { describe, expect, it } from "vitest";
import { parseIntakeJson } from "../lib/validation/intake";
import {
  leadSchema,
  publicReportSchema,
  saveReportSchema,
} from "../lib/validation/report";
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
import { getModelTierForTask } from "../lib/models/task-tiers";
import { signupSchema } from "../lib/validation/signup";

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

  it("has three catalogue entries for every required provider", () => {
    for (const provider of REQUIRED_PROVIDERS) {
      expect(getModelsByProvider(provider).length).toBeGreaterThanOrEqual(3);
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

  it("applies task-specific tier eligibility and keeps Mistral Large 4 mid-tier", () => {
    const small = getModelById("gpt-6-luna")!;
    const mistralLarge = getModelById("mistral-large-4")!;
    expect(getModelTierForTask(small, "chat")).toBe("small");
    expect(getModelTierForTask(small, "code")).toBeUndefined();
    expect(getModelTierForTask(mistralLarge, "agents")).toBe("mid-tier");
    expect(mistralLarge.tier).toBe("mid-tier");
  });

  it("keeps cache, batch, and provisional Google prices explicitly sourced", () => {
    const sol = getModelById("gpt-6.2-sol")!;
    const mistralLarge = getModelById("mistral-large-4")!;
    const mistralNano = getModelById("mistral-5-nano")!;
    const deepseek = getModelById("deepseek-v4-pro")!;
    const google = getModelById("gemini-4-carbon")!;
    expect(sol.price.cacheReadPerMillion).toBe(0.1);
    expect(sol.price.cacheWritePerMillion).toBe(2.5);
    expect(mistralLarge.price.cacheReadPerMillion).toBe(0.07);
    expect(mistralLarge.price.batchInputPerMillion).toBeUndefined();
    expect(mistralNano.price.outputPerMillion).toBe(0.3);
    expect(mistralNano.price.cacheReadPerMillion).toBe(0.0125);
    expect(deepseek.price.batchInputPerMillion).toBeUndefined();
    expect(google.pricingNote).toContain("TODO: verify");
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

describe("saved report and lead validation", () => {
  const validReport = {
    currentMonthlyCost: 232,
    optimisedMonthlyCost: 11.04,
    monthlySavings: 220.96,
    annualSavings: 2651.52,
    lines: [],
    workloadLines: [
      {
        provider: "OpenAI",
        model: "gpt-6.2-sol",
        requestsPerMonth: 40000,
        averageInputTokens: 1800,
        averageOutputTokens: 220,
        taskType: "chat",
        qualityRequirement: "good-enough",
        repeatedPrefixShare: 0.6,
        batchEligibleShare: 0,
      },
    ],
    downgradeSavings: 216,
    cachingSavings: 0,
    batchSavings: 0,
    routingSavings: 2.28,
    capacitySavings: 2.76,
    assumptions: {
      routingSplit: "30% easy traffic; 70% retained traffic",
      capacityDiscount: 0.2,
    },
  };

  it("accepts a valid public report and lead", () => {
    expect(publicReportSchema.safeParse(validReport).success).toBe(true);
    expect(
      leadSchema.safeParse({
        email: "engineer@example.com",
        companyName: "Example Co",
      }).success,
    ).toBe(true);
  });

  it("rejects invalid email and negative savings", () => {
    expect(leadSchema.safeParse({ email: "not-an-email" }).success).toBe(false);
    expect(
      publicReportSchema.safeParse({ ...validReport, monthlySavings: -1 })
        .success,
    ).toBe(false);
  });

  it("accepts the complete save-report payload", () => {
    expect(
      saveReportSchema.safeParse({
        action: "save_report",
        workloadLines: validReport.workloadLines,
        lead: { email: "engineer@example.com", role: "Engineering lead" },
      }).success,
    ).toBe(true);
  });

  it("rejects client-sent calculated report totals", () => {
    expect(
      saveReportSchema.safeParse({
        action: "save_report",
        workloadLines: [
          {
            provider: "OpenAI",
            model: "gpt-6.2-sol",
            requestsPerMonth: 1,
            averageInputTokens: 1,
            averageOutputTokens: 1,
            taskType: "chat",
            qualityRequirement: "good-enough",
            repeatedPrefixShare: 0,
            batchEligibleShare: 0,
          },
        ],
        report: { monthlySavings: 999999 },
        lead: { email: "engineer@example.com" },
      }).success,
    ).toBe(false);
  });
});

describe("CTA signup validation", () => {
  it("accepts the supported price-alert and capacity-call signups", () => {
    expect(signupSchema.safeParse({ type: "price_alert", email: "a@b.com" }).success).toBe(true);
    expect(signupSchema.safeParse({ type: "capacity_call", email: "a@b.com" }).success).toBe(true);
  });

  it("rejects unsupported signup types and invalid email", () => {
    expect(signupSchema.safeParse({ type: "booking", email: "a@b.com" }).success).toBe(false);
    expect(signupSchema.safeParse({ type: "price_alert", email: "bad" }).success).toBe(false);
  });
});

describe("LLM intake output validation", () => {
  it("accepts valid structured LLM JSON", () => {
    const parsed = parseIntakeJson(
      JSON.stringify({
        lines: [
          {
            provider: "OpenAI",
            model: "gpt-6.2-sol",
            requestsPerMonth: 40000,
            averageInputTokens: 1800,
            averageOutputTokens: 220,
            taskType: "chat",
            qualityRequirement: "good-enough",
            repeatedPrefixShare: 0.6,
            batchEligibleShare: 0,
            inferredFields: ["model", "requestsPerMonth", "averageInputTokens"],
          },
        ],
      }),
    );

    expect(parsed.lines).toHaveLength(1);
    expect(parsed.lines[0].inferredFields).toContain("model");
  });

  it("rejects invalid JSON and invalid workload fields", () => {
    expect(() => parseIntakeJson("not json")).toThrow("invalid JSON");
    expect(() =>
      parseIntakeJson(
        JSON.stringify({
          lines: [
            {
              provider: "OpenAI",
              model: "gpt-6.2-sol",
              requestsPerMonth: -1,
              averageInputTokens: 1800,
              averageOutputTokens: 220,
              taskType: "chat",
              qualityRequirement: "good-enough",
              repeatedPrefixShare: 1.5,
              batchEligibleShare: 0,
            },
          ],
        }),
      ),
    ).toThrow("schema validation");
  });
});
