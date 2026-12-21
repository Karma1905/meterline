import { getSupabaseAdmin } from "./supabase";

function getClient() {
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new Error("Persistent abuse protection is unavailable.");
  return supabase;
}

export async function consumeRateLimit(
  key: string,
  windowSeconds: number,
  maxRequests: number,
): Promise<boolean> {
  const { data, error } = await getClient().rpc("meterline_consume_rate_limit", {
    p_key: key,
    p_window_seconds: windowSeconds,
    p_max_requests: maxRequests,
  });
  if (error) throw new Error(error.message);
  return data === true;
}

export async function reserveDailyLlmBudget(
  estimatedUsd: number,
  capUsd: number,
): Promise<boolean> {
  const { data, error } = await getClient().rpc("meterline_reserve_llm_budget", {
    p_budget_day: new Date().toISOString().slice(0, 10),
    p_estimated_usd: estimatedUsd,
    p_cap_usd: capUsd,
  });
  if (error) throw new Error(error.message);
  return data === true;
}

export async function adjustDailyLlmBudget(deltaUsd: number): Promise<void> {
  const { error } = await getClient().rpc("meterline_adjust_llm_budget", {
    p_budget_day: new Date().toISOString().slice(0, 10),
    p_delta_usd: deltaUsd,
  });
  if (error) throw new Error(error.message);
}
