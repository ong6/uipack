# Dashboard layout

The `one-question-dashboard` archetype: a screen someone checks rather than reads. This page is the
reference for its regions and phone form. The parts and the thinking are in the
[dashboard recipe](../../recipes/dashboard.md). A site's spec picks it with
`layouts: { dashboard: one-question-dashboard }`, changes it, or writes its own.

- **Archetype:** `one-question-dashboard`, for the `dashboard` page type.
- **Grid:** `uipack-shell` for navigation beside content; inside, 12, 8 or 4 columns by the container's width.
- **Regions:** Title and freshness, the answer, what explains it, records, source.
- **Section order:** The answer first. The rest follows the reader's next question.
- **Opening:** The one number or sentence that answers the question, or a few of equal weight when they are equal.
- **Rendered by:** `uipack/ui` (`StatTiles`, `Section`, `CommandMenu`), `uipack/base.css` classes, `uipack/charts` (`SeriesChart`, `TrendSparkline`, `SpanChart`), `uipack` figures.

## Regions

| Region | Holds |
| --- | --- |
| Title | What the screen is about, its scope, when the data is from |
| The answer | One to four numbers, each with its comparison |
| What explains it | A chart or a figure, with the rows behind it close by |
| Records | The rows someone acts on, each with its state in words |
| Source | Where each number comes from, in its panel's title row |

One question per screen. A second question is a second screen or a tab.

## Rules

- **The answer stays on the first screen** at 1440 and at 390.
- **Boxes in a row share a height,** and a stretched panel gives the height to its body.
- **State is a word or a shape as well as a colour** (`uipack-status` does both).
- **Nothing decorative behind numbers.** Motion only shows a value changing.
- **Panels are optional.** A hairline and space often separate better than a box.

## On a phone

Regions stack in reading order. A wide table drops its least useful columns, then becomes a list of
short records with the key value on the first line, or scrolls in its own frame when comparing across
columns is the point. Charts redraw for the width instead of shrinking their labels.
