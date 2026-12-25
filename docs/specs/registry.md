# Site registry

The sites UiPack is kept for, with where each one's spec lives and what it uses. One spec per site.

| Site | App | Spec | Looks | In one line |
| --- | --- | --- | --- | --- |
| junxiong.dev | `apps/homepage` | `apps/homepage/STYLE.md` | Diagrams: `site-paper` theme; 3D: `ink` | Warm paper and one cobalt accent |
| notes.junxiong.dev | `apps/notes` | `apps/notes/STYLE.md` | Diagrams: `notes` theme, drawn as static SVG | A printed notebook page: a serif for reading, one rust accent |
| trading.junxiong.dev | `apps/trading` | `apps/trading/STYLE.md` | `uipack/article`, `uipack/play` | Hairlines and wide figures, amber for "this one", green and red for signed returns only |
| ui.junxiong.dev | `apps/ui` | [docs-site.md](docs-site.md) | Diagrams; 3D: `ink` | Technical itself, with navigation of its own |

Two more specs describe the package's own styles: [Technical](technical.md), the default, and
[Motion](motion.md), for talk decks.

The four sites share [a signature](../signature.md) and nothing else about their look. Each app takes UiPack
from the workspace, so all of them are always on the current version.

A spec that lives with its site is that repo's `STYLE.md`, written from the [template](TEMPLATE.md)
([how](README.md#writing-one)).
