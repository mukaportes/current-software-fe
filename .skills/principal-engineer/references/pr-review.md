# Principal Engineer PR Review Contract

Shared by `review-principal-engineer` and `static-review-principal-engineer`. Read the installed `principal-engineer/SKILL.md` for its grounding, language, clean-code, verification, and convention-alignment criteria. Apply its engineering principles as review criteria, not its implementation workflow: reviewing alone does not authorize fixes, commits, pushes, Jira updates, or creating/merging PRs. Explicit task and repository instructions take precedence.

## Establish the review target

- Resolve the repository, PR URL/number, target branch, exact head SHA, and comparison base/merge base. Read the actual PR diff and relevant surrounding source, not only the PR description. Record the reviewed SHAs and changed files; inspect renamed/deleted files and relevant consumers.
- Read applicable `AGENTS.md`, relevant configurations, 2–3 close analogues where useful, and the real schemas, callers, owning services, and shared helpers touched by the change. Keep investigation proportional to the diff and its dependencies; do not turn a PR review into a repository-wide audit.
- Read the supplied Jira ticket and acceptance criteria. When access is granted, use available connected documentation or repository product docs to check business rules, permissions, state transitions, and edge cases. Cite the source and revision/date when available. Do not invent requirements or infer access to private material. Report unavailable or conflicting requirements; a required business decision cannot be replaced with a guess. Missing optional product docs do not alone prevent PASS when the supplied ticket and verified contracts establish the changed behavior; disclose the business-rule coverage limit. If an essential acceptance criterion cannot be established without those docs, return INCOMPLETE rather than guessing.
- Inspect CI workflows, required status checks, check conclusions, logs, and test changes for the current head. Distinguish required from optional checks and aggregate/matrix jobs from their children. A passing badge is not evidence of unconfigured coverage or meaningful assertions. Record exact commands/jobs, SHA, result, and source; distinguish local evidence, CI evidence, and author claims. Check evidence from older commits is stale unless rerun for the current head or its applicable base/head merge result.

## Review lens

Apply all relevant Principal Engineer requirements to changed code and affected consumers. In particular, assess:

- Correctness and business acceptance criteria, live producer contracts, trusted-boundary authorization/validation, omitted/null/empty/wrong-type distinctions, partial writes, failure states, side effects, and concurrency or compatibility guarantees actually provided by the owner.
- Repository conventions, existing reuse, naming and readable flow, small cohesive functions/files, duplication, comments, type safety and error handling, scope control, architecture/dependency direction, schemas/migrations, and cross-domain effects. Check the Principal Engineer file-size policy with its stated exceptions; distinguish an authored violation from an untouched pre-existing file.
- UI design-system and accessibility alignment when affected; security and privacy in the touched surface; performance risks such as repeated queries/calls, unbounded work, and rendering churn. Do not demand speculative optimization or unrelated refactoring.
- Behavioral test coverage and whether assertions could catch the introduced regression: real success/failure submissions, boundary values, authorization, affected shared consumers, and new failure paths. Read tests and mocks; passing tests do not establish correct contracts or business rules.

Each finding needs a concrete code location, evidence, triggering condition, practical consequence, and a specific correction or decision. Separate verified defects from assumptions and questions. Do not elevate preferences or unsupported hypothetical risks into blockers. Mention pre-existing unrelated issues only as clearly labeled follow-ups; they do not block this PR.

## Severity and verdict

| Severity | Meaning | PR placement |
| --- | --- | --- |
| Blocker / P0 | Critical failure, security/data loss, or fundamental contract/acceptance failure that prevents delivery | Inline comment and summary |
| Major / P1 | Material bug, regression, rule violation, or maintainability/test gap with a concrete significant impact | Inline comment and summary |
| Minor / P2 | Bounded issue or code smell worth fixing with limited impact | Report only |
| Nit / P3 | Low-impact polish or style issue supported by applicable conventions | Report only |

Severity follows impact, not checklist membership. Minor findings and nits are non-blocking unless their underlying issue violates an explicit user/repository acceptance requirement; cite that requirement instead of inflating severity. A missing test is not automatically major; explain what material regression can escape. A suspected issue lacking evidence is an open question, not a confirmed defect.

Use one explicit verdict:

- **PASS:** No unresolved blocker/major defects or unmet explicit acceptance requirements; minor/nit findings may remain as disclosed non-blocking follow-ups; applicable required checks pass for the reviewed head and required business/verification evidence is available. Disclose non-blocking limits, optional checks not run, and areas outside the review's scope. PASS describes this review, not guaranteed correctness or merge authorization.
- **CHANGES REQUIRED:** At least one confirmed in-scope blocker/major defect or explicit acceptance failure remains. Ordinary minor/nit findings alone do not require changes or a new repair cycle. Apply the implementing workflow's cumulative repair/time budget; review findings do not reset it.
- **INCOMPLETE:** Required evidence, access, CI, local execution (for the execution reviewer), or a consequential requirement is pending, failed without a localized finding, stale, or unavailable. List what would resolve it; do not claim PASS. Optional or irrelevant checks need not block PASS when the rationale is recorded. If defects and evidence gaps coexist, use CHANGES REQUIRED and also enumerate the gaps; PASS requires both to be resolved.

## Report and GitHub publication

Produce a report in English unless applicable instructions explicitly require otherwise. Use a compact report for a clean/small PR; scale detail to findings and risk. Include:

1. PR URL, review mode, base/head SHAs, verdict, and a brief explanation.
2. Analyzed files/paths, relevant consumers/contracts, ticket and documentation sources, conventions checked, and explicit exclusions or access gaps. Distinguish verified business rules from unavailable requirements.
3. Findings grouped by severity with stable IDs, file/line or source links, trigger, evidence, impact, and recommended correction. Include minor/nit issues here only, labeled as report-only; list follow-ups separately.
4. Verification table: check/command or CI job, local/CI/author-reported source, SHA, result, and evidence/log link. For static mode explicitly say no project code or checks were executed locally. Include missing/skipped/stale evidence and meaningful coverage gaps.
5. Fix/re-review status, outstanding decisions, and remaining limitations. On follow-up reviews, verify fixes at the new head and update the findings and verdict.

When review publication is authorized by the user's request or applicable repository instructions, publish a GitHub **COMMENT** review with the report summary and an inline comment for **every blocker/major finding**. Never submit APPROVE or REQUEST_CHANGES, merge, or auto-resolve human review threads. A summary should state the verdict, coverage, check status, major/blocker findings, and where the complete report can be read. Put the full report in the review body when practical; otherwise link an accessible artifact, and return its path/link to the user. Minor/nit findings can appear in a clearly labeled report-only section of that body, without inline comments, task checkboxes, or separate actionable PR items.

Anchor inline comments to verified, commentable lines in the current diff, with the correct side for deletions. Keep comments specific and minimal; include finding ID and severity. If an issue's primary location is outside the diff, anchor to the closest changed line that introduces the impact and cite the actual source. If no valid anchor exists, include it in the summary, explicitly report the inline-publication limitation, and do not fabricate a line. Check existing review threads before posting; reuse stable IDs and do not duplicate unchanged comments in subsequent rounds. Publish a new summary/verdict for each reviewed head and reference prior findings/fixes as needed.

Recheck the head before publication. If it changed, inspect the delta and refresh evidence before issuing a current-head verdict. Do not report old conclusions as a review of new commits. Use a structured review API when available; for CLI text prefer a body file, avoiding shell interpolation. If posting fails or permission is unavailable, retain and return the complete report and exact blocker; never claim it was published. If publication was explicitly disabled, return the report only. Return review/report links, reviewed head, verdict, and remaining work.

## Bounded follow-up

A standalone review produces one report; it does not start repairs, wait indefinitely for CI, or commission another review. In an explicitly requested implementation/review cycle, carry forward valid unchanged analysis and inspect fixes plus directly affected paths. Optional polish does not reopen the loop. Return INCOMPLETE promptly for pending required evidence and let the implementer manage any existing CI run within the shared execution budget.
