# Figure parts API

The reference for drawing a figure by hand with `uipack`: every part and its props, the connector
rule, hover, motion and the text floor, theming, the seven presets in `uipack/presets` and static
SVG export with `uipack/static`. Read the [diagram rules](system/style.md) and the
[Architecture diagrams](diagrams.md) first to pick a pattern; come here for the exact props.

| You need | Section |
| --- | --- |
| A part's props (`Figure`, `Node`, `Connector`, `Packet`…) | [Parts](#parts) |
| Where arrowheads and packets go | [The connector rule](#the-connector-rule) |
| Hover and flow highlighting | [Interaction](#interaction) |
| Packet motion, Pause and Replay, reduced motion, the 11px floor | [Motion](#motion) |
| Colours in a figure, a site or page theme | [Theming](#theming) |
| User flows and sequences | [Parts](#parts) (user-flow and sequence parts) |
| A ready figure from a typed spec | [Presets](#presets) |
| One SVG file for a README, slide or `<img>` | [Static export](#static-export) |

## Parts

- `Figure`: the frame. A header with the eyebrow, title (`headingLevel` picks the element), caption and [controls](#controls-and-legend); a canvas with a `background` of `dots`, `plain` or `ruled`, a `narrow` drawing that replaces the wide one whenever the figure is narrower than the wide drawing's own width (`narrowBelow`, default the `viewBox` width capped at 1120; measured on the figure, so it switches beside a sidebar as it does on a phone; a 720px window before it is measured), the legend in a strip under the canvas, and a `footer` for HTML below that. `theme` (`"light"` or `"dark"`) holds one mode; without it the figure follows the page. Owns the SVG timeline, hover and selection state, and the open canvas.
- `Lane`: mono column header, centred over `x..x+w`.
- `Group`: a boxed service (solid, centred title) or a dashed boundary (mono title).
- `Node`: a box with a label, a mono `sub`, an `icon`, an optional `strip` (`window`, `terminal`, `file`, `store`: a 16-unit header strip naming what kind of box it is; [rules](components/diagrams.md#node-header-strip)), an optional `hint` (one short sentence shown in a note beside the box when it is selected inside a Figure; a native tooltip elsewhere) and `href` (renders as a link with a focus ring). `Chip` and `Group` take the same `hint`.
- `Chip`: a pill for a connection slot, a queued item, a status flag. `shape="tag"` makes it a small-radius box for a symbol or a section (`Intro`, `parse()`); `soft` gives `kind` a lighter wash for the already-stored one beside a full-tint chip.
- `Connector`: a rounded orthogonal path with one arrowhead.
- `Bus`: a trunk with stubs and a junction dot at each join. `busStub` and `busStubs` give the same points to packets.
- `Packet`: a token that rides a connector's points, looping. It pops out slightly as it leaves (0 to 1.2 to 1 over 0.28 s) and shrinks away as it arrives (0.32 s, accelerating), on the motion's own clock, so Pause and Replay hold it too; `emerge={false}` keeps a constant size.
- `TreeRail`, `FolderMark`, `FileMark`, `Sheet`: a file tree. A trunk with square elbows and a junction dot at each child row; folder and page marks; a file as a card with its name as a tracked mono eyebrow, a title and note, and its contents under a dotted rule.
- `Sheet` takes `flow` and `hint` like a Node; `Lane` takes `flow` so it fades with its column; Sankey bands and bars start a hover.
- `CurvePlot`: one annotated curve: arrowed axes with tracked mono titles and end labels instead of ticks, a monotone smooth curve (it never overshoots a plateau), pinned mono callouts, an accent ring for the highlighted point and a bracket measuring what remains. `curveAt` reads the drawn curve's y at any x.
- `Badge`, `Label`, `Legend`, `Token`, `Defs`: step numbers, text with an underlay, the key, the shape itself, the arrowhead markers.
- `Wall`: solid slabs with a gap at each of its `holes`, standing (`axis="v"`) or lying (`"h"`); one layer of a layered-checks figure. `wallSegments` gives the runs.
- User-flow parts: `Actor` (`cx`, `cy`, `role`, `sub?`, `labelSide?`), `Screen` (`x`, `y`, `w`, `h?`, `title`, `lines?`, `accent?`), `Action` (`x`, `y`, `w`, `h?`, `label`, `sub?`), `Decision` (`cx`, `cy`, `r?`, `label`), `Outcome` (`x`, `y`, `w`, `h?`, `label`, `sub?`), `LaneRule` (`x1`, `x2`, `y`). Each takes `flow`.
- Sequence parts (participants are `Node`s): `Lifeline` (`x`, `y1`, `y2`), `Activation` (`x`, `y1`, `y2`, `accent?`), `Message` (`id`, `from`, `to`, `y`, `n?`, `label`, `kind?`, `dashed?`, `accent?`, `labelX?`, `packet?`), `Lost` (the same, ending in a `Cross`), `SelfLoop` (`id`, `x`, `y`, `h?`, `w?`, `side?`, `n?`, `kind?`, `packet?`), `Note` (`x`, `y`, `w`, `h`, `title`, `lines?`, `accent?`). [When to use each](components/diagrams.md#user-flow-and-sequence-parts).
- `Cross`: a ✕ where something stops, such as a lost message at the end of a dashed `Connector` with `arrow={false}`.
- `icons`: line glyphs in a 16px box (db, cache, queue, service, client, blob, agent, doc, model, tool, gateway, lock, key, clock, cron, browser, terminal, git, cloud, region, user, check, robot, chart, warning, more…). `marks`: my own marks for the tool family, plus `Wordmark` (`size?`, `live?`, `liveColor?`): the UiPack mark and the name. `live` (a `MarkCell`, 0 to 3 in reading order) moves the mark's dot to that cell and `liveColor` colours it (default the ink); every cell then carries `data-cell` and the dot `data-live`, so a host's CSS can move the dot. Without `live` it draws the one mark, the dot bottom right. The mark that says which of my sites you are on is `SiteMark` from `uipack/ui` ([the signature](signature.md)).
- Geometry: `anchor`, `route`, `pathFromPoints`, `pointAlong`, `trim`, `polylineLength`, `grid`.

### Parts for abstract subjects

A skill or a rule has no case to take off, so these give it a body ([abstract subjects](diagrams.md#abstract-subjects)).

- `Exploded`: the layers of one thing pulled apart (`x`, `y`, `w`, `d`, `gap`, `thickness?`, `layers`, `labelSide?`, `groups?`, `leader?`, `size?`). Isometric plates on dashed guides, each named on a mono leader with a muted `sub`; each layer takes a `tone` (`plain`, a flow hue, or the one `accent`) and a `texture` (`dots`, `hatch`, `grid`) so plain layers stay apart without another colour. `groups` (`label`, `sub?` lines, `from`, `to`) brackets runs of layers on the side away from the labels. It opens from a closed stack as it scrolls in, and hovering a layer lifts it. `explodedGeometry` returns each plate's corners and leader points. For an abstract subject drawn as an object: the parts of a skill, a request, a context window.
- `Explorable`: a `Figure` with one parameter the reader drags. `param` (`label`, `min`, `max`, `step?`, `initial`, `format?`), `render(value)` and `renderNarrow?(value)` (pure drawings), `readout?(value)` (the result beside the slider, the only live text). The native range input gives keyboard and touch; the footer stacks under 640px of frame.

### Controls and legend

The controls are icon buttons at the right of the header's first line: Open canvas, Replay, then Pause, which becomes
Play. Each has its name as `aria-label` and tooltip. They are 32px, and 44px on a touch screen. Replay and Pause go away
under reduced motion, with `static`, or with `controls={false}`; `expandable={false}` drops Open canvas.

The legend sits under the canvas in a strip of its own, so it stays put when a wide drawing scrolls. Pointing at an item
lights everything of that `kind`.

`chrome="quiet"` suits a landing page: no Open canvas, and a legend only when it tells two or more kinds apart.

### Label case

The small mono labels share one voice, set by the style: `--ui-label-weight`, `--ui-label-tracking` and
`--ui-label-case`. Write them in normal case: `title="Clients"`, not `"CLIENTS"`. The style decides whether they print in
capitals, and the words stay as written for search, copying and screen readers. It covers the
eyebrow, `Lane`, `Chip`, a mono `Label`, a dashed `Group`'s title, a `Sheet`'s name, an `Actor`'s role, a `Note`'s title,
`Exploded` layers, an `Explorable`'s parameter, and `CurvePlot`'s titles and callouts. Names, sub-labels and sentences are never changed. A
[static file](#static-export) has the capitals written in.

## The connector rule

One connector, one arrowhead, at the end, in the request direction. The response is the same points ridden backwards by a `Packet` with `reverse`. Two different relations between the same boxes (pull and push, say) are two connectors 16 units apart. A stub that joins a bus carries no arrowhead; the junction dot marks the join, and only a stub that enters a node gets a head.

Connectors stop 2 units short of their first and last point, and 4 short at the arrow end, so a head never touches a border. Packets start `r + 2` units after the source end and stop 12 before the arrowhead end, measured in the connector's own direction whichever way the packet rides, so a token never overlaps a border or a head. Check both by eye on a drawing you made.

## Interaction

Give parts a `flow` name (a string or a list), and pointing at a box shows what belongs with it. What lights depends on how many flow names the figure uses:

| The figure names | Pointing at a box |
| --- | --- |
| Several flows | Lights every part that shares the box's flow and dims the rest |
| One flow | Lights that box, its own connectors and the packets on them. The boxes at the other ends keep their normal look. The rest dims |
| None | Lifts that box only |

Selecting a box holds the same highlight. In the DOM, a lit part has `data-state="hit"` (accent stroke), a box at the other end `"near"`, and a dimmed part `"dim"` (opacity 0.35); with several flows the figure also carries `data-hover-flow`. Pointing at a legend item lights by `kind`, so "Response" lights every response line and packet. A box under the pointer also answers by itself, with its border, its fill or both. The change takes `--ui-dur-quick`. Touch screens get none of it (`@media (hover: hover)`).

## Motion

Packets animate with SMIL `animateMotion` (and an `animateTransform` scale for the pop and the shrink). I picked SMIL over CSS `offset-path` because `Figure` can then drive the whole SVG timeline with `pauseAnimations()` and `setCurrentTime(0)`, which is what Pause and Replay do; every packet keeps its offset after a replay and nothing needs JavaScript per frame. It works in Chromium and WebKit.

Packets move only while the drawing can be seen. Off screen, in a hidden tab, or in whichever of the wide and narrow drawings is not showing, the clock stops, and it goes on from the same point when the drawing is back. This doesn't touch the Pause button, and a reader's own pause holds.

Under `prefers-reduced-motion: reduce` a packet renders once at `at` and never moves, and Replay and Pause disappear. `at` defaults to `(0.5 + delay / dur) mod 1`, so packets that share a path spread out instead of stacking on the midpoint. Server rendering also produces the static token; motion starts after mount.

### Entrance

A figure that starts below the fold washes in once as it scrolls into view, top down, in under a second. The finished drawing is always painted first, and nothing already on screen is hidden again: only parts still outside the window animate. It is skipped when

- any of the figure is on screen when the page loads;
- more than 25% of it (or of the window, when the figure is taller than that) is in view the first time it is seen, as after a jump to an anchor;
- the reader prefers reduced motion, the figure is `static` or exported, or the page has `<html data-uipack-entrance="off">`.

### Text floor

`Figure` takes `minFont` (default 11 CSS px). It measures the width each drawing renders at with a ResizeObserver (1088 assumed before that, and on the server) and turns the floor into user units from the viewBox width, so Node, Lane, Label, Chip, Badge and Group never draw text under 11px however wide the viewBox is. Pass `measuredWidth` when you know the width up front, or `minFont={0}` to turn the floor off. A host that draws figures scaled down with a transform (a thumbnail, a gallery card) wraps them in `FigureLayoutWidthContext.Provider value={designWidth}`, so the floor reads the width they lay out at rather than the scaled one; a Figure's own `measuredWidth` wins.

## Theming

The figure root (`.uipack`) reads every colour and face through a private `--uipack-*` name in
`src/theme.css`. Each reads a [diagram theme](components/diagrams.md#diagram-themes)'s carrier
first and the page's `--ui-*` role second (`--uipack-fg` is
`var(--uipack-diagram-ink, var(--ui-ink))`). With no theme, a figure takes the active style's
values: Technical by default, another registered style through `uiStyle` or `data-ui-style`
([style contract](system/style.md)).

A site or page colours its figures with one theme object:

```tsx
// app/layout.tsx (Next.js): the site default, both modes, in the server HTML
import { defineDiagramTheme, diagramThemeCss } from "uipack";
import { compoze, siteTheme } from "./diagram-themes"; // each: defineDiagramTheme({ name: "compoze", accent: "#6d28d9" })

const css = diagramThemeCss(siteTheme, { scope: ":root" }) + diagramThemeCss(compoze);
export default function Layout({ children }) {
  return (<html><head><style dangerouslySetInnerHTML={{ __html: css }} /></head><body>{children}</body></html>);
}
// app/projects/compoze/page.tsx: the page theme wins inside it
<div data-diagram-theme="compoze">…figures…</div>   // or <DiagramThemeScope theme={compoze}>
```

| Export | Does |
| --- | --- |
| `defineDiagramTheme(theme)` | Makes a theme from a kebab-case `name` and an `accent`, with an optional `ink` and `paper` (all hex), or from every required colour in `light` and `dark`. Takes `fonts` and `canvas` (default `"grid"`) either way. Throws on a mistake |
| `blueprint` | The built-in theme: Technical's values, the drafting grid, faces from the page; identical to no theme |
| `diagramThemeCss(theme, { scope? })` | A stylesheet string: the carriers on `scope` (default `[data-diagram-theme="<name>"]`) |
| `DiagramThemeScope` (`theme`, `mode?`, `className?`, `style?`) | A `display: contents` element with `data-diagram-theme` and the carriers inline (SSR-safe); `mode` holds light or dark for what it wraps |
| `diagramThemeVars(theme)` | The carriers as a style object |
| `diagramColors(theme, mode)` | One mode's colours with the optional roles filled (line weights, accent ink) |

Light and dark: a figure inherits the mode of the nearest [theme host](theming.md#light-and-dark) or
`DiagramThemeScope mode`, and is light with none. A site with another dark switch sets `data-ui-theme` next to it.
Pass `theme="light"` or `theme="dark"` to `Figure` to hold one mode: it sets `data-theme`, so the figure becomes a
theme host for what it holds. Open canvas opens in the mode the figure had where it sat. Strokes are `currentColor`,
so one accent per figure does the highlighting.

A site with no diagram theme needs none: its figures take the page's roles, brand inputs included. An older host
may set the `--uipack-*` aliases on `.uipack` itself; replace that with a theme.

The controls (`.uipack__ctl`) take `--ui-radius-sm`. A host with a control radius of its own sets
`--uipack-ctl-radius` on the figure or an ancestor. Boxes in a drawing take `--ui-node-radius`; a static file keeps 6px.

## Signature

`FigureSignature` signs every figure inside it with a 16px mark and a short label, muted, at the bottom right of the
frame, so a screenshot keeps it. The two are one link.

```tsx
import { FigureSignature } from "uipack";

<FigureSignature site={{ cell: 1, href: "https://harbour.example", label: "harbour.example" }}>{children}</FigureSignature>
```

`cell` is where the mark's dot sits: 0 top left, 1 top right, 2 bottom left, 3 bottom right. With no provider a
figure has no signature. Decks, thumbnails and the open canvas's toolbar never show one. How the author's sites use
it: [the signature](signature.md).

## Presets

Seven figures from a small typed spec, each with wide and narrow drawings, packets on the flows that matter, and hover flows wired. Import from `uipack/presets`. Each is a function that takes the spec, with its header text under `figure` (`alt` is required), and returns the element. `agentLoopParts`, `syncLoopParts` and `pipelineParts` return the drawing without the frame.

| Preset | Spec | Shape |
|---|---|---|
| `serviceMap` | `clients`, `platform { title, cells, footer? }`, `resources`, `sinks?` | Three lanes, a bus each side, a change stream below. |
| `agentLoop` | `user`, `agent`, `tools`, `boundary`, `output` | Request in, tool calls out and results back, a deterministic check before the output. |
| `ragPipeline` | `sources`, `ingest`, `index`, `query`, `stages`, `answer` | Ingest lane on top writing to an index, query lane below reading from it. |
| `skillLifecycle` | `author`, `evaluate { baseline }`, `version`, `consumers`, `feedback` | Author, evaluate against a baseline, version, install everywhere, feedback back. |
| `syncLoop` | `upstream { items }`, `consumers [{ hooks?, plugin? }]` | One upstream, pull and push per consumer, a one-way plugin read. |
| `beforeAfter` | `before { stages }`, `after { stages, changed }` | Two stacked panels; the changed stage and its inbound edge in accent. |
| `pipeline` | `stages`, `queue? { after, depth }` | A line of stages with a queue between two of them. |

See them live at [ui.junxiong.dev/gallery](https://ui.junxiong.dev/gallery).

## Static export

`uipack/static` turns a figure into one SVG file with no dependency on the page: every CSS variable
becomes a literal, fonts are declared inline, and the SMIL packets stay in when you want them. Made
for a README, a Markdown site or a slide, where the file goes through `<img>` and `currentColor`
never reaches the drawing.

It is for Node scripts and builds. A React server component can't import it, because it draws with
`react-dom/server`, which React refuses to load there. On a server page use the live figure, or read a file the
build wrote.

```ts
import { writeFileSync } from "node:fs";
import { agentLoop } from "uipack/presets";
import { renderStatic } from "uipack/static";

writeFileSync("figure.svg", renderStatic(agentLoop(spec), { theme: "dark", motion: true }));
// A diagram theme, both files from one object:
for (const mode of ["light", "dark"] as const)
  writeFileSync(`figure-${mode}.svg`, renderStatic(agentLoop(spec), { theme: notesTheme, mode }));
```

A diagram theme draws its own canvas ground (`grid`, `dots`, `plain`); the older forms keep the dot
grid. Faces given as `var(--…)` fall back to Technical's stacks in a static file, which cannot read
the page. A variable the theme does not set takes the part's own fallback, as it does live, and a
dark file carries the dark chip wash: a filled `Chip` prints its 55% wash in light (the fallback) and
28% in dark.

| Option | Default | Does |
|---|---|---|
| `theme` | `"light"` | a diagram theme (`blueprint`, `defineDiagramTheme(…)`), or the older `"light"`, `"dark"`, or `{ base, ...overrides }` with any `--uipack-*` key as a literal |
| `mode` | `"light"` | which half of a diagram theme to draw; the older forms carry their own |
| `motion` | `true` | keep `animateMotion` (it runs inside `<img>` in every current browser) or render each packet once at its `at` |
| `frame` | `true` | draw the eyebrow, title, caption and legend above the drawing, and the border, in SVG; `false` gives the bare drawing |
| `background` | `true` | paint the canvas and its grid; `false` lets the page surface show through |
| `width` | viewBox width | the file's `width` attribute; height follows |
| `minFont` | `11` | text floor in CSS px at the width the file is shown at (1088 when `width` is not given) |
| `signature` | none | the `site` object of [`FigureSignature`](#signature): signs the frame |

### Inlined in a page

An SVG inlined in the page (a Markdown blog, say) can behave like a live figure. Wrap each drawing in
an element with the class `uipack-static`, import `uipack/theme.css`, and call `enhanceFigure(root)`
in the browser on the element that holds the figure's drawings; it returns a cleanup.

```ts
import { enhanceFigure } from "uipack";
import "uipack/theme.css";

const cleanups = [...document.querySelectorAll<HTMLElement>(".figure")].map((el) => enhanceFigure(el));
```

A box lifts on hover from the CSS alone. The script adds:

- **Tracing.** Pointing at a box lights its connectors, their packets and the boxes they reach, read from the drawing
  itself. In a drawing of several flows, everything sharing the box's first `flow` lights too. In a drawing of one flow,
  the boxes at the other ends keep their normal look, as in a live figure.
- **Rest.** Packets stop while the drawing is out of sight. A drawing the page has paused itself is left alone, and one
  inside `data-paused="true"` doesn't start again when it comes back.
- **The [entrance](#entrance),** under the same rules. `enhanceFigure(root, { entrance: true })` overrides the page's
  `data-uipack-entrance` setting for one figure.

The file's root carries the two
colours the hover rules read, so a dark drawing hovers in its own theme.

The input is what a preset returns, a `<Figure>` element, or a bare `{ children, viewBox }`. Through `<img>`,
the packets move when `motion` is on and hold still when it is off.
