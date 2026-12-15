# Example landing page

A reference landing-page blueprint built with `uipack/styles.css`, `uipack/presets`, and site CSS in
Technical: **Tidy**, an illustrative inbox agent, with one goal, the product's real output in the
hero, and the head and crawl files it publishes. Read it beside the
[landing recipe](../recipes/landing.md), which it follows step by step.

## How it is structured

The sections in reading order, pairing your site's own HTML/CSS sections (styled via
`uipack/styles.css` roles) with `uipack/presets` where a working figure is needed:

- **Header nav**: sticky bar with brand wordmark, section anchors (`#how`, `#demo`, `#proof`, `#pricing`), the primary CTA (`<a href>`), and JSON-LD `<script type="application/ld+json">`.

1. **Hero** (`hero`): split 5/7 grid — eyebrow, `h1` claim ("Forty emails in, three that need you"), subhead, primary CTA ("Start free") on 5 columns; a framed inbox output showing real triaged rows on 7 columns
2. **Steps** (`how`): three numbered step cards (`--ui-num-*`, `--ui-card-*`)
3. **Mechanism** (`mechanism`): a working diagram (`pipeline` from `uipack/presets` or a custom `Figure` from `uipack`) showing how incoming mail is filtered, drafted and held for review
4. **Demo** (`demo`): stepped interactive product walkthrough with real screens, resting on the finished frame with a full HTML transcript
5. **Proof** (`proof`): measured facts with baselines, a caveat line, and a named quote
6. **FAQ** (`faq`): two-column Q&A (sticky heading + contact aside beside `h3` questions or `<details>`), generating `FAQPage` JSON-LD from the same data array
7. **Pricing** (`pricing`): one to three plan cards with one featured plan carrying the page's goal
8. **Closing** (`closing`): full-bleed inverted band (`--ui-band-*`) repeating the claim, primary CTA and reassurance line

- **Footer**: brand wordmark, links, fine print aligned to the content column's edges.

Keep every number on the page backed by a single product-facts module so copy, proof stats, pricing
offers and JSON-LD never drift or invent unsupported claims.

## What to notice

- **One goal.** "Start free" is the only filled button, in the nav, the hero and the closing band
  ([web copy, one goal](../system/writing/web.md#one-goal)).
- **The proof is the product.** The hero shows the inbox after one run instead of a decorative
  picture ([landing layout](../system/layout/landing.md#section-archetypes)).
- **Plain section heads,** each naming what the reader gets
  ([web copy, sections](../system/writing/web.md#sections)).
- **A head that answers engines:** title, description, canonical, Open Graph, JSON-LD for the
  product, its offer and the FAQ, plus `robots.txt`, `sitemap.xml` and `llms.txt`
  ([web discoverability](../web-discoverability.md)).

## Related rules

- [Landing recipe](../recipes/landing.md): step-by-step build checklist.
- [Landing layout](../system/layout/landing.md): grid, section archetypes and 390px narrow rules.
- [Web principles](../web-principles.md): the 30 numbered rules behind every section and surface.
