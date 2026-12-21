# Automated tests

Run the complete suite with `npm test` (`vitest run`). The listed files use Vitest. There are 38 test cases in total.

## Cost-engine tests — `tests/cost-engine.test.ts`

- `calculates current monthly token cost`: verifies the exact current monthly cost.
- `keeps frontier workloads on a frontier model`: checks the selected tier constraint.
- `chooses the cheapest qualifying model for good-enough quality`: checks model selection.
- `calculates prompt caching only when the model has cache pricing`: checks caching across selected routed models.
- `charges a cache write once per assumed cache lifetime, not per request`: checks the single-write assumption.
- `calculates batch savings only for the batch-eligible share`: checks exact batch values at 100% and 25% eligible request shares.
- `applies the exact 30 percent routing reduction before later levers`: checks the exact routing marginal.
- `routes only the easy share while retaining the frontier recommendation`: checks routing with `must-stay-frontier` selected.
- `adds exactly 20 percent committed capacity after prior levers`: checks the capacity discount.
- `does not double-count cache and batch savings`: checks exact disjoint repeated-prefix and uncached batch shares, and confirms DeepSeek has no inferred batch price.
- `reports capacity savings for an already-efficient model`: checks the exact capacity savings amount.
- `keeps report totals equal to the sum of line totals`: checks multi-line aggregation.
- `does not price unknown current model IDs`: checks a zero baseline and zero lever stages.
- `preserves baseline minus marginal levers equals final cost`: checks the ordered stage values and identity.
- `keeps the current model when the quality-eligible replacement is more expensive`: checks the no-upgrade rule and cost identity.

## LLM-output-validation tests — `tests/model-catalogue.test.ts`

- `accepts valid structured LLM JSON`: accepts a schema-valid intake result.
- `rejects invalid JSON and invalid workload fields`: rejects malformed output and invalid fields.

## Catalogue, workload, report, and signup validation — `tests/model-catalogue.test.ts`

- `covers every required provider`: checks provider coverage.
- `has three catalogue entries for every required provider`: checks at least three entries per provider.
- `has unique model IDs`: checks identifier uniqueness.
- `only contains positive input and output prices`: checks positive rates and HTTPS source URLs.
- `supports lookup by ID and tier`: checks catalogue lookup.
- `applies task-specific tier eligibility and keeps Mistral Large 4 mid-tier`: checks task filters and the resolved Mistral tier.
- `keeps cache, batch, and Google prices explicitly sourced`: checks corrected cache/batch fields and the verified Google pricing note.
- `accepts a valid workload line`: checks a valid workload entry.
- `rejects invalid repeated-prefix and batch shares`: checks share bounds.
- `rejects workloads with no lines or more than 20 lines`: checks workload count bounds.
- `accepts plain-English input within the length limit`: checks valid prose input.
- `accepts a valid public report and lead`: checks report and lead schemas.
- `rejects invalid email and negative savings`: checks invalid values.
- `accepts the complete save-report payload`: checks the workload-lines-based report submission contract.
- `rejects client-sent calculated report totals`: checks that submitted totals are refused.
- `accepts the supported price-alert and capacity-call signups`: checks both CTA request types.
- `rejects unsupported signup types and invalid email`: checks invalid signup values.

## Persistent abuse-store tests — `tests/abuse-store.test.ts`

- `calls the persistent per-IP rate-limit RPC with the route window`: checks Supabase rate-limit arguments.
- `returns a rejected global budget reservation`: checks a denied global cap reservation.
- `settles a reservation through the shared budget RPC`: checks budget adjustment.
- `fails closed when Supabase protection is not configured`: checks missing protection storage.
