# Build a landing page

How to build a product, project or launch page: decide what it must do, pick the sections the facts
support, build it from `uipack/ui` parts, and check it. Start from
`node_modules/uipack/templates/landing.tsx` and change it freely.

## Start with the point

Write one sentence: what should a visitor believe after ten seconds, and what should they do next? The
headline is that sentence in their words. The button is that action. If you can't write it, no layout
will help.

Then find the one thing that proves it. That is the page's memorable moment, and it goes high up:

| If the product | Show |
| --- | --- |
| Produces something people read | That output, filled with real rows |
| Works by an unusual mechanism | The mechanism, as a figure or one worked example with real numbers |
| Made something measurably better | The before and after, to scale |
| Is physical or visual | The thing itself |
| Is a library or a tool for developers | The code and what it makes, side by side |

## Sections to choose from

There is no fixed order and no required set. Pick the ones you have facts for, put the strongest proof
early, and stop when the case is made. Four good sections beat eight thin ones.

| Section | Use it when | Build it from |
| --- | --- | --- |
| Header | Always | `SiteHeader`, with `ThemeToggle` in `actions` |
| Opening | Always: the claim, one line of support, the action, the proof | Your markup on `--ui-text-display`, with the proof beside, below or behind the words |
| How it works | The steps matter to the decision | `Section` with a figure (`pipeline`, `beforeAfter`, your own `Figure`), or a plain numbered list |
| The product up close | There is more to see than the opening showed | Real rows in `uipack-table`, `CodeBlock`, or a [playing figure](../play.md) |
| Numbers | You have measured facts with a baseline | `StatTiles`, `SeriesChart` |
| What it is good and bad at | People will ask, and honesty helps | Prose, or a two-column table |
| Someone's words | A real, named person said them | A plain quote |
| Price | There is one | `uipack-card`, one per plan, with one marked as the usual choice |
| Questions | There are real ones | Native `<details>`, in the asker's words |
| Closing | The page is long enough to need the action again | The claim again, shorter, and the same button |
| Footer | Always | Links and legal lines. Someone with several sites ends it with `SiteSet` ([signature](../signature.md)) |

## Layout

- **Opening.** Beside, stacked, full width or type alone: let the proof's shape decide. A wide table wants
  the full width under the words. A tall phone screen sits beside them. A strong sentence can stand alone.
- **Widths.** Text keeps a comfortable measure (`--ui-measure`). Figures, tables and pictures may be wider,
  and one of them can run to the window's edge. Keep left edges in agreement.
- **Rhythm.** Let sections differ. A dense figure followed by one large sentence reads better than eight
  equal blocks. Change the ground, the width or the density when the subject changes.
- **Cards** are for things people compare or pick between. Most sections don't need them.
- **On a phone,** design it, don't stack it. The action stays reachable, tables drop their least useful
  columns, figures use their narrow drawing.

## Words

The rules are in [web copy](../system/writing/web.md). The three that matter most: say what changed for
the reader, name things as they would, and give every number its baseline and period.

## Before you ship

- The first screen says what it is, who it is for and what to do, and shows something real.
- One filled button in any view, with the same label each time it appears.
- Every number, name and quote was given to you.
- Crop any section without the logo. If it could belong to five other products, the figure or the words
  are too general.
- The [quickstart check](../agents/quickstart.md#7-check-before-you-finish) passes.
- A public page has a title, description, canonical and sharing tags ([discoverability](../web-discoverability.md)).
