# UiPack (v2.0.0)

UiPack (`uipack`) is the design system I use across [junxiong.dev](https://junxiong.dev), [notes.junxiong.dev](https://notes.junxiong.dev), and [ui.junxiong.dev](https://ui.junxiong.dev). It bundles React and SVG engineering diagrams, ink line-art 3D scenes, static-first charts and article blocks, a docs layout, presentation starters, and a full slide deck player (`uipack/deck`).

## Install

```sh
npm install github:ong6/uipack
# or inside a workspace / registry:
# npm install uipack
```

Peer dependencies: `react >= 18` and `react-dom >= 18` (plus optional `three` for `uipack/objects`, and `react-markdown` + `remark-gfm` for `uipack/docs`).

## Entries

| Entry | Stylesheet | Purpose | Reference |
| --- | --- | --- | --- |
| `uipack` | `uipack/theme.css` | Core SVG figure primitives (`Figure`, `Node`, `Connector`, `Packet`, `Bus`, `Lane`, `Group`, `Sequence`, `UserFlow`, `CurvePlot`, `Exploded`, `Explorable`, `Wordmark`, icons, diagram themes) | [Figure API](docs/figure-api.md), [Diagrams](docs/diagrams.md) |
| `uipack/presets` | `uipack/theme.css` | Ready-made typed SVG diagrams (`agentLoopParts`, `pipelineParts`, `syncLoopParts`, `ragPipelineParts`, `serviceMapParts`, `skillLifecycleParts`, `beforeAfterParts`) | [Diagrams](docs/diagrams.md) |
| `uipack/static` | — | Self-contained SVG export (`renderStatic`) for build-time light/dark diagrams | [Figure API](docs/figure-api.md) |
| `uipack/objects` | `uipack/objects.css` | Lazy ink line-art 3D object scenes (`ObjectScene`, `ObjectGallery`, `objectScenes`) | [3D objects](docs/objects.md) |
| `uipack/docs` | `uipack/docs.css` | Documentation layout (`DocsLayout`, `DocsMarkdown`, `extractDocsHeadings`, search index helpers) | [Docs layout](docs/docs-layout.md) |
| `uipack/charts` | `uipack/charts.css` | HTML/CSS article charts (`SpanChart`, `LayerStack`, progressive enhancement helpers) | [Charts](docs/charts.md) |
| `uipack/play` | `uipack/play.css` | Figures that play their story once and rest finished (`SpokeDial`, `TallyMatrix`, `Winnow`, `Courier`, `RaceChart`, `RankTower`, `GapBoard`, `Runway`), and the parts to build one (`usePlayback`, `PlayButton`, `Ticker`, `useFlip`, `useGlide`) | [Playing figures](docs/play.md) |
| `uipack/article` | `uipack/article.css` | Static article parts (`LayerHead`, `NoteCard`, `NoteCluster`, `TermList`, `Callout`, `ChangeNote`, `LinkList`, `Sorter`, `StepSlider`) | [Article parts](docs/article.md) |
| `uipack/presentations` | `uipack/presentations.css` | Slide starters with speaker guides and SVG export (`SlideStarter`, `SpeakerGuide`, `renderSlideSvg`) | [Presentations](docs/presentations.md) |
| `uipack/deck` | `uipack/deck.css` | Full slide deck player, presenter view, print/PDF export, bento/kinetic/consulting layouts, consulting charts (`BarChart`, `LineChart`, `StackedBar`, `Waterfall`, `Matrix2x2`, `HarveyTable`, `KpiTiles`), and `lintDeck` storyline checks | [Deck player](docs/deck.md), [Consulting slides](docs/deck-consulting.md), [Deck storytelling](docs/deck-storytelling.md) |

Shared tokens and self-hosted IBM Plex Sans / Mono fonts ship as `uipack/styles.css` and `uipack/fonts/*`.

## Quick start

```tsx
import "uipack/theme.css";
import { Figure, Defs, Node, Connector, Packet, route } from "uipack";

const path = route([216, 60], [400, 140], "h");

export function RequestFlow() {
  return (
    <Figure
      number="Figure 01"
      eyebrow="Request flow"
      title="One client, one service"
      caption="The client calls the service; the response rides the same path back."
      legend={[
        { label: "Request", kind: "request" },
        { label: "Response", kind: "response" },
      ]}
      viewBox="0 0 640 200"
      alt="A client node on the left connected to a service node on the right."
    >
      <Defs id="rf" />
      <Node x={16} y={40} w={200} h={40} label="Client" icon="client" flow="call" />
      <Node x={400} y={120} w={200} h={40} label="Service" icon="service" flow="call" />
      <Connector points={path} defs="rf" kind="request" flow="call" />
      <Packet points={path} kind="request" flow="call" dur={2.2} />
    </Figure>
  );
}
```

## Verification

```sh
npm run build
npm run verify
npm run check:deck -- <deck.tsx>   # visual slide auditor for uipack/deck decks
```

## Docs & Agents

- [docs/README.md](docs/README.md) — system overview and reference map
- [docs/agents/README.md](docs/agents/README.md) — how agents use UiPack on a site
- [AGENTS.md](AGENTS.md) — working on UiPack itself
