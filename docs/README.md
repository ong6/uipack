# UiPack documentation

UiPack is the design system behind my sites: page parts, diagrams, charts, article blocks, a docs
layout, 3D objects and slides, all drawn from one set of roles.

**Building something?** Read the [quickstart](agents/quickstart.md). It is enough for a landing page, an
app page or an article. Everything else here is reference.

## Use it

| For | Read |
| --- | --- |
| Install | [README](../README.md) |
| Build a page | [Quickstart](agents/quickstart.md), then a [recipe](recipes/README.md) if you want the reasoning |
| Brand it, dark mode, Tailwind, shadcn/ui | [Theming](theming.md) |
| How my four sites sign their work | [The signature](signature.md) |
| Agents | [How agents use UiPack](agents/README.md) and the [skills](../skills/README.md) |

## Parts

| Entry | Holds | Read |
| --- | --- | --- |
| `uipack/ui` | Header, sections, stat tiles, code, command menu, theme, footer parts; and the plain HTML classes | [Page parts](ui.md) |
| `uipack/mobile` | Phone apps made of web screens: bars, rows, choices, sheets, messages | [Mobile parts](mobile.md), [the guide](system/mobile.md) |
| `uipack`, `uipack/presets`, `uipack/static` | Diagrams, ready-made diagrams, static SVG | [Diagrams](diagrams.md), [figure parts](figure-api.md), [icons and marks](icons-and-marks.md) |
| `uipack/charts` | Time series, sparklines, spans, layers | [Charts](charts.md) |
| `uipack/play` | Figures that play once | [Playing figures](play.md) |
| `uipack/article` | Parts for long reads | [Article parts](article.md) |
| `uipack/docs` | A documentation shell and Markdown | [Docs layout](docs-layout.md) |
| `uipack/objects` | 3D objects in ink line art | [3D objects](objects.md) |
| `uipack/deck` | Slides, slide charts, the deck check | [Deck player](deck.md), [consulting slides](deck-consulting.md), [storytelling](deck-storytelling.md), [lint rules](deck-lint-rules.md) |
| `uipack/presentations` | A slide starter and speaker guide | [Slide starters](presentations.md) |

## Rules and specs

- [The system](system/README.md): the [style contract](system/style.md), [layout](system/layout/README.md), [mobile](system/mobile.md), [writing](system/writing/README.md), [do and don't](system/do-and-dont.md)
- [Site specs](specs/README.md), the [template](specs/TEMPLATE.md) and the [registry](specs/registry.md)
- [Web principles](web-principles.md), [interaction](interaction.md), [discoverability](web-discoverability.md)

## Changing UiPack

- [Contributing](contributing.md) and [what belongs in UiPack](component-first.md)
- [Testing](testing.md) and [grading](grading/README.md)
- [Design direction](design-direction.md)
