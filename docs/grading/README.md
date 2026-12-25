# How to grade

Every agent grades UI work the same way, in three tiers. Tier 1 is a machine check and must pass
before any handoff. Tier 2 is judged, only by fresh judges who did not build the work, pairwise
against a comparison and a calibration anchor. Tier 3 keeps rounds comparable: a fixed brief set
and a ledger that proves each fix reached the next build.

| Tier | What | Who runs it | Gate |
| --- | --- | --- | --- |
| 1 Mechanical | 13 deterministic checks at 1440 and 390, light and dark ([checks](tier-1.md)) | The builder, before handoff; site browser checks | All checks pass (0 failures) |
| 2 Judged | Pairwise A vs B on one brief, frozen rubric, two judges in opposite order ([protocol](protocol.md)) | A lead, with fresh subagents | Win rate and paired delta, read against the [anchor](calibration.md) |
| 3 Regression | 15 frozen briefs and the fix ledger ([regression set](regression.md)) | The lead, every round | Same briefs every round; a fix counts only when someone else verified it |

These tiers grade UI work that people see. UiPack's own docs are read by agents, so they have their own tiers and rubric: [grading docs for agents](agent-docs.md).

## Grade your own work before handing off

An ordinary page doesn't need a grade: go through the [quickstart's check](../agents/quickstart.md#7-check-before-you-finish). This is for work that will be compared or signed off.

UiPack ships the grading rules, thresholds, rubrics and packet formats as documentation, not as a command. Run tier-1 checks with your site's browser automation or Playwright script against your local dev server (and for `uipack/deck` slide decks, run `npm run check:deck -- <deck.tsx>` in `packages/uipack`).

1. Run the 13 [tier-1 mechanical checks](tier-1.md) on every page you changed, served locally, at 1440 and 390 in light and dark with reduced motion enabled, using your site's Playwright / browser runner and `STYLE.md` (or a grade config JSON).
2. Zero failures across all views is required to pass. On a failure, open your report summary (`summary.md`) and each finding's crop. Fix the page, or, if the check itself is wrong, fix the check (with a test) rather than ignoring it. Any `ignore` or `skip` needs a reason a reviewer would accept.
3. Hand off with the report path and the result in one line ("tier 1: pass, 4 views, report at …"). Warnings (`warn`) are listed, not blocking.
4. Do not score your own work on tier 2. A self-score is not evidence. Say "tier 2 not run" if no judge has seen it.

## Grade a subagent's work as the lead

1. Re-run tier 1 yourself on the delivered URL or build with your browser check script; do not trust a pasted summary.
2. Assemble the blinded judge packets (`judge-1/`, `judge-2/` in the opposite A/B order, and `judge-3/` for a tie-break) with `brief.md`, `rubric.md`, `judge-prompt.md`, and captured `A`, `B`, and anchor `R` screenshots, storing `key.json` outside the packet directory ([protocol](protocol.md)).
3. Spawn two fresh judges (no shared context, never the builder), one on `judge-1/`, one on `judge-2/` (the opposite order). Give each only its packet folder. Never pass the key, the target, the round number or which side is new.
4. Tally `judge-1.json` and `judge-2.json` against `key.json` following [protocol.md](protocol.md). Verify every verdict names a valid packet in the key before accepting it as a result. If the judges disagree by 2 or more on overall paired delta, or prefer opposite sides, run a third judge on `judge-3/` and tally all three.
5. Report the win rate, the paired delta and the scores relative to the anchor, with the judge count and order. Never report a raw 1-10 alone.
6. Record each claimed fix in the [fix ledger](regression.md#fix-ledger) and have someone other than the improver verify it.

## Why it works this way

Earlier review rounds failed in known ways: absolute 1-10 scores drifted a point between fresh
judges; judges preferred whichever side they saw first; briefs and the comparison changed every
round; rubrics changed mid-climb; nothing anchored what a 9 looks like; and fixes were rules the
judge prescribed, checked only by the agent that made them. Each rule above removes one of those.

## Entry points

| Use | Where |
| --- | --- |
| Tier 1 checks & thresholds | [Mechanical checks](tier-1.md) (run with your site's browser automation / Playwright script) |
| Visual slide deck auditor | `npm run check:deck -- <deck.tsx>` (`scripts/check-deck.mjs` in `packages/uipack`) |
| Tier 2 pairwise protocol & anchors | [Pairwise judging](protocol.md), [Calibration anchors](calibration.md) |
| Tier 2 frozen rubrics | [Landing](rubrics/landing-v1.md) · [Docs & article](rubrics/docs-v1.md) · [Deck](rubrics/deck-slide-v1.md) · [Dashboard](rubrics/dashboard-v1.md) · [Diagram](rubrics/diagram-v1.md) · [Agent docs](rubrics/agent-docs-v1.md) |
| Tier 3 briefs & fix ledger | [Regression set](regression.md) and [fix-ledger.example.jsonl](fix-ledger.example.jsonl) |
| Agent docs grading | [Grading docs for agents](agent-docs.md) |
