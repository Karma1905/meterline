# Costwise

Costwise helps engineering teams estimate LLM spend and compare model, caching, batch, routing, and capacity options. It is aimed at engineers reviewing production LLM usage and teams evaluating a model or cost change. It supports manual workload entry and optional plain-English extraction, then produces a deterministic report that can be saved and shared.

## Screenshots and demo

- Landing page: [screenshots/landing.png](screenshots/landing.png)
- Workload review: [screenshots/workload-review.png](screenshots/workload-review.png)
- Results: [screenshots/results.png](screenshots/results.png)
- Demo video: [demo.mp4](demo.mp4)
- Deployed app: https://meterline-9ini.vercel.app/

## Quick start

Use Node.js 22 and npm.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Manual analysis works without external service credentials. Plain-English intake and saved reports require Supabase because abuse limits and the estimated global intake budget use its persistent RPC functions. The app-side budget uses configured token-price estimates; set those to at least the selected provider model's rates and configure a provider-side daily spending limit of no more than $5 before enabling intake. To deploy, push the repository to a supported Next.js host such as Vercel, configure the environment variables below, apply `supabase/schema.sql`, and deploy. Report email delivery requires a configured Resend API key and verified sender; the integration is optional until those production credentials are added.

### Environment variables

| Variable                          | Purpose                                                                         | Required for                                           |
| --------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `LLM_PROVIDER_API_KEY`            | Server-side key for the OpenAI-compatible intake provider                       | Plain-English intake                                   |
| `LLM_PROVIDER_BASE_URL`           | Base URL for the compatible provider API                                        | Plain-English intake                                   |
| `LLM_MODEL`                       | Model name sent to the intake provider                                          | Plain-English intake                                   |
| `LLM_DAILY_SPEND_CAP_USD`         | Estimated daily intake budget; defaults to 5 USD                                | Intake guard                                           |
| `LLM_INPUT_COST_PER_MILLION_USD`  | Input-token estimate used for budget reservations; defaults to 5 USD/M tokens   | Intake guard                                           |
| `LLM_OUTPUT_COST_PER_MILLION_USD` | Output-token estimate used for budget reservations; defaults to 15 USD/M tokens | Intake guard                                           |
| `NEXT_PUBLIC_SUPABASE_URL`        | Supabase project URL                                                            | Saving/loading reports and persistent abuse protection |
| `SUPABASE_SERVICE_ROLE_KEY`       | Server-only Supabase service role key                                           | Saving/loading reports and persistent abuse protection |
| `RESEND_API_KEY`                  | Resend transactional email key                                                  | Report email                                           |
| `REPORT_EMAIL_FROM`               | Verified sender address                                                         | Report email                                           |
| `NEXT_PUBLIC_APP_URL`             | Canonical deployed app origin                                                   | Public report links and metadata                       |

## Decisions

1. **Snapshot prices, not live prices:** the catalogue is versioned data in source code, so results are repeatable and do not depend on provider calls during calculation.
2. **Supabase-backed abuse limits and signups:** per-IP windows, the global daily intake budget, and price/capacity requests use Supabase so protections coordinate across app instances and CTA requests are persisted; requests fail closed if storage is unavailable.
3. **CSS lever bars:** the results chart uses styled HTML bars, avoiding a chart dependency for four values.
4. **Flat 30% routing assumption:** the engine routes 30% of eligible traffic to a small model as a documented estimate; it does not inspect request-level difficulty.
5. **Supabase and Resend integrations:** Supabase stores report JSON and leads separately, while Resend sends an optional email; this keeps public report data separate from lead details.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

### Lighthouse

The assignment requires a mobile Performance score of at least 85. The available result does not meet that threshold and does not identify its device profile.

Run recorded 2026-12-21 on the deployed app at <https://meterline-9ini.vercel.app/>: Performance **83**, Accessibility **100**, Best Practices **100**, SEO **100**. The device profile is not shown in the supplied screenshot. Lighthouse warned that Chrome extensions affected the performance result; Performance is 2 points below the assignment target of 85, so rerun without extensions for a clean measurement.
