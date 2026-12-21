import { NextRequest, NextResponse } from "next/server";
import { getModelById } from "@/lib/models/catalogue";
import { parseIntakeJson } from "@/lib/validation/intake";
import { plainEnglishIntakeSchema } from "@/lib/validation/workload";
import {
  adjustDailyLlmBudget,
  consumeRateLimit,
  reserveDailyLlmBudget,
} from "@/lib/storage/abuse";

const MAX_INTAKE_OUTPUT_TOKENS = 4096;

const intakeJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    lines: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          provider: {
            type: "string",
            enum: ["OpenAI", "Anthropic", "Google Gemini", "Mistral", "DeepSeek", "Groq", "Together"],
          },
          model: { type: "string" },
          requestsPerMonth: { type: "integer" },
          averageInputTokens: { type: "integer" },
          averageOutputTokens: { type: "integer" },
          taskType: {
            type: "string",
            enum: ["chat", "classification", "summarisation", "code", "rag", "agents"],
          },
          qualityRequirement: {
            type: "string",
            enum: ["must-stay-frontier", "good-enough", "cheapest"],
          },
          repeatedPrefixShare: { type: "number" },
          batchEligibleShare: { type: "number" },
          inferredFields: {
            type: "array",
            items: {
              type: "string",
              enum: [
                "provider",
                "model",
                "requestsPerMonth",
                "averageInputTokens",
                "averageOutputTokens",
                "taskType",
                "qualityRequirement",
                "repeatedPrefixShare",
                "batchEligibleShare",
              ],
            },
          },
        },
        required: [
          "provider",
          "model",
          "requestsPerMonth",
          "averageInputTokens",
          "averageOutputTokens",
          "taskType",
          "qualityRequirement",
          "repeatedPrefixShare",
          "batchEligibleShare",
          "inferredFields",
        ],
      },
    },
  },
  required: ["lines"],
} as const;

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  try {
    if (!(await consumeRateLimit(`intake:${ip}`, 60, 10))) {
      return NextResponse.json(
        { error: "Too many intake requests. Wait one minute and try again." },
        { status: 429 },
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Intake protection is unavailable. Manual entry is still available." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);
  const input = plainEnglishIntakeSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json(
      {
        error: "Enter a workload description between 10 and 2,000 characters.",
      },
      { status: 400 },
    );
  }

  const apiKey = process.env.LLM_PROVIDER_API_KEY;
  const baseUrl = process.env.LLM_PROVIDER_BASE_URL;
  const model = process.env.LLM_MODEL;
  if (!apiKey || !baseUrl || !model) {
    return NextResponse.json(
      {
        error:
          "AI intake is not configured. Your manual workload form is ready to use.",
      },
      { status: 503 },
    );
  }

  const prompt = `You convert a plain-English LLM workload description into structured workload lines.

Return only valid JSON with this shape:
{"lines":[{"provider":"OpenAI|Anthropic|Google Gemini|Mistral|DeepSeek|Groq|Together","model":"model ID from the supplied description or use a known catalogue ID","requestsPerMonth":40000,"averageInputTokens":1800,"averageOutputTokens":220,"taskType":"chat|classification|summarisation|code|rag|agents","qualityRequirement":"must-stay-frontier|good-enough|cheapest","repeatedPrefixShare":0.6,"batchEligibleShare":0,"inferredFields":["model","requestsPerMonth"]}]}

Rules:
- Use 0 to 1 for repeatedPrefixShare and batchEligibleShare.
- Infer missing numeric values conservatively and list every inferred field name in inferredFields.
- Never calculate cost or savings.
- Return at least one line and at most 20 lines.
- If a provider/model is not supplied, infer OpenAI and its closest safe model ID.
- Return no Markdown, explanations, or additional keys.

Description:
${input.data.description}`;

  const inputPrice = Number(process.env.LLM_INPUT_COST_PER_MILLION_USD ?? 5);
  const outputPrice = Number(process.env.LLM_OUTPUT_COST_PER_MILLION_USD ?? 15);
  const cap = Number(process.env.LLM_DAILY_SPEND_CAP_USD ?? 5);
  const estimatedInputTokens = Math.ceil(prompt.length * 2);
  const reservedUsd = (estimatedInputTokens * inputPrice + MAX_INTAKE_OUTPUT_TOKENS * outputPrice) / 1_000_000;
  try {
    if (!(await reserveDailyLlmBudget(reservedUsd, cap))) {
      return NextResponse.json(
        {
          error:
            "The intake service has reached its global daily spend cap. Manual entry is still available.",
        },
        { status: 503 },
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Intake spend protection is unavailable. Manual entry is still available." },
      { status: 503 },
    );
  }
  let reserved = true;

  try {
    const response = await fetch(
      `${baseUrl.replace(/\/$/, "")}/chat/completions`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0,
          max_completion_tokens: MAX_INTAKE_OUTPUT_TOKENS,
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "workload_intake",
              strict: true,
              schema: intakeJsonSchema,
            },
          },
          messages: [
            {
              role: "system",
              content:
                "Return only schema-valid JSON. Do not calculate or include cost estimates.",
            },
            { role: "user", content: prompt },
          ],
        }),
        signal: AbortSignal.timeout(30_000),
      },
    );

    if (!response.ok) {
      const providerError = (await response.text()).slice(0, 500);
      await adjustDailyLlmBudget(-reservedUsd);
      reserved = false;
      return NextResponse.json(
        {
          error: process.env.NODE_ENV === "development"
            ? `AI provider returned HTTP ${response.status}: ${providerError || "no error details"}`
            : "The AI provider timed out or failed. Your manual workload form is ready to use.",
        },
        { status: 502 },
      );
    }

    const providerResult = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    if (providerResult.usage && reserved) {
      const actualUsd = (
        (providerResult.usage.prompt_tokens ?? estimatedInputTokens) * inputPrice +
        (providerResult.usage.completion_tokens ?? MAX_INTAKE_OUTPUT_TOKENS) * outputPrice
      ) / 1_000_000;
      await adjustDailyLlmBudget(actualUsd - reservedUsd);
      reserved = false;
    } else if (providerResult.usage) {
      reserved = false;
    }
    const content = providerResult.choices?.[0]?.message?.content;
    if (!content) throw new Error("Missing provider content");

    const stripped = content
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "");
    const parsed = parseIntakeJson(stripped);

    for (const line of parsed.lines) {
      const modelEntry = getModelById(line.model);
      if (modelEntry && modelEntry.provider !== line.provider) {
        throw new Error("The provider and model do not match.");
      }
      if (line.provider === "Groq") {
        throw new Error(
          "Groq models must be selected manually until catalogue entries are available.",
        );
      }
    }

    return NextResponse.json(parsed);
  } catch (error) {
    if (reserved) await adjustDailyLlmBudget(-reservedUsd).catch(() => undefined);
    const message =
      error instanceof Error ? error.message : "AI extraction failed";
    return NextResponse.json(
      { error: `AI extraction failed. ${message} Manual entry is available.` },
      { status: 502 },
    );
  }
}
