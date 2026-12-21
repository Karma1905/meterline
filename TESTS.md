# Automated test inventory

Run the complete suite with `npm test` (`vitest run`). Tests are implemented with Vitest.

## Cost-engine tests — `tests/cost-engine.test.ts`

- `calculates current monthly token cost`: verifies token-volume pricing against a concrete expected total.
- `keeps frontier workloads on a frontier model`: checks the quality constraint.
- `chooses the cheapest qualifying model for good-enough quality`: checks model selection.
- `calculates prompt caching only when the model has cache pricing`: checks cache-priced models.
- `calculates batch savings only for the batch-eligible share`: checks batch scope.
- `applies routing at 30 percent for workloads that allow downgrading`: checks the routing estimate.
- `adds exactly 20 percent committed capacity after prior levers`: checks capacity arithmetic.
- `does not double-count cache and batch savings`: checks cache and batch interactions.
- `reports honest zero savings for already-efficient work`: despite its name, the current assertion expects positive capacity savings; this test name and assertion disagree.
- `keeps report totals equal to the sum of line totals`: checks aggregate totals.
- `does not price unknown current model IDs`: checks unknown model behavior.

## LLM-output-validation tests — `tests/model-catalogue.test.ts`

- `accepts valid structured LLM JSON`: validates a schema-valid extraction response.
- `rejects invalid JSON and invalid workload fields`: checks malformed JSON and out-of-range values.

The same file also covers provider and tier catalogue coverage, unique IDs, positive prices, model lookup, workload validation, and report/lead validation. The current suite has more than eight test cases overall, but the engine lacks the requested exact marginal-lever identity and more-expensive-recommendation cases. Some routing assertions only check `>= 0`, so they do not lock down exact outcomes.
