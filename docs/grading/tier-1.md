# Mechanical checks

Tier 1 of [grading](README.md): deterministic, no judgement. Each check runs in every view: each viewport of the spec (default 1440
and 390, the 390 view with touch and a coarse pointer), in light and dark, with reduced motion on.
The page is loaded, its ready condition awaited, scrolled to the bottom and back so lazy sections
mount, and given its fonts before anything is measured.

## Checks and thresholds

| Check id | Fails when | Default | Source of the number |
| --- | --- | --- | --- |
| `overflow-x` | The page is wider than the viewport; names the element that starts it | 0px | `AGENTS.md`, [layout floors](../system/layout/README.md) |
| `text-clip` | A box that hides overflow cuts part of a text (not an intended ellipsis or line clamp) | 1.5px | [layout floors](../system/layout/README.md) |
| `text-overlap` | Line boxes of two texts cover 40% of the smaller, and hiding either changes the pixels there | 0.4 | Tight leading overlaps about a fifth of a line |
| `row-heights` | Cards sharing a row differ in height, or their last actions sit on different lines; paired boxes (a do and a don't) differ; controls side by side differ | 1px cards and controls, 2px paired | [layout floors](../system/layout/README.md), [web principles](../web-principles.md) |
| `tap-targets` | A control is smaller than the minimum; inline text links are exempt | 44px touch, 24px pointer | [web principles](../web-principles.md), [charts](../charts.md), WCAG 2.5.8 |
| `contrast` | Rendered text is below the WCAG ratio, against its composited background, or against the pixels behind it when an image or gradient is there | 4.5:1, 3:1 large | [style contract](../system/style.md) |
| `font-faces` | A text asks for a family outside the site's faces, or Chromium drew letters in another font (a fallback rendered) | The spec's faces | The site's style spec |
| `text-size` | Rendered text is below the floor (SVG text scaled by its drawing) | 12px; 11px in figures and charts | [style contract](../system/style.md), [diagrams](../diagrams.md) |
| `img-alt` | An image has no `alt`, or a `role="img"` has no name | | WCAG 1.1.1 |
| `heading-order` | A heading skips a level | | [layout floors](../system/layout/README.md) |
| `one-h1` | Not exactly one visible h1 | 1 | [layout floors](../system/layout/README.md) |
| `focus-visible` | A control reached by Tab looks the same focused and unfocused, or its ring is clipped | 40 Tab presses | [design direction](../design-direction.md), [layout floors](../system/layout/README.md) |
| `reduced-motion` | An animation still loops or runs over 1s, a looping SVG animation is unpaused, or two frames 1s apart differ | | [design direction](../design-direction.md) |

Symbols drawn in a fallback font (an arrow the site face lacks) are warnings, not failures. Text
in SVG is left to the figure checks for contrast (its background is a sibling, not an ancestor).

## Running the checks

UiPack v2 does not ship a bundled grading CLI. Implement or run these 13 checks in your site's Playwright or browser automation suite against your local server, across every configured viewport (default 1440×900 and 390×844 touch) in both `light` and `dark` themes with `prefers-reduced-motion: reduce`. A run passes only when every check has zero failures in every view.

For `uipack/deck` slide decks, `packages/uipack` ships a visual slide auditor that checks overflow, chart bounds, SVG text collisions, title line count, and minimum canvas font size at 1920×1080 in both themes:

```sh
npm run check:deck -- <deck.tsx> [--export slides] [--theme light|dark|both] [--out dir]
```

## Output

Keep a consistent report layout in your run directory so reviewers and leads can inspect failures the same way across sites: `<out>/report.json` (structured per-view findings), `<out>/summary.md` (a check-by-view table, then the top findings of each failing check), `<out>/shots/<view>.png` (full page) and `<out>/crops/<view>-<check>-<n>.png` (crops of the first findings of each check). Each finding records the check id, a selector, the text, a detail with the measured number and the threshold, the box in page coordinates and its crop.

Each view also records `themeApplied`: whether the dark view's page ground differs from the light view's. Read the ground where a reader sees it, at the top centre and the centre of the viewport (the topmost element there with a background, so a page painted on a site root wrapper counts), together with the `data-theme` and `color-scheme` declared by the root, body and that element. When nothing differs, note in `summary.md` that the dark theme did not apply.

## Site values

Allowed font families come from the site's style spec (`STYLE.md`, or [Technical](../specs/technical.md) / [Docs site](../specs/docs-site.md)): the first family of each `--ui-font-*` row in its Role values table, or the faces in its Type table. The numeric floors in the table above are core rules every spec extends, including the 11px floor inside a uipack figure or chart.

When automating these checks in a site's browser runner, represent site-specific harness settings with a JSON config alongside your spec:

```json
{
  "name": "junxiong.dev",
  "styleSpec": "STYLE.md",
  "themes": { "light": { "colorScheme": "light" }, "dark": { "colorScheme": "dark", "localStorage": { "theme": "dark" } } },
  "ready": { "selector": "main h1", "settleMs": 400 },
  "ignore": [".giscus"],
  "ignoreByCheck": { "contrast": [".hero-video *"] },
  "skip": { "reduced-motion": "no motion on this site; frame check is flaky with the video" }
}
```

| Field | Default | What it sets |
| --- | --- | --- |
| `extends` | `default` | Optional base harness preset shared across your site's routes |
| `styleSpec` | none | A style spec (path relative to the config) whose faces are used unless the config sets `faces` |
| `faces` | `null` (not checked) | Allowed families; `null` turns the face check off |
| `faceVars` | `[]` | CSS variables on body whose first family is also allowed |
| `symbolFaces` | system symbol fonts | Fonts allowed to draw symbols, as warnings |
| `minTextPx`, `textFloors` | 12, `[]` | The text floor, and smaller floors by selector (`{"selector": "svg", "px": 11}`) |
| `tapTargetPx` | `{"coarse": 44, "fine": 24}` | Touch and pointer minimums |
| `contrast` | `{"normal": 4.5, "large": 3}` | WCAG ratios |
| `rowTolerancePx`, `cardMinHeightPx` | `{"cards": 1, "paired": 2}`, 80 | Row checks |
| `viewports` | 1440×900, 390×844 touch | `{name, width, height, touch}` (add 1920 for wide docs shells) |
| `themes` | colour scheme only | Per theme: `colorScheme`, `query`, `htmlAttributes`, `localStorage` |
| `ready` | `{"settleMs": 400}` | `selector` to wait for, `gone` to wait out, extra settle time |
| `scope`, `ignore`, `ignoreByCheck`, `skip` | `body`, `[]`, `{}`, `{}` | What is graded; every `skip` records its reason in the report |
| `maxFindings`, `maxCrops`, `maxTabs` | 25, 6, 40 | Report size and focus walk length |

Validate unknown fields, bad numbers and unknown check ids in your runner before executing checks so typos do not silently disable a check.

## Limits

- Chromium only (the rendered-font check uses its DevTools protocol).
- Contrast against a background that is not an ancestor (text over a positioned image) is read
  from pixels only when the ancestor chain has an image or gradient; otherwise from the ancestors.
- `row-heights` sees rows by layout (grid, wrapping flex); cards built from absolute positioning are not read.
- A passing tier 1 is a floor, not a quality score: the anchor pages below fail it in places.
