# Pricing Sources

Checked: 2026-12-21

All prices below are USD per 1 million tokens unless marked otherwise. Prices are a versioned snapshot used for reproducible estimates. Users should re-check provider pages before production use because provider rates can change.

## OpenAI

- GPT-6.3 Astra: input $8.00 / output $40.00 / cached input $0.40 / 30-minute cache write $10.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6.2 Sol: input $2.00 / output $10.00 / cached input $0.10 / 30-minute cache write $2.50 — https://developers.openai.com/api/docs/pricing — checked 2026-12-21. The cached-input rate is $0.10/M for the standard short-context rate shown by the source.
- GPT-6 Luna: input $0.10 / output $0.50 / cached input $0.01 / 30-minute cache write $0.125 — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Batch pricing: 50% of standard on the catalogue snapshot for supported models — https://developers.openai.com/api/docs/pricing — checked 2026-12-18

## Anthropic

- Claude Opus 5.5: input $4.00 / output $20.00 / 5-minute cache write $5.00 / cache hit $0.20 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Sonnet 5.5: input $2.00 / output $10.00 / 5-minute cache write $2.50 / cache hit $0.10 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Haiku 5.5: input $0.10 / output $0.50 for prompts up to 100,000 tokens / 5-minute cache write $0.125 / cache hit $0.01 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Batch API: 50% of standard token prices — https://platform.claude.com/docs/en/build-with-claude/batch-processing — checked 2026-12-18
- Prompt caching details: https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-18

## Google Gemini

- Gemini 4 Carbon (`gemini-4-carbon`): standard input $4.00 / output $20.00 / implicit cache read $0.20; batch input $2.00 / output $10.00 / implicit cache read $0.10 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-21.
- Gemini Helium (`gemini-helium`): standard input $1.50 / output $7.50 / implicit cache read $0.075; batch input $0.75 / output $3.75 / implicit cache read $0.0375 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-21.
- Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`): standard input $0.30 / output $2.50 / context cache read $0.03; batch input $0.15 / output $1.25 / cache read $0.015 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-21. Google also lists a separate $1.00 per million tokens per hour cache storage charge; the catalogue does not model storage duration.
- Gemini Carbon and Helium support implicit caching only. Flash-Lite has context caching with an hourly storage charge. The catalogue models token rates only and excludes Google Search/Maps grounding charges.

## Mistral

- Mistral Large 4: input $0.70 / cached input $0.07 / output $2.10 — https://docs.mistral.ai/inference/pricing — checked 2026-12-21
- Mistral Small 4: input $0.15 / output $0.60 — https://docs.mistral.ai/inference/pricing — checked 2026-12-21
- Mistral 5 Nano: input $0.105 / cached input $0.0125 / output $0.30 — https://docs.mistral.ai/inference/pricing — checked 2026-12-21

Mistral's current official generalist pricing table gives separate input, cached-input, and output columns. The catalogue uses those published values; Mistral output rates are not estimated from input rates. The earlier Mistral Large 4 `$0.07 batch` entry was a misread of the cached-input column and has been removed from batch pricing.

## DeepSeek

- DeepSeek V4 Pro: off-peak cache miss input $0.66 / output $1.98 / cache hit $0.022 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-21
- DeepSeek V4.1 Flash: off-peak cache miss input $0.15 / output $0.60 / cache hit $0.003 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-21; the catalogue model ID is a legacy alias.
- DeepSeek V4.1 Flash 1214: off-peak cache miss input $0.15 / output $0.60 / cache hit $0.003 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-21
- The catalogue uses off-peak rates and explicitly does not present peak-time estimates as guaranteed savings — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-21
- DeepSeek's official token pricing page does not publish batch token rates for these models. The catalogue's earlier inferred 50%-batch fields were removed; no DeepSeek batch savings are calculated.

## Together AI

- Kimi K3.1 Pro: input $2.00 / output $10.00 / cached input $0.20 — https://www.together.ai/pricing — checked 2026-12-21
- GLM-5.3: input $1.26 / output $3.96 / cached input $0.234 — https://www.together.ai/pricing — checked 2026-12-21
- DeepSeek V4.1 Flash 1214: input $0.24 / output $0.96 / cached input $0.0048 — https://www.together.ai/pricing — checked 2026-12-21

## Cross-provider benchmark reference

- Artificial Analysis model and benchmark index: https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index — checked 2026-12-18

## Catalogue assumptions

- Prices are snapshot data, not live quotes.
- Google model IDs and standard/batch token prices are checked against the official pricing page above. Prices remain a dated snapshot; re-check the page before production use.
- US/global standard routes are assumed unless the provider page explicitly says otherwise.
- Batch and cache fields remain provider-specific.
- Missing provider cache or batch pricing is left null rather than invented.
- Committed capacity is always a flat 20% Meterline estimate applied after cache, batch, routing, and downgrade logic. It is not a provider price.

## Cache-write calculation assumption

The engine charges one cache write per distinct routed model and repeated prefix per month, treating that as one cache lifetime because the workload form has no cache-lifetime or distinct-prefix count field. Cache reads scale with request volume. This is a simplifying estimate, not a provider billing guarantee; actual prompt caching lifetimes, minimum eligible prefix sizes, and write semantics vary. See the cache lifetime description in [the cost engine](lib/cost-engine/engine.ts).
