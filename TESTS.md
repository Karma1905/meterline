# Automated test inventory

Run the complete suite with `npm test` (`vitest run`). Tests are implemented with Vitest.

## Cost-engine tests — `tests/cost-engine.test.ts`

- `calculates current monthly token cost`: verifies token-volume pricing against a concrete expected total.
- `keeps frontier workloads on a frontier model`: checks the quality constraint.
- `chooses the cheapest qualifying model for good-enough quality`: checks model selection.
- `calculates prompt caching only when the model has cache pricing`: checks cache-priced models.
- `charges a cache write once per assumed cache lifetime, not per request`: checks the one-write cache model.
- `calculates batch savings only for the batch-eligible share`: checks batch scope.
- `applies the exact 30 percent routing reduction before later levers`: checks routing at an exact value.
- `adds exactly 20 percent committed capacity after prior levers`: checks capacity arithmetic.
- `does not double-count cache and batch savings`: checks exact cache and batch savings for disjoint repeated and uncached input shares.
- `reports capacity savings for an already-efficient model`: checks the exact 20% capacity amount and total savings.
- `keeps report totals equal to the sum of line totals`: checks aggregate totals.
- `does not price unknown current model IDs`: checks unknown model behavior and zero stages.
- `preserves baseline minus marginal levers equals final cost`: verifies stage order and the exact total identity.
- `keeps the current model when the quality-eligible replacement is more expensive`: verifies no negative downgrade and preserves the cost identity.

## LLM-output-validation tests — `tests/model-catalogue.test.ts`

- `accepts valid structured LLM JSON`: validates a schema-valid extraction response.
- `rejects invalid JSON and invalid workload fields`: checks malformed JSON and out-of-range values.

Additional catalogue tests cover provider coverage, task tier eligibility, unique IDs, positive prices, model lookup, official cache/batch fields, and provisional pricing TODOs. Workload/report validation tests cover valid and invalid field bounds, save-request fields, and rejection of client-sent totals.

## Signup validation tests — `tests/model-catalogue.test.ts`

- `accepts the supported price-alert and capacity-call signups`: checks both CTA kinds.
- `rejects unsupported signup types and invalid email`: checks the signup request contract.

## Persistent abuse-store tests — `tests/abuse-store.test.ts`

- `calls the persistent per-IP rate-limit RPC with the route window`: checks the Supabase RPC and its request window.
- `returns a rejected global budget reservation`: checks a cap rejection result.
- `settles a reservation through the shared budget RPC`: checks budget adjustment.
- `fails closed when Supabase protection is not configured`: checks missing storage behavior.

There are currently 37 test cases total, including 14 cost-engine tests and two LLM-output-validation tests.
