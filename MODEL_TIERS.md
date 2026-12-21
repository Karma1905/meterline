# Model quality tiers

Checked: 2026-12-21

Tier labels are product assumptions and do not guarantee task quality. The engine applies `lib/models/task-tiers.ts`: chat, classification, summarisation, and RAG allow frontier, mid-tier, and small; code and agents allow frontier and mid-tier. Code and agent workloads exclude small models because repair and tool-loop costs are not estimated. `must-stay-frontier` filters to frontier after task eligibility, `good-enough` permits frontier and mid-tier, and `cheapest` permits every eligible tier. The task rule uses the Artificial Analysis Intelligence Index as context, not as a per-task proof: https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index

| Provider | Model | Catalogue tier | Task placement rule | Placement reference |
| --- | --- | --- | --- | --- |
| OpenAI | GPT-6.3 Astra | frontier | All six task types | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| OpenAI | GPT-6.2 Sol | mid-tier | All six task types | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| OpenAI | GPT-6 Luna | small | Chat, classification, summarisation, RAG | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| Anthropic | Claude Opus 5.5 | frontier | All six task types | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| Anthropic | Claude Sonnet 5.5 | mid-tier | All six task types | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| Anthropic | Claude Haiku 5.5 | small | Chat, classification, summarisation, RAG | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| Google Gemini | Gemini 4 Carbon | frontier | All six task types | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| Google Gemini | Gemini Helium | mid-tier | All six task types | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| Google Gemini | Gemini 3.5 Flash-Lite | small | Chat, classification, summarisation, RAG | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| Mistral | Mistral Large 4 | mid-tier | All six task types | https://docs.mistral.ai/inference/model-selection |
| Mistral | Mistral Small 4 | mid-tier | All six task types | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| Mistral | Mistral 5 Nano | small | Chat, classification, summarisation, RAG | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| DeepSeek | DeepSeek V4 Pro | frontier | All six task types | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| DeepSeek | DeepSeek V4.1 Flash | mid-tier | All six task types | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| DeepSeek | DeepSeek V4.1 Flash 1214 | small | Chat, classification, summarisation, RAG | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| Together | Kimi K3.1 Pro | frontier | All six task types | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| Together | GLM-5.3 | mid-tier | All six task types | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |
| Together | DeepSeek V4.1 Flash 1214 | small | Chat, classification, summarisation, RAG | https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index |

Mistral Large 4 is mid-tier in the catalogue. Its provider describes it as capable in agentic coding and cybersecurity, but no task-specific benchmark evidence is encoded here, so it is not a `must-stay-frontier` recommendation. Each row is a configured placement; the links are source references, not a claim that the linked source substantiates every task-specific tier.
