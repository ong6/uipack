# Dashboard layout

The `one-question-dashboard` archetype: a screen someone checks rather than reads, with live
numbers, a table of records, a schedule and status. It covers the regions, how tiles and tables
share a row, and the phone's narrow form. A site's spec picks it for its `dashboard` page type
(`layouts: { dashboard: one-question-dashboard }`) or extends it; every site keeps the
[layout floors](README.md#floors-what-holds-on-every-site). The build steps are the
[dashboard recipe](../../recipes/dashboard.md). No page in this repo is a dashboard yet; build one
from your site's own HTML/CSS primitives styled with `uipack/styles.css`, paired with UiPack charts
and figures.

- **Archetype:** `one-question-dashboard` (One-question dashboard), for the `dashboard` page type.
- **Grid:** The landing grid: 12 / 8 / 4 columns, 32 / 24px gutters.
- **Regions:** Title row, headline numbers, the chart, records, time, source.
- **Section order:** Top to bottom in the order of the regions.
- **Hero:** Three or four headline numbers of equal weight.
- **Rendered by:** Site HTML/CSS primitives over `uipack/styles.css`, paired with `uipack/deck` charts, `uipack/charts` and `uipack` `Figure`.

## Grid and spacing

A dashboard uses the web grid on `uipack/styles.css` roles:

- **Columns:** 12 at a container of 1024px and up, 8 from 640px, 4 below.
- **Spacing:** 8, 16, 24, 32, 48, 64, 96, 128 px; nothing between the steps.
- **Type:** a 16px base on a 1.25 ratio.

## Regions

Read top to bottom, start to end, in this order:

| Region | Holds | Parts |
| --- | --- | --- |
| Title row | What the screen is about, its scope and the time the data is from | Eyebrow, heading and scope/timestamp line (`uipack/styles.css`) |
| Headline numbers | Three or four measured facts of equal weight, one highlighted | Equal-weight stat tiles (or `KpiTiles` on a slide from `uipack/deck`) |
| The question it answers | One chart or figure for the trend or flow the numbers come from | `LineChart`, `BarChart`, `StackedBar`, `Sparkline` (`uipack/deck`), `Figure` (`uipack`), `SpanChart` (`uipack/charts`) |
| Records | The rows someone acts on | Framed data table, item list, record cards or file table (site HTML/CSS over `uipack/styles.css`) |
| Time | What happens when | Schedule / calendar grid styled with `--ui-cell-*` tokens |
| Source | Where every number comes from and when it was read | A source tag on each panel's title row, or a source line |

One question per screen. A second question is a second screen or a tab, not a fourth row of
tiles.

## Rules

- **The headline numbers come first** and stay on the first screen at 1440 and at 390.
- **Equal weight, equal boxes.** Tiles in a row share a height; panels that share a row share a
  height, and a stretched panel gives the height to its body, so no panel ends in an empty box.
- **Mark the column the screen is about:** keep the key column pinned or prominent at every width,
  and treat secondary columns as low priority so a narrow screen can drop them first.
- **Status is not colour alone.** A row's state carries a word or a shape alongside its colour.
- **A data source per panel,** in its title row, not a lone footer.
- **No decoration behind numbers.** Backgrounds and ambient motion stay off a dashboard; motion
  only shows a value changing.

## Narrow

At a phone's width the grid drops to its narrow columns and every region stacks in the order
above. A wide data table drops its low-priority columns first, then stacks each row as a compact
record with the key column prominent on the row's name line (or scrolls cleanly inside its own frame
when comparison across columns matters). Charts keep a readable width and scroll inside their frame
rather than shrinking their labels.
