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

function getRoutingTarget(line: WorkloadLine): ModelCatalogueEntry | undefined {
  if (line.qualityRequirement === "must-stay-frontier") return undefined;
  return getModelsByTier("small")
    .map((model) => ({ model, cost: calculateStandardCost(line, model) }))
    .sort((left, right) => left.cost - right.cost)[0]?.model;
}

function tradeOff(model: ModelCatalogueEntry): string {
  if (model.tier === "frontier") return "Highest confidence; highest cost.";
  if (model.tier === "mid-tier")
    return "Lower cost; evaluate task-specific quality.";
  return "Lowest cost; best for straightforward, easy traffic.";
}

export function calculateLineCost(
  line: WorkloadLine,
  lineIndex: number,
): LineCostResult {
  const currentModel = getModelById(line.model);
  const currentCost = currentModel
    ? calculateStandardCost(line, currentModel)
    : 0;
  const recommended = getCheapestQualifyingModel(line);
  const recommendedCost = recommended
    ? calculateStandardCost(line, recommended)
    : currentCost;
  const downgradeSavings = roundCurrency(
    Math.max(0, currentCost - recommendedCost),
  );

  let cachingSavings = 0;
  if (recommended) {
    const repeatedInputTokens =
      line.averageInputTokens * line.repeatedPrefixShare;
    const repeatedCost =
      (repeatedInputTokens *
        line.requestsPerMonth *
        recommended.price.inputPerMillion) /
      1_000_000;
    if (recommended.price.cacheReadPerMillion) {
      const cacheReadCost =
        (repeatedInputTokens *
          line.requestsPerMonth *
          recommended.price.cacheReadPerMillion) /
        1_000_000;
      const cacheWriteCost = recommended.price.cacheWritePerMillion
        ? (repeatedInputTokens *
            line.requestsPerMonth *
            recommended.price.cacheWritePerMillion) /
          1_000_000
        : 0;
      cachingSavings = roundCurrency(
        Math.max(0, repeatedCost - cacheReadCost - cacheWriteCost),
      );
    }
  }

  let batchSavings = 0;
  if (recommended) {
    const batchInputPrice = recommended.price.batchInputPerMillion;
    const batchOutputPrice = recommended.price.batchOutputPerMillion;
    if (batchInputPrice && batchOutputPrice) {
      const eligibleRequests = line.requestsPerMonth * line.batchEligibleShare;
      const uncachedInputTokens =
        line.averageInputTokens * (1 - line.repeatedPrefixShare);
      const standardBatchInputCost =
        (uncachedInputTokens *
          eligibleRequests *
          recommended.price.inputPerMillion) /
        1_000_000;
      const batchInputCost =
        (uncachedInputTokens * eligibleRequests * batchInputPrice) / 1_000_000;
      const standardBatchOutputCost =
        (line.averageOutputTokens *
          eligibleRequests *
          recommended.price.outputPerMillion) /
        1_000_000;
      const batchOutputCost =
        (line.averageOutputTokens * eligibleRequests * batchOutputPrice) /
        1_000_000;
      batchSavings = roundCurrency(
        Math.max(
          0,
          standardBatchInputCost +
            standardBatchOutputCost -
            batchInputCost -
            batchOutputCost,
        ),
      );
    }
  }

  const costAfterCacheAndBatch = roundCurrency(
    Math.max(0, recommendedCost - cachingSavings - batchSavings),
  );
  let routingSavings = 0;
  const routingTarget = getRoutingTarget(line);
  if (routingTarget) {
    const routeTargetCost = calculateStandardCost(line, routingTarget);
    routingSavings = roundCurrency(
      Math.max(
        0,
        ROUTING_EASY_SHARE * (costAfterCacheAndBatch - routeTargetCost),
      ),
    );
  }

  const costAfterRouting = roundCurrency(
    Math.max(0, costAfterCacheAndBatch - routingSavings),
  );
  const capacitySavings = roundCurrency(costAfterRouting * CAPACITY_DISCOUNT);
  const optimisedCost = roundCurrency(
    Math.max(0, costAfterRouting - capacitySavings),
  );
  const monthlySavings = roundCurrency(
    Math.max(0, currentCost - optimisedCost),
  );

  const reason = !currentModel
    ? `The model ID is not in the current catalogue, so no live savings are estimated.`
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
      tradeOff: tradeOff(model),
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
      routingSplit: `${ROUTING_EASY_SHARE * 100}% easy traffic is routed to the cheapest small model; ${100 - ROUTING_EASY_SHARE * 100}% remains on the recommended model.`,
      capacityDiscount: CAPACITY_DISCOUNT,
    },
  };
}
