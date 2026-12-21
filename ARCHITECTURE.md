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
  Browser -->|price alert or capacity request| Signup[POST /api/signups]
  Signup --> Signups[(Supabase signups)]
  Public[/r/id] --> DB
  Browser --> Public
```

## Data flow

The browser accepts prose or workload fields. Prose is length-checked, sent to the configured OpenAI-compatible chat completions endpoint, parsed as JSON, validated with Zod, and checked against the model catalogue. The user reviews extracted values before calculating. Manual and extracted workload lines are validated in the browser and passed to a pure TypeScript engine for immediate results. Saving submits only validated workload lines and lead fields; `/api/reports` recalculates the report on the server and stores the workload lines alongside calculated results. Client totals are rejected by the strict request schema. The public UUID page displays model names, volume, and savings from stored workload/report data and does not include lead fields.

Results expose baseline and marginal reductions in this order: downgrade, routing, caching, batch, committed capacity. The sum of those reductions equals baseline minus final cost. Routing may also apply to a `must-stay-frontier` workload: only the configured easy share uses a task-eligible small model, and the rest remains on the selected model. A more expensive quality-eligible candidate is not adopted; an unknown current model has a zero baseline and no estimated levers. Cache write cost is charged once per distinct routed model and repeated prefix per month, as an assumed single cache lifetime.

## Stack choices

Next.js App Router hosts the landing UI, API endpoints, public report routes, and social images in one project. TypeScript and Zod define and validate workload/report contracts. The deterministic cost engine keeps price math separate from the LLM. Supabase stores reports and leads; Resend is optional email delivery. The CSS lever chart avoids a chart library for a small, static set of values.

The root layout sets `metadataBase` from `NEXT_PUBLIC_APP_URL` (falling back to localhost for development), so relative Open Graph and Twitter image routes resolve to absolute URLs.

## Intake bounds in the current implementation

Descriptions are limited to 10–2,000 characters. Intake allows 10 calls per IP per minute; report and signup endpoints each allow five requests per IP per ten minutes. These limits use atomic Supabase functions and persist across app instances. The provider call times out after 30 seconds and requests `max_completion_tokens: 4096`, enough for the bounded 20-line response shape. The global daily intake budget defaults to $5 per configured provider key. Before each call the route reserves an estimate using twice the prompt character count as input tokens, the full output-token allowance, and configurable input/output USD-per-million-token estimates (defaults: $5/$15). If provider usage is returned, it adjusts the reservation to reported prompt/completion token usage; if usage is absent, it retains the reservation. Database protection errors fail closed with manual-entry fallback. This is an application estimate, not a guaranteed provider billing limit; configure a provider-side daily cap of no more than $5 as the hard backstop.

## At 10,000 reports per day

At 10,000 reports per day, review rate-limit table retention and indexes, instrument actual provider usage, and add queueing or backpressure for email and other expensive operations. The current Supabase RPC budget reserve is already global and atomic, but its token prices are configurable estimates; validate them against the chosen provider and use provider-side billing limits as the final guard.
