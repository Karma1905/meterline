# Retrospective

## 1. What was the hardest bug?

The hardest debugging problem was getting the public report routes to pass Next.js 16 build-time validation without breaking dynamic report lookup. The symptom was a build failure on `/r/[id]` because the page read dynamic parameters and uncached Supabase data during prerendering. My first clue was the message about `params`, `searchParams`, or database access outside a supported boundary. I traced it to [app/r/[id]/page.tsx](app/r/[id]/page.tsx), where report IDs are request-time values and cannot be known at build time. I set `export const instant = false` on the public page, while leaving the special `opengraph-image.tsx` and `twitter-image.tsx` files without that unsupported config. The build then classified `/r/[id]` as partial/dynamic and the social image routes as on-demand. I verified the fix with `npm run build`, which caught route discovery issues more reliably than typechecking alone.

I also had a separate cost bug: an initial implementation calculated cache and batch savings independently from a baseline instead of treating each lever as an ordered marginal adjustment. The clue was that repeated-prefix and batch traffic could reduce the same input twice. I changed [lib/cost-engine/engine.ts](lib/cost-engine/engine.ts) so caching applies only to repeated input, batch applies only to waitable uncached input, routing reduces the remaining cost, and capacity applies last. Exact tests in [tests/cost-engine.test.ts](tests/cost-engine.test.ts) verify the marginal identity. Next time I would write a stage-by-stage baseline table before implementation and add a property test requiring baseline minus every displayed lever to equal final cost.

## 2. Which decision did you reverse?

I initially assumed process-local Maps were adequate for rate limiting and daily spend protection. I reversed that after recognizing that Next deployments can run multiple instances and a per-process counter would not stop repeated traffic across instances. I replaced the process counters with atomic Supabase RPC reservations for intake and report protection. This appears in the API routes and `supabase/schema.sql`. The trade-off is a database dependency: if Supabase protection is unavailable, the routes fail closed instead of allowing a request through with weaker protection. I consider that the safer choice for an application that can spend provider money or collect leads.

I also reconsidered a live-price design. Live provider requests would make every calculation depend on a third-party API and could make answers inconsistent during provider changes. I kept versioned snapshot prices and official source links instead. The cost is additional maintenance, but the benefit is a reproducible report and deterministic test suite. In a future version I would add a scheduled snapshot refresh job with an explicit freshness warning rather than silently replacing historical prices.

## 3. How did the intake prompt evolve?

The earliest intake design relied on free-form text that could include Markdown or extra commentary. It was replaced with a constrained JSON prompt, zero temperature, enum fields, numeric bounds, a 20-line maximum, and Zod parsing. The prompt forbids cost calculations and requires every inferred field to be named in `inferredFields`, because the UI must show uncertainty instead of presenting guesses as facts. The endpoint strips an optional JSON code fence, parses JSON, validates the schema, and checks model/provider pairs against the catalogue.

A hypothetical bad input was a description containing two workloads where the model name appeared only in one sentence. The prompt could initially omit the second line or infer a provider that did not own the supplied model. The fixes were explicit line array rules, provider/model consistency checks, and a manual review step. I tested the revised behavior with valid and invalid JSON fixtures in [tests/model-catalogue.test.ts](tests/model-catalogue.test.ts). The prompt can still be wrong on average token counts or repeated-prefix shares, so those values remain editable and flagged as inferred. The UI's manual editor is the intentional fallback for provider timeout, invalid response, or missing credentials.

## 4. How did you use AI coding tools?

I used GitHub Copilot as a coding assistant for repetitive Next.js, TypeScript, test, and documentation work. I used it to scaffold route handlers, data schemas, test matrices, and implementation drafts, but I did not accept cost formulas or provider claims without checking the code and source files. The cost engine remained a manual, reviewable implementation, and every calculation used explicit test fixtures.

One real catch was an initial layout change that used `LayoutProps<"/">` in a context where the clean GitHub checkout could not resolve generated framework types. The local environment did not reveal the problem early, but I saw the CI failure and replaced it with an explicit `ReactNode` layout type. I also checked generated route output after adding public report and social-image files; the first build showed an unsupported `instant` export on an image route, and I corrected the route files rather than trusting the scaffold.

This changed my workflow: I now treat tests and CI as acceptance gates, inspect framework migration changes, review dependency upgrades, and use AI as a draft collaborator rather than an authority. Generated prompt or code text is only accepted after a build, test, or source check can falsify it.

## 5. Self-rating

**Discipline: 7/10.** The project has Conventional Commit history, a build log, CI, screenshots, a demo, and a deployed URL, with two no-work days recorded honestly. The assignment evidence is not complete: there are no real customer conversations yet, the recorded Lighthouse performance score is below target, and only four distinct commit dates appear in the documented six-day window.

**Code quality: 8/10.** Typed schemas, pure cost functions, route validation, and 38 passing tests give the main implementation a clear structure. The remaining weak point is external service setup and integration verification because Supabase and Resend require production credentials and live checks.

**Design sense: 7/10.** The interface is responsive and visually consistent, with a clear report-first structure. It could be stronger with real product screenshots, stronger empty states, and a more polished public report page.

**Problem-solving: 8/10.** I identified and fixed framework, cost arithmetic, CI, route prerendering, and protection failures. I used focused tests and builds to distinguish real defects from assumptions.

**Product thinking: 6/10.** The pricing and lead loops are implemented, and the app has a deployed URL, but real customer conversations and conversion metrics are not complete. The strongest area is the separation of AI extraction from deterministic calculations; the weakest area is entrepreneurial evidence. The next step is to conduct three real interviews and replace proposed GTM and unit-economy numbers with measured data.
