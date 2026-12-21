# Pricing Sources

Checked: 2026-12-18

All prices below are USD per 1 million tokens unless marked otherwise. Prices are a versioned snapshot used for reproducible estimates. Users should re-check provider pages before production use because provider rates can change.

## OpenAI

- GPT-6.3 Astra: input $8.00 / output $40.00 / cached input $0.40 — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6.2 Sol: input $2.00 / output $10.00 / cached input $0.10 — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6 Luna: input $0.10 / output $0.50 / cached input $0.01 — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Batch pricing: 50% of standard on the catalogue snapshot for supported models — https://developers.openai.com/api/docs/pricing — checked 2026-12-18

## Anthropic

- Claude Opus 5.5: input $4.00 / output $20.00 / 5-minute cache write $5.00 / cache hit $0.20 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Sonnet 5.5: input $2.00 / output $10.00 / 5-minute cache write $2.50 / cache hit $0.10 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Haiku 5.5: input $0.10 / output $0.50 for prompts up to 100,000 tokens / 5-minute cache write $0.125 / cache hit $0.01 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Batch API: 50% of standard token prices — https://platform.claude.com/docs/en/build-with-claude/batch-processing — checked 2026-12-18
- Prompt caching details: https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-18

## Google Gemini

- Gemini 4 Carbon: input $4.00 / output $20.00 / implicit cache read $0.20 — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Gemini Helium: input $1.50 / output $7.50 / implicit cache read $0.075 — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 / cache read $0.03 — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Batch API: 50% of standard token prices for supported models — https://aistudio.google.com/docs/pricing — checked 2026-12-18

## Mistral

- Mistral Large 4: $0.70 per million input tokens listed as standard / $0.07 batch — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Mistral Small 4: $0.15 per million standard tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Mistral 5 Nano: $0.105 per million standard tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18

The Mistral generalist table is presented by model without separate input/output columns in the source snapshot. The engine currently uses that standard value conservatively for both input and output where separate values are unavailable. This assumption is visible in the estimate and must be replaced when Mistral provides verified split output pricing.

## DeepSeek

- DeepSeek V4 Pro: off-peak cache miss input $0.66 / output $1.98 / cache hit $0.022 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- DeepSeek V4.1 Flash: off-peak cache miss input $0.15 / output $0.60 / cache hit $0.003 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- DeepSeek V4.1 Flash 1214: off-peak cache miss input $0.15 / output $0.60 / cache hit $0.003 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- The catalogue uses off-peak rates and explicitly does not present peak-time estimates as guaranteed savings — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18

## Together AI

- Kimi K3.1 Pro: input $2.00 / output $10.00 / cached input $0.20 — https://www.together.ai/pricing — checked 2026-12-18
- GLM-5.3: input $1.26 / output $3.96 / cached input $0.234 — https://www.together.ai/pricing — checked 2026-12-18
- DeepSeek V4.1 Flash 1214: input $0.24 / output $0.96 / cached input $0.0048 — https://www.together.ai/pricing — checked 2026-12-18

## Cross-provider benchmark reference

- Artificial Analysis model and benchmark index: https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index — checked 2026-12-18

## Catalogue assumptions

- Prices are snapshot data, not live quotes.
- US/global standard routes are assumed unless the provider page explicitly says otherwise.
- Batch and cache fields remain provider-specific.
- Missing provider cache or batch pricing is left null rather than invented.
- Committed capacity is always a flat 20% Meterline estimate applied after cache, batch, routing, and downgrade logic. It is not a provider price.

## Cache-write calculation assumption

The engine charges one cache write per distinct routed model and repeated prefix per month, treating that as one cache lifetime because the workload form has no cache-lifetime or distinct-prefix count field. Cache reads scale with request volume. This is a simplifying estimate, not a provider billing guarantee; actual prompt caching lifetimes, minimum eligible prefix sizes, and write semantics vary. See the cache lifetime description in [the cost engine](lib/cost-engine/engine.ts).
