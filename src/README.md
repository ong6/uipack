# Library source

- Root components (`Figure`, `FigureSignature`, `Node`, `Connector`, `Packet`, `Bus`, `Lane`, `Group`, `Sequence`, `UserFlow`, `CurvePlot`, `Exploded`, `Explorable`, `Tree`, `Wall`, `Cross`, `Badge`, `Chip`, `Label`, `Legend`, `Defs`, `Token`) and `theme.css`: SVG figures and primitives (`uipack`, `uipack/theme.css`).
- `styles/`: role layer (`roles.css`), Technical Cyanotype value set (`technical.css`, `technical-values.ts`), and self-hosted IBM Plex Sans / Mono (`fonts.css`, `fonts/`).
- `env.ts`, `math.ts`, `geometry.ts`, `hover.tsx`, `scale.tsx`, `selection.tsx`, `roving.ts`, `entrance.ts`, `visibility.ts`, `label-voice.ts`, `inert.ts`, `speech.ts`: shared SSR-safe helpers and layout primitives. `visibility.ts` holds the one IntersectionObserver every figure shares.
- `trace.ts`, `highlight.ts`: what a box in a drawing is wired to, read from the SVG, and the hover states written from it (`Figure`, `enhanceFigure`).
- `CanvasView.tsx`, `canvas-gestures.ts`, `canvas.css`: shared modal canvas workspace with pan/zoom gestures.
- `icons/` and `marks/`: SVG icons and `Wordmark` / brand marks.
- `presets/`: typed SVG scene builders with wide and narrow drawings (`uipack/presets`).
- `static/`: self-contained SVG export, independent of browser interaction (`uipack/static`).
- `objects/`: lazy procedural 3D subjects drawn in ink line art (`ink.ts`, `objects/LOOK.md`), accessible playback, and fallback illustrations (`uipack/objects`, `uipack/objects.css`).
- `docs/`: documentation layout (`DocsLayout`, `DocsMarkdown`, `extractDocsHeadings`, search index utilities) (`uipack/docs`, `uipack/docs.css`).
- `charts/`: HTML/CSS article charts (`SpanChart`, `LayerStack`, optional `enhance.ts`) (`uipack/charts`, `uipack/charts.css`).
- `article/`: zero-hook static article parts (`LayerHead`, `NoteCard`, `NoteCluster`, `TermList`, `Callout`, `ChangeNote`, `LinkList`, `Sorter`, `StepSlider`) (`uipack/article`, `uipack/article.css`).
- `presentations/`: Opening, Explanation, and System slide starters with speaker guides and SVG export (`uipack/presentations`, `uipack/presentations.css`).

Never pull `three` into the default SVG entry. Preserve SSR and static export behaviour.
