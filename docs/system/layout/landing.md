# Landing layout

The `product-landing` archetype: the reference for grid, widths, product surfaces and phone behaviour on
a product, launch or project page. What to put on the page, and in what order, is the
[landing recipe](../../recipes/landing.md). A site's spec picks this archetype for its `landing` page
type (`layouts: { landing: product-landing }`), changes what it likes, or writes its own.

- **Archetype:** `product-landing`, for the `landing` page type.
- **Grid:** A starting point: 12 columns from a 1024px container, 8 from 640px, 4 below; 32px gutters, 24px below 1024px.
- **Regions:** Header, opening, sections, footer. A closing section when the page is long.
- **Section order:** The author's.
- **Opening:** The claim, the action and the proof, arranged to suit the proof.
- **Rendered by:** `uipack/ui` (`SiteHeader`, `Section`, `StatTiles`, `CodeBlock`, `SiteSet`), the classes in `uipack/base.css`, and `uipack` figures.

**A site may change** the widths, the opening, the order and which sections it has, and says so under its
spec's `### Landing`. It keeps the [layout floors](README.md#floors-what-holds-on-every-site) and shows the
product's real output somewhere early.

## Widths and spacing

- Text stays at a readable measure (`--ui-measure`). Anything else may be wider, up to the full window.
- There is no required page width. Choose one that suits the widest thing on the page, and keep the
  header's edges on it. A page may use two widths on purpose: a narrow one to read, a wide one to look at.
- Gaps come from the space scale (`--ui-space-1` to `-8`). Sections need not all have the same padding.
- Use container queries for parts, so a part answers to the room it has.

## The opening

| Arrangement | Suits |
| --- | --- |
| Words above, proof at full width below | A wide figure, a table, a timeline |
| Words beside proof | Proof about as tall as it is wide: a phone, a card, a short list |
| Words alone, very large | A claim that needs no picture, with the proof straight after it |
| Proof first, words under it | Something people understand by looking |

Side by side, the split follows the content. Below about 1024px it stacks, with the action still on the
first screen.

## Actions

One primary action, with the same label wherever it appears. In the header it stays visible on a phone:
keep the label under about 20 characters, and move it into the menu only when the bar has no room.

## Order

The author's order holds in every style. A style never moves a section.

`sectionOrder(style, available, "style")` from `uipack` applies a style's own suggested sequence, for a
page that wants one. Nothing uses it by default, and ids it doesn't name are kept.

## Product surfaces

- **Cards that share a row** share a height, with their actions on one line (`margin-top: auto`).
- **A stretched panel** gives the extra height to its body, so no panel ends in an empty box.
- **Tables on a phone** drop their least useful columns, then turn each row into a short record. Keep the
  column the page is about large on the row's first line. In a wide scrolling table, hold it in view.
- **Where the data comes from** goes in the panel's title row.
- **One moving background at most,** behind the page's main moment and never behind body text.

## A drawing of a physical product

When there is no photo, draw the product's own picture as inline SVG and paint it from roles, so it
follows the theme:

1. Draw the lines in `--ui-ink` on `--ui-surface`. For tones, mix the two:
   `color-mix(in oklab, var(--ui-ink) 20%, var(--ui-surface))`.
2. Give one detail the accent (`--ui-accent-fill`).
3. Make its numbers match the page's. The reading in the picture is a row in the table beside it.
