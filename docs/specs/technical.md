---
spec: technical
site: uipack package defaults (the docs site extends it: docs-site.md)
extends: core
pages: [landing, documentation, article, deck, dashboard]
layouts: { landing: product-landing, documentation: docs-shell, article: layer-article, deck: slide-canvas, dashboard: one-question-dashboard }
components: { diagrams: blueprint, 3d: ink }
diagram-themes: { default: blueprint }
status: implemented
uipack: v3.0.0
values: src/styles/technical.css
---

# Technical spec

Technical is the package's default look: what a figure, deck or page renders in when nothing else
is set. Its layout picks and writing style (the aims in `src/deck/budgets.ts` are its defaults)
are its own choices, not rules for other sites. Its role values mirror
`src/styles/technical.css`.

The docs site extends it and shows it as shipped, light sheet and navy dark
([its spec](docs-site.md)). A project that wants its own colours keeps this layout and drawing and sets
[a few brand inputs](../theming.md#inputs) instead of writing a new spec. This one is written to the
[template](TEMPLATE.md).

## Identity

Cyanotype: every page is a blueprint. Prussian-blue ink on a cool white sheet, a dark half that is
the cyanotype itself (pale lines on deep Prussian blue, not near-black), and one amber for the
thing that matters. Square corners and 1px hairlines; a faint drafting grid on the hero and the
figure canvas only; headlines in IBM Plex Sans 700, set tight. A page leads with the product's
real output. It is not a SaaS gradient, not glassy, and has no ambient glow.

**Three surfaces you can tell apart.** The page, a card or canvas on it, and a part raised off that
are three clear steps in both themes, so a panel shows without a border doing all the work. Shadows
are tinted by the ink and go on raised parts only. In dark, a 1px light line inside the top edge
(`--ui-edge`) does what a shadow can't.

**One amber, in three strengths.** `--ui-accent` is safe as text: a brown amber `#8a4f00` in light and
gold `#f3bb5f` in dark, 5:1 or better on every surface. `--ui-accent-stroke` is for lines and marks (a
drawing's one path, a link's underline, a focus ring): a clear amber `#b86e00` in light, 3:1 or better
on every surface, and the same gold in dark. `--ui-accent-fill` is the bright one for filled areas (the
primary button, a badge, the eyebrow dot, the underline of a headline's key phrase): `#f2a93b` and
`#f6b84b`, always with navy on it, at 7.5:1 or better. In light, only the brown one is small text.

The red means a fall or a failure: a falling bar, a down delta, a failed check, always with a sign, an
arrow or a word. It is never an accent or decoration.

## Role values

Every value `src/styles/technical.css` sets. A colour is set as two halves, `--ui-ink--light` and
`--ui-ink--dark`; `roles.css` joins them into `--ui-ink`. A role this file leaves out (lines,
shadows, the inverted band, the button) is [derived from these](../system/style.md#derived-roles).
`--ui-shade`, what shadows are made of, and `--ui-em-line`, the underline of a key phrase, exist as
halves only. `test/style-docs.test.tsx` fails when the table is out of date and prints the new one.

<!-- generated:spec-roles -->
| Role | Light | Dark |
| --- | --- | --- |
| `--ui-paper` | `#e8eef4` | `#061d3a` |
| `--ui-surface` | `#f5f7fa` | `#0d2a4e` |
| `--ui-surface-raised` | `#ffffff` | `#163763` |
| `--ui-surface-2` | `#d8e2ed` | `#1d406f` |
| `--ui-ink` | `#0b2748` | `#edf3fb` |
| `--ui-ink-2` | `#2e4867` | `#c1d8f2` |
| `--ui-ink-3` | `#4a6284` | `#9cb2cb` |
| `--ui-ink-disabled` | `#6780a3` | `#788da5` |
| `--ui-line-solid` | `#b3c3d5` | `#365a8b` |
| `--ui-accent` | `#8a4f00` | `#f3bb5f` |
| `--ui-on-accent` | `#ffffff` | `#061d3a` |
| `--ui-accent-fill` | `#f2a93b` | `#f6b84b` |
| `--ui-on-accent-fill` | `#0b2748` | `#061d3a` |
| `--ui-accent-stroke` | `#b86e00` | derived |
| `--ui-em-color` | `var(--ui-ink--light)` | derived |
| `--ui-em-line` | `var(--ui-accent-fill--light)` | derived |
| `--ui-flow-request` | `#0b77a3` | `#8fd6ff` |
| `--ui-flow-response` | `#2b7a4b` | `#8be6ae` |
| `--ui-flow-change` | `#7048c0` | `#d2b4ff` |
| `--ui-flow-error` | `#c2392b` | `#ff8c7a` |
| `--ui-data-pos` | `#2b7a4b` | `#8be6ae` |
| `--ui-data-neg` | `#c2392b` | `#ff8c7a` |
| `--ui-data-neg-ink` | `#b0331f` | `#ff9d8d` |
| `--ui-data-context` | `#7b90a9` | `#7a93b3` |
| `--ui-data-4` | `#5a708b` | `#86a0c0` |
| `--ui-alert` | `#b3321f` | `#ff8c7a` |
| `--ui-warn` | `#8a5a00` | `#f3bb5f` |
| `--ui-shade` | `var(--ui-ink--light)` | `#020b18` |
| `--ui-font-display` | `"IBM Plex Sans", "IBM Plex Sans Fallback", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` | same |
| `--ui-font-heading` | `var(--ui-font-display)` | same |
| `--ui-font-text` | `"IBM Plex Sans", "IBM Plex Sans Fallback", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` | same |
| `--ui-font-label` | `"IBM Plex Mono", "IBM Plex Mono Fallback", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace` | same |
| `--ui-slide-font-display` | `var(--ui-font-display)` | same |
| `--ui-slide-font-text` | `var(--ui-font-text)` | same |
| `--ui-slide-font-label` | `var(--ui-font-label)` | same |
| `--ui-display-weight` | `700` | same |
| `--ui-display-tracking` | `-0.035em` | same |
| `--ui-slide-display-tracking` | `-0.035em` | same |
| `--ui-display-case` | `none` | same |
| `--ui-label-weight` | `500` | same |
| `--ui-label-tracking` | `0.06em` | same |
| `--ui-label-case` | `uppercase` | same |
| `--ui-em-style` | `normal` | same |
| `--ui-measure` | `65ch` | same |
| `--ui-radius` | `0px` | same |
| `--ui-radius-sm` | `0px` | same |
| `--ui-radius-xs` | `0px` | same |
| `--ui-radius-pill` | `0px` | same |
| `--ui-node-radius` | `6px` | same |
| `--ui-stroke` | `1` | same |
| `--ui-rule-width` | `1px` | same |
| `--ui-density` | `1` | same |
| `--ui-ease-settle` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | same |
| `--ui-ease-travel` | `cubic-bezier(0.55, 0, 0.15, 1)` | same |
| `--ui-dur-quick` | `160ms` | same |
| `--ui-dur-base` | `320ms` | same |
| `--ui-dur-slow` | `560ms` | same |
| `--ui-press` | `translateY(1px)` | same |
| `--ui-canvas-pattern` | `linear-gradient(90deg, color-mix(in srgb, currentColor 6%, transparent) 1px, transparent 1px) -1px -1px / 60px 60px, linear-gradient(color-mix(in srgb, currentColor 6%, transparent) 1px, transparent 1px) -1px -1px / 60px 60px, linear-gradient(90deg, color-mix(in srgb, currentColor 3%, transparent) 1px, transparent 1px) -1px -1px / 12px 12px, linear-gradient(color-mix(in srgb, currentColor 3%, transparent) 1px, transparent 1px) -1px -1px / 12px 12px` | same |
| `--ui-backdrop` | `var(--ui-canvas-pattern)` | same |
| `--ui-backdrop-mask` | `linear-gradient(to bottom, black 20%, transparent 85%)` | same |
| `--ui-nav-blur` | `none` | same |
| `--ui-marker-size` | `7px` | same |
| `--ui-marker-shape` | `50%` | same |
| `--ui-slide-eyebrow-index` | `none` | same |
| `--ui-slide-eyebrow-accent` | `1` | same |
| `--ui-slide-progress` | `none` | same |
<!-- /generated -->

**Contrast**, lowest and highest across the four surfaces (paper, surface, raised, surface-2). Ink 2 is kept
at 7:1 or better and ink 3 between 4.5:1 and 5:1 where it reads worst, so the two are told apart:

| Text | Light | Dark |
| --- | --- | --- |
| Ink | 11.5 to 15.0 | 9.3 to 15.1 |
| Ink 2 | 7.2 to 9.4 | 7.1 to 11.5 |
| Ink 3 | 4.8 to 6.2 | 4.8 to 7.8 |
| Disabled controls | 3.1 to 4.0 | 3.1 to 4.9 |
| Accent as text | 5.0 to 6.6 | 6.0 to 9.7 |
| Accent as a line | 3.0 to 4.0 | 6.0 to 9.7 |
| Alert | 4.7 to 6.2 | 4.6 to 7.5 |
| Warning | 4.5 to 5.9 | 6.0 to 9.7 |
| Text on the accent fill | 7.5 | 9.5 |

## Type

| Medium | Display | Text | Label |
| --- | --- | --- | --- |
| Page, slide, figure, chart, article, shell | IBM Plex Sans 700, −0.035em; also every figure and consulting-slide title (`--ui-font-heading`), where the size is too small for the tight tracking | IBM Plex Sans 400 / 500 / 600 | IBM Plex Mono 400 / 500 / 600 (a 0.6em advance, the width diagrams and controls are authored for). Labels are 500, tracked 0.06em, in capitals (`--ui-label-weight`, `-tracking`, `-case`) |

The tight tracking is for text of about 28px and up. Below that, leave tracking at 0 or −0.01em.

Seven self-hosted latin woff2 files (Plex Sans 400 / 500 / 600 / 700, Plex Mono 400 / 500 / 600), about 139 KB,
in `uipack/fonts/*` with metric-matched fallbacks (IBM Plex Sans over Arial, IBM Plex Mono over
Courier New). A page fetches only the ones it uses. Preload IBM Plex Sans 700
(`uiStyles[].preload`). Static SVG export names IBM Plex Sans and IBM Plex Mono before the system
stacks.

## Density and rhythm

Density 1: the [space scale](../system/style.md#scales) as written. The measure is 65 characters.
The container radius is 0 (square); inside a drawing, nodes keep the Blueprint look's 6px
(`--ui-node-radius`).

## Ornaments

| Slot | Technical paints |
| --- | --- |
| `--ui-backdrop`, `--ui-backdrop-mask` | The drafting grid behind the hero (12px minor hairlines at 3% ink, 60px major at 6%), faded downward |
| `--ui-canvas-pattern` | The same grid on a figure's canvas |
| `--ui-marker-size` / `-shape` / `-color` | A 7px dot in the bright amber before each eyebrow |
| `--ui-frame-border` | A 1px line at 26% ink |
| `--ui-card-fill`, `-pad`, `-shadow` | The raised surface, 24px, the contact shadow tinted by the ink, and the light top edge in dark |
| `--ui-nav-fill`, `--ui-nav-blur` | Paper at 92%, no blur |
| `--ui-cta-fill`, `--ui-on-cta`, `--ui-cta-shadow(-hover)` | The bright amber with navy text in both themes; a contact shadow, and a 3px amber halo on hover |
| `--ui-press` | A pressed control moves down 1px |
| `--ui-stat-divider` | A 1px line |
| `--ui-quote-*` | The surface, a 3px amber rule down the left side, an amber mark |
| `--ui-band-*` | A plain Prussian closing band, dark in both themes (no grid: that is the hero's and the figure's), amber button |

**Page-part treatments** (for site CSS implementing Technical over `uipack/styles.css`; never move a box)

| Part | Technical |
| --- | --- |
| Data table | A drawing schedule: every cell ruled, ink frame, tinted head, item numbers `01`… |
| Worked example | A dimensioned detail on drafting film: ruled callouts with numbered balloons, dimension-line arrows, results boxed, a `NOTE` title-block cell |
| Item list | Drawing notes: numbered `1.` in mono, values in a ruled cell |
| Proof stats, hero facts | A title block: ruled cells in an ink frame, label first in mono caps |
| FAQ | Each question numbered `01` |
| Product shot | A drawing sheet: an inner keyline, numbered balloon pins, Prussian tag notes, a title-block caption; photos printed as a cyanotype |
| Closing bands | Plain |

## Layout

Technical uses every page type and picks the library's archetype for each, unchanged: they were
drawn for this site first.

### Landing

`product-landing` as is: the 1120px column, the split hero with the product's real output, and the
author's section order. Its own opt-in order (`uiStyles[].prefers` via `sectionOrder`) is listed in
[landing layout, Order](../system/layout/landing.md#order).

### Documentation

`docs-shell` as is, with "View as Markdown" and "Edit on GitHub" in the context row and
`width="wide"` on pages with wide demos. The docs site sets its own widths in [its spec](docs-site.md#layout).

### Article

`layer-article` as is, with every part (the article parts page and the AI-stack example).

### Deck

`slide-canvas` as is: eyebrows off, Points the default slide, advance on nearly every slide (the
deck player examples).

### Dashboard

`one-question-dashboard` as is; no page here is a dashboard yet.

## Writing style

The house voice. Its title aims are the code defaults in `src/deck/budgets.ts` (`WORD_GUIDES`),
generated below; the ceilings they sit under are core.

| Setting | Technical |
| --- | --- |
| Tone and register | The house voice: plain and specific, answer first, as these docs are written |
| Title form | Deck presented: short spoken verdict. Deck read alone, figure, documentation, article: full-sentence claim (docs headings are plain names). Landing: plain-name section heads; the hero headline says what changed for the reader |
| Copy density | Compact: short paragraphs of at most three sentences on a scanned page; fragments on slides; tables over prose for values |
| House words | "UiPack" for the product; plain names, never coined labels; internal codes only in parentheses |
| Budgets | The aims below, inside the core ceilings |

<!-- generated:headline-rule -->
- **Presented** (a speaker in the room): aim for 2–5 words; the check stops at 6 (`title-length`). A verdict you would say aloud.
- **Read alone** (a pre-read, a forwarded deck, a figure): the claim as one sentence of 3–14 words.
- **Web section head:** 2–5 plain words naming what the reader gets.
<!-- /generated -->

<!-- generated:word-guides -->
| Text | Length | The check |
| --- | --- | --- |
| Presented slide title | aim for 2–5 words | `title-length` stops at 6 |
| Read-alone title, figure title | 3–14 words, one sentence | `title-length` stops at 14 |
| Web section head | 2–5 words | not linted |
| Label in a drawing | 2–3 words | `slot-budget` stops at 3 |
| Slide points | 2–4 a slide, each at most 8 words | `slot-budget` |
| Speaker cues (`say`, presented) | at most 60 words | `notes-cues` |
<!-- /generated -->

The presented title has two numbers on purpose. Writers under the trimmed rules wrote titles of up
to six words that passed the check, and no judge marked one down, so the check allows the longest
of those and Technical asks for the shorter aim. The lint message (`title-length`) says the same
thing in the same words.

## Component looks

| Component | Technical picks | Why |
| --- | --- | --- |
| Diagrams | `blueprint`, theme `blueprint` on every page | The one diagram grammar, shared with every site; the built-in `blueprint` theme is Technical's values |
| 3D object scenes | `ink` | The one 3D look: every scene is drawn in Technical's paper, Prussian ink and amber accent (gold in dark) |

## Reuse

Extends `core` only. The UiPack docs site extends it ([docs-site](docs-site.md)); another site that
should look like UiPack says `extends: technical`.

## Open questions

- `lintDeck` reads the code's budgets (`src/deck/budgets.ts`) and takes no per-site budget
  (`LintOptions` in `src/deck/storyline/rules.ts`), so a spec's tighter budget is held by review, not
  by the linter ([Writing](../system/writing/README.md#ceilings-and-technicals-defaults)).
