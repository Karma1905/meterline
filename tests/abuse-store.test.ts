import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../lib/storage/supabase", () => ({
  getSupabaseAdmin: vi.fn(),
}));

import { getSupabaseAdmin } from "../lib/storage/supabase";
import {
  adjustDailyLlmBudget,
  consumeRateLimit,
  reserveDailyLlmBudget,
} from "../lib/storage/abuse";

const rpc = vi.fn();

describe("persistent abuse protection store", () => {
  beforeEach(() => {
    rpc.mockReset();
    rpc.mockResolvedValue({ data: true, error: null });
    vi.mocked(getSupabaseAdmin).mockReturnValue({ rpc } as never);
  });

  it("calls the persistent per-IP rate-limit RPC with the route window", async () => {
    await expect(consumeRateLimit("intake:192.0.2.1", 60, 10)).resolves.toBe(true);
    expect(rpc).toHaveBeenCalledWith("meterline_consume_rate_limit", {
      p_key: "intake:192.0.2.1",
      p_window_seconds: 60,
      p_max_requests: 10,
    });
  });

  it("returns a rejected global budget reservation", async () => {
    rpc.mockResolvedValueOnce({ data: false, error: null });
    await expect(reserveDailyLlmBudget(0.2, 5)).resolves.toBe(false);
    expect(rpc).toHaveBeenCalledWith("meterline_reserve_llm_budget", {
      p_budget_day: expect.any(String),
      p_estimated_usd: 0.2,
      p_cap_usd: 5,
    });
  });

  it("settles a reservation through the shared budget RPC", async () => {
    await expect(adjustDailyLlmBudget(-0.01)).resolves.toBeUndefined();
    expect(rpc).toHaveBeenCalledWith("meterline_adjust_llm_budget", {
      p_budget_day: expect.any(String),
      p_delta_usd: -0.01,
    });
  });

  it("fails closed when Supabase protection is not configured", async () => {
    vi.mocked(getSupabaseAdmin).mockReturnValue(null);
    await expect(consumeRateLimit("reports:192.0.2.1", 600, 5)).rejects.toThrow(
      "Persistent abuse protection is unavailable.",
    );
  });
});
