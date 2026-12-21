# Costwise

Costwise helps engineering teams estimate LLM spend and compare model, caching, batch, routing, and capacity options. It supports manual workload entry and optional plain-English extraction, then produces a deterministic report that can be saved and shared.

## Screenshots and demo

- [FILL IN: path to landing page screenshot]
- [FILL IN: path to workload review screenshot]
- [FILL IN: path to results screenshot]
- Demo video: [FILL IN: demo video URL]
- Deployed app: [FILL IN: deployed URL]

## Quick start

Use Node.js 22 and npm.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Manual analysis works without external service credentials. To deploy, push the repository to a supported Next.js host such as Vercel, configure the environment variables below, and deploy the project. Report storage requires the Supabase schema in `supabase/schema.sql`; email is optional.

### Environment variables

| Variable | Purpose | Required for |
| --- | --- | --- |
| `LLM_PROVIDER_API_KEY` | Server-side key for the OpenAI-compatible intake provider | Plain-English intake |
| `LLM_PROVIDER_BASE_URL` | Base URL for the compatible provider API | Plain-English intake |
| `LLM_MODEL` | Model name sent to the intake provider | Plain-English intake |
| `LLM_DAILY_SPEND_CAP_USD` | Daily intake spend guard; defaults to 5 USD | Intake guard |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Saving and loading reports |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase service role key | Saving and loading reports |
| `RESEND_API_KEY` | Resend transactional email key | Report email |
| `REPORT_EMAIL_FROM` | Verified sender address | Report email |
| `NEXT_PUBLIC_APP_URL` | Canonical deployed app origin | Public report links and metadata |

## Decisions

1. **Snapshot prices, not live prices:** the catalogue is versioned data in source code, so results are repeatable and do not depend on provider calls during calculation.
2. **In-memory rate limits:** intake and report limits use process-local Maps, which are simple but reset on restart and do not coordinate across instances.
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
