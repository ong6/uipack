---
spec: motion
site: the Motion style (talk decks and the pages that go with them)
extends: core
pages: [deck, landing, article]
layouts: { deck: slide-canvas, landing: product-landing, article: layer-article }
components: { diagrams: blueprint, 3d: ink }
diagram-themes: { default: blueprint }
status: implemented
values: src/styles/motion.css
---

# Motion spec

Motion is the spec of the talk-deck style: slides that move with the story. It draws from a
conference talk's slides (Brandon Thomas, "How I cloned Adobe with AI", AI Engineer Code Summit,
2026-11-12); its light values are sampled from that
talk's frames. Its role values mirror `src/styles/motion.css`.

Its motion parts (six whole-slide transitions, a count-up number, a letter reveal and a drifting
wireframe backdrop) are deck parts every style can use, in [the deck guide](../deck.md#transitions).
It is written to the [template](TEMPLATE.md).

## Identity

A presenter's deck that feels built, not templated: warm grey paper, near-black headlines set heavy
and tight (Instrument Sans 700 at −0.045em on slides), one vermilion-orange accent for the line
that matters (a headline's second voice, a hero number, the current slide's progress segment),
and tracked mono kickers (`07 —— CRAFT`) above each title. Cards lift off the paper on a soft
shadow; bullets are short orange bars. Behind every slide, thin wireframe polyhedra drift and turn, one
of them bolder with accent vertices, the far edges dashed. The slide itself moves: it pushes, flips,
turns as a cube, opens like a shutter or blinds, or rises from a blur.

It is not a SaaS gradient, has no glow, and keeps one accent per slide. The talk's accent was red;
here it is moved to orange so that red stays a data colour, and the talk's
second hue (a green column head) is dropped for the one-accent rule.

**One accent per theme, in four strengths,** each in the table below. `--ui-accent` is for large type.
`--ui-accent-stroke` is a shade under it, for lines and marks, and holds 3:1 on every surface. `--ui-accent-ink` is the
deeper one, for small text. `--ui-accent-fill` is brighter, for filled areas with ink on them. In dark, large type,
lines and fills share one light orange, and small text is a step lighter. The data red is never the accent.

The dark half and the web and figure values are not in the talk: they are derived (by the agent
that built the style) from the light half and the role contract, and pass the contrast tests.

## Role values

Every value `src/styles/motion.css` sets. A colour is set as two halves, `--ui-ink--light` and
`--ui-ink--dark`, and `roles.css` joins them into `--ui-ink`. A role this file leaves out is
[derived from these](../system/style.md#derived-roles). `--ui-shade`, what shadows are made of, exists as
halves only. The table is `specTable("motion")` in
`test/style-values.ts`: change the CSS, then replace the table with its output.

<!-- generated:spec-roles -->
| Role | Light | Dark |
| --- | --- | --- |
| `--ui-paper` | `#ecebe3` | `#161512` |
| `--ui-surface` | `#f8f8f1` | `#1f1e1a` |
| `--ui-surface-raised` | `#fdfdf8` | `#27261f` |
| `--ui-surface-2` | `#e2e1d7` | `#2c2a24` |
| `--ui-ink` | `#191917` | `#efede5` |
| `--ui-ink-2` | `#484640` | `#bab7ad` |
| `--ui-ink-3` | `#625f58` | `#98958b` |
| `--ui-ink-disabled` | `#827e77` | `#76746a` |
| `--ui-line-solid` | `#cfcdc3` | `#3a3833` |
| `--ui-accent` | `#e0560f` | `#ff8a4c` |
| `--ui-on-accent` | `#191917` | `#161512` |
| `--ui-accent-ink` | `#a64200` | `#ff9a5c` |
| `--ui-accent-stroke` | `#da5000` | derived |
| `--ui-accent-fill` | `#f26a1f` | `#ff8a4c` |
| `--ui-on-accent-fill` | `#191917` | `#161512` |
| `--ui-flow-request` | `#0f6278` | `#7fd3e8` |
| `--ui-flow-response` | `#20694c` | `#8be0b4` |
| `--ui-flow-change` | `#6a4bb8` | `#c9b2ff` |
| `--ui-flow-error` | `#b42318` | `#ff8c7a` |
| `--ui-data-pos` | `#20694c` | `#8be0b4` |
| `--ui-data-neg` | `#b42318` | `#ff8c7a` |
| `--ui-data-neg-ink` | `#a8261b` | `#ff9d8d` |
| `--ui-data-context` | `#a3a096` | `#6b675e` |
| `--ui-data-4` | `#5e5b54` | `#a8a59b` |
| `--ui-alert` | `#a8261b` | `#ff8c7a` |
| `--ui-warn` | `#8a5a00` | `#f0c45a` |
| `--ui-shade` | `var(--ui-ink--light)` | `#000000` |
| `--ui-font-display` | `"Instrument Sans", "Instrument Sans Fallback", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` | same |
| `--ui-font-heading` | `var(--ui-font-display)` | same |
| `--ui-font-text` | `"Instrument Sans", "Instrument Sans Fallback", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` | same |
| `--ui-font-label` | `"JetBrains Mono", "JetBrains Mono Fallback", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace` | same |
| `--ui-slide-font-display` | `var(--ui-font-display)` | same |
| `--ui-slide-font-text` | `var(--ui-font-text)` | same |
| `--ui-slide-font-label` | `var(--ui-font-label)` | same |
| `--ui-display-weight` | `700` | same |
| `--ui-display-tracking` | `-0.035em` | same |
| `--ui-slide-display-tracking` | `-0.045em` | same |
| `--ui-display-case` | `none` | same |
| `--ui-label-weight` | `500` | same |
| `--ui-label-tracking` | `0.06em` | same |
| `--ui-label-case` | `uppercase` | same |
| `--ui-em-style` | `normal` | same |
| `--ui-measure` | `62ch` | same |
| `--ui-radius` | `4px` | same |
| `--ui-radius-sm` | `3px` | same |
| `--ui-radius-xs` | `2px` | same |
| `--ui-radius-pill` | `2px` | same |
| `--ui-node-radius` | `6px` | same |
| `--ui-stroke` | `1` | same |
| `--ui-rule-width` | `1px` | same |
| `--ui-density` | `1` | same |
| `--ui-ease-settle` | `cubic-bezier(0.16, 1, 0.3, 1)` | same |
| `--ui-ease-travel` | `cubic-bezier(0.65, 0, 0.2, 1)` | same |
| `--ui-dur-quick` | `160ms` | same |
| `--ui-dur-base` | `320ms` | same |
| `--ui-dur-slow` | `560ms` | same |
| `--ui-press` | `scale(0.98)` | same |
| `--ui-canvas-pattern` | `radial-gradient(color-mix(in srgb, currentColor 14%, transparent) 1px, transparent 1.2px) 0 0 / 24px 24px` | same |
| `--ui-backdrop` | `none` | same |
| `--ui-backdrop-mask` | `none` | same |
| `--ui-nav-blur` | `blur(10px)` | same |
| `--ui-marker-size` | `7px` | same |
| `--ui-marker-shape` | `1px` | same |
| `--ui-slide-eyebrow-index` | `inline-flex` | same |
| `--ui-slide-eyebrow-accent` | `0` | same |
| `--ui-slide-progress` | `flex` | same |
<!-- /generated -->

## Type

| Medium | Display | Text | Label |
| --- | --- | --- | --- |
| Slide, page, figure, article | Instrument Sans 700; −0.045em on slide titles and headings (`--ui-slide-display-tracking`), −0.035em on the page | Instrument Sans 400 / 500 | JetBrains Mono 400 / 500 / 600: labels at 500, tracked 0.06em, and 0.14em in slide kickers |

Six self-hosted latin woff2 files (Instrument Sans 400 / 500 / 700, JetBrains Mono 400 / 500 / 600) in
`uipack/fonts/*`, each with a metric-matched fallback (Instrument Sans over Arial, JetBrains Mono
over Courier New, from the faces' published metrics). Preload Instrument Sans 700. The talk's faces
were matched by eye against frame crops: Instrument Sans was the closest of six OFL grotesques
(the squared numerals, the tight heavy set); the talk's own faces are not named in it.

## Density and rhythm

Density 1, measure 62ch, and the type and space steps every style shares. Radii are small (4px cards, 2px
chips): the talk's cards are nearly square.

## Ornaments

What Motion paints in the [named places a layout leaves](../system/style.md#ornament-and-page-parts). The
first five are its own values; the rest are the roles every style derives, shown here in its colours.

| Role | Motion paints |
| --- | --- |
| `--ui-backdrop`, `--ui-backdrop-mask` | Nothing: the deck's `Polyhedra` backdrop is the style's one ambient effect |
| `--ui-canvas-pattern` | A faint 24px dot field on a figure's canvas |
| `--ui-marker-size`, `--ui-marker-shape` | A 7px square before each eyebrow, in the bright orange |
| `--ui-slide-eyebrow-index`, `--ui-slide-eyebrow-accent` | A kicker on slides: the slide number in the accent and a rule before the eyebrow, the words in muted ink |
| `--ui-slide-progress`, `--ui-nav-blur` | One footer segment per slide, the current one in the accent; a 10px blur behind a sticky header |
| `--ui-em-color`, `--ui-em-decoration` | A headline's key phrase in the text accent, with no underline |
| `--ui-card-fill`, `--ui-card-shadow`, `--ui-frame-border` | The raised surface, a small soft shadow and a 1px line: cards lift off the paper |
| `--ui-cta-fill`, `--ui-on-cta`, `--ui-cta-shadow-hover` | An orange button with ink on it, in both themes, and a 3px orange halo on hover |
| `--ui-band-*` | A near-black closing band with an orange button |
| `--ui-quote-*` | A 3px orange rule at the left edge |

## Layout

### Deck

`slide-canvas` as is, with eyebrows on: every content slide has a kicker (the slide number, a
rule, a one- or two-word section) above its title, and a title that is a short verdict. A headline's
second voice goes in the accent (`<span className="uipack-deck-em">`). Whole-slide moves instead of
`advance`: pick one or two for a talk and keep to them (the example deck shows all six, one per
slide, as the reference). The `Polyhedra` backdrop is on (`DeckPlayer backdrop={<Polyhedra />}`).

### Landing

`product-landing` as is: the author's section order. Its opt-in order (`uiStyles[].prefers`) leads
with proof after the hero, and its layout defaults are a demo in the hero, start-aligned, steps as
cards.

### Article

`layer-article` as is.

## Writing style

| Setting | Motion |
| --- | --- |
| Tone and register | A speaker on stage: direct, first person plural, confident |
| Title form | Deck presented: short spoken verdict, often split over two lines with the second in the accent. Landing: plain-name section heads. Article: full-sentence claim |
| Copy density | Sparse on slides: a title, one number or three short items; the detail goes in the talk track |
| House words | Plain names; the kicker is one or two words |
| Budgets | The ceilings |

## Component looks

| Component | Motion picks | Why |
| --- | --- | --- |
| Diagrams | `blueprint`, theme `blueprint` | The one diagram grammar; Motion has no diagram theme of its own yet |
| 3D object scenes | `ink` | The one 3D look, drawn in Motion's paper, ink and orange |

## Reuse

Extends `core` only. A site whose talks should look like this says `extends: motion`.

## Open questions

- Should Motion have a diagram theme of its own, with its faces and orange? Until someone asks, figures use the
  built-in `blueprint` theme.
- The talk's faces are matched by eye. If the original fonts are identified, update them.
