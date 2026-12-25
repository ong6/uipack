# Build a dashboard

How to build a screen someone checks: a page of numbers, a list to work through, an app's main view.
Start from `node_modules/uipack/templates/dashboard.tsx`.

## Start with the question

Write the question the person has when they open it: "Is anything broken?", "Are we on track this month?",
"What do I do next?" The answer goes at the top, in words or one number. Everything below explains it or
lets them act. A second question is a second page or a tab.

## Parts

| Need | Use | From |
| --- | --- | --- |
| The frame: navigation beside content | `uipack-shell` | `uipack/base.css` |
| Header, theme, jump to anything | `SiteHeader`, `ThemeToggle`, `CommandMenu` | `uipack/ui` |
| Headline numbers | `StatTiles`, with `delta` for the change, `tone` for whether it is good news and `trend` for the shape | `uipack/ui` |
| Something over time | `SeriesChart` | `uipack/charts` |
| A trend inside a table row | `TrendSparkline` | `uipack/charts` |
| Items across the layers of a stack | `SpanChart` | `uipack/charts` |
| How the system fits together | `Figure`, or a preset | `uipack`, `uipack/presets` |
| Records | `uipack-table` | `uipack/base.css` |
| State | `uipack-status` with `data-tone` | `uipack/base.css` |
| Nothing to show | `uipack-empty` | `uipack/base.css` |
| Filters, forms, confirmations | `uipack-field`, `uipack-input`, `uipack-tabs`, `uipack-menu`, `uipack-dialog` | `uipack/base.css` |

Use `uipack/charts` for charts on a page. The charts in `uipack/deck` are made for slides and
don't belong here.

```tsx
import { SeriesChart, TrendSparkline } from "uipack/charts";
import { Section, StatTiles } from "uipack/ui";
import "uipack/charts.css";

<StatTiles
  items={[
    { label: "Failed builds today", value: "4", delta: "-5 on yesterday", tone: "pos" },
    { label: "Median build", value: "4m 10s", trend: medians },
  ]}
/>

<Section id="time" title="Build time" note="Median per day, main branch.">
  <SeriesChart
    series={[{ id: "main", label: "main", points }]}
    baseline={null}
    formatValue={(v) => `${v} min`}
    ariaLabel="Median build time by day"
  />
</Section>

<table className="uipack-table">
  <thead><tr><th>Pipeline</th><th>State</th><th>Last 14 days</th></tr></thead>
  <tbody>
    <tr>
      <td>checkout</td>
      <td><span className="uipack-status" data-tone="bad">Failing</span></td>
      <td><TrendSparkline values={checkout} tone="neutral" label="Build time, rising" /></td>
    </tr>
  </tbody>
</table>
```

## Layout

- **Weight follows importance.** If one number answers the question, make it large and the others small. A
  row of equal tiles is right only when they really are equal.
- **Put things that explain each other side by side,** such as the chart and the rows behind it.
- **Dense is fine; cramped is not.** Set `--ui-density` below 1 before you shrink the type.
- **Numbers line up.** Tables align them to the end with tabular digits, under a heading that ends in the
  same place.
- **Say how fresh it is,** near the title, and where the data comes from.

## States

Design these before the happy case is polished. People see them first on a new account.

| State | Shows |
| --- | --- |
| Loading | The shape of what is coming, at its final size |
| Empty | Why, and the one way to fill it |
| Error | What failed and what to do, where it failed; the rest of the page still works |
| Stale | The last good data, with its time |
| Zero | `0`, which looks different from "no data" |

## Before you ship

- The question is answered on the first screen, at 1440 and at 390.
- Every number has a unit, a period and something to compare with.
- State reads without colour.
- At 390, rows drop their least useful columns or become short records, and charts keep readable labels.
- A chart's axis starts at zero when its size is the point, or says that it doesn't.
- The [quickstart check](../agents/quickstart.md#7-check-before-you-finish) passes.
