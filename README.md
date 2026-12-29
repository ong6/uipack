# UiPack

UiPack (`uipack`) is the React design system behind [junxiong.dev](https://junxiong.dev), [notes.junxiong.dev](https://notes.junxiong.dev), [trading.junxiong.dev](https://trading.junxiong.dev) and [ui.junxiong.dev](https://ui.junxiong.dev), where every part is shown. It has page parts, engineering diagrams, charts, article blocks, a docs layout, 3D objects in ink line art, and slides. Every colour, face and corner comes from CSS variables, so a few CSS imports and five settings give it your own look, in light and dark.

## Install

```sh
npm install --allow-remote=root https://github.com/ong6/uipack/archive/refs/tags/v3.2.0.tar.gz
```

npm 12 refuses packages from a URL without that flag; older versions ignore it. Put `allow-remote=root` in the project's `.npmrc` too, so a later `npm install` or `npm ci` works. To update, install the URL of a newer tag. The package called `uipack` on the npm registry is somebody else's.

React 18 or later is needed. Three entries use a package you add yourself: `three` for `uipack/objects`, `react-markdown` and `remark-gfm` for `uipack/docs`, and `cmdk` for the command menu in `uipack/ui`.

## Quick start

In a new Vite or Next.js app, first clear the starter's own CSS rules in `src/index.css` and `src/App.css` (Vite) or `app/globals.css` (Next.js): they are unlayered and would override `uipack/base.css`.

Then paste into `src/App.tsx` (Vite) or `app/page.tsx` (Next.js):

```tsx
import "uipack/theme.css";
import { Connector, Defs, Figure, Node, Packet, route } from "uipack";

const path = route([216, 60], [400, 140], "h");

export default function App() {
  return (
    <Figure
      eyebrow="Request flow"
      title="One client, one service"
      caption="The client sends a request to the service along a routed connector."
      legend={[{ label: "Request", kind: "request" }]}
      viewBox="0 0 640 200"
      alt="A client on the left connected to a service on the right."
    >
      <Defs id="flow" />
      <Node x={16} y={40} w={200} h={40} label="Client" icon="client" flow="call" />
      <Node x={400} y={120} w={200} h={40} label="Service" icon="service" flow="call" />
      <Connector points={path} defs="flow" kind="request" flow="call" />
      <Packet points={path} kind="request" flow="call" />
    </Figure>
  );
}
```

In Next.js this page is a server component, and it can import every entry but `uipack/static`. Parts that need the browser cross to the client by themselves, and plain functions such as `route()` and the presets run on the server. `uipack/static` writes SVG files with `react-dom/server`, which React keeps out of server components: call it from a Node script or a build step.

## Your own look

Import `uipack/brand.css` last and give it five values, in `src/index.css` in Vite or `app/globals.css` in Next.js (having cleared the starter's rules first).

```css
@import "uipack/base.css"; /* plain HTML, and the uipack-* classes */
@import "uipack/ui.css"; /* the parts in uipack/ui */
@import "uipack/theme.css"; /* diagrams */
@import "uipack/brand.css"; /* the whole look, from the five values below */

:root {
  --ui-brand: #1f6f5c;
  --ui-neutral: #1c2b28;
  --ui-radius-base: 6px;
  --ui-font-text: system-ui, -apple-system, sans-serif;
  --ui-font-label: ui-monospace, Menlo, monospace;
}
```

Use system faces as shown, or load your own `@font-face` / font stylesheet when you choose a custom face. Keep the lines for the parts you use, and take the quick start's stylesheet import out of the component. Each stylesheet works alone and brings the variables and fonts it needs. When you use several, import them together in one stylesheet, as here: Vite then includes the fonts once, and not once for each JavaScript import. [Theming](docs/theming.md) has the optional inputs and every role.

## Dark mode

Parts are light unless something around them says otherwise. They follow the nearest `.dark`, `.light`, `data-theme="dark"` or `data-ui-theme="dark"`, and `data-ui-theme="system"` follows the reader's system. `themeScript()` and `ThemeToggle` from `uipack/ui` set both `data-theme` and `.dark`/`.light` on `<html>` before the first paint, follow the system live until the reader chooses, and remember the choice.

## Tailwind and shadcn/ui

With Tailwind CSS v4, in the stylesheet that imports Tailwind:

```css
@import "tailwindcss";
@import "uipack/tailwind.css";
@import "uipack/parts/base.css" layer(components);
@import "uipack/parts/ui.css" layer(components);
@import "uipack/parts/theme.css" layer(components);
@import "uipack/parts/brand.css";

:root {
  --ui-brand: #1f6f5c;
  --ui-neutral: #1c2b28;
  --ui-radius-base: 6px;
  --ui-font-text: system-ui, -apple-system, sans-serif;
  --ui-font-label: ui-monospace, Menlo, monospace;
}
```

Your utilities then win over the pack's own rules, and roles become utilities such as `bg-surface` and `text-ink-2`. Import no pack stylesheet from JavaScript, the quick start's included: there it is in no layer and beats your utilities. Other stylesheets take the same form as `theme.css`. The files in `uipack/parts` leave out the variables and fonts, which `uipack/tailwind.css` has already brought. The last import is for your own brand and takes no layer.

In a shadcn/ui app, replace `uipack/tailwind.css` with one of these two:

- `uipack/shadcn.css` gives the app this look: it fills shadcn's variables from the roles.
- `uipack/inherit-shadcn.css` gives the pack the look your app already has. Leave out `brand.css` with it.

`themeScript()` and `ThemeToggle` sync both `data-theme` and `.dark`/`.light` on `<html>` out of the box, so shadcn's `.dark` variables and Tailwind's `dark:` utilities work without extra wiring.

## Entries

| Entry | Stylesheet | What it holds | Reference |
| --- | --- | --- | --- |
| `uipack` | `theme.css` | `Figure` and the parts drawn in it: `Node`, `Connector`, `Packet`, `Lane`, `Group`, `Sequence`, `CurvePlot`, `Exploded`, `Explorable`, icons, diagram themes, and `FigureSignature` to sign your figures | [Diagrams](docs/diagrams.md), [figure parts](docs/figure-api.md) |
| `uipack/ui` | `ui.css` | `SiteHeader`, `Section`, `StatTiles`, `CodeBlock`, `CommandMenu`, `ThemeToggle`, `SiteMark`, `SiteSet`, `TitleBlock`, `DimensionRule` | [Page parts](docs/ui.md) |
| `uipack/presets` | `theme.css` | Diagrams from a description: `serviceMap`, `agentLoop`, `ragPipeline`, `skillLifecycle`, `syncLoop`, `beforeAfter`, `pipeline` | [Diagrams](docs/diagrams.md) |
| `uipack/static` | none | `renderStatic`: a figure as one SVG string, in a Node script or a build | [Figure parts](docs/figure-api.md) |
| `uipack/charts` | `charts.css` | `SeriesChart`, `TrendSparkline`, `SpanChart`, `LayerStack` | [Charts](docs/charts.md) |
| `uipack/article` | `article.css` | `Callout`, `NoteCard`, `NoteCluster`, `TermList`, `LayerHead`, `ChangeNote`, `LinkList`, `Sorter`, `StepSlider` | [Article parts](docs/article.md) |
| `uipack/docs` | `docs.css` | `DocsLayout`, `DocsMarkdown`, `extractDocsHeadings` and a search index | [Docs layout](docs/docs-layout.md) |
| `uipack/mobile` | `mobile.css` | A phone app made of web screens: `MobileApp`, `AppBar`, `ActionDock`, `TabBar`, `Row`, `TaskRow`, `Choice`, `BottomSheet`, `showToast` | [Mobile parts](docs/mobile.md), [the guide](docs/system/mobile.md) |
| `uipack/play` | `play.css` | Parts for a figure that plays once: `usePlayback`, `PlayButton`, `Ticker`, `useFlip`, `useGlide`, `useSwapFade` | [Playing figures](docs/play.md) |
| `uipack/objects` | `objects.css` | `ObjectScene`, `ObjectGallery` | [3D objects](docs/objects.md) |
| `uipack/presentations` | `presentations.css` | `SlideStarter`, `SpeakerGuide`, `renderSlideSvg` | [Slide starters](docs/presentations.md) |
| `uipack/deck` | `deck.css` | `DeckPlayer`, slide layouts, slide charts such as `BarChart` and `Waterfall`, and `lintDeck` | [Deck player](docs/deck.md), [consulting slides](docs/deck-consulting.md) |

Four more files belong to no entry: `uipack/styles.css` (the variables and fonts alone), `uipack/tokens.css` (the variables without the fonts), `uipack/fonts/*`, and `uipack/templates/*`, full pages to copy: `landing`, `dashboard`, `article` and `phone`, each a `.tsx` with its `.css`. The phone app comes in three looks: `phone`, `phone-sill` and `phone-prints`.

## More

- [Quickstart for agents](docs/agents/quickstart.md): everything needed to build a page
- [Documentation](docs/README.md) and the [changelog](CHANGELOG.md)
- [AGENTS.md](AGENTS.md): working on UiPack itself
