# Testing

What the unit, SSR, contract, and visual deck suites check, what browser verification should cover, and known engine quirks. This page is for changing UiPack itself; to check a page you built, use the [quickstart's check](agents/quickstart.md#7-check-before-you-finish). The pre-commit commands are in [AGENTS.md](../AGENTS.md#verification) (`npm run verify`, `node scripts/load-entries.mjs`, and `npm run check:deck` for decks).

## Grading a page

To grade a page the same way every time (13 mechanical checks at 1440 and 390, light and dark, then blinded pairwise judging and a fixed brief set), see [How to grade](grading/README.md) (`docs/grading/`).

## Commands

Run inside `packages/uipack`:

- `npm run build` — builds `dist/` (`tsx scripts/build.ts`: parallel `tsup` ESM bundles, `tsc` declarations in `dist/types/`, CSS bundles, and self-hosted fonts). `dist/` is gitignored, so build before tests that inspect package output.
- `npm test` — runs the Vitest suite (`vitest run`) in jsdom and node environments. It fails on any unexpected `console.error` (`test/setup.ts`), and server renders go through `test/on-server.ts` so they take the real server path.
- `npm run typecheck` — runs `tsc --noEmit`.
- `npm run lint` — runs `oxlint -c .oxlintrc.json .`.
- `npm run verify` — runs `build`, `typecheck`, `lint`, and `test` in sequence.
- `node scripts/load-entries.mjs` — imports every built ESM entry and resolves every exported file path after `npm run build`.
- `npm run check:deck -- <deck.tsx> [--export slides] [--theme light|dark|both] [--out dir]` — runs `scripts/check-deck.mjs`, a Playwright visual slide auditor that mounts every exported `uipack/deck` slide hydrated in real React at 1920×1080 and checks panel/slide/SoWhat overflow, SVG chart text bounds, SVG `<text>` collisions, title line count (`<= 2`), minimum visible canvas font size (`>= 18px`), and reference-line label draw order.
- `npm run format:check` — verifies Prettier formatting across code, styles, and config.

For the docs site, run its own `build`, `typecheck` and `lint` scripts in `apps/ui`.

## What the unit & contract suites pin down

- **Package & entry integrity:** `test/package.test.tsx`, `test/exports.test.tsx`, and `test/ssr.test.tsx` verify `scripts/entries.ts`, `scripts/css-bundles.ts`, and `package.json` `exports` agree, no export name collides across entries, `dist/` ships ESM-only with shared React context instances, and every entry server-renders cleanly with zero React warnings.
- **Style & colour discipline:** `test/no-hex.test.tsx` forbids raw hex colour literals anywhere in `src/` outside `src/styles/`, while `test/style-roles.test.tsx` and `test/technical-values.test.tsx` pin role completeness and contrast across light and dark palettes.
- **Documentation integrity:** `test/docs-links.test.tsx` verifies zero broken relative Markdown links and zero references to removed package entries and names across `README.md`, `AGENTS.md`, `docs/`, and `skills/`, and that the quickstart stays short enough to read whole.
- **Component suites:** unit tests pin figure geometry and presets (`geometry.test.tsx`, `components.test.tsx`, `presets.test.tsx`, `static.test.tsx`, `diagram-theme.test.tsx`, `marks.test.tsx`, `curve-tree.test.tsx`, `exploded-explorable.test.tsx`), charts (`charts.test.tsx`), static article markup and class contracts (`article.test.tsx`), 3D object scenes (`objects.test.tsx`), docs layout (`docs.test.tsx`), slide starters (`presentations.test.tsx`), and the deck player, consulting charts, kinetic layouts, and `lintDeck` storyline checks (`deck.test.tsx`, `deck-consulting.test.tsx`, `deck-kinetic.test.tsx`, `storyline.test.tsx`).

## What browser verification covers

When verifying changes visually in a browser (against `apps/ui` or a consuming site's Playwright suite), check these behavioural invariants at desktop (1440px, plus 1920px for wide docs shells) and mobile (390px) in both light and dark themes:

### Figures and marks

- Packets move, hold after Pause, resume on Play, return to the start on Replay, stop while the figure is off screen, and sit still under reduced motion.
- Hovering a node lights its flow and dims the rest; in a figure of one flow, it lights the node and its own connectors. Hovering a legend item filters by kind. An `href` node takes keyboard focus.
- No arrowhead ends inside a node, no packet reaches a head, every bus junction and lane header sits on the 8px grid, and no preset text renders under 11px at 1440.
- Two packets on one path spread by delay; a departing token clears its source border; narrow drawings wrap cleanly without cropping labels.
- Icons and marks filter, search, copy cleanly, and fit 390px with 44px touch targets.
- Both themes render figures with zero console errors.

### Charts

- Across desktop (896px host frame and 1088px), tablet (720px), and phone (390px and 320px):
  - `SpanChart` shows short layer names with counts at 896 and stacked rows at 720; its key strip stays on one row at 896 and 1088 with long labels. It expands in place from top or foot, filters by column heading or chip (kept in sync), combines layer, size, deals and search, and highlights the column band under the pointer.
  - It hides empty groups, clears from the empty state, opens rows with their links, honours repeat activation, Escape and hash links, and keeps collapsed rows findable. The same flows work as static HTML with JavaScript off, including large tables (160 rows).
  - Host article prose CSS loaded after `charts.css` keeps every bar aligned under its column.
  - After filtering from a stuck header deep in the list, or collapsing from the foot, the chart top and first result stay on screen in both Chromium and WebKit.
  - Stress rows (long names, long value labels, long metadata) never crush a name or cut a badge, and column labels keep 8px apart in every label mode.
  - `LayerStack` reads top-down with one-line linked bands at 896, dashed zone boxes, bracket rails spanning exactly their layers, no rotated text and no outer frame. It never truncates a constraint, marks hover and focus with an accent edge, and turns rails into a list of nodes on phones.
  - `SeriesChart` breaks its line at a gap, reads out every visible series under the pointer and from the arrow keys, keeps at least one series on, and redraws rather than shrinks at 390.
  - Labels stay at 11px or more with 44px touch targets and no horizontal overflow.

### Article parts, slide decks, 3D objects, and the docs shell

- **Article parts:** at 390, 896 and 1440 in both themes, both hydrated and static HTML (JavaScript off): no page overflow; one, two or three cluster columns by the cluster's own width; equal card heights in every row; text at 12px or more; 4.5:1 text and 3:1 edge contrast from rendered colours; 44px link targets; real navigation links (planned cards non-interactive), accent focus rings, reduced-motion transitions disabled, and isolation from host prose CSS loaded after `article.css`.
- **Slide decks (`uipack/deck`):** run `npm run check:deck -- <deck.tsx>` plus `lintDeck` storyline checks; verify keyboard navigation, presenter view, read view, overview, print/PDF export, and reduced motion.
- **3D object scenes (`uipack/objects`):** every subject renders in ink line art across both themes and desktop/phone widths, holding under 100 draw calls, 100,000 triangles and 10 shader programs, keeping one canvas across stops, recolouring in place on theme change, pausing off screen, honouring reduced motion, and providing a diagram fallback without WebGL.
- **Docs shell (`uipack/docs` and `apps/ui`):** at 1920, 1440, 900–1180, and 390: one `h1` and clean heading outline, unclipped focus rings, 44px mobile header buttons, rail folding cleanly into disclosure on medium widths, drawer working at 390, search opening via ⌘K / Ctrl-K and navigating with Enter, and no hopping/flying markers under reduced motion.
- **Tier-1 page floor:** run the 13 mechanical checks in [tier-1.md](grading/tier-1.md) across every changed route in light and dark at 1440 and 390 with reduced motion on.

## Cross-browser & CI notes

- **Build first:** `dist/` is not committed, so build (`npm run build`) before running unit tests, `node scripts/load-entries.mjs`, or consuming packages.
- **React 18 and 19 compatibility:** `peerDependencies` supports `react >= 18` and `react-dom >= 18`. Because React 18 and React 19 treat the `inert` prop differently, keep hidden content (inactive deck slides, closed docs-navigation sections) going through `src/inert.ts`.
- **Headless WebGL on Linux:** when running browser 3D tests in Linux CI, prefer ANGLE with Mesa llvmpipe under Xvfb rather than SwiftShader Subzero if software paint-rate budgets stall, and disable trace/video recording during timing measurements.
- **WebKit on macOS:** long browser test runs in WebKit on macOS can stall navigation around the 64th page opened in a single browser instance; relaunch the browser context periodically in multi-route WebKit harnesses.
