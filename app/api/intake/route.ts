import { NextRequest, NextResponse } from "next/server";
import { getModelById } from "@/lib/models/catalogue";
import { parseIntakeJson } from "@/lib/validation/intake";
import { plainEnglishIntakeSchema } from "@/lib/validation/workload";

const rateLimitWindow = new Map<string, { count: number; expiresAt: number }>();
const dailyBudget = new Map<string, { date: string; estimatedUsd: number }>();

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const current = rateLimitWindow.get(ip);
  if (!current || current.expiresAt <= now) {
    rateLimitWindow.set(ip, { count: 1, expiresAt: now + 60_000 });
    return false;
  }
  if (current.count >= 10) return true;
  current.count += 1;
  return false;
}

function isDailyBudgetHit(ip: string): boolean {
  const today = new Date().toISOString().slice(0, 10);
  const cap = Number(process.env.LLM_DAILY_SPEND_CAP_USD ?? 5);
  const current = dailyBudget.get(ip);
  if (!current || current.date !== today) {
    dailyBudget.set(ip, { date: today, estimatedUsd: 0 });
  }
  const budget = dailyBudget.get(ip)!;
  if (budget.estimatedUsd >= cap) return true;
  budget.estimatedUsd += 0.02;
  return false;
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many intake requests. Wait one minute and try again." },
      { status: 429 },
    );
  }
  if (isDailyBudgetHit(ip)) {
    return NextResponse.json(
      {
        error:
          "The intake service has reached its daily spend cap. Manual entry is still available.",
      },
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
          max_tokens: 256,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "Return only schema-valid JSON. Do not calculate or include cost estimates.",
            },
            { role: "user", content: prompt },
          ],
        }),
        signal: AbortSignal.timeout(8_000),
      },
    );

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            "The AI provider timed out or failed. Your manual workload form is ready to use.",
        },
        { status: 502 },
      );
    }

    const providerResult = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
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
    const message =
      error instanceof Error ? error.message : "AI extraction failed";
    return NextResponse.json(
      { error: `AI extraction failed. ${message} Manual entry is available.` },
      { status: 502 },
    );
  }
}
