# Plain-English Intake Prompts

## Purpose

The LLM is used only to convert plain-English workload descriptions into structured workload lines. It does not calculate costs, choose prices, rank models, or produce savings. All cost and recommendation decisions remain deterministic in the application code.

## Server system prompt

```text
Return only schema-valid JSON. Do not calculate or include cost estimates.
```

## Server user prompt

```text
You convert a plain-English LLM workload description into structured workload lines.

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
{USER_DESCRIPTION}
```

## Output schema

```typescript
const intakeResponseSchema = z.object({
  lines: z
    .array(
      z.object({
        provider: z.enum([
          "OpenAI",
          "Anthropic",
          "Google Gemini",
          "Mistral",
          "DeepSeek",
          "Groq",
          "Together",
        ]),
        model: z.string().trim().min(1).max(100),
        requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
        averageInputTokens: z.number().int().min(0).max(1_000_000),
        averageOutputTokens: z.number().int().min(0).max(1_000_000),
        taskType: z.enum([
          "chat",
          "classification",
          "summarisation",
          "code",
          "rag",
          "agents",
        ]),
        qualityRequirement: z.enum([
          "must-stay-frontier",
          "good-enough",
          "cheapest",
        ]),
        repeatedPrefixShare: z.number().min(0).max(1),
        batchEligibleShare: z.number().min(0).max(1),
        inferredFields: z
          .array(
            z.enum([
              "provider",
              "model",
              "requestsPerMonth",
              "averageInputTokens",
              "averageOutputTokens",
              "taskType",
              "qualityRequirement",
              "repeatedPrefixShare",
              "batchEligibleShare",
            ]),
          )
          .optional(),
      }),
    )
    .min(1)
    .max(20),
});
```

The implementation is in [lib/validation/workload.ts](lib/validation/workload.ts), and malformed provider responses are parsed by [lib/validation/intake.ts](lib/validation/intake.ts).

## Why this prompt is structured this way

- A zero-temperature request makes the extraction format more repeatable.
- A strict JSON Schema response format constrains the returned structure instead of relying on prompt wording alone.
- The schema lists enum values so provider, task, and quality labels remain controlled.
- Numeric limits prevent extreme or nonsensical values.
- `inferredFields` lets the UI show exactly which values need review.
- The prompt forbids cost math because a language model is not responsible for arithmetic or savings recommendations.
- The server sends a short, complete description and requests up to 4,096 output tokens to allow a bounded response containing as many as 20 workload lines.

## Validation and fallback behavior

1. The server validates the description length between 10 and 2,000 characters.
2. The route limits each IP to 10 extraction requests per minute.
3. The route uses an eight-second provider timeout.
4. The provider response is stripped of optional Markdown fences and parsed with `JSON.parse`.
5. Zod validates every field and line limit.
6. Model IDs are checked against the model catalogue.
7. The provider/model pair must match; unknown Groq entries fall back to manual selection.
8. Invalid JSON, invalid schema, provider failure, timeout, missing configuration, or missing model/provider credentials return a clear manual-entry fallback.

The UI keeps the manual workload editor available in every fallback state.

## Cost safety

- `LLM_PROVIDER_API_KEY` is server-only.
- `LLM_DAILY_SPEND_CAP_USD` defaults to 5.
- The server atomically reserves estimated token spend against a global daily cap and also uses a persistent IP-level request limit.
- Provider billing has the final hard stop: configure a provider-side daily or monthly spending limit before deployment.
- The route requests at most 4,096 output tokens per call.
- The model call is bounded by an eight-second timeout.
- Input-token estimation uses twice the prompt character count; configured input/output rates default to $5/$15 per million tokens. Returned prompt/completion usage settles a reservation to reported token counts; without usage data, the conservative full reservation remains charged. The global budget is stored by day in Supabase. The final cost guarantee depends on provider billing controls in the provider console; the server-side estimate is an application guard, not a replacement for provider billing limits.

## What was tried

An earlier version allowed free-form text output and relied on string parsing. It was replaced because it could produce partial JSON, unknown enum labels, arbitrary numeric values, and extra text. JSON mode plus Zod validation and catalogue checks fixed the failure class.
