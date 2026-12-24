# Site registry

Every site UiPack designs for: where its spec lives, the component looks it picks, the uipack
version it pins, and how that pin stands against the latest release (`package.json`'s version, `v2.0.0`).
One spec per site; a site that reuses another's look names that spec.

| Site | Repo / app | Spec | Component looks | Pins uipack | Against `v2.0.0` | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| uipack package defaults | `ong6/junxiong-web` (`packages/uipack`) | [docs/specs/technical.md](technical.md) | diagrams: blueprint (theme: blueprint), 3d: ink | `v2.0.0` | the release source | Technical Cyanotype, the default implemented style (`src/styles/technical.css`): what every part renders in when a site sets nothing |
| ui.junxiong.dev (the uipack docs site) | `ong6/junxiong-web` (`apps/ui`) | [docs/specs/docs-site.md](docs-site.md) | diagrams: blueprint (theme: docs-night), 3d: ink | `workspace:*` (`v2.0.0`) | up to date | Extends Technical Cyanotype with charcoal dark ground, navigation hues and location marker (`apps/ui/src/site-palette.css`, `apps/ui/src/site-settings.tsx`); light is Technical's; `noindex` for search engines |
| the Motion style (talk decks) | `ong6/junxiong-web` (`packages/uipack`) | [docs/specs/motion.md](motion.md) | diagrams: blueprint (theme: blueprint), 3d: ink | `v2.0.0` | the release source | Motion, the talk-deck style (`src/styles/motion.css`, `uiStyle="motion"`): warm grey paper, heavy tight headlines, one vermilion-orange accent, mono kickers; its decks use whole-slide transitions and the `Polyhedra` backdrop |
| junxiong.dev | `ong6/junxiong-web` (`apps/homepage`) | `apps/homepage/STYLE.md` | diagrams: blueprint (theme: site-paper), 3d: ink | `workspace:*` (`v2.0.0`) | up to date | Warm paper + cobalt palette; site-wide `site-paper` diagram theme (`diagramThemeCss` on `:root`) and `ink` 3D objects |
| notes.junxiong.dev | `ong6/junxiong-web` (`apps/notes`) | `apps/notes/STYLE.md` | diagrams: blueprint (theme: notes) | `workspace:*` (`v2.0.0`) | up to date | Warm paper notes theme; site-wide `notes` diagram theme (`defineDiagramTheme`, rendered statically by `uipack/static` at wide and narrow sizes) |
| trading.junxiong.dev | `ong6/junxiong-web` (`apps/trading`) | `apps/trading/STYLE.md` | article: `uipack/article`, figures: `uipack/play`, dashboard HTML/CSS on `--ui-*` tokens | `workspace:*` (`v2.0.0`) | up to date | Extends `docs-site` (Technical Cyanotype light + neutral charcoal dark `#111315` / `#16181b`), no hero drafting grid, signed data hues strictly for signed numbers, zero internal plan codes |

A spec that lives in a site's own app or repo is that site's `STYLE.md`, written from the
[template](TEMPLATE.md) ([how](README.md#writing-one)).
