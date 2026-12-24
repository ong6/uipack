# UiPack documentation

UiPack (v2.0.0) is the design system shared across my sites ([site registry](specs/registry.md)) and technical write-ups — React and SVG diagrams, ink 3D objects, HTML/CSS charts, static article blocks, a docs layout, presentation starters, and a full slide deck player (`uipack/deck`).

## Start here

| Topic | Document |
| --- | --- |
| Install & quick start | [README.md](../README.md) |
| How agents use UiPack | [docs/agents/README.md](agents/README.md) |
| Core system rules (style, writing, layout) | [docs/system/README.md](system/README.md) |
| Style contract & specs | [docs/system/style.md](system/style.md), [docs/specs/technical.md](specs/technical.md), [docs/specs/motion.md](specs/motion.md) |
| Site registry & spec template | [docs/specs/registry.md](specs/registry.md), [docs/specs/TEMPLATE.md](specs/TEMPLATE.md) |
| Page-type recipes | [docs/recipes/README.md](recipes/README.md) |
| Design direction & interaction | [docs/design-direction.md](design-direction.md), [docs/interaction.md](interaction.md) |

## Component guides

- [Architecture diagrams](diagrams.md) & [Figure parts API](figure-api.md) — `uipack`, `uipack/presets`, `uipack/static`
- [Icons and marks](icons-and-marks.md) — `icons`, `marks`, `Wordmark`
- [3D object scenes](objects.md) — `uipack/objects`
- [Charts](charts.md) — `uipack/charts` (`SpanChart`, `LayerStack`)
- [Playing figures](play.md) — `uipack/play` (`usePlayback`, `SpokeDial`, `TallyMatrix`, `Winnow`, `RaceChart`, `GapBoard`, `Runway`)
- [Article parts](article.md) — `uipack/article` (`NoteCluster`, `LayerHead`, `Sorter`, `StepSlider`, etc.)
- [Docs layout](docs-layout.md) — `uipack/docs` (`DocsLayout`, `DocsMarkdown`)
- [Deck player](deck.md), [Consulting slides](deck-consulting.md) & [Deck storytelling](deck-storytelling.md) — `uipack/deck` (`DeckPlayer`, consulting charts, `lintDeck`)
- [Slide starters](presentations.md) — `uipack/presentations` (`SlideStarter`, `SpeakerGuide`, `renderSlideSvg`)

## Verification & contributing

- [How to grade](grading/README.md) — 3-tier grading framework, mechanical check thresholds, blind rubrics, and regression briefs
- [Testing](testing.md) — unit, SSR, contract, and visual deck checks, plus browser verification guidelines
- [Contributing](contributing.md) & [Component-first](component-first.md) — adding entries, styles, slide parts, and figures
