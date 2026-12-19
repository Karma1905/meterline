# Model Quality Tiers

Checked: 2026-12-18

Quality tiers are task-aware assumptions, not universal rankings. The cost engine uses these placements to prevent a downgrade that conflicts with the user's quality requirement.

## Tier meanings

- **Frontier:** Highest-confidence choice for difficult reasoning, coding, agents, and strict quality requirements.
- **Mid-tier:** Suitable for routine chat, many summarisation jobs, extraction, RAG, and workloads that allow a controlled quality trade-off.
- **Small:** Suitable for high-volume classification, extraction, simple chat, routing, tagging, and workloads that prioritize cost.

## Placement by task type

| Task type                   | Frontier tier                                   | Mid-tier tier                                                  | Small tier                                                          |
| --------------------------- | ----------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------- |
| Chat                        | GPT-6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon | GPT-6.2 Sol, Claude Sonnet 5.5, Gemini Helium, Mistral Large 4 | GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite, Mistral 5 Nano |
| Classification / extraction | GPT-6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon | GPT-6.2 Sol, Claude Sonnet 5.5, Gemini Helium, Mistral Large 4 | GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite, Mistral 5 Nano |
| Summarisation               | GPT-6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon | GPT-6.2 Sol, Claude Sonnet 5.5, Gemini Helium, Mistral Large 4 | GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite                 |
| Code generation             | GPT-6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon | GPT-6.2 Sol, Claude Sonnet 5.5, Gemini Helium                  | GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite                 |
| RAG / Q&A                   | GPT-6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon | GPT-6.2 Sol, Claude Sonnet 5.5, Gemini Helium, Mistral Large 4 | GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite                 |
| Agentic / multi-step        | GPT-6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon | GPT-6.2 Sol, Claude Sonnet 5.5, Gemini Helium                  | GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite                 |

## Provider model placements

### OpenAI

- GPT-6.3 Astra — frontier — https://developers.openai.com/api/docs/pricing
- GPT-6.2 Sol — mid-tier — https://developers.openai.com/api/docs/pricing
- GPT-6 Luna — small — https://developers.openai.com/api/docs/pricing

### Anthropic

- Claude Opus 5.5 — frontier — https://platform.claude.com/docs/en/models/overview
- Claude Sonnet 5.5 — mid-tier — https://platform.claude.com/docs/en/models/overview
- Claude Haiku 5.5 — small — https://platform.claude.com/docs/en/models/overview

### Google Gemini

- Gemini 4 Carbon — frontier — https://ai.google.dev/gemini-api/docs/models
- Gemini Helium — mid-tier — https://ai.google.dev/gemini-api/docs/models
- Gemini 3.5 Flash-Lite — small — https://ai.google.dev/gemini-api/docs/models

### Mistral

- Mistral Large 4 — frontier — https://docs.mistral.ai/getting-started/models/models_overview
- Mistral Small 4 — mid-tier — https://docs.mistral.ai/getting-started/models/models_overview
- Mistral 5 Nano — small — https://docs.mistral.ai/getting-started/models/models_overview

### DeepSeek

- DeepSeek V4 Pro — frontier — https://api-docs.deepseek.com/quick_start/pricing
- DeepSeek V4.1 Flash — mid-tier — https://api-docs.deepseek.com/quick_start/pricing
- DeepSeek V4.1 Flash 1214 — small — https://api-docs.deepseek.com/quick_start/pricing

### Together AI hosted open weights

- Kimi K3.1 Pro — frontier — https://www.together.ai/pricing
- GLM-5.3 — mid-tier — https://www.together.ai/pricing
- DeepSeek V4.1 Flash 1214 — small — https://www.together.ai/pricing

## Public quality evidence

- Artificial Analysis Intelligence Index: https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index
- Artificial Analysis coding agent index: https://artificialanalysis.ai/agents/coding-agents
- Artificial Analysis model comparisons: https://artificialanalysis.ai/models
- Provider model documentation is used for availability and intended role; it is not treated as a guarantee of quality for every user task.

## Judgment calls

- The catalogue is intentionally conservative. A small model is never recommended for “must stay frontier.”
- “Good enough is fine” permits mid-tier or small tiers, depending on price and task.
- “Cheapest that works” permits the cheapest qualifying model, regardless of provider.
- Agentic and code-generation workloads require a stronger tier bias because failures may trigger tool loops or require longer repair steps.
- Summarisation and chat require less aggressive downgrades unless the user explicitly chooses cheapest.
- Provider cache support is not used as a tier-placement signal.
- Public benchmarks are evidence, not a guarantee. Real spot-checking is a future feature and should be used for high-value recommendations.
