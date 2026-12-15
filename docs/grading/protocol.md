# Pairwise judging

Tier 2 of [grading](README.md): judges compare; they do not grade in a vacuum. Absolute 1-10 scores drifted about a point between
fresh judges on identical images, while their preferences agreed, so the result is the preference
and the paired difference, read against a calibration anchor.

## Values

| Rule | Value |
| --- | --- |
| Judges per comparison | 2, in opposite order; a third when they disagree |
| Disagreement | Overall paired deltas differ by 2 or more, or opposite preferences |
| Reported | Win rate of B over A, mean paired delta (overall and per criterion), scores minus the anchor's |
| Never reported | A raw 1-10 without the anchor's score from the same judges |
| Rubric | One frozen version for the whole climb (below) |
| Capture | One script for every side: full page, reduced motion, settled, 1440 and 390 at 2x, light and dark |

## Rubrics

| Page type | Current |
| --- | --- |
| Landing | [landing-v1.md](rubrics/landing-v1.md) |
| Documentation and article | [docs-v1.md](rubrics/docs-v1.md) |
| Deck slide | [deck-slide-v1.md](rubrics/deck-slide-v1.md) |
| Dashboard | [dashboard-v1.md](rubrics/dashboard-v1.md) |
| Diagram | [diagram-v1.md](rubrics/diagram-v1.md) |

Each criterion has a definition, what a 3, a 6 and a 9 look like, and a concrete check the judge
performs. A rubric is frozen once published: never edit an existing version file mid-climb.
A new criterion is a new version file; compare rounds only within one version.

## What A and B are

A comparison is two builds on the same brief: the new build against the previous one (did the
change help?), or against an independent build from the same brief (is it better than an agent
without the system?). Run the first every round; the second when the question is the system's
worth. Never compare a long-lived showcase against a page built fresh for the brief.

## Prepare the packet

The lead prepares the judge packets using one consistent browser capture script for every side (`A`, `B`, and anchor `R`: full page, reduced motion, settled, 1440 and 390 at 2x, light and dark). Create three packet folders and keep the mapping key outside them:

- `<run>/packets/judge-1/` — candidate pair in order `(A, B)`
- `<run>/packets/judge-2/` — the same pair in the opposite order `(B, A)`
- `<run>/packets/judge-3/` — a fresh random order for a tie-break
- `<run>/key/key.json` — kept outside `packets/`, mapping each packet's `A`/`B` labels back to the real candidate builds

Each packet folder holds `A-<view>.png`, `B-<view>.png`, `R-<view>.png` (the anchor), `brief.md` (rendered from the frozen brief JSON), `rubric.md` (a versioned rubric from `docs/grading/rubrics/`), and `judge-prompt.md`; nothing else. Before handing packets to judges, check that `key.json` is not inside the packet folder, the rubric is versioned, and no filename, URL, or prompt text names which side is new or which system built it.

## Brief the judge

Spawn a fresh subagent per packet with no inherited context and this prompt, nothing more:

```text
You are an independent design judge. Read judge-prompt.md in <packet folder> and follow it exactly. Do not edit files or launch agents. Return only the JSON it asks for.
```

Never tell a judge the target score, the round, which side is new, or what an earlier judge said.
The judge returns `{packet, rubric, rubricVersion, criteria: [{id, A, B, R, evidence}], overall: {A, B, R}, preference, margin, defects, confidence}`.

## Tally

The lead tallies `judge-1.json`, `judge-2.json` (and `judge-3.json` if needed) against `<run>/key/key.json`:

1. Verify every verdict's `packet` matches an entry in `key.json`. Any verdict naming an unknown packet is dropped and invalidates the tally ("NOT A RESULT") until fixed.
2. Map each judge's `A`/`B` scores and preference back to the real candidate builds through `key.json`.
3. Check for disagreement: if the two judges' overall paired deltas differ by 2 or more, or they prefer opposite sides, run a third fresh judge on `judge-3/` and tally all three.
4. Compute and report the win rate of the new build over the comparison, mean paired deltas (overall and per criterion), scores minus the anchor `R`, and how many judges preferred the side they saw first.

## Defects are input, not rules

A judge's defect list says what is wrong, not the rule to add. The improver fixes the cause in the
library or the skill, logs it in the [fix ledger](regression.md#fix-ledger), and the next round on
the same briefs shows whether it worked.
