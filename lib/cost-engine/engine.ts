import {
  getModelById,
  getModelsByTier,
  MODEL_CATALOGUE,
  type ModelCatalogueEntry,
} from "../models/catalogue";
import type { WorkloadLine } from "../validation/workload";
import { getModelTierForTask } from "../models/task-tiers";

export interface ModelOption {
  model: ModelCatalogueEntry;
  monthlyCost: number;
  qualityTier: ModelCatalogueEntry["tier"];
  tradeOff: string;
}

export interface LineCostResult {
  lineIndex: number;
  currentModel: string;
  currentCost: number;
  recommendedModel: string;
  recommendedCost: number;
  downgradeSavings: number;
  cachingSavings: number;
  batchSavings: number;
  routingSavings: number;
  capacitySavings: number;
  optimisedCost: number;
  monthlySavings: number;
  stages: {
    baseline: number;
    afterDowngrade: number;
    afterRouting: number;
    afterCaching: number;
    afterBatch: number;
    final: number;
  };
  reason: string;
  topOptions: ModelOption[];
}

export interface CostReport {
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  lines: LineCostResult[];
  downgradeSavings: number;
  cachingSavings: number;
  batchSavings: number;
  routingSavings: number;
  capacitySavings: number;
  assumptions: {
    routingSplit: string;
    capacityDiscount: number;
  };
}

const ROUTING_EASY_SHARE = 0.3;
const CAPACITY_DISCOUNT = 0.2;

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateStandardCost(
  line: WorkloadLine,
  model: ModelCatalogueEntry,
): number {
  const inputCost =
    (line.averageInputTokens *
      model.price.inputPerMillion *
      line.requestsPerMonth) /
    1_000_000;
  const outputCost =
    (line.averageOutputTokens *
      model.price.outputPerMillion *
      line.requestsPerMonth) /
    1_000_000;
  return roundCurrency(inputCost + outputCost);
}

function allowedTiers(line: WorkloadLine): ModelCatalogueEntry["tier"][] {
  const taskAllowed = new Set(
    MODEL_CATALOGUE.map((model) => getModelTierForTask(model, line.taskType))
      .filter((tier): tier is ModelCatalogueEntry["tier"] => Boolean(tier)),
  );
  if (line.qualityRequirement === "must-stay-frontier") {
    return taskAllowed.has("frontier") ? ["frontier"] : [];
  }
  if (line.qualityRequirement === "good-enough") {
    return ["frontier", "mid-tier"].filter((tier) => taskAllowed.has(tier as ModelCatalogueEntry["tier"])) as ModelCatalogueEntry["tier"][];
  }
  return ["frontier", "mid-tier", "small"].filter((tier) => taskAllowed.has(tier as ModelCatalogueEntry["tier"])) as ModelCatalogueEntry["tier"][];
}

function allowedModels(line: WorkloadLine): ModelCatalogueEntry[] {
  const tiers = allowedTiers(line);
  return MODEL_CATALOGUE.filter((model) => {
    const taskTier = getModelTierForTask(model, line.taskType);
    return taskTier !== undefined && tiers.includes(taskTier);
  });
}

export function getCheapestQualifyingModel(
  line: WorkloadLine,
): ModelCatalogueEntry | undefined {
  return allowedModels(line)
    .map((model) => ({ model, cost: calculateStandardCost(line, model) }))
    .sort((left, right) => left.cost - right.cost)[0]?.model;
}

function tradeOff(model: ModelCatalogueEntry): string {
  if (model.tier === "frontier") return "Highest confidence; highest cost.";
  if (model.tier === "mid-tier")
    return "Lower cost; evaluate task-specific quality.";
  return "Lowest cost; best for straightforward, easy traffic.";
}

export function calculateCacheSavingsForSegment(
  line: WorkloadLine,
  model: ModelCatalogueEntry,
  requestShare: number,
  chargeCacheWrite: boolean,
): number {
  const price = model.price;
  if (!price.cacheReadPerMillion) return 0;
  const repeatedTokens = line.averageInputTokens * line.repeatedPrefixShare;
  const repeatedStandard = repeatedTokens * line.requestsPerMonth * requestShare * price.inputPerMillion / 1_000_000;
  const cacheReads = repeatedTokens * line.requestsPerMonth * requestShare * price.cacheReadPerMillion / 1_000_000;
  // Model one cache write per distinct routed model/prefix for the monthly period.
  const cacheWrite = chargeCacheWrite && price.cacheWritePerMillion
    ? repeatedTokens * price.cacheWritePerMillion / 1_000_000
    : 0;
  return roundCurrency(Math.max(0, repeatedStandard - cacheReads - cacheWrite));
}

export function calculateBatchSavingsForSegment(
  line: WorkloadLine,
  model: ModelCatalogueEntry,
  requestShare: number,
): number {
  const price = model.price;
  if (!price.batchInputPerMillion || !price.batchOutputPerMillion) return 0;
  const eligibleRequests = line.requestsPerMonth * line.batchEligibleShare * requestShare;
  const uncachedInputTokens = line.averageInputTokens * (1 - line.repeatedPrefixShare);
  const inputSavings = uncachedInputTokens * eligibleRequests * (price.inputPerMillion - price.batchInputPerMillion) / 1_000_000;
  const outputSavings = line.averageOutputTokens * eligibleRequests * (price.outputPerMillion - price.batchOutputPerMillion) / 1_000_000;
  return roundCurrency(Math.max(0, inputSavings + outputSavings));
}

export function calculateLineCost(
  line: WorkloadLine,
  lineIndex: number,
): LineCostResult {
  const currentModel = getModelById(line.model);
  const currentCost = currentModel ? calculateStandardCost(line, currentModel) : 0;
  const candidate = getCheapestQualifyingModel(line);
  const candidateCost = candidate ? calculateStandardCost(line, candidate) : currentCost;
  // Keep the current model when the cheapest quality-eligible option costs more.
  const recommended = currentModel && candidate && candidateCost <= currentCost
    ? candidate
    : currentModel;
  const recommendedCost = recommended ? calculateStandardCost(line, recommended) : currentCost;
  const baseline = currentCost;
  const afterDowngrade = currentModel && recommended
    ? Math.min(baseline, calculateStandardCost(line, recommended))
    : baseline;
  const downgradeSavings = roundCurrency(baseline - afterDowngrade);

  // Routing is deliberately allowed even for must-stay-frontier lines: only the
  // configured easy share uses the small model; retained traffic keeps the selected model.
  const routingTarget = recommended
    ? getModelsByTier("small")
        .filter((model) => getModelTierForTask(model, line.taskType) === "small")
        .sort((left, right) => calculateStandardCost(line, left) - calculateStandardCost(line, right))[0]
    : undefined;
  const routedSegments = routingTarget && recommended && routingTarget.id !== recommended.id
    ? [
        { model: recommended, requestShare: 1 - ROUTING_EASY_SHARE },
        { model: routingTarget, requestShare: ROUTING_EASY_SHARE },
      ]
    : recommended ? [{ model: recommended, requestShare: 1 }] : [];
  const afterRouting = roundCurrency(Math.max(0, routedSegments.reduce(
    (total, segment) => total + calculateStandardCost(line, segment.model) * segment.requestShare,
    0,
  )));
  const routingSavings = roundCurrency(afterDowngrade - afterRouting);

  let cacheSavingsRaw = 0;
  const cachedModels = new Set<string>();
  for (const segment of routedSegments) {
    // Assumption: one cache write per distinct model and repeated prefix per month,
    // representing one cache lifetime; write cost is not multiplied by request count.
    const chargeCacheWrite = !cachedModels.has(segment.model.id);
    cachedModels.add(segment.model.id);
    cacheSavingsRaw += calculateCacheSavingsForSegment(
      line,
      segment.model,
      segment.requestShare,
      chargeCacheWrite,
    );
  }
  const cachingSavings = roundCurrency(Math.min(afterRouting, cacheSavingsRaw));
  const afterCaching = roundCurrency(afterRouting - cachingSavings);

  let batchSavingsRaw = 0;
  for (const segment of routedSegments) {
    batchSavingsRaw += calculateBatchSavingsForSegment(
      line,
      segment.model,
      segment.requestShare,
    );
  }
  const batchSavings = roundCurrency(Math.min(afterCaching, Math.max(0, batchSavingsRaw)));
  const afterBatch = roundCurrency(afterCaching - batchSavings);
  const capacitySavings = roundCurrency(afterBatch * CAPACITY_DISCOUNT);
  const optimisedCost = roundCurrency(afterBatch - capacitySavings);
  const monthlySavings = roundCurrency(baseline - optimisedCost);

  const reason = !currentModel
    ? `The model ID is not in the current catalogue, so no live savings are estimated.`
    : candidate && candidateCost > currentCost
      ? `The cheapest quality-eligible model costs more than the current model, so the current model is retained.`
    : monthlySavings === 0
      ? `This setup is already close to the cheapest qualifying option; no real savings were invented.`
      : recommended?.id === line.model
        ? `Prompt caching, batch, routing, or capacity can reduce cost while retaining the current model.`
        : `Downgrading from ${currentModel.name} to ${recommended?.name ?? line.model} meets the selected quality tier at lower list cost.`;

  const topOptions: ModelOption[] = allowedModels(line)
    .map((model) => ({
      model,
      monthlyCost: calculateStandardCost(line, model),
      qualityTier: model.tier,
      tradeOff: model.pricingNote
        ? `${tradeOff(model)} ${model.pricingNote}`
        : tradeOff(model),
    }))
    .sort((left, right) => left.monthlyCost - right.monthlyCost)
    .slice(0, 3);

  return {
    lineIndex,
    currentModel: currentModel?.name ?? line.model,
    currentCost,
    recommendedModel: recommended?.name ?? line.model,
    recommendedCost,
    downgradeSavings,
    cachingSavings,
    batchSavings,
    routingSavings,
    capacitySavings,
    optimisedCost,
    monthlySavings,
    stages: {
      baseline,
      afterDowngrade,
      afterRouting,
      afterCaching,
      afterBatch,
      final: optimisedCost,
    },
    reason,
    topOptions,
  };
}

export function calculateCostReport(lines: WorkloadLine[]): CostReport {
  const lineResults = lines.map((line, index) =>
    calculateLineCost(line, index),
  );
  const sum = (
    field: keyof Pick<
      LineCostResult,
      | "currentCost"
      | "downgradeSavings"
      | "cachingSavings"
      | "batchSavings"
      | "routingSavings"
      | "capacitySavings"
      | "optimisedCost"
      | "monthlySavings"
    >,
  ) =>
    roundCurrency(lineResults.reduce((total, line) => total + line[field], 0));

  const currentMonthlyCost = sum("currentCost");
  const optimisedMonthlyCost = sum("optimisedCost");
  const monthlySavings = roundCurrency(
    Math.max(0, currentMonthlyCost - optimisedMonthlyCost),
  );

  return {
    currentMonthlyCost,
    optimisedMonthlyCost,
    monthlySavings,
    annualSavings: roundCurrency(monthlySavings * 12),
    lines: lineResults,
    downgradeSavings: sum("downgradeSavings"),
    cachingSavings: sum("cachingSavings"),
    batchSavings: sum("batchSavings"),
    routingSavings: sum("routingSavings"),
    capacitySavings: sum("capacitySavings"),
    assumptions: {
      routingSplit: `${ROUTING_EASY_SHARE * 100}% easy traffic is routed to the cheapest task-eligible small model when available; ${100 - ROUTING_EASY_SHARE * 100}% remains on the selected model.`,
      capacityDiscount: CAPACITY_DISCOUNT,
    },
  };
}
