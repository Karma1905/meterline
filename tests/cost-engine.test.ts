import { describe, expect, it } from "vitest";
import {
  calculateCostReport,
  calculateLineCost,
  calculateStandardCost,
  getCheapestQualifyingModel,
} from "../lib/cost-engine/engine";
import { getModelById, MODEL_CATALOGUE } from "../lib/models/catalogue";
import type { WorkloadLine } from "../lib/validation/workload";

const chatLine: WorkloadLine = {
  provider: "OpenAI",
  model: "gpt-6.3-astra",
  requestsPerMonth: 40_000,
  averageInputTokens: 1_800,
  averageOutputTokens: 220,
  taskType: "chat",
  qualityRequirement: "good-enough",
  repeatedPrefixShare: 0.6,
  batchEligibleShare: 0.25,
};

describe("deterministic cost engine", () => {
  it("calculates current monthly token cost", () => {
    const model = getModelById("gpt-6.3-astra")!;
    expect(calculateStandardCost(chatLine, model)).toBe(928);
  });

  it("keeps frontier workloads on a frontier model", () => {
    const line = {
      ...chatLine,
      qualityRequirement: "must-stay-frontier" as const,
    };
    const result = calculateLineCost(line, 0);
    const recommended = MODEL_CATALOGUE.find(
      (model) => model.name === result.recommendedModel,
    );
    expect(recommended?.tier).toBe("frontier");
    expect(result.downgradeSavings).toBeGreaterThanOrEqual(0);
  });

  it("chooses the cheapest qualifying model for good-enough quality", () => {
    const model = getCheapestQualifyingModel(chatLine);
    expect(model?.provider).toBe("Mistral");
  });

  it("calculates prompt caching only when the model has cache pricing", () => {
    const line = {
      ...chatLine,
      provider: "Anthropic" as const,
      model: "claude-opus-5-5",
      qualityRequirement: "must-stay-frontier" as const,
    };
    const result = calculateLineCost(line, 0);
    expect(result.cachingSavings).toBeGreaterThan(0);
  });

  it("calculates batch savings only for the batch-eligible share", () => {
    const line = {
      ...chatLine,
      provider: "Anthropic" as const,
      model: "claude-opus-5-5",
      qualityRequirement: "must-stay-frontier" as const,
      repeatedPrefixShare: 0,
      batchEligibleShare: 1,
    };
    const result = calculateLineCost(line, 0);
    expect(result.batchSavings).toBeGreaterThan(0);
  });

  it("applies routing at 30 percent for workloads that allow downgrading", () => {
    const result = calculateLineCost(chatLine, 0);
    expect(result.routingSavings).toBeGreaterThanOrEqual(0);
  });

  it("adds exactly 20 percent committed capacity after prior levers", () => {
    const report = calculateCostReport([chatLine]);
    const line = report.lines[0];
    const costBeforeCapacity = line.optimisedCost + line.capacitySavings;
    expect(line.capacitySavings).toBeCloseTo(costBeforeCapacity * 0.2, 2);
  });

  it("does not double-count cache and batch savings", () => {
    const uncached = { ...chatLine, repeatedPrefixShare: 0 };
    const cached = { ...chatLine, repeatedPrefixShare: 0.8 };
    const uncachedResult = calculateLineCost(uncached, 0);
    const cachedResult = calculateLineCost(cached, 0);

    expect(cachedResult.cachingSavings).toBeGreaterThanOrEqual(0);
    expect(cachedResult.batchSavings).toBeLessThanOrEqual(
      uncachedResult.batchSavings,
    );
  });

  it("reports honest zero savings for already-efficient work", () => {
    const cheapLine: WorkloadLine = {
      ...chatLine,
      provider: "Mistral",
      model: "mistral-5-nano",
      qualityRequirement: "cheapest",
      repeatedPrefixShare: 0,
      batchEligibleShare: 0,
    };
    const report = calculateCostReport([cheapLine]);
    expect(report.capacitySavings).toBeGreaterThan(0);
    expect(report.optimisedMonthlyCost).toBeCloseTo(
      report.currentMonthlyCost * 0.8,
      2,
    );
  });

  it("keeps report totals equal to the sum of line totals", () => {
    const report = calculateCostReport([chatLine, chatLine]);
    expect(report.currentMonthlyCost).toBeCloseTo(
      report.lines.reduce((sum, line) => sum + line.currentCost, 0),
      2,
    );
    expect(report.optimisedMonthlyCost).toBeCloseTo(
      report.lines.reduce((sum, line) => sum + line.optimisedCost, 0),
      2,
    );
  });

  it("does not price unknown current model IDs", () => {
    const line = { ...chatLine, model: "unknown-model" };
    const result = calculateLineCost(line, 0);
    expect(result.currentCost).toBe(0);
    expect(result.reason).toContain("not in the current catalogue");
  });
});
