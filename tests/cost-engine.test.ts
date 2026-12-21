import { describe, expect, it } from "vitest";
import {
  calculateCostReport,
  calculateCacheSavingsForSegment,
  calculateBatchSavingsForSegment,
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
    expect(result.cachingSavings).toBe(20.49);
  });

  it("charges a cache write once per assumed cache lifetime, not per request", () => {
    const line = { ...chatLine, repeatedPrefixShare: 0.6 };
    const opus = getModelById("claude-opus-5-5")!;
    expect(calculateCacheSavingsForSegment(line, opus, 1, true)).toBe(164.15);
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
    const model = getModelById("claude-opus-5-5")!;
    expect(calculateBatchSavingsForSegment(line, model, 1)).toBe(232);
    expect(calculateBatchSavingsForSegment({ ...line, batchEligibleShare: 0.25 }, model, 1)).toBe(58);
  });

  it("applies the exact 30 percent routing reduction before later levers", () => {
    const result = calculateLineCost(chatLine, 0);
    expect(result.routingSavings).toBe(1.76);
  });

  it("routes only the easy share while retaining the frontier recommendation", () => {
    const result = calculateLineCost({
      ...chatLine,
      qualityRequirement: "must-stay-frontier",
    }, 0);
    expect(result.recommendedModel).toBe("DeepSeek V4 Pro");
    expect(result.routingSavings).toBe(16.42);
    expect(result.stages.afterRouting).toBe(48.52);
  });

  it("adds exactly 20 percent committed capacity after prior levers", () => {
    const report = calculateCostReport([chatLine]);
    const line = report.lines[0];
    const costBeforeCapacity = line.optimisedCost + line.capacitySavings;
    expect(line.capacitySavings).toBeCloseTo(costBeforeCapacity * 0.2, 2);
  });

  it("does not double-count cache and batch savings", () => {
    const uncached: WorkloadLine = {
      ...chatLine,
      model: "deepseek-v4-pro",
      qualityRequirement: "must-stay-frontier",
      repeatedPrefixShare: 0,
      batchEligibleShare: 1,
    };
    const cached = { ...uncached, repeatedPrefixShare: 0.8 };
    const deepseek = getModelById("deepseek-v4-pro")!;
    const opus = getModelById("claude-opus-5-5")!;

    const cacheSavings = calculateCacheSavingsForSegment(cached, opus, 1, true);
    const uncachedBatchSavings = calculateBatchSavingsForSegment(uncached, opus, 1);
    const cachedBatchSavings = calculateBatchSavingsForSegment(cached, opus, 1);
    expect(cacheSavings).toBe(218.87);
    expect(uncachedBatchSavings).toBe(232);
    expect(cachedBatchSavings).toBe(116.8);
    expect(cacheSavings + cachedBatchSavings).toBe(335.67);
    expect(deepseek.price.batchInputPerMillion).toBeUndefined();
  });

  it("reports capacity savings for an already-efficient model", () => {
    const cheapLine: WorkloadLine = {
      ...chatLine,
      provider: "Mistral",
      model: "mistral-5-nano",
      qualityRequirement: "cheapest",
      repeatedPrefixShare: 0,
      batchEligibleShare: 0,
    };
    const report = calculateCostReport([cheapLine]);
    expect(report.capacitySavings).toBe(2.04);
    expect(report.monthlySavings).toBe(2.04);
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
    expect(result.stages).toEqual({
      baseline: 0,
      afterDowngrade: 0,
      afterRouting: 0,
      afterCaching: 0,
      afterBatch: 0,
      final: 0,
    });
  });

  it("preserves baseline minus marginal levers equals final cost", () => {
    const result = calculateLineCost(chatLine, 0);
    const marginalSavings = result.downgradeSavings + result.routingSavings + result.cachingSavings + result.batchSavings + result.capacitySavings;
    expect(result.stages).toEqual({
      baseline: 928,
      afterDowngrade: 16.08,
      afterRouting: 14.32,
      afterCaching: 13.12,
      afterBatch: 13.12,
      final: 10.5,
    });
    expect(Number((result.stages.baseline - marginalSavings).toFixed(2))).toBe(result.stages.final);
  });

  it("keeps the current model when the quality-eligible replacement is more expensive", () => {
    const line: WorkloadLine = {
      ...chatLine,
      model: "mistral-5-nano",
      qualityRequirement: "must-stay-frontier",
      repeatedPrefixShare: 0,
      batchEligibleShare: 0,
    };
    const result = calculateLineCost(line, 0);
    expect(result.recommendedModel).toBe("Mistral 5 Nano");
    expect(result.downgradeSavings).toBe(0);
    expect(result.monthlySavings).toBe(2.04);
    expect(result.reason).toContain("costs more than the current model");
    expect(Number((result.stages.baseline - result.monthlySavings).toFixed(2))).toBe(result.stages.final);
  });
});
