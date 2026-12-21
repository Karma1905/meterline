# Retrospective

## 1. What was the hardest bug?

[FILL IN: name the hardest bug you encountered and the user-visible or technical symptom.] The repository contains a deterministic cost engine, validated intake endpoint, workload editor, and report-saving flow, but code alone does not reveal which defect was hardest for you or how long it took to find. [FILL IN: describe the first clue you noticed.] [FILL IN: explain the root cause, with the relevant file or function.] [FILL IN: describe the fix and how you verified it.] The engine has explicit tests for arithmetic and the UI has fallback paths for intake failures; that does not establish that either area caused your hardest bug. [FILL IN: identify a test or manual check that caught the regression.] [FILL IN: say what you would instrument or test earlier next time.] The commit history records features and fixes, but commit subjects do not provide enough detail to infer your debugging experience. Do not present a guess as a personal story; replace this section with a concrete event you remember.

## 2. Which decision did you reverse?

[FILL IN: describe one decision you personally reversed.] The current implementation uses an in-memory process-local Map for rate limits, snapshot model prices, a CSS bar chart, and fixed routing/capacity assumptions. These are observable choices, but the repository does not show whether any of them replaced an earlier design. [FILL IN: state your initial choice.] [FILL IN: explain what evidence made you reconsider.] [FILL IN: describe the alternative you adopted and where it appears in code.] [FILL IN: include the trade-off you accepted.] If no decision was reversed, say so and describe a decision you would reverse now. Keep the account grounded in what you actually considered; do not infer a change from a later commit unless you remember making that change. [FILL IN: note what you would do differently in a future version.]

[FILL IN: mention the date or stage when you made this decision, if you remember it.]

## 3. How did the intake prompt evolve?

The current intake prompt requests JSON with bounded enum and numeric fields, prohibits cost calculations, and sends the result through Zod parsing and catalogue checks. The prompt documentation says an earlier free-form version was replaced, but the repository does not identify an actual input that broke it. [FILL IN: confirm whether the documented earlier version was yours.] [FILL IN: provide one real input that broke the early version and what it returned.] [FILL IN: explain each change you made to the prompt.] [FILL IN: describe how you tested the revised prompt.] The code currently requests JSON mode, temperature zero, and a fixed output-token cap. Those settings show the implementation, not your personal reasoning or the chronology of prompt edits. [FILL IN: say what the prompt still gets wrong.] [FILL IN: explain how the inferred-field review helps users catch errors.] Avoid fabricating a failed example; a hypothetical example must be labelled hypothetical and does not satisfy the requested real failure.

## 4. How did you use AI coding tools?

[FILL IN: describe which AI coding tools you used and for what tasks.] [FILL IN: explain which output you reviewed carefully.] [FILL IN: state what you did not trust them with.] The repository keeps cost calculations in deterministic TypeScript and validates model-produced intake data with Zod, but that architecture does not prove which parts were written with AI assistance. [FILL IN: give one real instance where a tool was wrong, including the suggestion and how you caught the issue.] [FILL IN: explain the check that exposed it.] [FILL IN: note how you changed your workflow afterward.] Do not use this section to claim AI generated or reviewed code unless that is what happened. [FILL IN: add any relevant prompt, review, or testing practice you personally used.] The goal is to make your process legible, not to claim a tool was reliable or unreliable in general.

## 5. Self-rating

Rate each area from 1 to 10 and add one sentence grounded in your own experience. The repository cannot supply personal ratings. **Discipline:** [FILL IN: 1–10 and one sentence.] **Code quality:** [FILL IN: 1–10 and one sentence.] **Design sense:** [FILL IN: 1–10 and one sentence.] **Problem-solving:** [FILL IN: 1–10 and one sentence.] **Product thinking:** [FILL IN: 1–10 and one sentence.] [FILL IN: name the strongest area and one concrete reason.] [FILL IN: name the weakest area and one next step.] The commit log shows multiple implementation dates and Conventional Commit subjects, but it cannot establish how disciplined you were between commits. The visible tests and validation schemas are evidence about the repository, not a complete measure of code quality. Be candid about unfinished work and distinguish a proposed improvement from a result you actually achieved.

[FILL IN: add one example from your own work that supports these ratings.]
