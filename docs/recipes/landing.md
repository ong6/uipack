# Build a landing page

How to build a product, launch or announcement page with `uipack/styles.css` and site CSS: the section order the
example page renders, the parts each section uses, and the rules it relies on. Compare your draft
with the [example landing page](../examples/landing-page.md).

## Relies on

- Words: [web and landing copy](../system/writing/web.md), on top of the
  [general writing rules](../system/writing/general.md).
- Layout: [landing layout](../system/layout/landing.md): the grid, the section archetypes, the order.
- Look: the site's spec ([Technical spec](../specs/technical.md) here); the numbered
  [web principles](../web-principles.md); [discoverability](../web-discoverability.md) for the head,
  structured data and crawl files.

## Section order

The default section sequence for a product landing page, built with `uipack/styles.css` role tokens,
your site's own HTML/CSS primitives, and `uipack` / `uipack/presets` where a working figure is shown:

- Above the sections, the nav: sticky header with brand mark, section links, the primary CTA (`<a href>`), and JSON-LD `<script type="application/ld+json">`.

1. **Hero** (`hero`): split 5/7 layout with eyebrow, `h1` claim, subhead, primary CTA, and a framed preview of the product's real output (item rows, data table, or product shot)
2. **Steps** (`how`): three numbered step cards or rows
3. **Mechanism** (`mechanism`): a working diagram (`pipeline` from `uipack/presets` or a custom `Figure` from `uipack`) or worked calculation
4. **Demo** (`demo`): stepped product walkthrough showing real screens (resting on the finished state, with a full HTML transcript)
5. **Proof** (`proof`): measured facts with baselines, a caveat line, and a named quote
6. **FAQ** (`faq`): visible question/answer list (`h3` questions or native `<details>`) sharing one data source with `FAQPage` JSON-LD
7. **Pricing** (`pricing`): one to three plan cards with one featured plan carrying the page's goal
8. **Closing** (`closing`): full-bleed inverted band repeating the claim, primary CTA, and reassurance line

- Below them, the footer: brand mark, links, fine print.

Keep the order unless the content needs another; a deviation never drops the hero's real product
output. A style's own order is opt-in via `sectionOrder` ([landing layout, Order](../system/layout/landing.md#order)).

## Steps

1. **Write the goal.** One primary action, the reader's own next step. Its label goes on every
   primary CTA button: the hero, the nav and the closing band.
2. **Write the hero.** What changed for the reader, with scope; the subhead says how. Put the
   product's real output in the hero (a framed item list or data table, or a product shot for a
   physical product).
3. **Write each section head** in plain words naming what the reader gets; the supporting line
   carries the number, once.
4. **Show the mechanism** with a working figure (a preset such as `pipeline` from `uipack/presets`,
   or a worked calculation with real numbers), and walk through the product's screens in a stepped
   demo that rests on its fullest frame.
5. **Prove it** with measured facts and their baselines, a caveat line, and a named quote.
6. **Answer objections** in the FAQ; keep the visible copy and `FAQPage` JSON-LD generated from the
   same array of questions and answers.
7. **Price it** with one to three plan cards: mark one plan as featured, and make each button label
   state what clicking it does.
8. **Publish a head and crawl files**: unique title, description, canonical, Open Graph tags,
   honest JSON-LD, `robots.txt`, `sitemap.xml` and optional `llms.txt` from your site's build or
   route handlers ([web discoverability](../web-discoverability.md)).

## Before you ship

- The primary action is the only filled button in every view.
- Every number on the page is a fact you were given.
- At 390, no section overflows and paired cards share a height.
- The page reads in the author's order in every style.
