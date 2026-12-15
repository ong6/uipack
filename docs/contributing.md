# Contributing

Recipes for the common additions to UiPack, with every file each one touches. Read [AGENTS.md](../AGENTS.md), [design direction](design-direction.md) and [component-first](component-first.md) first; this page is the file list, not the design rules. Where a list must be kept in step with another, a unit test names the one you missed.

## Built files

`dist/` is built, never committed (gitignored). Run `npm run build` before the unit tests and typecheck, which read it; `npm run verify` runs `build`, `typecheck`, `lint`, and `test` together.

## The shape of an entry

Every package entry (`uipack`, `uipack/deck`, `uipack/article`…) has the same parts:

| Part | Where | Checked by |
| --- | --- | --- |
| A barrel that lists every export by name (no `export *`) | `src/<entry>/index.ts` | `test/exports.test.tsx` (no name in two entries) |
| A main component that renders on the server | the entry | `test/ssr.test.tsx` (node environment, no React warnings) |
| CSS scoped under one root class (`.uipack-<entry>`), tokens on that class, no bare element rules | `src/<entry>/<entry>.css` | review & `test/no-hex.test.tsx` |
| A doc with the import, the props table and the limits | `docs/<entry>.md`, indexed in `apps/ui/src/docs-manifest.ts`, and a row in the root README's Entries table | `files` ships `docs/`, `test/docs-links.test.tsx` |
| A live showcase page or section in the docs site, registered in the catalog | `apps/ui/src/catalog.ts` | `apps/ui` typecheck & build |
| Unit tests for the pure parts, SSR, and contracts | `test/<entry>.test.tsx` | `npm test` |

Shared building blocks, so a new part does not grow its own copy:

- `src/env.ts`: `useIsoLayoutEffect` (SSR-safe layout effect), `usePrefersReducedMotion()` (the one reduced-motion subscription; a new part uses it rather than its own `matchMedia`), `prefersReducedMotion()` and `onReducedMotionChange()` for code outside React, `REDUCED_MOTION_QUERY`, `useLatest`, `useHydrated`, and `keepFocusedInView` (onFocus for a horizontally scrolling row, so a focused item and its ring are never half hidden).
- `src/zoom-math.ts`: the fixed-point zoom (`zoomFrame`, `zoomSamples`, `easeInOutCubic`, `smoothstep`).
- `src/presets/shared.tsx`: `textPx`, `fits`, `fit` and `nodeWidthFor`, the text-width estimates presets size boxes with.
- Prop names: `theme` (`"light" | "dark"`; omitted, follow an ancestor's `data-theme`), `motion` (`"auto" | "none"`), `interactive` (`false` renders one still frame: thumbnails), `alt` (the accessible description), `number` (the figure number), `className`. Use these names for the same ideas.

## A new visual style

Each website has one spec ([how to write one](specs/README.md)); Technical is the package's default look
(the docs site's own spec extends it); Motion is the second implemented style ([its spec](specs/motion.md)). UiPack renders another site's look by adding one value set in
`src/styles`, registering it in `uiStyles`, and testing it. The full recipe, with every file and
test, is in [Building a style from a spec](specs/README.md#building-a-style-from-a-spec); the contract is
[docs/system/style.md](system/style.md#the-role-contract). In short:

1. **The value set**: `src/styles/<id>.css`, one `[data-ui-style="<id>"]` block inside
   `@layer uipack.tokens` that sets every role (`test/style-values.ts` lists them;
   `test/style-roles.test.tsx` fails on a missing one), ornament slots and treatment roles
   included. Never edit Technical's values to get a look; add a component only for a new part.
2. **Faces**, if the style brings one: a latin-subset woff2 in `src/styles/fonts/` with its OFL
   licence, and an `@font-face` (`font-display: swap`) with a metric-matched `… Fallback` face in
   `src/styles/fonts.css`.
3. **Register it**: `styleFiles` in `scripts/css-bundles.ts`, `UiStyleId` and `uiStyles` in
   `src/style.ts` (summary, fonts, the face to preload, its opt-in `prefers` order and `layout`),
   `STYLE_FILES` in `test/style-values.ts`.
4. **Test it**: role completeness and contrast in both themes (`test/style-roles.test.tsx`), no hex
   outside `src/styles` (`test/no-hex.test.tsx`), label fit with the new faces (`test/geometry.test.tsx`,
   `test/charts.test.tsx`), and screenshots at 1440 and 390 in both themes, inspected by eye.
5. Mark the spec implemented, add the style to `docs/system/style.md`, then run `npm run verify`.

## A new docs-site page

1. `apps/ui/src/docs-manifest.ts` and `apps/ui/src/catalog.ts`: register `id`, `group`, `label` (nav text and `h1`), `path`, `file`, and `intro` (one sentence). Optional: `title` when the label names only a sub-view, `query` and `isDefault` for sub-views of one path (the decks), `styleName` when its content is not Technical.
2. For a custom showcase page component, create `apps/ui/src/<Name>Showcase.tsx` (default export) rendering the page's content inside `ShowcaseShell`, reading theme via `useShowcaseTheme()`. Sections use `<section data-catalog-entry id>` with a sentence-case `h2`; figures inside keep `headingLevel` 3. Page-specific CSS lives in `apps/ui/src/<name>-showcase.css` with classes no library entry uses.
3. Map the route id to the module name in `apps/ui/src/routes.ts`. Name a new module `<Name>Showcase`: `apps/ui/src/main.tsx` lazy-loads showcase modules and `apps/ui` typecheck verifies route mappings.
4. Run `npm run typecheck`, `npm run lint`, and `npm run build` in `apps/ui`, and verify the page visually in light and dark at 1440 and 390 ([tier-1 checks](grading/tier-1.md)).

## The docs site's pages

What holds for the pages of the docs site itself (`apps/ui/`), beyond a docs page's Markdown:

- Two pages sit outside the docs manifest, each a mode of the shell without the sidebar. The Assets tab (`/gallery`, `apps/ui/src/GalleryShowcase.tsx`): a live grid of every registered asset with no prose, generated from the same registries the docs render; each card links to its docs page. A new kind of asset gets a block there; a new instance of an existing kind appears by itself. The landing page (`/`, `apps/ui/src/LandingShowcase.tsx`, built to the landing recipe): its words are data in `apps/ui/src/landing/content.ts`, each from the doc it links (pages by manifest id), its install line comes from `apps/ui/src/release.ts`, its site map is the manifest, and its figures and previews are live UiPack parts loaded as they near the viewport. "What UiPack is" (`docs/README.md`) is the first docs page, at `/what-uipack-is`.
- Every docs-site page renders its Markdown file listed in `apps/ui/src/docs-manifest.ts`; live demos are `uipack-demo` blocks registered in `apps/ui/src/demos.tsx`, and the demo modules show, never explain: rules, tables and budgets live in the Markdown.

## Which slide system

Two entries draw slides. New slide work goes in `uipack/deck`; `uipack/presentations` is kept for single-slide starters and SVG export.

| Entry | Role | Add to it when |
| --- | --- | --- |
| `uipack/deck` | The deck player: a whole talk on a 1920×1080 canvas with one transition grammar, builds, an overview and storyline lint, a speaker view, a read view and PDF export. Slide parts and the consulting charts live here. | Any new slide, part, chart, transition or example deck. |
| `uipack/presentations` | Slide starters: three single 16:9 layouts (Opening, Explanation, System) as serializable data with a speaker guide, rendered by `SlideStarter` or exported to SVG by `renderSlideSvg`. | Fixes to those three layouts and their SVG output only. |

## A new example deck

1. `apps/ui/src/<name>Deck.tsx` exports `DeckSlide[]` (and `LintOptions` if it follows a storyline template). Build slides from `Slide`, `Morph`, `Build`, `Bento` and the consulting parts; sizes are canvas pixels on 1920×1080.
2. Add `{ id, slides, lint }` to `deckExamples` in `apps/ui/src/deckExamples.ts`.
3. Add its entry in `apps/ui/src/docs-manifest.ts` (`path: "/deck"`, `query: { deck: "<id>" }`, `label`, `title: "Deck player"`, `intro`). `/deck?deck=<id>` now opens it.
4. Run `lintDeck` on it (the overview's Storyline tab shows the findings) and `npm run check:deck -- <deck.tsx>` in `packages/uipack`.

## A new slide part or chart

1. The part: layout parts in `src/deck/parts.tsx` (or `bento.tsx`), consulting charts one per file in `src/deck/consulting/charts/` (shared frame, text and fills in `shared.tsx`; add the new file to `charts/index.ts`). Sizes are canvas pixels; a chart measures its box with `useChartSize` and takes `alt`, `width` and `height` like the others.
2. Its maths as pure functions in `src/deck/consulting/scale.ts` (scales, ticks, layouts, `wrapToWidth`, `formatValue`), unit-tested in `test/deck-consulting.test.tsx`.
3. Styles in `src/deck/deck.css` or `src/deck/consulting/consulting.css`, under `.uipack-deck`, using the deck tokens (`--deck-fg`, `--deck-accent`, `--deck-radius`, `--deck-settle`…). Text on a slide is at least `MIN_TEXT_PX` on the canvas.
4. Export it by name from `src/deck/consulting/index.ts` and again in the consulting block of `src/deck/index.ts`. `test/exports.test.tsx` fails if the second is missing or another entry already uses the name (`Callout` is article's; deck's is `Annotation`).
5. Document it in the parts table of `docs/deck-consulting.md` (or `docs/deck.md`), and use it on a slide of an example deck.
6. Run `npm run verify` and `npm run check:deck -- <deck.tsx>`.

## A new web part

For a site page part (a stat strip, a product surface, a closing block) built in site CSS on top of `uipack/styles.css` roles. A significant visual follows [component-first](component-first.md) first.

1. The part: read only `var(--ui-*)` roles and site tokens; no hex literal (`test/no-hex.test.tsx`). Anything a style should draw differently is a treatment role ([style contract](system/style.md), "Treatment roles"), never a new layout per style.
2. Styles scoped to the site surface, with the interaction polish in [design direction](design-direction.md#interaction-polish-the-standard-for-every-new-part-figure-and-page), a real 390px layout and 44px targets.
3. Add unit tests including the server render (`test/ssr.test.tsx`).
4. Document any rule changes in [web principles](web-principles.md).
5. Run `npm run verify`.

## A new figure pattern

The diagrams page shows each pattern once, simplest first. Add one the first time a published figure (notes, homepage) uses a pattern the page does not show.

1. The figure: `apps/ui/src/figures/<pattern>.tsx`, a `Figure` built from library parts, with a wide drawing and an authored `narrow` drawing below 720px, neutral content (no real systems), and `controls={false}` if nothing moves.
2. Register the figure in `apps/ui/src/figure-rows.ts` (and `apps/ui/src/figures/index.tsx`) with an `intro` that starts "Use when…" and names the parts it is built from, placed by complexity.
3. If the figure needs a mark that published figures share (as `Wall` and `Cross` were), promote it to `src/` with a test and a line in [docs/figure-api.md](figure-api.md#parts) instead of drawing it locally, then run `npm run verify`. Candidates still drawn locally are listed at the end of this page.
4. Check geometry invariants (`test/geometry.test.tsx`) and inspect at 1440 and 390: arrowheads clear of nodes, packets clear of heads, text inside node boxes, the 11px text floor, and no motion controls on a still figure.

## A new package entry

1. `src/<entry>/index.ts`, exporting every name explicitly. Add its main component to `entries` in `test/ssr.test.tsx`, which fails until every entry renders on the server.
2. `scripts/entries.ts`: `<entry>: "src/<entry>/index.ts"`. `scripts/build.ts` builds `dist/<entry>.js` and `dist/types/<entry>/index.d.ts` from it (ES modules only).
3. `package.json` `exports`: `"./<entry>": { "types": "./dist/types/<entry>/index.d.ts", "development": "./src/<entry>/index.ts", "default": "./dist/<entry>.js" }`, with `types` first (TypeScript takes the first condition that matches). There is no `require` condition: the package is ES modules only.
4. If it has styles: a line in `scripts/css-bundles.ts` (`{ out: "<entry>.css", ...withStyles(...) }`) and `"./<entry>.css": "./dist/<entry>.css"` in `exports`. `test/package.test.tsx` fails until `scripts/entries.ts`, `scripts/css-bundles.ts`, and `package.json` `exports` agree.
5. Keep heavy dependencies out of the default entry: Three.js stays behind an optional, lazy entry (`uipack/objects`). A heavy dependency an entry needs goes in `peerDependencies` in `package.json` and in `peerDependenciesMeta` with `{ "optional": true }` (so consumers who skip the entry never install it).
6. Docs: `docs/<entry>.md` (shipped via `docs` in `files`), a page in `apps/ui/src/docs-manifest.ts`, a row in the root README's Entries table, and a line in `src/README.md`.
7. Run `npm run verify` and `node scripts/load-entries.mjs` (imports every built entry and resolves every file export).

## Formatting & linting

Prettier owns the format of code, styles and config (`.prettierrc.json`: print width 130, double quotes, semicolons, trailing commas). Run `npm run format` before committing; `npm run format:check` verifies formatting. `.prettierignore` leaves out generated files (`dist/`, `package-lock.json`) and Markdown, whose compact tables Prettier would pad to their widest cell. In Markdown, keep tables unpadded and one paragraph to a line. Oxlint (`npm run lint`, `.oxlintrc.json`) checks correctness (including React hooks rules, unhandled promises, and unused code). A value that handlers, timers or loops need at its latest goes through `useLatest` (`src/env.ts`), not a ref written during render; markup that exists only with JavaScript running uses `useHydrated`. `tsc --noEmit` (`npm run typecheck`) also fails on unused locals and parameters; prefix a parameter kept for its position with `_`.

## Candidates

Drawn locally in `apps/ui` today, worth promoting once a second figure needs them:

- **Sankey bands and bars** (`apps/ui/src/figures/flowVolumes.tsx`): the layout (column stacking, band ordering by source and target) is generic, but its API (node and link data, label placement beside bars, the narrow drawing that drops a column) needs a second real use to settle.
- **Caught mark** (`apps/ui/src/figures/layeredChecks.tsx`): the half-opaque diamond an item leaves where a `Wall` stops it. It is close to `Token kind="change"`; a `Token` variant would be the likely home.
