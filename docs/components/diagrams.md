# Diagram look and themes

Diagrams have one look, **Blueprint**, and it is `flex`: the grammar (geometry, type, strokes, what
each flow means) is the same on every site, and a **diagram theme** supplies its colours, faces and
canvas ground. This page says what a theme may change, how to define and apply one, the tokens, the
user-flow and sequence parts and the node strip.

A site has a default theme and may give a large page its own (junxiong.dev's Compoze and Trading
Engine); figures within one site, the blog included, share theirs. Members: figures, presets and
the HTML charts. A spec picks the look with
`components: { diagrams: blueprint }` and declares its themes with `diagram-themes:`
([below](#declaring-themes-in-a-spec)).

A spec picks one look: `components: { diagrams: blueprint }`.

| Look | Name | Mode | The same on every site | Takes from the site |
| --- | --- | --- | --- | --- |
| `blueprint` | Blueprint | `flex` | The grammar: geometry and the 8px grid, node shapes, type sizes and the 11px floor, stroke widths, packet shapes, what each flow kind means, one accent path per figure | Colours, faces and canvas ground from a diagram theme: the site's default, optionally one per page (`diagram-themes:`); the built-in `blueprint` theme is Technical's |

Consulting deck charts (`BarChart`, `Waterfall` in `uipack/deck`) are slide parts, not members:
they take the site's data roles like the rest of the slide.

## What a theme may change

| A theme sets (varies per site or page) | The core keeps (the same everywhere) |
| --- | --- |
| Colours: ink, secondary ink, the canvas surface, node fill, raised fill, line weights, the accent (and its text ink), the four flow colours | Geometry: the 8px grid and node shapes. Corners and label case come from the page's style, not from a diagram theme |
| Faces: text, label and heading stacks | Type sizes and the 11px rendered floor |
| The canvas ground: drafting grid, dots or plain | Stroke widths (1.25 connector, 1 hairline), one arrowhead in the request direction, dash meanings |
| Light and dark halves of every colour | What each flow kind means (request main flow, response return, change async, error declined) and its packet shape |
|  | One accent path per figure; glow means selection |

A theme never adds a colour job or a second accent. The core rules are in
[style rules, Diagrams](../system/style.md#diagrams).

## Diagram themes

```uipack-demo diagram-themes wide
One figure in three diagram themes (blueprint, warm paper with cobalt, terracotta), light and dark.
```

A theme is one object from `defineDiagramTheme` in `uipack`. An accent is enough:

```ts
const mine = defineDiagramTheme({ name: "mine", accent: "#6d28d9" });
const warm = defineDiagramTheme({ name: "warm", accent: "#1f4fbf", ink: "#2b2520", paper: "#faf6ee" });
```

`ink` is the text and strokes on the light canvas, and `paper` is that canvas; without them they are
Technical's. The rest is worked out, light and dark. The accent moves only where it would be too faint: a
stroke holds 3:1 and a word 4.5:1. The three colours are hex, because a static file needs literals. An ink
that can't be read on the paper throws. To choose every colour by hand, pass
`{ name, light, dark }` instead, with the keys below. Both forms take `fonts` and `canvas`.

The same object feeds every renderer:

| Renderer | How it takes the theme |
| --- | --- |
| Live React, site default | `diagramThemeCss(theme, { scope: ":root" })` in a `<style>` in the document head (SSR, no flash) |
| Live React, one page | `<DiagramThemeScope theme={compoze}>` around the page, or `<div data-diagram-theme="compoze">` with `diagramThemeCss(compoze)` injected once |
| Static SVG (`uipack/static`) | `renderStatic(fig, { theme, mode: "dark" })` |
| Open canvas | The dialog copies the theme, and light or dark, from where the figure sits |

The colour keys are the `--ui-*` roles they stand in for: `ink`, `ink-2`, `surface` (the canvas),
`surface-raised` (node fill), `surface-2` (raised and hover fill), `line` and `line-soft` (default
ink at 26% and 13%), `accent`, `accent-ink` (default the accent), `flow-request`,
`flow-response`, `flow-change`, `flow-error`. `fonts` takes `text`, `label` and `heading` stacks;
a face left out follows the enclosing theme, then the page. `canvas` is `grid` (default), `dots` or
`plain`. Only `blueprint` ships: it is Technical's values with the drafting grid, and a figure
inside a `blueprint` scope draws exactly what it draws with no scope.

How it resolves: a scope sets private carriers (`--uipack-diagram-<role>`); each figure token reads
its carrier first and the page's role second, so the nearest scope wins, a page scope nested in the
site's overrides it, and a figure outside every scope is unchanged. Each colour is a
`light-dark()` pair, resolved by the nearest [theme host](../theming.md#light-and-dark), so one dark switch
flips every theme at once. A site with another switch sets `data-ui-theme` next to it.
`DiagramThemeScope mode="dark"` holds one mode for what it wraps, and `theme="dark"` on a `Figure` does it for one
figure. Remove any old `--uipack-*`
overrides on `.uipack` when adopting a theme: a host rule on the figure root still wins.

### Declaring themes in a spec

```yaml
components: { diagrams: blueprint }
diagram-themes: { default: site-paper, compoze: compoze, trading: trading }
```

`default` is the site's theme; every other key is a page or page group with its own. A theme UiPack
doesn't ship is described in the spec's `## Component looks` (its name in backticks with its
values, or the file that defines it). Always include `default`, use kebab-case names, and describe
every custom theme. A spec without `diagram-themes` draws `blueprint`.

## Tokens

Each token a figure reads, its theme role, and the role it reads outside every theme. The `blueprint` theme has
Technical's values ([the table](../specs/technical.md#role-values)) and leaves faces to the page.

| Token | Theme role | Outside a theme, reads |
| --- | --- | --- |
| `--uipack-fg` | `ink` | `--ui-ink` |
| `--uipack-muted` | `ink-2` | `--ui-ink-2` |
| `--uipack-bg` | `surface` | `--ui-surface` |
| `--uipack-surface` | `surface-raised` | `--ui-surface-raised` |
| `--uipack-surface-raised` | `surface-2` | `--ui-surface-2` |
| `--uipack-grid` | `line-soft` | `--ui-line-soft` |
| `--uipack-border` | `line` | `--ui-line` |
| `--uipack-accent` | `accent` | `--ui-accent-stroke` |
| `--uipack-accent-ink` | `accent-ink` | `--ui-accent-ink` |
| `--uipack-token-request` | `flow-request` | `--ui-flow-request` |
| `--uipack-token-response` | `flow-response` | `--ui-flow-response` |
| `--uipack-token-change` | `flow-change` | `--ui-flow-change` |
| `--uipack-token-error` | `flow-error` | `--ui-flow-error` |
| `--uipack-mono` | `font-label` | `--ui-font-label` |
| `--uipack-sans` | `font-text` | `--ui-font-text` |
| `--uipack-radius` | not themed | `--ui-radius` |
| `--uipack-node-radius` | not themed | `--ui-node-radius` |
| `--uipack-label-case`, `-weight`, `-tracking` | not themed | `--ui-label-case`, `-weight`, `-tracking` |
| `--uipack-stroke` | not themed | `--ui-stroke` |

Figures also fix, in their component code: a 1.25 connector
stroke with one arrowhead in the request direction, the shape of each flow (square request, circle
response, diamond change), an 11px rendered type floor and the filled-chip wash (55% in light, 28%
in dark). The full drawing rules are in the core
[style rules, Diagrams](../system/style.md#diagrams) and [layout rules](../system/layout/README.md#figures);
the words a figure carries are in [figure labels and captions](../system/writing/figures.md).

## User-flow and sequence parts

```uipack-demo flow-parts wide
The user-flow parts and the sequence parts, once each, in the page's theme.
```

| Part | Draws | Use for |
| --- | --- | --- |
| `Actor` | Circle with the person glyph (`icons.user`), mono role | Who acts; one per lane |
| `Screen` | Mini window: three-dot bar, title, mono lines | What they see |
| `Action` | Pill | What they do |
| `Decision` | Diamond, mono question | Where it branches; label branches with `Label` (`yes`, `no`) |
| `Outcome` | Accent stadium with a check | Where a lane lands; it is the accent's job |
| `LaneRule` | Faint `2 6` dotted rule | Between two actor lanes |
| `Lifeline` | Faint `3 5` dashed rule | Time under a participant (a `Node`) |
| `Activation` | 12-wide bar | While a participant does the work |
| `Message` | Numbered arrow, label above, optional `packet` | One message; the number sits on the sender's lifeline |
| `Lost` | Dashed line ending in a `Cross` | A message that never arrives |
| `SelfLoop` | Dashed loop off a lifeline | A retry or poll |
| `Note` | Dashed card, mono title | A budget or invariant beside a lifeline |

They draw from the theme tokens like every part, render in `uipack/static`, and take `flow` for
hover tracing. The catalogue's [user flow](../diagrams.md#user-flow) and
[sequence](../diagrams.md#sequence) are built from them.

## Node header strip

`Node strip="window" | "terminal" | "file" | "store"` adds a 16-unit header strip under a muted
hairline, saying what kind of thing the box is: three dots for a UI, app or page; `>_` for a CLI,
job or worker; a folded page for a document, config or spec; a bowed lip for a store.

- Optional, and off by default: use it only where the type adds meaning the label and icon don't.
- One strip per type, the same across the figure (every UI a `window`, not some).
- It never replaces the label or the icon; the icon and words centre in the body below it, so give
  a stripped node with a sub-label 56 or more units of height.
- Drawn from theme tokens only; text floors and the 8px grid are unchanged.

The [parts](../diagrams.md#parts) figure shows all four.

## Related

- [Component looks](README.md): every look and how a spec picks.
- [Figure parts API](../figure-api.md): the theme functions and the parts' props.
- [Architecture diagrams](../diagrams.md): the catalogue.
