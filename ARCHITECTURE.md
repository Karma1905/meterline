# Architecture

```mermaid
flowchart TD
  Browser[Next.js client UI] -->|description| Intake[POST /api/intake]
  Intake -->|validated workload lines| Browser
  Browser -->|manual or reviewed workload| Engine[Deterministic cost engine]
  Engine --> Results[Results panel]
  Results -->|report and lead| Save[POST /api/reports]
  Save -->|report| DB[(Supabase reports)]
  Save -->|email and private fields| Leads[(Supabase leads)]
  Save --> Mail[Resend optional]
  Public[/r/id] --> DB
  Browser --> Public
```

## Data flow

The browser accepts prose or workload fields. Prose is length-checked, sent to the configured OpenAI-compatible chat completions endpoint, parsed as JSON, validated with Zod, and checked against the model catalogue. The user reviews extracted values before calculating. Manual and extracted workload lines are validated in the browser and passed to a pure TypeScript engine. Results expose baseline and marginal reductions in this order: downgrade, routing, caching, batch, committed capacity. The sum of those reductions equals baseline minus final cost. Routing may also apply to a `must-stay-frontier` workload: only the configured easy share uses a task-eligible small model, and the rest remains on the selected model. A more expensive quality-eligible candidate is not adopted; an unknown current model has a zero baseline and no estimated levers. Cache write cost is charged once per distinct routed model and repeated prefix per month, as an assumed single cache lifetime. Saving submits a report and lead; the public UUID page reads the report JSON and excludes lead fields.

## Stack choices

Next.js App Router hosts the landing UI, API endpoints, public report routes, and social images in one project. TypeScript and Zod define and validate workload/report contracts. The deterministic cost engine keeps price math separate from the LLM. Supabase stores reports and leads; Resend is optional email delivery. The CSS lever chart avoids a chart library for a small, static set of values.

## Intake bounds in the current implementation

Descriptions are limited to 10–2,000 characters. The intake route allows 10 calls per IP per minute using an in-memory process-local Map. Provider calls time out after 8 seconds and request `max_tokens: 256`. `LLM_DAILY_SPEND_CAP_USD` defaults to 5, but the current implementation estimates a flat $0.02 per request and tracks that budget per IP in memory; it is not a global token-usage cap. These limits reset on process restart and are not shared across instances. (The report endpoint also has an in-memory limit of five submissions per IP per ten minutes.)

## At 10,000 reports per day

Move rate limits and spend accounting to shared persistent infrastructure, use atomic global budget reservations based on estimated input and output token usage, and instrument actual provider usage. Add queueing or backpressure for email and expensive operations, database indexes/retention policies, and operational dashboards. Validate limits across multiple app instances and use provider-side billing limits as the final guard.
