# Changelog

Every uipack release and what changed in it, newest first, for the sites that pin uipack and the
agents that build them. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
A removed or renamed export, entry, prop, role or class name makes a major version, an addition a
minor one, and a fix a patch. A version's tag, such as `v3.0.0`, never moves.

## [3.2.0] - 2026-12-29

The phone app template is drawn anew, in three looks, and its daily job is one tap or one slide. Nothing existing was renamed or removed.

### Added

- `TaskRow` in `uipack/mobile`: a row with a button for the one thing done every day. A tap or a slide to the right does it, the same again takes it back, and the rest of the row opens its page. `TaskButton` is the same in a dock ([rows](docs/mobile.md#a-row-that-does-something)).
- `LargeTitle`, `Facts`, `PictureChoice`, the class `uipack-fields`, `rest` on `AppBar` and `iconOn` on the items of `TabBar`.
- `<MobileApp look="panels">`: lists on round panels on a tinted page, with glass bars ([its properties](docs/mobile.md#the-panels-look)).
- `data-carry`: a picture grows from its row into its page.
- `announce()`: says something to a screen reader and shows nothing.
- `uipack/templates/phone-sill.tsx` and `uipack/templates/phone-prints.tsx`: the same app in two other looks ([looks](docs/recipes/phone-app.md#looks)).
- The [`uipack-phone`](skills/uipack-phone/SKILL.md) skill, with `phone-check.mjs`, which opens every page of a phone app in five ways, says what breaks a measurable rule and puts all of it on one picture.

### Changed

- `uipack/templates/phone.tsx` has a portrait for every plant, a way to add one, rooms, and a finished state. It needs files of `uipack/templates/phone/`, which its first lines name.
- A button of `StepRow` that is held down goes on counting.

### Fixed

- After the action of a message, or a sheet whose opener is gone, the focus fell to the top of the page. It goes to the page's title.
- A page that came in from the side was for a moment wider than the screen.
- With large text a thin strip of the page could show under the tab bar.
- Back on the web went past an open sheet and lost what was typed in it. It closes the sheet, or asks first.
- After a reload `usePages` forgot the way it came, so Back on a page went to the wrong place and past an open sheet.
- The second click of a double click on Back went back once more.
- A key held down on a button of `uipack/mobile` pressed it again and again. The steps of `StepRow` still repeat.
- The text size of an iPhone had no effect on `uipack/mobile`. `MobileApp` reads it now; this has not been tried on a device.

## [3.1.0] - 2026-12-29

UiPack now covers phone apps made of web screens. Nothing existing was renamed or removed.

### Added

- The [mobile style guide](docs/system/mobile.md): the frame, the phone's bars, Back, sheets, text at 200%, touch, sun and night, states, motion and a check to run before you finish.
- `uipack/mobile` and `uipack/mobile.css` ([mobile parts](docs/mobile.md)): `MobileApp`, `AppBar`, `ActionDock`, `TabBar`, `List`, `Row`, `PickRow`, `SwitchRow`, `StepRow`, `Answer`, `Choice`, `BottomSheet`, `usePages`, `showToast`, `hideToast` and `closeSheet`.
- `uipack/templates/phone.tsx`, its [recipe](docs/recipes/phone-app.md), and the `one-hand-app` [layout](docs/system/layout/phone-app.md) for the new `app` page type.
- `uipack/tokens.css`: the variables without the fonts, for an app that packs its own.

### Fixed

- The scrim behind a dialog and the command menu was transparent before Chrome 122 and Safari 17.4, where `::backdrop` inherits no variables.
- A checkbox with `role="switch"` in `uipack/base.css` drew its knob in the middle of the track in both states.

## [3.0.0] - 2026-12-24

Three stylesheets and five settings now give any app its own look, in light and dark, and the package
installs from a tag, already built. Some imports and defaults change: see
[Moving from 2.0](#moving-from-20).

### Added

- `uipack/play` and `uipack/play.css`, a tenth entry for figures that play their story once when seen and rest on the finished, server-rendered picture ([playing figures](docs/play.md)): `usePlayback`, `PlayButton`, `Ticker`, `useFlip`, `useGlide`, `useSwapFade`, and the clock helpers (`beat`, `mix`, `clamp01`, `easeOutQuint`, `easeInOut`, `playTiming`).
- `enhanceFigure(root)` and `STATIC_FIGURE_CLASS` in `uipack`: a drawing from `uipack/static`, inlined in a page inside a `.uipack-static` element, gets the live figure's hover looks, flow tracing and scroll-in entrance ([static export](docs/figure-api.md#inlined-in-a-page)). `renderStatic` writes the accent and hover-fill colours on the file's root for it.
- `enhanceFigure` traces a figure that names no flows: hovering a node lights its connectors, their packets and the boxes they reach, through buses, branches, lifelines and group frames. Labels, crosses and badges fade with the line they mark.
- `Exploded` takes `groups`: brackets naming runs of layers, on the side away from the labels.
- The diagrams page's Grouped layers and Beside and acting patterns.
- `uipack/brand.css`: every colour, corner and face worked out from `--ui-brand`, `--ui-neutral`, `--ui-radius-base`, `--ui-font-text` and `--ui-font-label` ([theming](docs/theming.md)).
- `uipack/ui` and `uipack/ui.css`: `SiteHeader`, `Section`, `StatTiles`, `CodeBlock`, `CommandMenu`, `ThemeToggle`, `useTheme`, `themeScript`, `SiteMark`, `SiteSet`, `TitleBlock`, `DimensionRule` and `ongSites` ([page parts](docs/ui.md)). `SiteSet` is one plain row for a footer, naming a set of sites and whose they are.
- `FigureSignature` in `uipack`: every figure inside it carries a small mark and a link in the corner of its frame. `renderStatic` takes the same object as `signature`. Nothing is signed without it ([the signature](docs/signature.md)).
- `defineDiagramTheme` takes a short form, `DiagramThemeBrief`: a name and an accent, with an optional ink and paper. The other colours are worked out.
- `uipack/base.css`: the look for plain HTML, and classes such as `uipack-btn`, `uipack-card` and `uipack-table`.
- `uipack/tailwind.css` for Tailwind CSS v4, `uipack/shadcn.css` to give a shadcn/ui app this look, and `uipack/inherit-shadcn.css` to give the pack the app's look. `uipack/parts/*` are the stylesheets without the variables and fonts, for Tailwind.
- `uipack/templates/*`: a landing page, a dashboard and an article to copy.
- `.dark`, `.light` and `data-ui-theme="system"` set the theme of everything inside them, as `data-theme` does.
- Roles for type and space steps, shadows, layers, the filled accent, the pressed state, disabled controls (`--ui-ink-disabled`) and the closing band ([style contract](docs/system/style.md)).
- A React server component can import every entry but `uipack/static`. Components that need the browser cross to the client by themselves, and `route()` and the presets stay plain functions there. `renderStatic()` is for Node scripts and builds, as before.

### Changed

- The public repository holds the built package, and each version has a tag. Installing no longer builds anything.
- Parts follow the nearest theme host or `color-scheme`. A component's `theme` prop no longer defaults to light: leave it out and the part follows the page.
- `dist` has one file for each source file, so an app's bundler keeps only what a page uses.
- `DocsLayout` takes its colours from the roles. Its `palette` prop is deprecated and does nothing.
- `cmdk` is an optional peer dependency again, for `CommandMenu` in `uipack/ui`.

### Removed

- The trading-only ready figures that the main branch briefly exported from `uipack/play` between 2.0.0 and this release (`SpokeDial`, `TallyMatrix`, `useCarry`, `Winnow`, `Courier`, `Telling`, `RaceChart`, `RaceRuler`, `RaceStrip`, `RankTower`, `useRace`, `GapBoard`, `Runway` and their per-figure `uipack/play/*.css` stylesheets). They are part of the trading site now; the building blocks stay: `usePlayback`, `PlayButton`, `Ticker`, `useFlip`, `useGlide`, `useSwapFade` and the clock helpers.
- The `darkSelector` and `lightSelector` options of `diagramThemeCss`. A figure follows the nearest theme host, or the `color-scheme` around it.

### Moving from 2.0

| If a site has | Change it to |
| --- | --- |
| `npm install github:ong6/uipack` | `npm install --allow-remote=root https://github.com/ong6/uipack/archive/refs/tags/v3.0.0.tar.gz`, and `allow-remote=root` in `.npmrc` for npm 12 |
| Several `uipack/*.css` imports in JavaScript, built with Vite | The same imports in one stylesheet, `@import "uipack/theme.css";` and so on, so the fonts are included once |
| Pack stylesheets in a Tailwind app | `@import "uipack/tailwind.css";`, then `@import "uipack/parts/theme.css" layer(components);` for each one |
| Its own overrides of `--ui-*` colours to match a brand | `@import "uipack/brand.css";` and the five settings |
| `theme="light"` or `theme="dark"` passed only to match the page | Nothing: leave the prop out |
| Dark mode that relied on the system setting alone | `data-ui-theme="system"` on `<html>`, or `themeScript()` and `ThemeToggle` |
| `darkSelector` or `lightSelector` passed to `diagramThemeCss` | `.dark`, `.light`, `data-theme` or `color-scheme` on the element that switches |
| `"use client"` on a page only because it draws a figure | Nothing: it may go |
| `SpokeDial`, `TallyMatrix`, `Winnow`, `Courier`, `Telling`, `RaceChart`, `RaceRuler`, `RaceStrip`, `RankTower`, `useRace`, `useCarry`, `GapBoard` or `Runway` from `uipack/play` | A figure of its own on `usePlayback` ([playing figures](docs/play.md)) |

## [2.0.0] - 2026-12-13

A smaller package. The website parts, the graders and the 3D slide scenes that the sites no longer
used are gone, and the source moved to the repository that holds the sites. github.com/ong6/uipack is
a mirror of it.

### Removed

- Entries: `uipack/web` (with `web.css` and `web-gutters.css`), `uipack/widgets`, `uipack/browser`, `uipack/slides`, `uipack/mechanism`, their stylesheets, `uipack/grade` and `uipack/assets/manifest.json`.
- From `uipack`: `DrillFigure` and the rest of the drill family, `SimGrid`, and `normalizeDrillPath`.
- From `uipack/docs`: `DocsSearch` and `DocsSearchOptions`. The functions that build and search an index stay.
- The commands `uipack-grade` and `uipack-figure-check`, the examples, and `llms.txt`.
- The optional peer dependencies `gsap`, `cmdk` and `sonner`.

### Upgrading

- A site that used only `uipack`, `presets`, `static`, `objects`, `docs`, `charts`, `article`, `presentations` or `deck`, and none of the names above, has nothing to change.
- For a command menu, use cmdk directly. In 3.0 it is back as `CommandMenu` in `uipack/ui`.
- A site that needs a removed part stays on the `v1.3.0` tag, or copies the part from it.

## [1.3.0] - 2026-12-10

Something new a site may use; nothing a site wrote needs to change. `StepSlider`, the second
interactive article part.

### Added

- `StepSlider` in `uipack/article`: one to three stepped sliders (3–7 notches each, every track a native radio group); each notch shows what that level adds and what it costs, and one notch per track can be marked as recommended (`mark`, text from `markLabel`). No JavaScript: `article.css` draws the line, fills it up to the chosen knob and shows the chosen step's panel with `:has()` scoped to each track; without `:has()` the radios stay native and every step's panel shows. Props `id`, `label`, `note`, `tracks`, `markLabel`, `addsLabel`, `costsLabel`, `headingLevel`, `wide`, `className`; it throws on a bad or duplicate id, counts outside the limits, a `mark` or `defaultStep` naming no step, or missing `adds`/`costs` ([article parts](docs/article.md#stepslider)).

## [1.2.0] - 2026-12-10

New parts and styles a site may use; nothing a site wrote needs to change. The Motion style and
its whole-slide transitions, `Exploded` and `Explorable` figures, and `Sorter`, the first
interactive article part.

### Added

- `Sorter` in `uipack/article`: the reader picks one of 3–9 items (a native radio group) and sees which of 2–5 bins it belongs in and why. No JavaScript: `article.css` marks the chosen item's bin and shows its answer with `:has()`; without `:has()` the radios stay native and every answer shows. Props `id`, `label`, `note`, `bins`, `items`, `defaultItem`, `headingLevel`, `wide`, `className`; it throws on an item whose `bin` names no bin ([article parts](docs/article.md#sorter)).

- The **Motion** style (`uiStyle="motion"`, `src/styles/motion.css`, [its spec](docs/specs/motion.md)): a talk-deck look drawn from a conference talk's slides. Warm grey paper, near-black Instrument Sans 700 headlines tracked tight, one vermilion-orange accent (red stays a data colour), JetBrains Mono kickers, lifted cards, diamond markers. Self-hosts Instrument Sans 400/500/700 and JetBrains Mono 400/600 (SIL OFL) with metric-matched fallbacks.
- Six whole-slide transitions in `uipack/deck`, for every style: `push`, `flip`, `cube`, `shutter`, `blinds` and `rise` ([transitions](docs/deck.md#transitions)); `SLIDE_MOVES`, `blindsClip` and `BLIND_SLATS` are exported.
- Kinetic slide parts: `CountUp` (a number counting up as its slide arrives, `deckMotion.count` 1200 ms), `LetterReveal` (a line's letters rising in from a blur) and `Polyhedra` (drifting wireframe solids), with `DeckPlayer backdrop` to draw one backdrop into every slide; `SOLIDS`, `SOLID_NAMES` and `scatter` for placing solids.
- Slide ornament slots a style may paint: `--ui-slide-eyebrow-index` and `--ui-slide-eyebrow-accent` (a kicker before the eyebrow), `--ui-slide-progress` (a footer segment per slide), `--ui-slide-display-tracking`, and `--ui-marker-rotate` for the web eyebrow marker. Technical's values keep its look unchanged.
- `uipack-deck-em`, a headline's second voice in the accent at display size.
- The Motion example deck at `/deck?deck=motion`.
- `Exploded`: the layers of one thing pulled apart on dashed guides, each named on a leader, toned by the flow hues with `dots`, `hatch` or `grid` textures and one accent layer; it opens from a closed stack as it scrolls in, and hover lifts a layer. `explodedGeometry` gives its plates. For abstract subjects drawn as objects (the layers of a skill) ([figure API](docs/figure-api.md#parts-for-abstract-subjects)).
- `Explorable`: a `Figure` whose drawing is a pure function of one value the reader drags, with the slider, its ends and the result in the frame's footer.
- `Figure` takes `footer` (HTML under the canvas, inside the frame) and `narrowBelow`; `NARROW_SWITCH_MAX` and `FIGURE_GRID.narrowSwitchMax` (1120).
- The diagrams page's Exploded layers and Explorable patterns, and an [abstract subjects](docs/diagrams.md#abstract-subjects) guide: how to give a skill or a rule a body to draw.

### Changed

- A figure with a narrow drawing now picks its drawing from its own width, not the window's: the wide drawing shows only when the frame is at least its `viewBox` width (at most 1120px), so a figure in a tablet column or beside a sidebar shows its narrow drawing instead of shrinking the wide one until the 11px floor pushes labels out of their boxes. In a wider frame the narrow drawing is held to 1.2× its size and centred. `DrillFigure` does the same. Server HTML keeps the 720px window switch until the figure measures itself. Near the switch the canvas gives up its side padding first.

## [1.1.0] - 2026-11-19

Additions and fixes; nothing a site wrote needs to change. A playable simulation grid (`SimGrid`),
a site's own 3D subject for `ObjectScene`, CI on React 18 and 19, and fixes for small text in slide
previews and 3D labels, static chip fills, and `inert` on React 19.

### Added

- `SimGrid` in `uipack`: a playable simulation drawn as a grid of identical cells (one SVG path per state), with live counters, the designs it compares on one control, option checkboxes, Play, Pause, Reset and Open canvas; the page supplies seeded per-cell start and end times (simulation grid).
- CI builds the consumers (`examples/web-starter`, the dist smoke page) against React 18 and React 19
  (the `react-majors` job, `scripts/react-majors.tsx`), so a change that breaks either major fails
  the pull request.
- `ObjectScene` takes `subject` (type `ObjectSceneSubject`: `id`, `build({ THREE })`, optional fallback
  `drawing`), a site's own scene builder for a subject uipack lacks, played with a kind's lifecycle;
  `kind` is now optional. No `three` types enter uipack's `.d.ts`: a site with `@types/three` types its
  own builder ([a site's own subject](docs/objects.md#a-sites-own-subject)).

### Fixed

- On React 19, a deck's inactive slides (`DeckPlayer`'s outgoing slide, thumbnails and printout) and a
  closed `DocsLayout` navigation section are now inert: React 19 read the `inert=""` they were given
  as false, so their links and buttons stayed focusable. They now render `inert` on React 18 and 19.
- `SlideStarter` previews keep every text at 12px or more from about 320px wide (it was 7.3px at
  680px and about 10px on phones); `renderSlideSvg`'s output is unchanged.
- 3D scene labels (`uipack/slides`) draw their detail line at 12px, not 11px, so every scene label
  meets the 12px text floor the grader checks.
- `useInView` and `useScrollProgress` (`uipack/web`) take a `RefObject<Element | null>`, so a site on
  React 19 types can pass `useRef<HTMLDivElement>(null)`; uipack's own source now type-checks on React
  18 and 19. No runtime change.
- `renderStatic` (`uipack/static`) prints a filled `Chip` with the wash it has live (55% in light, 28%
  in dark; soft 20% and 12%) instead of a solid fill: a `var(--uipack-…)` the palette lacks now takes
  its declared fallback rather than `currentColor`, and dark palettes carry the dark chip washes.

## [1.0.0] - 2026-11-19

The first stable release: 0.10.0's API, unchanged. From here a removed or renamed export, entry,
prop, role or class name is a major version, and an addition a minor one. Nothing in `dist/` changed since 0.10.0
apart from the version, so a site on 0.10.0 moves by changing its pin.

### Changed

- The docs site (ui.junxiong.dev) asks search engines not to index it (`X-Robots-Tag: noindex` on
  every response); `robots.txt` still lets agents fetch every page.
- The `uipack-review` skill's Parts row is back to its 0.9.0 wording. 0.10.0 added three fail
  grounds (a hand-built widget, a widget-skin override, two standout moments) without the skill
  eval; the eval found reviewers without those words catch both seeded defects through the docs
  (the widget registry and its "Skins, not forks" rules already say this fails review), so the
  extra words earned nothing.

### Fixed

- Web principles: 0.10.0 numbered two rules 15. "One standout moment per page" is now part of rule 3
  (one star of the show), so the ambient-motion rules keep their numbers.

### Upgrading

- From 0.10.0: change the pin; nothing else. From earlier versions: each version's Upgrading section, oldest first.

## [0.10.0] - 2026-11-19

The release candidate for 1.0. Widgets come from libraries (a registry, and `uipack/widgets` for the
command menu and toasts), the docs search runs on the command menu, and the public API is trimmed
before 1.0. Names are removed and `uipack/docs` needs one more peer, so this is a minor release.

The public API is trimmed before 1.0: each entry exports only what its docs name and what the
registry's sites import, plus the types those exports' signatures use. After 1.0 a removal needs a
major version, so internals exported now would stay forever.

### Added

- **`uipack/widgets`** and `uipack/widgets.css`: skinned library widgets on the site's roles. `CommandMenu`, cmdk's parts under uipack names, `CommandDialog` and `useCommandShortcut` (on cmdk); `Toaster` and `toast` (on Sonner). `cmdk` and `sonner` are optional peer dependencies.
- **The widget registry** (docs/components/widgets.md, from `WIDGETS` in `scripts/site-model.ts`): one library per widget need (command menu, toasts, dialogs, menus, sheets, live numbers), with when to use it, when not, and a fallback. The page, review and copy skills point to it.
- Web principles rule 15, one standout moment per page; writing rules for widget text (`docs/system/writing/web.md#widget-wording`).

### Changed

- **The docs search runs on the command menu** (cmdk), with the same look, keys and behaviour. `uipack/docs` now needs `cmdk` installed beside `react-markdown` and `remark-gfm`.

### Removed

Names no longer exported, per entry (export count before → after). The code is unchanged and still
runs inside the components that use it; only the entry stops exporting it.

- **`uipack`** (178 → 138): `connectorStroke`, `curveSegments`, `DEFAULT_RENDER_WIDTH`, `DIAGRAM_CARRIERS`, `DIAGRAM_COLOR_ROLES`, `DRILL_GROW`, `drillMotion`, `easeInOutCubic`, `FigureChromeContext`, `FigureHover`, `FigureHoverContext`, `FigureMotion`, `FigureMotionContext`, `FigureScale`, `FigureScaleProvider`, `flowList`, `fontFloor`, `hoverAttrs`, `innerClipStart`, `isDiagramTheme`, `isPointer`, `isUiStyle`, `MarkName`, `NODE_STRIP`, `PACKET_POP`, `PACKET_SINK`, `packetScaleKeys`, `sharedSectionOrder`, `smoothstep`, `TOKEN_SHAPE`, `tokenColor`, `useFigureHover`, `useFigureMotion`, `usePrefersReducedMotion`, `zoomFrame`, `ZoomFrame`, `ZoomRect`, `ZoomSample`, `ZoomSampleOptions`, `zoomSamples`.
- **`uipack/presets`** (42 → 21): `beforeAfterParts`, `defaultAgentLoop`, `defaultBeforeAfter`, `defaultPipeline`, `defaultRagPipeline`, `defaultServiceMap`, `defaultSkillLifecycle`, `defaultSyncLoop`, `NARROW_W`, `presetFigure`, `PresetFigure`, `PresetFigureProps`, `PresetName`, `PRESETS`, `ragPipelineParts`, `serviceMapParts`, `skillLifecycleParts`, `Stack`, `stackHeight`, `StackStep`, `toFigure`.
- **`uipack/browser`** (8 → 5): `ALL`, `categories`, `filterAssets`.
- **`uipack/static`** (12 → 6): `DARK`, `inlineVars`, `LIGHT`, `resolvePalette`, `themePalette`, `wrapText`.
- **`uipack/slides`** (26 → 20): `clampStop`, `ResolvedNodePose`, `resolveNodePose`, `SlidePalette`, `slidePalettes`, `slideStories`.
- **`uipack/presentations`** (17 → 14): `escapeSvgText`, `estimateSpeechSeconds`, `formatSpeechGuide`.
- **`uipack/web`** (243 → 222): `AiCrawler`, `CrawlerPurpose`, `curvePath`, `demoCycle`, `demoEnd`, `demoFrame`, `DemoFrame`, `easeOutExpo`, `followRate`, `followStep`, `headTagKey`, `normalizeWheel`, `numberSections`, `scrambleFrame`, `scrollProgressOf`, `sectionIndexLabel`, `slugify`, `stepStart`, `typeScale`, `useFinePointer`, `WheelLike`.
- **`uipack/docs`** (24 → 22): `groupDocsResults`, `slugifyDocsHeading`.
- **`uipack/charts`** (29 → 27): `buildLayerStack`, `LAYER_STACK_LABELS`.
- **`uipack/deck`** (141 → 115): `bentoCamera`, `bentoFocusAt`, `CX_TYPE`, `DeckSlideContext`, `DeckSlideState`, `formatStoryline`, `getStorylineTemplate`, `HarveyBall`, `harveyQuarters`, `MAX_POINTS`, `MAX_TITLE_WORDS`, `niceStep`, `Rect`, `REPEATABLE_ROLES`, `SLIDE_ROLES`, `SlideRoleInfo`, `SlideThumbnail`, `slotLines`, `slotSentences`, `slotWords`, `talkSeconds`, `textWidth`, `toneOf`, `useDeckSlide`, `WORDS_PER_MINUTE`, `zeroBasedDomain`.
- **`uipack/mechanism`** (100 → 29): `axisVector`, `AZIMUTH`, `boxCorners`, `cameraOf`, `circleIn`, `circleRing`, `coil`, `corners`, `cylinder`, `depthOf`, `dotGrid`, `Dots`, `ELEVATION`, `extrude`, `ExtrudeOptions`, `faceCircle`, `FaceText`, `Faded`, `FadeLineStyle`, `FitOptions`, `fitProjection`, `Flat`, `follow`, `GATE_CAPTION`, `haloOf`, `holdStill`, `insetPlan`, `iso`, `joinPaths`, `knurl`, `Line`, `lineOnTop`, `LineStyle`, `LineTone`, `onTop`, `pathOf`, `Plan`, `Plane`, `planOutline`, `pointsAt`, `prismOf`, `Projection`, `radialTicks`, `ring`, `ringOf`, `ringSeam`, `rise`, `roundedPlan`, `screenRise`, `segment`, `SHADES`, `sideArc`, `sideMatrix`, `sideRing`, `sideSeam`, `sideTicks`, `slabOf`, `Solid`, `SolidPaths`, `SolidStyle`, `spring`, `Spring`, `Ticks`, `Tone`, `topMatrix`, `topTicks`, `towardViewer`, `translateAlong`, `viewOf`, `Wire`, `WireStyle`.
- **`uipack/grade`** (86 → 23): `assignOrders`, `briefMarkdown`, `CHECK_IDS`, `CHECK_TITLES`, `checkContrast`, `checkFaces`, `checkFocus`, `checkHeadingOrder`, `checkImages`, `checkMotion`, `checkOneH1`, `checkOverflow`, `checkRows`, `checkTargets`, `checkTextClip`, `checkTextOverlap`, `checkTextSize`, `ClipSample`, `contrastRatio`, `decodePng`, `DEFAULT_SPEC`, `diffBitmaps`, `evaluateView`, `Extras`, `faceAllowed`, `facesFromStyleSpec`, `findOverlaps`, `firstFamily`, `flatten`, `FocusSample`, `formatTally`, `HINT_PATTERNS`, `isLargeText`, `JUDGE_PROMPT`, `LedgerEntry`, `loadPlaywright`, `loadSpec`, `luminance`, `measureFocus`, `Measurements`, `measureMotion`, `measurePage`, `mergeSpec`, `MotionSample`, `over`, `PACKET_VIEWS`, `parseColor`, `PlatformFontUse`, `RegressionBrief`, `REPORT_VERSION`, `RGBA`, `RowSample`, `rubricVersion`, `sampleContrast`, `seeded`, `specFromStyleDoc`, `Spot`, `summarise`, `TargetSample`, `TextSample`, `UIPACK_SPEC`, `validateSpec`, `withQuery`.

### Fixed

- **Landing hero: the step number is no longer under its highlight.** While a step was lit, its
  outline painted over the numbered badge on the box's corner; the badge now draws on top.

### Upgrading

- A site that imports `uipack/docs` installs `cmdk@^1.1.0`.
- The removed names: nothing to change. No site in the [registry](docs/specs/registry.md) imported any of these
  names. They were internal helpers, constants, contexts and hooks; there is no replacement import.

## [0.9.0] - 2026-11-16

No picture stands in for a 3D scene while it loads, and the trading subject moves smoothly. The
default placeholder changes what a page shows before a scene paints, so this is a minor release.

### Added

- **`ObjectScene` `placeholder`** (`"none"` by default, or `"drawing"`): what stands in where the
  scene has not painted.

### Changed

- **No stand-in picture by default.** The labelled 2D drawing used to show until the scene painted
  and was then swapped for it. Now nothing shows and the scene fades in on its own; the drawing
  appears only when the scene cannot be drawn (no WebGL, a lost context, a kind with no subject,
  scripting off). It stays in the page for screen readers.
- **Trading scrolls continuously.** Each bead glides as the market moves. It used to hold every
  bar and then move all twelve columns at once in a 140 ms tick, twice a second, which read as a
  stutter (the owner: "lagging or janky").

### Upgrading

- A tile that never mounts a scene (`active={false}` with no `preload`) and should show the 2D
  drawing sets `placeholder="drawing"`.
- A site that hid the drawing with its own CSS can drop that rule.

## [0.8.0] - 2026-11-15

Every 3D object is drawn in one style, ink line art, and the other art directions are gone (the
owner, 2026-11-15: "lets have one style that we stick to and refine"). Scenes paint sooner, recolour
on a theme change without rebuilding, and a desktop paints at 60 frames a second at most. Props and
exports are removed, so this is a minor release.

### Added

- **Ink line art** (`src/objects/ink.ts`): unlit faces in the page's paper tone, a constant 2px ink
  silhouette, 1px crease lines and one accent part per subject; light lines on a slightly lifted
  ground in dark. No lights, environment map, shadow maps, transmission or post-processing.
- **Colours from the page's roles:** a scene reads `--object-paper`, `--object-ink` and
  `--object-accent` on its stage (by default `--ui-surface`, or `--ui-paper` on `surface="page"`,
  `--ui-ink` and `--ui-accent`), at mount and again whenever the theme changes, so a site that sets
  its roles gets its own colours with no prop.
- **A role contract for parts:** a mesh's `userData.inkRole` (`paper`, `shade`, `dark`, `accent`)
  decides its tone; only untagged parts are read from their colour (`src/objects/LOOK.md`).
- The canvas reports `data-colors`, `data-programs` and `data-first-paint-ms`; kinds with no subject
  yet report `data-subject="none"`.
- `/components/objects` shows every subject at once (the `object-subjects` demo).

### Changed

- **Studio's five subjects are redrawn in ink:** contact, tennis, trading, server and travel.
  Trading's beads print hollow (rising) or toned (falling), with the newest bar as the accent; the
  atlas print is ink line work; Contact's labels and icons are lines, with no textured text.
- **Tennis is built in code:** racket, can, two balls and the bounce loop, with no model download.
- **A theme change recolours the running scene in place** instead of tearing down and rebuilding
  its WebGL context.
- **Desktops paint at most 60 frames a second** (phones keep 30): a 120 Hz display used to paint
  every frame. Frames are paced evenly (every other frame at 120 Hz).
- **First paint is faster** (fewer programs, no environment or shadow pass): see
  [docs/objects.md, Budgets](docs/objects.md#budgets).
- `ObjectGallery` takes `kind`, `theme` and `onChange(kind)`; it no longer has an inspector.
- `objectScenes` descriptions follow the redrawn tennis, trading, server and travel subjects.
- **Two new subjects, built in code:** `ai` (Coding & AI), an open laptop running an agent
  session with the accent on the step in progress, and `reading`, an open book with one page
  turning and an accent ribbon (`src/objects/studio-ai.ts`, `studio-reading.ts`).
- The `3d` component has one look, `ink` (`components: { 3d: ink }`); Technical and the docs site
  pick it.

### Removed

- The Paper, Kinetic, Cartoon, Realistic and Abstract directions, Studio's photographic rendering
  and its colour editions.
- `ObjectScene` props `variant`, `edition`, `modelUrl` and `palette`; the "Another look" button and
  the look caption.
- Exports `ObjectDirectionPicker`, `ObjectInspector`, `objectPalettes`, `objectDirections`,
  `objectLooks`, `objectVariants`, `objectEditions`, `directionSymbols`, `chooseObjectVariant`,
  `normalizeObjectVariant`, `parseObjectVariant`, `transferObjectVariant`, `objectDirectionIndex`,
  `hasObjectLook`, and the types `ObjectVariant`, `ObjectEdition`, `KindWithLook`, `ObjectPalette`.
- `assets/objects/tennis-return.glb` and the `uipack/assets/objects/*` export, its Blender script
  and its loaders (GLTFLoader and the meshopt decoder no longer load).
- The per-direction stage gradients and the inspector, edition and direction-picker styles in
  `objects.css`; the `--tune-object-glow` and `--tune-object-edge` hooks.

### Upgrading

- Drop `variant`, `edition`, `modelUrl` and `palette` from every `ObjectScene` (TypeScript flags
  them; plain JavaScript ignores them).
- Point the scene's colours at the site's own if they are not its `--ui-*` roles: set
  `--object-paper`, `--object-ink` and `--object-accent` on `.uipack-object` (on `surface="page"`
  the paper should be the page's background). Without it a page surface takes `--ui-paper`.
- Replace imports of the removed exports; `ObjectScene`, `objectScenes`, `ObjectGallery`,
  `AnimationWorkspace` and the types `ObjectKind` and `ObjectSceneProps` remain.
- A spec that picks 3D looks writes `3d: ink` (`scripts/check-spec.ts` rejects the old ids).
- Stop copying or serving `tennis-return.glb`.

## [0.7.2] - 2026-11-15

Two fixes to the scene build queue 0.7.1 added, found on junxiong.dev's Hobbies page under software
WebGL. A patch release: nothing a site wrote has to change.

### Fixed

- **The playing scene builds first even when a neighbour mounted before it.** Scenes mounted in
  one commit are all queued before the first is chosen; in 0.7.1 the first to mount took the slot.
- **The next build waits for an idle moment** (`requestIdleCallback`, 500 ms at most), so the page
  shows the scene that just finished before the next build starts. A zero-delay timer could run
  before the stage's ready state was committed, and the next build then held it back by its own
  length.
- **Docs:** `preload` says to hold at most the scenes before and after the playing one. Four live
  contexts under software WebGL cost the two oldest theirs after about 20 s.

## [0.7.1] - 2026-11-15

3D scenes stop stalling the page: shaders compile off the main thread, scenes build one at a time
with the playing one first, and a page can hold the scenes near the viewport ready. Nothing a site
wrote has to change, so this is a patch release.

### Added

- **`ObjectScene` `preload`:** builds the scene and paints its first frame while it is not
  `active`, and keeps it when `active` goes false. A page with several scenes sets it on the ones
  near the viewport, so a scene is ready before the reader reaches it and no fallback drawing is
  swapped for a canvas on arrival. Pause shows only while a scene is `active`.

### Fixed

- **`ObjectScene` no longer stalls the page when a scene mounts:** shaders are compiled before the
  first paint with `compileAsync`, off the main thread where the browser supports it. The first
  `render` used to compile them synchronously, which froze scrolling for 0.8 to 3 s per Realistic
  scene on a cold shader cache (measured on junxiong.dev's Hobbies page, Chrome on an M3 Pro).
- **Scenes build one at a time, the playing one first:** several `ObjectScene`s mounted together
  used to share the main thread, so the scene on screen waited for its neighbours.
- **Pause on a Realistic scene:** the chip carries its own paper disc and full ink there. On a
  page surface it took the page's ink, which disappeared into a dark set.

## [0.7.0] - 2026-11-13

The docs site holds the basics a multi-page site should: one fluid width with one header on the
content's edges, no flash or blank frame between pages, and Back and Forward that return the reader
to where they were. `DocsLayout` and the figure controls gain hooks a host uses to give them its
own leading and corner, and the grader and the agent docs are corrected. The docs layout's marker
timing changes what a page draws (below), so this is a minor release.

### Fixed

- **`uipack-grade` under `--spec STYLE.md`:** the 11px text floor inside a uipack figure or chart is
  a default (it was only in the `uipack` harness, so a site graded from its own spec failed
  `text-size` on every 11px figure label). A site config's own `textFloors` still replace it.
- **Docs and skills, diagrams:** the spec, page and review skills, the agent read order,
  `spec-settings` and the README no longer call Blueprint a `fixed` look that a site must not
  colour. It has been `flex` since 0.3.0: one grammar, coloured by the site's diagram theme.
  Regression brief `agent-docs/brief-1` is v2 for the same reason.
- **`DocsLayout` "On this page":** the heading being read is found from the headings in the
  document at that moment. A host that rendered its page again and replaced the heading elements
  left the last heading marked current (a heading no longer in the document measured as passed).
- **The docs site, one width and one header** (owner, 2026-11-13): every view's content and the
  header's content sit in one centred column that follows the window: the window less a gutter of
  32px each side (24px below 1024px, 16px below 720px), up to 1600px (1376px at 1440, 1600px from a
  1664px window): the landing page (its column was 1120px), Assets (its grid ran to 1600px), a
  not-found page and a docs page's whole layout (the sidebar was docked to the window's edge). The
  logo, tabs, search and theme toggle are at the same x on every view and on each view's content
  edges. Search is the header's box on every view (a docs page had it at the top of the sidebar);
  the toggle reads "Dark mode" / "Light mode"; one skip link, "Skip to content". Wide drawings are not
  caged: a page without a rail gives them its whole width and they scale with it, keeping their own
  size (and scrolling inside their canvas) only on a page narrower than 1120px. The site's own CSS
  only: `DocsLayout` is unchanged.
- **The docs site, small alignments:** the intro paragraph under the Assets and not-found titles is
  18px as on a docs page; a not-found title starts 32px under the banner on a phone, as the Assets
  title does; the read-next links are Mono 13 and run the column on a phone; the site map's group
  captions take the sidebar's tracking; the "Fonts fetched" line sits 16px under its swatches; an
  Assets component preview is inset 16px; footer and site-map links are 44px targets below 720px.
- **`LayerStack`:** a band's padding sits on the 4px grid (12px; 16px at its end from 640px). A
  one-line band keeps its 44px height; a band of two lines is 2px taller.
- **`DocsLayout` collapsible sidebar:** a section's label starts on its page links' text edge (it
  sat 2px to their left).
- **`DocsLayout` "On this page" disclosure:** its label stays on one line on a phone when the
  current heading beside it wraps.
- **Docs search outside a `DocsLayout`:** `DocsSearchButton` and `DocsSearchDialog` style
  themselves wherever they are mounted (a result was a browser-default link when the dialog had no
  `.uipack-docs` ancestor); they need only the `--docs-*` names on an ancestor.
- **`DocsLayout` drawer:** a sub-page row is a 44px tap target (it was 40px).
- **`DocsLayout` sidebar marker:** a trip from a page whose link is scrolled out of the sidebar's
  view starts just inside the edge it comes in by, so the marker is seen from its first frame (it
  set off from the hidden link and spent most of a long trip out of sight), and the trip's hops
  and time are those of the distance seen. `visibleRoute` cuts a route to a box.
- **The docs site, Back and Forward:** they return the reader to where they were on the landing
  page, the Assets tab and every docs page (each opened at its top: the content mounts after the
  browser has tried to restore the position). A page opened by a link still starts at its top, and
  a `#fragment` still lands on its heading.
- **The docs site's header mark:** its portal starts within 400ms of the page (`--site-mark-wait`)
  however far the sidebar's marker has to travel (it waited up to 1.2s for a long trip); it still
  changes with the sidebar's marker when that reaches its portal sooner.

- **`DocsLayout` "On this page" and Back:** a heading picked there is one history entry
  (`history.pushState`; it replaced the current one), so Back returns the reader to where they were
  on the page and Forward to the heading, instead of leaving the page. Picking the heading the
  address already names adds none, and headings passed while scrolling never do.
- **`DocsLayout` "On this page" marker:** its arcs are the sidebar's: never further from the path
  than 7px to the right or 4.2px to the left, an interrupted hop's carried lift included, and where
  the path has stepped right for an h3 an arc leans back toward the h2 column, so a step and an arc
  no longer add up (the mark swung up to 20px from the h2 column).

### Changed

- **`DocsLayout` marker timing:** a trip takes 300ms plus 2ms a pixel, 900ms at most (it was 3ms a
  pixel and 1400ms; 700ms at most in "On this page", from 1100ms), with no hop shorter than 100ms
  (150ms), still one hop for each 36px and nine at most. A hop's arc is 7px at most to the right
  and 4.2px to the left on every hop (`HOP_LIFT`, `HOP_LIFT_LEFT`; a high hop reached 8.75px).
- **`DocsLayout` collapsible sidebar:** the current page's section is open from the first render;
  with `markerMemory` it used to open as the travelling marker arrived, up to 1.4s into the page.
- **`DocsLayout` and prerendering:** on a page the browser prerenders (the Speculation Rules API)
  the sidebar docks in place, then mounts again when the page is shown, so the marker's trip and
  `markerMemory` are read on the first frame the reader sees.
- **The docs site, page changes:** a link to another page is prerendered when hovered or pressed
  (speculation rules in `playground/index.html`, allowed by hash in `vercel.json`'s
  Content-Security-Policy), and shown at once when followed; browsers without the API preload the
  page's files instead (`playground/link-preload.ts`). The header mark's portal opens 160ms after
  the page (`--site-mark-wait`, it was 400ms).
- **The docs site, no flash between pages:** a page change no longer blanks. The document has its
  ground and colour scheme inline from the first byte (the dev server painted a white document for
  200 to 300ms, in dark too); the entry and the page's module are render-blocking and a docs page's
  Markdown is in its HTML, so the first frame is the whole page (a build painted an empty ground,
  then the shell without its content for about 50ms, then faded the article in from opacity 0);
  and page changes are cross-document view transitions in which the header, the sidebar and "On
  this page" stay put and the content cross-fades over 160ms. The page's entrance from opacity 0
  is gone; only content that arrives after the first frame eases in. No transition with reduced
  motion; a browser without cross-document view transitions gets a plain load that is whole on its
  first frame.
- **The docs site's landing loop:** the default logo is still, in the ink, for a full 5s (5.12s;
  it was about 4.1s of a 5s slot), in a 14s loop (13s). Each section state is 2s, as before.

### Added

- **Figure controls:** `.uipack__ctl` (Open canvas, Pause, Replay) reads `--uipack-ctl-radius`, 6px
  without it, so a host gives the controls its own corner.
- **`DocsLayout` type hooks:** `--docs-leading-display`, `--docs-leading-label`,
  `--docs-leading-text`, `--docs-leading-prose`, `--docs-label-tracking` and `--docs-title-gap`,
  each with the layout's own value as its fallback ([docs layout](docs/docs-layout.md)).
- **`DocsLayout` `searchOpen` and `onSearchOpenChange`:** a host can open the search dialog from a
  control of its own, a search button in its header on a phone, say.

### Upgrading

Nothing a site wrote has to change. Optional, for a host with its own type and corner rules:

- Set `--uipack-ctl-radius` where figures sit to give Open canvas, Pause and Replay the site's
  control radius (6px without it).
- Set `--docs-leading-display`, `--docs-leading-label`, `--docs-leading-text`,
  `--docs-leading-prose`, `--docs-label-tracking` and `--docs-title-gap` on the docs layout's
  root to give a docs page the site's leadings.
- A site that grades with `--spec STYLE.md` and draws figures no longer needs a grade config just
  for the 11px figure floor.

**junxiong.dev.** Set `--uipack-ctl-radius: 4px` and `--docs-leading-prose: 1.8` in
`styles/globals.css`, then the pin.

## [0.6.0] - 2026-11-12

The docs shell (`uipack/docs`) gains collapsible sections with navigation hues, a travelling
location marker, a drawer and search, all opt-in; the docs site uses them, gets its own spec and a
landing page at `/`, and in dark shows its demos on its own charcoal ground.
One default changes what a page draws (below), so this is a minor release.

### Added

- **`DocsLayout` sections:** `collapsible` (each section's heading a button with its icon, page
  count and chevron; the current section open; sub-pages on a tree line), `DocsSection.id`, `.icon`
  and `.hue` (a navigation hue that marks only the heading's icon, the current-page marker and search
  results), and `DocsNavItem.group` (a caption above a group of pages inside a section).
- **`DocsLayout` marker:** `marker="plane"` or `"mark"` (the uipack square mark) instead of the bar:
  in "On this page" it travels a dotted path to the heading being read (a picked heading scrolls
  into view and stays current); in the sidebar it docks beside the current page, and with
  `markerMemory` (a sessionStorage key) it travels there from the page the reader left, crossing
  sections and opening the new one as it arrives. The plane flies, with a short dotted trail; the
  mark hops like a game piece (small arcs with a soft squash on landing, one hop for a neighbouring
  link, nine at most, each hop its own way, with the same trail; `markerMorph="portal"` adds a
  stop to change cell and colour in: a ring the mark turns into and comes back out of). `markerLive` and `markerColor` put the mark's dot on any
  of its four cells in any colour, so the marker can show a state per page (`DocsMarkerCell`), and
  `onMarkerTrip` tells the host how long a trip takes. Reduced motion: it jumps.
- **`DocsLayout` drawer:** `mobileNavigation="drawer"` with `navigationOpen` and
  `onNavigationOpenChange`: below 900px the sidebar is a modal drawer from the left, opened by the
  host's header button.
- **`DocsLayout` page bar:** `pageMeta`, items in the row with "View as Markdown" and "Edit on
  GitHub" (facts about the page, such as its style), so `eyebrow` can say only where the page sits.
- **`DocsLayout` search:** `search={{ load, resolveHref }}` puts a box at the top of the sidebar and
  opens a ⌘K / Ctrl-K dialog with results grouped by section. Hand-rolled, no library or WebAssembly:
  `docsSearchEntries`, `packDocsSearchIndex`, `unpackDocsSearchIndex`, `searchDocs`,
  `groupDocsResults` and their types build and rank a static index ([docs layout](docs/docs-layout.md)).
- **`Wordmark` section states:** `live` (a `MarkCell`, 0 to 3 in reading order) moves the uipack
  mark's dot to that cell and `liveColor` colours it; without `live` the wordmark's markup is
  unchanged. The docs site's header puts the dot on the page's section in its hue (Start top left,
  Rules top right, Build bottom left, Check bottom right; neutral elsewhere), changes it in a
  portal when the section changes (a ring the mark turns into and out of, in time with the sidebar
  marker's), and on the landing page rests as the default logo for 5s, then visits the four in
  turn, hopping (still under reduced motion). Each page eases in under the header (a 320ms fade
  and rise).
  The site's location marker is that mark in the same state, in the sidebar and "On this page".
  There the brand is the ink on docs pages too (it took the docs link colour, the accent), and
  below 360px the whole mark shows on docs pages (its right column was clipped).
- **The docs site's own spec**, [docs/specs/docs-site.md](docs/specs/docs-site.md) (extends
  Technical): a darker, neutral charcoal dark palette, the five sidebar sections' hues, the location
  marker (`?marker=plane` to compare), the shell's widths, and search. A registry row for
  ui.junxiong.dev; Technical's row is now the package defaults.
- `playground/grade.json`: the docs site's tier-1 config, with a 1920 view beside 1440 and 390
  (`e2e/tier1.spec.ts` uses it, on the landing page too).
- **The docs site's landing page** at `/`, built to the landing recipe: the agent read order as a
  live figure building the `/web` sample page, the install line with a copy button (the same
  release line `docs:sync` writes), six "Start from your job" cards tinted by section (in dark,
  only their top rule and chip), the layers as a `LayerStack`, live parts in a bento
  (the agent-loop preset, the Deck player, the span chart, article parts, a 3D scene that mounts only
  on screen with WebGL), a For-agents band and a site map from the manifest; the docs search and
  ⌘K / Ctrl-K work there too. "What UiPack is" (`docs/README.md`), which `/` showed, moves to
  `/what-uipack-is`, still the first page; `/start` and old `/#heading` links still reach it.

### Changed

- **`DocsLayout` below 900px** (and under `width="wide"` below 1280px) shows "On this page" as a
  disclosure above the page, naming the current heading, where it showed nothing before. A site that
  does not want it hides `.uipack-docs__contents`.
- **Core rules:** a spec may set navigation hues and the location marker
  ([what a spec may set](docs/system/spec-settings.md), Navigation; [style](docs/system/style.md)):
  a hue marks place only, beside the section's label, 3:1 as a mark. And in dark a spec may set the
  ground a fixed look sits on (its card, canvas, surfaces and solid lines), never its hues, shapes
  or faces ([what a spec may set](docs/system/spec-settings.md), Component looks;
  [component looks](docs/components/README.md#modes)).
- **The docs site in dark:** every demo, Assets preview, figure canvas dialog and 3D scene card sits
  on the site's charcoal ground instead of Technical's navy, keeping Technical's hues; diagrams use
  the site's `docs-night` theme ([its spec](docs/specs/docs-site.md#demos-and-fixed-looks)).
  junxiong.dev, notes.junxiong.dev and the package's own defaults are unchanged.
- **The docs site's pages read at a measure:** prose runs 75–88 characters a line (a 37em measure,
  18px from 1440, in a 760px column), a wide table fades out at the edge it scrolls toward, the row
  above each page says only where it sits ("Rules › Writing") with "Style: Technical" beside View
  as Markdown, and sidebar sub-pages and "On this page" are 13px or more in ink-2.
- **The docs site** groups its pages in five sidebar sections (Start, Rules, Build, Check,
  Reference); every URL is unchanged. Design direction and Web principles moved to Rules, Web parts
  API to Build, lintDeck rules and Article verification (renamed from "Verification") to Check,
  Registry to Reference, the For-agents pages under How agents use UiPack; "Component looks" is
  "Looks overview" in the sidebar. `llms.txt` and the site map in `docs/README.md` name each group
  by its section ("Build · Components").

### Upgrading

- Nothing to change. A site that renders `DocsLayout` gets the "On this page" disclosure on a phone;
  hide it with `.uipack-docs__contents { display: none }` if the site has its own.

## [0.5.0] - 2026-11-11

three.js 0.187 for the 3D entries (`uipack/objects`, `uipack/slides`). No component, prop or style
changed, but some 3D scenes look slightly different, so this is a minor release.

### Changed

- **Breaking: three `^0.187.0`.** The optional peer range moves from `^0.186.0` to `^0.187.0` (dev
  copies three and `@types/three` 0.187.0). A site must move its own three in the same change.
- **3D reflections look slightly different.** Of the r187 migration notes, the one uipack's scenes
  touch is the PMREM rewrite (cube render targets instead of the CubeUV atlas, three #34585), which
  `uipack/objects` uses for its studio environment: metal and glossy reflections in the Studio,
  Realistic and Kinetic looks render slightly differently (largest on the Inference study rack and
  the Hot swap tray in light theme). Toon looks and `uipack/slides` are pixel-identical. Accepted
  by the owner, 2026-11-11.
- Dependabot keeps peer ranges (`versioning-strategy: increase-if-necessary`) and no longer skips
  three minors.

### Added

- The figure check is a package bin: `npx uipack-figure-check <url> [--views 1440,390]`, the
  same script as `node node_modules/uipack/bin/uipack-figure-check.mjs`, which still works.
- The docs site is live at [ui.junxiong.dev](https://ui.junxiong.dev), deployed from `main`
  (`vercel.json`, `npm run build:site`). It serves every docs file as Markdown at its repo path
  and an `llms.txt` with absolute links, so an agent without a checkout can read the docs.
  `package.json` `homepage` points there.

### Fixed

- The Assets gallery's and the Icons & marks page's previews load in a built site (they loaded
  only from the dev server's `/@fs` path).

### Upgrading

- Move the site's `three` to the same minor in the same change:
  `npm install https://github.com/ong6/uipack/releases/download/v0.5.0/uipack-0.5.0.tgz three@^0.187.0`.
  A site still on three 0.186 gets a peer-range warning from npm.
- Compare the site's 3D scenes before and after: expect the reflection shift above on metal and
  glossy faces and nothing else.

## [0.4.0] - 2026-11-10

How uipack ships changes; its components, props and styles do not. The package is ES modules
only, and a release is a tarball attached to its GitHub release instead of a commit carrying a
built `dist/`.

### Changed

- **Breaking: ES modules only.** The CommonJS build (`dist/*.cjs`, `dist/*.d.cts`), the `require`
  export conditions and `main` are gone. Each entry exports `{ types, default }`; every subpath,
  stylesheet, font and asset export is unchanged. `require("uipack/…")` from CommonJS now gets the
  ES module (Node 22.12+ loads it; older Node throws `ERR_REQUIRE_ESM`).
- **Breaking: install from the release tarball.** `dist/` is no longer committed; the release
  workflow builds and packs each `v*` tag and attaches `uipack-<version>.tgz` to its GitHub release.
  A git pin to a commit after 0.3.0 installs without `dist/`.
- `uipack/objects`: the tennis model URL no longer has a CommonJS fallback; pass `modelUrl` only when
  your bundler does not copy `new URL(…, import.meta.url)` assets.
- Build and tooling (no effect on a site): esbuild 0.28, vitest 5, minimatch 11 overrides,
  `npm run verify`, `npm run shoot`, SHA-pinned CI actions with a read-only token, split GL and
  non-GL e2e shards; unused `@fontsource` packages dropped.

### Upgrading

- Replace the git pin with the tarball:
  `npm install https://github.com/ong6/uipack/releases/download/v0.4.0/uipack-0.4.0.tgz`.
  Pins up to `v0.3.0` keep working if you cannot move yet.
- Import uipack, don't `require` it: Next.js, Vite and Node `.mjs` scripts already do. A
  `require()` of uipack (or a `.ts` script tsx compiles as CommonJS in a package without
  `"type": "module"`) needs Node 22.12 or later.
- If you upgrade from a pin before 0.3.0, read 0.3.0's Upgrading first.

## [0.3.0] - 2026-11-08

Diagrams follow a theme. The owner decided (2026-11-07) that figures take the
site's diagram theme, with optional per-page themes, so the Blueprint look moves from `fixed` to
`flex`: the grammar stays core, only colours, faces and the canvas ground vary.

### Added

- **Diagram themes** (`uipack`): `defineDiagramTheme({ name, light, dark, fonts?, canvas? })`, the
  built-in `blueprint` theme (today's default rendering), `diagramThemeCss(theme, { scope,
  darkSelector, lightSelector })`, `DiagramThemeScope` (`theme`, `mode?`), `diagramThemeVars`,
  `diagramColors`. One object feeds live React (both modes, SSR, no flash), `uipack/static`
  (`renderStatic(fig, { theme, mode })`) and the open-canvas dialog; a page scope nested inside the
  site's wins. Colour keys are the `--ui-*` role names (`ink`, `ink-2`, `surface`,
  `surface-raised`, `surface-2`, `line`, `line-soft`, `accent`, `accent-ink`, `flow-*`).
  [Docs](docs/components/diagrams.md#diagram-themes).
- **User-flow parts** promoted from junxiong.dev: `Actor`, `Screen`, `Action`, `Decision`,
  `Outcome`, `LaneRule`. **Sequence parts:** `Lifeline`, `Activation`, `Message`, `Lost`,
  `SelfLoop`, `Note` (participants are `Node`s). Typed, themed, hover by `flow`, static-safe. The
  catalogue gains a **User flow** pattern, and its Sequence figure is now built from these parts.
- **`Node strip`**: an optional 16-unit header strip (`window`, `terminal`, `file`, `store`) that
  says what kind of box it is. Off unless asked.
- `icons.check`; `--uipack-accent-ink` (accent as text; default the accent), read by `Node`,
  `Label`, `Badge` and the new parts.
- Specs declare `diagram-themes: { default: <theme>, <page>: <theme> }`; `scripts/check-spec.ts`
  checks it. Docs demos: one figure in three themes and both modes; the flow parts.

### Changed

- The Blueprint look is `flex` (`scripts/site-model.ts`, `docs/components/diagrams.md`).
- `uipack/static`: `Palette` gains `token-error` (error-kind lines were `currentColor` in static
  files) and `accent-ink`; `StaticOptions` gains `mode`. The older `theme` forms render as before.
- `src/theme.css` reads a theme carrier (`--uipack-diagram-*`) before each role. With no theme the
  value is identical; the playground's diagram pages compare pixel for pixel.

### Upgrading the sites

**junxiong.dev.** Delete the `.uipack, .uipack-object-frame, .uipack-canvas-dialog` and
`:root[data-theme="dark"] .uipack…` blocks in `styles/globals.css` that set `--uipack-*` (keep the
`.uipack-browser` block, which is not a figure). Define the site theme once with the same values,
literal so static exports match:

```ts
// components/diagrams/theme.js
import { defineDiagramTheme } from "uipack";
export const siteDiagrams = defineDiagramTheme({
  name: "site",
  light: { ink: "<page-text>", "ink-2": "<text-muted>", surface: "<page-bg>", "surface-raised": "<surface-raised>",
    "surface-2": "<surface-quiet>", "line-soft": "rgba(26, 36, 32, 0.14)", line: "<border-subtle>", accent: "<brand-solid>",
    "flow-request": "#3d63d9", "flow-response": "#2fa778", "flow-change": "#8a55d6", "flow-error": "<a red>" },
  dark: { /* the dark halves; flows #8ea4ff, #5fd39b, #c39aff; line-soft rgba(230, 235, 232, 0.14) */ },
  fonts: { text: "var(--font-sans)", label: "var(--font-mono)" },
});
```

Inject `diagramThemeCss(siteDiagrams, { scope: ":root" })` in a `<style>` in `pages/_document`
(or the app layout). The site already flips with `data-theme` on `<html>`, which uipack follows.
For Compoze and Trading Engine, define `compoze` and `trading` themes the same way, add
`diagramThemeCss(compoze)` to the same style tag, and wrap each page's figures in
`<div data-diagram-theme="compoze">` (or `<DiagramThemeScope theme={compoze}>`). Then replace
`components/diagrams/userflow.js` and `sequence.js` with imports from `uipack`: the names and props
match (`Participant` becomes `Node`); `Message` gains `labelX` and `packet`. Declare
`diagram-themes: { default: site, compoze: compoze, trading: trading }` in `STYLE.md` and describe
each theme under `## Component looks`.

**notes.junxiong.dev.** Replace `THEMES` in `content/figures/_shared.tsx` with one theme built from
the same values (`fg` → `ink`, `muted` → `ink-2`, `bg` → `surface`, `surface` → `surface-raised`,
`surface-raised` → `surface-2`, `grid` → `line-soft`, `border` → `line`, `token-*` → `flow-*`, `sans`
and `mono` → `fonts.text` and `fonts.label`, plus a `flow-error`), with `canvas: "dots"` to keep
today's ground, and render each file with `renderStatic(fig, { theme: notesDiagrams, mode })`. The
old palette objects still work, so this can land after the pin moves. Declare
`diagram-themes: { default: notes }` in `STYLE.md`.

## [0.2.0] - 2026-11-07

The first tagged release. It covers everything since commit `683d44b` (2026-11-06); the sites
pinned before that (junxiong.dev at `e6b6ed7`, notes.junxiong.dev at `3886f0d`) should read
[Upgrading from a commit pin](#upgrading-from-a-commit-pin) first.

### Added

- **Docs hub.** The playground is one docs site: a manifest (`playground/docs-manifest.ts`) maps
  each sidebar group to its pages, routes and Markdown files, and every page renders its Markdown
  with live `uipack-demo` blocks. Pages carry View as Markdown and Edit on GitHub links.
  `npm run docs:sync` regenerates every number and sequence a page states from code, plus
  `llms.txt`; CI runs it with `--check`.
- **`uipack/docs`:** `DocsMarkdown` host blocks (`DocsMarkdownBlock`) and a `resolveUrl` hook;
  `DocsLayout` gains `width="wide"`, a host header, mobile navigation, a navigation label, a main
  landmark, source links and nested navigation items.
- **Site model.** Each site has one spec (`docs/specs/`, or a site repo's `STYLE.md`, from
  `docs/specs/TEMPLATE.md`) that owns its look, its layout per page type (layout archetypes in
  `docs/system/layout/`), its writing style and the component looks it picks (`docs/components/`,
  each `fixed` or `flex`). `scripts/check-spec.ts` validates a spec; every site is in the
  [site registry](docs/specs/registry.md), which now shows each site's pin against the latest
  release.
- **Core rules** in `docs/system/`: the role contract, layout floors (reading order, a real narrow
  layout, no overflow, tap targets, visible focus, the 8px unit), writing by kind
  (`docs/system/writing/`) and layout by page type, plus four recipes (`docs/recipes/`).
- **Grader** (`uipack/grade`, `npx uipack-grade`, `npm run grade`): tier 1 runs 13 deterministic
  checks at 1440 and 390, light and dark, under reduced motion, and exits non-zero on a failure;
  tier 2 builds blinded pairwise judge packets against frozen rubrics and tallies them; tier 3 is a
  frozen set of 15 regression briefs and a fix ledger. Docs in `docs/grading/`.
- **Agent skills and guide:** `skills/` (page, diagram, copy, site spec, review) and
  `docs/agents/` (read order, multi-agent build, subagent brief, new website) ship in the package;
  `AGENTS.md` and the README point agents there first.
- **Figure check** (`node node_modules/uipack/bin/uipack-figure-check.mjs <url> [--views 1440,390]`):
  a site's own check of every figure drawing on a page at 1440 and 390, failing a connector drawn
  through a label or a label over a node, chip or label, and listing connectors with no label.
  The diagram skill's check step runs it; `e2e/geometry.spec.ts` runs it on the diagrams page.
- **Assets tab** (`/gallery`): a live grid of every registered asset, built from the same
  registries the docs render, each card linked to its docs page. `FigureLayoutWidthContext` lets a
  host that scales figures down keep their designed text size.
- **Web parts:** `ProductShot` (with `ProductShotCallout` and `ProductShotReadout`) for
  role-painted product pictures, `StarHero` media and facts, the proof-corner stamp, `Proof`
  headline stats and caveat, an aside for `FAQ` and `Section`, `DataTable` priority `"key"`, and a
  device recipe in `examples/web-starter`.
- **Style boot:** `styleBootPlugin()` for Vite, `readStyle()` and the `StyleBootOptions` type;
  `persist` (off by default) decides whether a remembered style is read.
- `FIGURE_GRID` export (the figure grid values the docs generate from).
- **3D round-3 craft** on the kept subjects: Studio product-film framing, lighting and per-subject
  shots; Kinetic glazes and bases; Cartoon, Realistic and Abstract materials and frames; Paper
  tabs and lantern light.
- `CHANGELOG.md` and docs/releases.md.

### Changed

- **One style.** Technical (Cyanotype) is the only implemented style; pages and Foundations show it
  alone with no style switcher.
- Technical's values live in its spec (`docs/specs/technical.md`, generated from
  `src/styles/technical.css`); the product-imagery ramp uses Cyanotype values only.
- Docs layout: the home page (`/`) is "What UiPack is"; the diagram catalogue moved to
  `/components/diagrams` (old links redirect); diagram families became component looks
  (`/families` redirects); reference split into `docs/figure-api.md`, `docs/web-api.md`,
  `docs/testing.md` and topic files; screenshots moved to `docs/screenshots/`.
- Writing rules: a missing fact is left out rather than announced, sources sit in one place per
  piece, the before/after sentence appears once in the evidence notes, and title forms vary.
- Guidance: label every connector that carries something, in the brief's words, and check a
  caption's counts against the drawing; every docs task has a copyable example, with names the
  brief lacks marked as placeholders; the deck recipe adds a what-each-slide-adds pass, a lintDeck
  rerun after the last edit, a fill check per slide, an archetype per role and one tone per deck;
  the page skill says when to skip the spec step.
- Figures inside the docs shell draw at 1:1 at 1440 again.
- Decks read their site's spec.

### Removed

- The Landing and Graphical styles: their value sets, `uiStyles` entries and treatment blocks, the
  Landing-only `--ui-display-shadow` and `--ui-em-fill` hooks, and their written specs
  (`docs/system/styles/landing.md`, `graphical.md`, `README.md`).
- `docs/system/layout.md` and `docs/system/writing.md`, replaced by the `docs/system/layout/` and
  `docs/system/writing/` folders.

### Fixed

- Tier-1 findings on the docs site: View as Markdown, Edit on GitHub and the docs breadcrumb are
  44px tap targets on touch; a figure node's invisible touch target reaches 44 CSS px at the scale
  it is drawn (the drawing and its 8px grid are unchanged); the docs sidebar keeps room for a
  focus ring when Tab scrolls it; a linked web wordmark (`Brand` with `href`) and the nav brand link
  are 44px targets;
  the 3D look caption holds 4.5:1.
- `uipack/web` parts draw no text below the 12px floor (they are HTML, so the 11px figure floor
  does not apply): `ScheduleGrid` heads, names and cells (10px on a phone before), the hero stamp
  label (10px), `ProductWindow` source tags, stacked `DataTable` labels and row marks,
  `RecordCard` eyebrow and labels, `BeforeAfter` tags, `ProductShot` tags, notes, readouts and
  pins, hero facts, worked-example notes and Technical proof-stat labels. A `ScheduleGrid` too wide
  for a phone column now scrolls inside its frame instead of pushing past the section. The web
  starter went from 102 text-size findings (and 6 tap-target findings) across four views to none.
- Grader: symbols past a text's first 60 characters count as symbols (a code line's late arrows
  were reported as a fallback font), and a link in a line with a label's words
  ("**Rules:** Overview, Layout") counts as an inline text link.
- `grade tally` exits 1 and starts its output with "NOT A RESULT" when any verdict names no
  packet in the key, or none does (it used to print a result from what was left and exit 0).
- Tier 1 reads the dark theme from the page's effective ground (the topmost painted element at
  the top centre and centre of the viewport, plus the declared `data-theme` and `color-scheme`),
  so a page painted on a wrapper (`.uipack-web`, an app root) is no longer reported as "dark not
  applied".
- `DataTable` text columns wrap while numbers stay on one line; proof stats on a phone keep their
  values in one column; `WorkedExample` under 420px puts each result under its rule; `StarHero`
  facts on a phone take one column each.
- Realistic 3D renders without multisampling at phone width and uses a lighter server set;
  Pause hides when the loop settles under reduced motion; the realistic tennis stays inside its
  envelope; caption and controls are light over the dark tennis and server sets.
- Assets gallery previews always mount (empty cards on CI and on deep links).
- Label underlays cover whole-pixel glyph advances.
- The docs' numbered-steps and nested-groups example diagrams no longer draw a connector through their ORDER
  and JOB labels.

### Upgrading from a commit pin

1. Pin the release: `"uipack": "github:ong6/uipack#v0.2.0"` in `package.json`, then
   `npm install`.
2. **Landing and Graphical are gone.** `uiStyle` and `data-ui-style` accept only `"technical"`
   (another value falls back to Technical), and `docs/system/styles/*.md` no longer exist. This
   breaks only pins from 2026-11-04 to 2026-11-06, when those styles existed; `e6b6ed7` and
   `3886f0d` predate the `uiStyle` prop. A site that wants its own look writes a spec from
   `docs/specs/TEMPLATE.md` and asks for a value set ([how](docs/specs/README.md)).
3. **Host colour variables.** The legacy `--uipack-fg`, `--uipack-bg`, `--uipack-accent`,
   `--uipack-mono` and `--uipack-sans` (and `--uipack-muted`, `--uipack-surface`,
   `--uipack-border`, `--uipack-grid`, `--uipack-token-*`) still exist: each is now an alias on
   `.uipack` for a `--ui-*` role (`--uipack-fg: var(--ui-ink)`). A host rule on `.uipack` that
   loads after uipack's CSS, or is more specific, still sets figure text, background, node fill,
   border, accent and the body faces, in both themes (checked in Chromium on 2026-11-07).
   junxiong.dev's rule (`.uipack, .uipack-object-frame, .uipack-canvas-dialog { --uipack-*: … }`)
   is of that kind. Setting them only on an ancestor has no effect, as before, because `.uipack`
   declares them itself; the `--ui-*` roles, by contrast, do inherit from an ancestor. Three
   things no longer follow the aliases:
   - The figure title uses `--ui-font-heading` (IBM Plex Sans), not `--uipack-sans`. To keep the
     site's face, also set `--ui-font-heading: var(--uipack-sans)` on `.uipack`.
   - The canvas ground is Technical's drafting grid (`--ui-canvas-pattern`, drawn from
     `--ui-ink`), so `--uipack-grid` is ignored. To get the dot grid in `--uipack-grid` back, set
     `--ui-canvas-pattern: initial` on `.uipack`.
   - The old `prefers-color-scheme: dark` defaults on `.uipack` are gone; dark comes from the
     roles' `light-dark()` values. A host that already sets its own dark values keeps them, and a
     `:root[data-theme="dark"] .uipack` workaround for the old defaults is no longer needed.
   These aliases are a bridge for an existing site; the supported way to restyle is a spec and a
   value set, not host CSS.
4. Docs paths moved (see Changed and Removed); a link into `node_modules/uipack/docs/` needs the
   new path.
5. Take before and after screenshots of every page that renders uipack (1440 and 390, light and
   dark) and run tier 1 on them (`npx uipack-grade check <url>`), as
   docs/releases.md describes.

[Unreleased]: https://github.com/ong6/uipack/compare/v0.9.0...HEAD
[0.9.0]: https://github.com/ong6/uipack/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/ong6/uipack/compare/v0.7.2...v0.8.0
[0.7.2]: https://github.com/ong6/uipack/compare/v0.7.1...v0.7.2
[0.7.1]: https://github.com/ong6/uipack/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/ong6/uipack/compare/v0.6.0...v0.7.0
[0.4.0]: https://github.com/ong6/uipack/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/ong6/uipack/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/ong6/uipack/compare/683d44b...v0.2.0
