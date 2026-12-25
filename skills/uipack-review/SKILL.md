---
name: uipack-review
description: >-
  Review or grade a UiPack page, deck, figure or section before it ships or is handed off: the
  tier-1 mechanical grader, then a read against the site spec and the core rules, with findings
  by layer. Use for "review this page", "grade it", "is this on brand", "check before I ship",
  "self-check before hand-off". Not for a usability audit alone (a UX checklist), code review of
  logic, or writing the page (uipack-page).
---

# Review and grade

Paths are relative to the uipack root: `node_modules/uipack/` in a site, or a uipack clone.

For your own ordinary page, the [quickstart's check](../../docs/agents/quickstart.md#7-check-before-you-finish) is
enough. Use this skill when someone asks for a review or a grade.

Start by looking at the page as a visitor would. Say in a sentence what it made you believe and what you
remember. If the answer is "nothing", that is the first finding, ahead of any rule below.

The grading method lives in `docs/grading/README.md` (tier 1 mechanical, tier 2 judged pairwise,
tier 3 regression briefs and the fix ledger). Read it; it is the source for anything below.

## Tier 1: mechanical checks (always first)

Serve the page locally and run the tier-1 checks ([docs/grading/tier-1.md](../../docs/grading/tier-1.md))
at 1440 and 390 in light and dark modes using headless browser automation (e.g. Playwright). For
slide decks, also run `npm run check:deck` inside uipack.

A page with a figure also runs the figure geometry check (lines through labels, labels over nodes,
unlabelled connectors; the [diagram skill](../uipack-diagram/SKILL.md), step 6), which page-level
tier-1 checks do not cover.

Fix every failing check and re-verify on the rendered views. Tier 1 is a floor, not a quality
score: it must pass before a hand-off or a tier-2 review, and passing it says nothing about taste.
If you cannot render in a browser, say so and do not claim a pass.

Tier 2 (judged) is never self-scored: a lead prepares blind A/B packets and tallies verdicts from
two fresh judges ([protocol](../../docs/grading/protocol.md)). Say "tier 2 not run" when no judge
has seen it.

## Reviewer read: against the spec and the rules

Without changing the files under review (unless asked), read it as a reviewer and cite the rule
for each finding; the per-page-type rubrics are in `docs/grading/rubrics/`:

| Layer | Against | Typical findings |
| --- | --- | --- |
| Style | The site's `STYLE.md`, or its brand inputs; [what a spec may set](../../docs/system/spec-settings.md); the [component looks](../../docs/components/README.md) it picked | Hex or `font-family` literals, one figure recoloured on its own, a second accent, chosen values the report never listed |
| Writing | The spec's `## Writing style`; the [core writing rules](../../docs/system/writing/README.md#core-and-site) and general rule 9's checklist | Off the spec's tone or title form, causal "lifted/cut", invented facts, slots over the ceiling or the spec's tighter budget, AI tells |
| Layout | The spec's `### <Page type>` and its [archetype](../../docs/system/layout/README.md#archetype-library); the [floors](../../docs/system/layout/README.md#floors-what-holds-on-every-site) | Not the spec's layout, no narrow form, page overflow, small tap targets, a first screen that shows nothing real, every section the same shape |
| Parts | The entry's doc and `dist/types/` | Invented props, a near copy of a part that exists, a local part with raw values instead of roles |
| Character | [What makes the work recognisable, and what looks generic](../../docs/agents/quickstart.md#6-the-design-rules-that-matter) | A figure that could sit on any page, a row of icon cards, the pack's defaults left on someone else's brand |

Report findings by severity with file and line, each with the rule it breaks and the fix. Say
which checks ran and which could not (no browser available); never report a render you did
not see.
