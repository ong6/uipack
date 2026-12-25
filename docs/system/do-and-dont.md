# Do and don't

Paired examples of the writing, layout and style rules, each drawn live, then what makes a page look
like ours and what makes it look generated. Every pair names the rule it shows; the rules
themselves live in [Writing](writing/README.md), [Layout](layout/README.md) and
[Style](style.md).

## Headlines: two modes

The examples on this page are written in Technical's writing style (its title forms and aims below,
from [its spec](../specs/technical.md#writing-style)); the rules each pair shows hold on every site.

- **Presented** (a speaker in the room): aim for 2–5 words; the check stops at 6 (`title-length`). A verdict you would say aloud.
- **Read alone** (a pre-read, a forwarded deck, a figure): the claim as one sentence of 3–14 words.
- **Web section head:** 2–5 plain words naming what the reader gets.

**Presented slide: a short verdict you'd say aloud.** With a speaker in the room, a sentence title
and a lede are a script: the room reads ahead while the speaker recites it. A short verdict is the
cue, the points carry the numbers, and the speaker says why it matters
([talks and slides](writing/talks.md#titles)).

```uipack-demo pair-presented wide
Don't: an eyebrow, a sentence headline and a lede. Do: a short verdict over two fragments that carry the numbers.
```

**Read alone, a figure or the web: the claim as a sentence.** Forwarded without you, a label or a
bare verdict says nothing. Write the real conclusion as one sentence; on a web page, the hero says
what changed for the reader and each section head names what they get
([read-alone documents](writing/documents.md#titles)).

```uipack-demo pair-read-alone wide
Don't: a bare label ("Results"). Do: the conclusion as one sentence.
```

**A headline over budget.** Length is the one leak no style can fix, so it is caught in the words,
before any style is chosen. Fix it with a short title and the window and cause moved into points;
shrinking the font would break the budget in every other layout
([slot budgets](writing/general.md#slot-budgets)).

```uipack-demo pair-over-budget wide
Don't: a review result as one long headline, the words past the budget marked. Do: a short title with the window and cause as points.
```

## Paired examples

**Labels, not sentences, in the drawing.** A label that wraps is doing two jobs: a short label in
the box, the sentence in the caption or the selection note
([figure labels](writing/figures.md#nodes-and-labels)).

```uipack-demo pair-labels wide
Don't: a node whose label wraps into a sentence. Do: a one-word label with a mono sub-label for its value.
```

**One accent per unit.** Two filled buttons compete; the accent marks the one action the page is
for ([web copy, one goal](writing/web.md#one-goal)).

```uipack-demo pair-accent wide
Don't: two filled buttons side by side. Do: one filled button and one secondary.
```

**Glow only for selection.** An ambient glow says everything is selected. Mark the one selected
card with a ring, a tick and the word, so it reads without colour; the rest stay plain
([style](style.md)).

```uipack-demo pair-glow wide
Don't: one card in an ambient glow. Do: three cards, one selected with a ring, a tick and the word.
```

## Slide text that reads as generated

Any one of these is fine now and then; on every slide it reads as a template. The full list is in
[general rules, AI tells](writing/general.md#ai-tells), and `ai-tells` flags the first two.

| Tell | Looks like | Instead |
| --- | --- | --- |
| "X, not Y" on every slide | decided in one meeting, not three | State the fact (3 meetings → 1) |
| Matched number pairs | one meeting, not three · one index replaced five | One number per point, with its baseline |
| The same shape on every slide | eyebrow, sentence headline, lede, ten times | Mix labels, verdicts and the odd question |
| A one-word caps eyebrow | REVIEWS, SEARCH | Drop it; the title names the topic |

## What makes the work recognisable

None of these is a rule, and no page needs them all. Together they are why work from this pack looks as if one
person made it.

- **Figures that make a point.** The drawing argues something specific to this page. Take the words away and you
  can still tell what it is about.
- **The dimension line.** A hairline with a tick at each end opens a main section.
- **Mono for what is measured.** Labels, readings, units and code. Prose stays in the text face.
- **Numbers with a baseline.** "4m 10s, from 5m 10s in March", not "20% faster".
- **Paper and hairlines** before boxes inside boxes.
- **One accent with one meaning.**
- **The name and the mark,** on the owner's own sites ([the signature](../signature.md)).

## What looks generated

Any one of these can be right for a subject. Several together, or one used because nothing else came to mind,
make a page forgettable.

| Looks generated | Try |
| --- | --- |
| A centred headline, a button and three icon cards | Show the product doing its job, and let that decide the shape of the opening |
| The same rounded card around everything | Space and hairlines; a card only for things people compare or pick |
| A purple or indigo accent that came with the tool | A colour from the logo, the product or the subject |
| Whatever typeface is the default this year | A face chosen for this subject, at two or three sizes far apart |
| A tilted screenshot of a dashboard nobody uses | Real rows, drawn as part of the page |
| Glass, blobs and glow | Depth only where something floats |
| Emoji as icons | The icon set, or no icon |
| Gradient text and gradient buttons | One flat accent on one thing |
| An uppercase eyebrow above every heading | Headings that work without one |
| Three round statistics in a row, with no source | One number with its baseline, or none |
| Every section fading up on scroll | One thing that moves because it changes |
| This pack's own defaults on someone else's brand | The five [brand inputs](../theming.md#inputs), and a layout from the content |

Rounded corners, a centred headline or a serif are not mistakes in themselves. A soft, friendly brand should
have soft corners: that is `--ui-radius-base`.
