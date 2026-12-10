# Site registry

Every site UiPack designs for: where its spec lives, the component looks it picks, the uipack
version it pins, and how that pin stands against the latest release (`package.json`'s version;
how a release is cut and a site moves to it: [releases](../releases.md)). One spec per site; a site
that reuses another's look names that spec. The table is generated from `siteRegistry` in
`playground/docs-manifest.ts` by `npm run docs:sync`; edit the registry there.

<!-- generated:site-registry -->
| Site | Repo | Spec | Component looks | Pins uipack | Against `v1.2.0` | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| uipack package defaults | ong6/uipack | [docs/specs/technical.md](technical.md) | diagrams: blueprint (theme: blueprint), 3d: all six, mechanism: isometric | `current` | the release source | Technical, the implemented style (src/styles/technical.css): what every part renders in when a site sets nothing |
| ui.junxiong.dev (the uipack docs site) | ong6/uipack | [docs/specs/docs-site.md](docs-site.md) | diagrams: blueprint (theme: docs-night), 3d: all six, mechanism: isometric | `current` | the release source | Extends Technical with its own dark palette, navigation hues and location marker (playground/site-palette.css, playground/site-settings.tsx); light is Technical's |
| the Motion style (talk decks) | ong6/uipack | [docs/specs/motion.md](motion.md) | diagrams: blueprint (theme: blueprint), 3d: ink, mechanism: isometric | `current` | the release source | Motion, the talk-deck style (src/styles/motion.css, uiStyle="motion"): warm grey paper, heavy tight headlines, one vermilion-orange accent, mono kickers; its decks use the whole-slide transitions and the Polyhedra backdrop (/deck?deck=motion) |
| junxiong.dev | ong6/junxiong-homepage | `junxiong-homepage:STYLE.md` (written) | diagrams: blueprint (theme: site-paper), 3d: ink | `v1.1.0` | behind: move to `v1.2.0` | STYLE.md on the site's main (passes check-spec). Since 2026-11-14 figures draw the site's `site-paper` diagram theme (diagramThemeCss on :root, declared in STYLE.md) and the user-flow figure imports uipack's parts; one theme site-wide, no per-page themes. Still site-local: sequence.js |
| notes.junxiong.dev | ong6/junxiong-notes | `junxiong-notes:STYLE.md` (written) | diagrams: blueprint (theme: notes, one for every post) | `v1.1.0` | behind: move to `v1.2.0` | STYLE.md on the site's main (passes check-spec). Since 2026-11-19 every figure draws one `notes` diagram theme (defineDiagramTheme, rendered by renderStatic with { theme, mode } at 960 and 350) on uipack's parts; labels in the blog's sans; system serif stacks. |
<!-- /generated -->

A spec that lives in a site's own repo is that repo's `STYLE.md`, written from the
[template](TEMPLATE.md) and checked with `scripts/check-spec.ts` ([how](README.md#writing-one)).
