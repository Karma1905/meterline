import { intakeResponseSchema, type IntakeResponse } from "./workload";

export function parseIntakeJson(rawText: string): IntakeResponse {
  let parsed: unknown;

  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("The model returned invalid JSON.");
  }

  const result = intakeResponseSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error("The model returned data that failed schema validation.");
  }

  return result.data;
}
