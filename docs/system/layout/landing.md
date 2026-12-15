# Landing layout

The `product-landing` archetype: a product, launch or announcement page built with `uipack/styles.css` roles and site CSS,
with its grid, section archetypes, order, and how product surfaces behave at a phone's width. A
site's spec picks it for its `landing` page type (`layouts: { landing: product-landing }`) or
extends it; every site keeps the [layout floors](README.md#floors-what-holds-on-every-site). The
words follow the site's writing style and [web and landing copy](../writing/web.md); the build steps
are the [landing recipe](../../recipes/landing.md).

- **Archetype:** `product-landing` (Product landing), for the `landing` page type.
- **Grid:** 12 / 8 / 4 columns (container 1024px and up, 640px, below); gutters 32px wide, 24px below 1024px; one 1120px max width for every section.
- **Regions:** Nav, hero, sections, closing band, footer.
- **Section order:** The author's; a style's `prefers` order only on opt-in (`sectionOrder`).
- **Hero:** Split: copy on 5 columns, the product's real output on 7, stacked below 1024px.
- **Rendered by:** Site HTML/CSS sections styled with `uipack/styles.css` roles, plus `uipack` `Figure` / `uipack/presets` where a working diagram is shown.

**Extending it.** A spec may change the column's max width, the hero pattern (split or stacked, what
proof it shows), the section order and which section archetypes it uses, and says so under its
`### Landing`. It keeps the floors, the one goal and the hero's real product output.

## Grid and spacing

Standard landing grid over `uipack/styles.css` tokens:

- **Columns:** 12 at a container of 1024px and up, 8 from 640px, 4 below.
- **Spacing:** 8, 16, 24, 32, 48, 64, 96, 128 px; nothing between the steps.
- **Type:** a 16px base on a 1.25 ratio.

Use container queries (`@container`) so grid tracks respond to their container rather than the
viewport. The hero, every section and the closing band share one column max width (1120px by
default), so every left edge on the page lines up.

## Section archetypes

Each archetype is a structural pattern you implement in your site's own markup styled with
`uipack/styles.css` roles (and `uipack` components where noted):

| Archetype | Pattern | Holds |
| --- | --- | --- |
| Nav | Sticky header bar | Brand (on the sections' start edge), links, the primary CTA. Below 720px: brand on the start edge, Menu on the end edge. Keep the CTA in the bar beside Menu with a short label; move it into the menu only below 340px |
| Hero | Split or stacked hero | Eyebrow, `h1` headline, subhead, actions, then the proof: a stepped demo, framed product output or a `Figure`, with a product shot above it when the product is physical or visual. Split layout sets copy on 5 columns and the proof on 7 from 1024px, top-aligned, so a wide screen has no empty half; stacked below. An optional stamp carries the page's one measured number in the spec's `--ui-stamp-*` device: in a split hero pinned to the proof's top-end corner, in a stacked hero beside the headline, below 1024px as a strip above the proof. Value up to 4 characters, label up to about 30 (clamped at three lines) |
| Demo | Stepped product walkthrough | The product's real screens. Default to a compact row of step tabs over the screen (under the screen below 720px), or a side checklist column on wide viewports. At rest (and under reduced motion) show the fullest finished frame with no moving captions, plus a full HTML transcript |
| Steps | Numbered 3-step grid | Three numbered cards (or rows) styled with `--ui-num-*` and `--ui-card-*` tokens |
| Mechanism | Diagram or worked example | A working `Figure` (`uipack` / `uipack/presets`), with quiet chrome on a marketing page, or a worked calculation with real numbers |
| Proof | Stats + named quote | The headline number (or a before/after bar comparison), ruled stats (one stat sets as a single compact line), a caveat line under the numbers, and a named quote. Three or four equal stats without a lead make a 2×2 headline row below 720px: use that when the brief gives several measured facts of equal weight |
| FAQ | Two-column Q&A | Head beside the questions at 1024px and up, sticky as they scroll: include an intro and an aside (the CTA or a contact line) so that column is not a lone title. Generate `FAQPage` JSON-LD from the same array |
| Pricing | Plan cards | One to three plan cards, each with features and its own specific button label (what clicking it does); one featured plan (`--ui-plan-featured-*`) carries the page's goal |
| Closing | Full-bleed inverted band | Styled with `--ui-band-*` roles: the claim, the primary CTA a third time, a reassurance line |
| Footer | Site footer | Brand, links, fine print aligned to the content column's edges |

## Order

- **The author's order.** Render sections in the order the page lists them, and keep whatever proof
  the page puts in the hero. The site's spec sets the order it wants under its `### Landing`. A
  style (the spec's palette, faces and ornaments) changes tokens and ornaments only, never the
  order. Alignment is the start edge by default.
- **A style's own sequence is opt-in.** `sectionOrder(style, available, "style")` from `uipack`
  applies `uiStyles[].prefers` (and `uiStyles[].layout` holds its recommended defaults for hero
  proof, alignment, and cards vs rows). Ids a style doesn't name are kept after the ones it does.
  Under the default shared layout, use `{ hero: "demo", align: "start", steps: "cards" }`.

- **Technical:** hero → how → demo → proof → faq → pricing
- **Motion:** hero → proof → how → demo → faq → pricing

- The default landing sequence is in the [landing recipe](../../recipes/landing.md#section-order).

## Rules on the page

- One goal, so the primary CTA appears three times (hero, nav, closing band) and nothing else competes.
- One ambient background per viewport, behind the star, never behind body copy. A hero with a
  proof draws no extra chart: the proof is the star.
- Cards that share a row share a height, with the action row at `margin-top: auto`; a framed
  product panel stretched by a taller neighbour gives the height to its body, and a lone item list
  inside spreads its rows evenly across it, so no panel ends in an empty box. Balance the pair's
  content rather than leaving one card half full.
- **Product surfaces at 390.** A data table drops low-priority columns below 440px of its own
  width, and with more than three remaining columns stacks each row as a compact record (text
  columns wrap and numbers stay on one line, so a long row name never pushes the key column out).
  Keep the column the page is about (payback, price, the result) prominent: stacked, it sits large
  on the row's name line; in a wide scrollable table, pin it to the end edge so it never scrolls
  off. Worked-example results set their unit small beside the value. Put a framed panel's data
  source as a tag in its title row rather than a lone footer.
- **Product visuals.** When the product is a physical thing (a device, a kit, packaging) or makes a
  picture (a scan, a print, a map), show it in the hero beside its output: a framed product shot
  above or beside the live proof. A table alone undersells a physical product. Frame a photo (using
  the style's `--ui-media-filter`, `--ui-media-tint` and `--ui-media-blend` roles) or a
  role-painted SVG drawing with a tag, up to three readouts, up to three pinned callouts, an
  optional hardware inset (moving under the plate below 520px), a caption and a ramp scale. Keep
  the plate's top-end corner (the stamp) and end quarter (the inset) free of callouts. Recipe for a
  bespoke drawing with no photo:
  1. Draw the product's own picture as an inline SVG at the plate's aspect (default `5 / 2`,
     `viewBox="0 0 500 200"`, `preserveAspectRatio="xMidYMid slice"`).
  2. Paint it only from roles: false-colour or tonal fields from the media ramp
     (`stop-color: var(--ui-media-cold | -mid | -warm | -hot)` in gradients, soft shapes through an
     `feGaussianBlur`), marks and text in `var(--ui-media-ink)`; hardware line drawings in
     `var(--ui-ink)` on `var(--ui-surface)`, one detail (a lens, a button) in `var(--ui-spot)`.
     No hex: each style repaints it (example, Technical: a cyanotype).
  3. Match the page's numbers: the callout's reading is a row of the table beside it.
  4. Put the device in the inset, with one dimension if size matters ("40 mm").
