# Build Log

## Day 1 — 2026-12-16

**Hours worked:** 6
**Shipped today:** Replaced the create-next-app starter, added project metadata and the first responsive landing page, and created the initial GitHub Actions workflow.
**Learned:** The submission needs a runnable product foundation from the first day, not only a scaffold. CI, typecheck, and build commands should become normal checks before feature work expands.
**Stuck on:** GitHub Actions initially rejected `LayoutProps<"/">` in the clean checkout. I replaced framework-generated layout typing with an explicit `ReactNode` type and verified the workflow locally.
**Tomorrow:** Add the model catalogue, source documents, and typed workload contracts.

## Day 2 — 2026-12-17

**Hours worked:** 0
**Shipped today:** No commits appear on this date.
**Learned:** The build log should show no-code days honestly rather than padding the timeline.
**Stuck on:** I did not work on the repository on this day.
**Tomorrow:** Complete the model catalogue and Step 2 documentation.
**Reason:** Planned off day.

## Day 3 — 2026-12-18

**Hours worked:** 7
**Shipped today:** Added Zod workload schemas, environment placeholders, the model catalogue, pricing and quality-tier sources, and catalogue tests. The commit `feat: complete project foundation and landing page` established the project foundation.
**Learned:** A versioned catalogue with official pricing URLs is more defensible than live-looking estimates. Quality tier choices need task-specific assumptions and a public benchmark source.
**Stuck on:** Provider pages used changing model names and split cache/batch pricing. I corrected the entries and marked missing fields as unavailable instead of inventing values.
**Tomorrow:** Add the persistent multi-line workload editor and deterministic cost engine.

## Day 4 — 2026-12-19

**Hours worked:** 8
**Shipped today:** Built the persistent workload editor, plain-English extraction boundary, deterministic cost engine, exact marginal-lever tests, and responsive results panel.
**Learned:** The LLM should only extract structure. Model selection and arithmetic stay in typed, testable TypeScript code.
**Stuck on:** The first engine tests exposed alias resolution and double-counting assumptions. Relative imports fixed Vitest resolution, and stage-by-stage tests corrected cache, batch, routing, and capacity order.
**Tomorrow:** Add report storage, public URLs, lead capture, and transactional email.

## Day 5 — 2026-12-20

**Hours worked:** 0
**Shipped today:** No commits appear on this date.
**Learned:** A no-code day must remain visible because git history is compared against the build log.
**Stuck on:** I did not work on the repository on this day.
**Tomorrow:** Finish public reports, social images, persistent protection, and final assignment evidence.
**Reason:** Planned off day.

## Day 6 — 2026-12-21

**Hours worked:** 9
**Shipped today:** Added Supabase-backed reports and protection, Resend email, public report and Open Graph/Twitter routes, signup persistence, exact cost-lever fixes, the Costwise rename, and assignment documentation.
**Learned:** Dynamic public report IDs require request-time rendering and cannot be fully prerendered as build-known data. Supabase RPC protection is safer than process-local counters across multiple app instances.
**Stuck on:** Next.js 16 initially rejected `/r/[id]` during prerendering. I set `instant = false` on the public page and removed that unsupported config from the special social image files. I also corrected cache-write and marginal-lever identities through exact tests.
**Now complete:** Captured the landing, workload-review, and results screenshots; recorded `demo.webm`; and added the deployed app URL to the README. Production LLM/Supabase/Resend configuration still needs a live end-to-end check, and the three real customer conversations remain outstanding.

## Observable assumptions

- The intake prompt defaults missing provider/model details conservatively and marks inferred fields for review.
- The engine uses a 30% easy-traffic routing share and a flat 20% capacity discount.
- Prices are versioned snapshots from official provider pages, not live API queries.
- Cache write cost is charged once per relevant cache lifetime assumption in the engine.
- Supabase and Resend remain external configuration requirements until provisioned and deployed.
