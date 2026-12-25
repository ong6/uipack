---
spec: my-site
site: example.com
extends: core
pages: [landing, article]
layouts: { landing: product-landing, article: layer-article }
components: { diagrams: blueprint }
diagram-themes: { default: blueprint }
status: draft
---

# Site name: style spec

Copy this file to `STYLE.md` at the root of the site's repo, replace the example values and the guidance,
and delete what doesn't apply. [How to write a spec](README.md) has the steps. Nothing stays `TODO`: choose a
sensible value, use it, and list it under [Chosen for you](#chosen-for-you).

## Identity

One paragraph: who the site is for, what it should feel like, and the one idea that makes it recognisable.
Say what it is not.

## Inputs

What `uipack/brand.css` reads. Everything else is derived ([theming](../theming.md#inputs)).

| Input | Value | Why |
| --- | --- | --- |
| `--ui-brand` | `#1f6f5c` | From the logo |
| `--ui-neutral` | `#1c2b28` | Near-black in the brand's hue |
| `--ui-radius-base` | `6px` | Soft, not round |
| `--ui-font-text` | Figtree | Open and plain at small sizes |
| `--ui-font-label` | JetBrains Mono | Readings and code |
| `--ui-font-display` | the text face | Leave out unless headlines have their own |
| `--ui-tint` | default | |
| `--ui-density` | default | |

Set in: the path of the site's CSS file.

## Overrides

Only the roles whose derived value is wrong here, each with a light value, a dark value and the reason. An
empty table is the best result. Don't list derived values. In CSS, set the two halves on `:root`:
`--ui-paper--light` and `--ui-paper--dark`.

| Role | Light | Dark | Why |
| --- | --- | --- | --- |
| `--ui-paper` | `#faf8f3` | `#14120f` | The paper is part of the site's identity |

Figure colours are not overrides. If the site's diagrams need their own, name a
[diagram theme](../components/diagrams.md#diagram-themes) under [Component looks](#component-looks).

## Type

The faces, where they are served from, the weights used, and anything unusual about how headlines are set.

## Layout

One `###` for each page type in `pages:`. Name the [archetype](../system/layout/README.md#archetype-library) it
starts from and what this site changes, or write `custom` and describe it. The
[floors](../system/layout/README.md#floors-what-holds-on-every-site) hold either way.

### Landing

For example: starts from `product-landing`. The opening is the headline alone, with the figure below at full
width. Text sits in a 680px column, figures in a 1200px one.

### Article

For example: `layer-article`, one 44rem column.

## Writing style

| Setting | This site |
| --- | --- |
| Tone | For example: first person, plain, a little dry |
| Titles | For each page type: [a claim, a plain name or a short verdict](../system/writing/README.md#title-forms) |
| Density | How much a section says, and in paragraphs or lists |
| Words | Words to prefer and avoid; how the product is named |

## Component looks

Which looks the site uses and why. Give each diagram theme UiPack doesn't ship its name, where it applies and
the file that defines it with `defineDiagramTheme`.

## Chosen for you

Every value the brief didn't give, with where it came from. The owner reads this list first.

- For example: the radius. The logo has softly rounded corners.

## Open questions

What only the owner can settle, with the value in use until they do. Delete the section when it is empty.
