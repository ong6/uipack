# Deck player

How to build and play a deck with `uipack/deck`, with a live example. Pick the example in the
sidebar: Tech talk (`?deck=moves`), Bento (`?deck=bento`) or Consulting (`?deck=consulting`).

```uipack-demo deck-player wide
The example deck the address names, playable: arrows or swipe to advance, G for all slides, S for the speaker view.
```

`uipack/deck` plays a deck in one consistent way: slides on a 1920×1080 canvas scaled to fit, one transition grammar, build steps, an overview with a storyline view, full screen, a synced speaker view, a read view and a print view that saves a PDF. No dependencies beyond React. The live example is at [ui.junxiong.dev/deck](https://ui.junxiong.dev/deck): a seven-slide tech talk arguing that reviews should open with their answer. Every slide advances except one morph (the 19 days on the problem slide become a row of the comparison) and one zoom (from the ghost deck into the slide it flags), so each special move marks something the story needs.

For what to put on the slides and in what order, read [deck storytelling](deck-storytelling.md) first. The player is the second half of the job.

For information-dense slides in the strategy-consulting style (panels of charts, a "so what", footnotes and sources), use the parts in [consulting slides](deck-consulting.md).

## Your first deck in five minutes

1. **Pick the storyline.** Project update, decision request, deep dive, launch, postmortem or review highlights ([deck storytelling](deck-storytelling.md) has all six, each with the one line leadership should remember).
2. **Get a playable draft.** `starterDeck(template)` returns one stub slide per beat, with the template's example title and points, its title pattern and advice.
3. **Write the titles and points first.** Rewrite each `headline` (a verdict you'd say aloud: aim for 2–5 words; the check stops at 6) and its `points` (the numbers, as fragments) with your facts, and read the titles in order (G, then Storyline): that ghost deck is your outline. Slide one names the business outcome, not the system.
4. **Replace each stub's `render`** with the slide that shows its points or its one piece of evidence, and add cue `notes`: a few short lines on what the slide can't hold (why it matters, the so-what, the trade-off), never its points again.
5. **Check it.** Pass `lint` while you write; the Storyline tab lists what's missing (notes, notes that repeat their slide, sources for numbers, an ask without its object, cost, owner or date). Then reread it as the audience against the [review checklist](system/writing/general.md#rules-for-every-kind) and revise once. Remove `lint`, present, then send the PDF. If the deck will be read without you, write full-sentence titles and lint with `mode: "read-alone"` ([the two modes](deck-storytelling.md#two-modes-presented-and-read-alone)).

```tsx
import { DeckPlayer, PointsSlide, starterDeck, type DeckSlide } from "uipack/deck";
import "uipack/deck.css";

const footer = "Search platform · Index migration update";
const draft = starterDeck("project-update", { footer });

// Keep each stub's id and role; replace the rest as you write, about the same project as the stubs.
const headline = "Index migration: on track";
const points = ["70% of queries moved", "No regressions", "Cutover 30 May"];
const written: Record<string, Partial<DeckSlide>> = {
  "project-update-1": {
    headline,
    points,
    render: () => <PointsSlide headline={headline} points={points} footer={footer} />,
    notes: {
      say: "On track. 70% of queries on the new index.\nNo regressions.\nSource: the migration dashboard.",
      delivery: "Say 'on track' first.",
    },
  },
};
const slides = draft.map((s) => ({ ...s, ...written[s.id] }));

<DeckPlayer id="index-migration" title="Index migration update" slides={slides} lint={{ template: "project-update" }} minutes={6} />;
```

[`test/fixtures/deckStarter.tsx`](../test/fixtures/deckStarter.tsx) is the same starter as a whole file, every stub rewritten for one example project (the index migration the project-update template describes), lint-clean and tested: copy it and change its imports to `uipack/deck`.

## A deck by hand

```tsx
import { DeckPlayer, Slide, Morph, Build, type DeckSlide } from "uipack/deck";
import "uipack/deck.css";

const slides: DeckSlide[] = [
  {
    id: "answer",
    title: "Latency",
    headline: "Search p95: halved",
    role: "answer",
    points: ["410 ms → 198 ms", "Caching did most of it"],
    render: () => (
      <Slide footer="Platform review">
        <Morph id="headline" as="h1" className="uipack-deck-title">Search p95: halved</Morph>
        <ul className="uipack-deck-points"><li>410 ms → 198 ms</li><li>Caching did most of it</li></ul>
      </Slide>
    ),
    notes: { say: "Half the wait at p95.\nSource: the search latency dashboard.", delivery: "Pause after the number.", next: "Where the time went" },
  },
  {
    id: "where",
    title: "Where the time went",
    transition: "morph",
    render: () => (
      <Slide footer="Platform review">
        <Morph id="headline" as="p">Search p95: halved</Morph>
        <Build step={1}>…</Build>
      </Slide>
    ),
  },
];

<DeckPlayer id="platform-review" title="Platform review" slides={slides} />;
```

`uiStyle` sets the style the deck is painted in (it sets `data-ui-style`; omitted, the deck
follows an ancestor's, else Technical). Two styles are implemented: Technical, the default, and
[Motion](specs/motion.md), the talk-deck look (`uiStyle="motion"`, shown by `/deck?deck=motion`);
another site's [spec](specs/README.md) becomes a new value set when UiPack needs to render it. A style
changes tokens only: the headline, body and footer keep their regions (and an eyebrow, on a slide
that has one), and headlines take the style's display face (IBM Plex Sans 600 in Technical).
Consulting charts read the data roles, so they would follow a new style too; their dense layouts
were tuned in Technical.

### Archetypes and invert

Five archetypes fill the shared region map (headline, body, footer, and an optional eyebrow: [deck slide layout](system/layout/deck-slide.md#regions)) without moving the headline or footer. Each is a component and a factory that takes typed words and returns a `DeckSlide`, so `lintDeck` can check its slots against their budgets ([deck storytelling](deck-storytelling.md#slot-text-budgets)). None needs an eyebrow or a lede; both are optional and off by default.

| Archetype | Body | Typical role | Build it with |
| --- | --- | --- | --- |
| Points | 2–4 fragments that carry the numbers, large; the default for a presented deck | any | `pointsSlide({ id, title, headline, points, source?, footer, role, notes })` |
| Section | The part number, large, in the accent | `context` | `sectionSlide({ id, title, number, headline, eyebrow?, lede?, footer, role, notes })` |
| Quote | The words in the display face, an accent rule, who said it | `evidence` | `quoteSlide({ …, headline, quote, attribution })` |
| Fact | One number in the accent, its unit, its baseline; the source over the footer | `evidence` | `factSlide({ …, headline, value, unit?, baseline, source? })` |
| End | The ask's decision, owner and date in a row | `ask` | `endSlide({ …, headline, action, owner, date, lede? })` |

```tsx
import { factSlide } from "uipack/deck";

const latency = factSlide({
  id: "latency",
  title: "198 ms at p95",
  headline: "The slowest search in 20",
  value: "198",
  unit: "ms p95",
  baseline: "Q2: 412 ms, same query mix",
  source: "Search latency dashboard, Q2 against Q3",
  footer: "Search platform · Q3 review",
  role: "evidence",
  notes: {
    say: "p95: the slowest search in twenty, what people waiting feel.\nSame query mix both quarters, so easier queries don't explain it.\nSource: the search latency dashboard.",
    delivery: "Pause after the number; point to the Q2 baseline before moving on.",
  },
});
```

`invert: true` paints one slide in the style's inverse roles (a dark ground in a light deck, a light one in a dark deck): sugar for `tone: "ink"`, which wins if both are set. It is a variant within the style, never another style. Use it to mark a section break, the same way on every break, or not at all; a single inverted content slide reads as a mistake ([invert](system/layout/deck-slide.md#archetypes)). The tech talk's and the bento review's plan slides use it to show the variant, not as a pattern to copy; the bento review also shows a fact, a section and an end slide, and the tech talk a quote.

Slide type comes from classes on the canvas scale, so every deck sets text the same way: `uipack-deck-eyebrow`, `-label`, `-title` (120px), `-heading` (76px), `-points` (a list of 56px fragments), `-lede`, `-body` (32px) and `-number` (a 360px figure). Slide colours come from the tone (`paper`, `ink`, `accent`) and the deck tokens (`--deck-fg`, `--deck-muted`, `--deck-accent`, `--deck-rule`, `--deck-radius`). A new part or chart follows [contributing](contributing.md#a-new-slide-part-or-chart).

## Transitions

A slide's `transition` says how it arrives; going back plays it in reverse. Jumps (overview, Home/End) crossfade.

| Value | Use it when | What happens |
| --- | --- | --- |
| `advance` (default) | Almost always | The outgoing slide steps aside and is gone by 160 ms; the incoming slide's top-level blocks settle in, in reading order, from 90 ms (`deckMotion.handoff`), so the two crossfade and no frame between them is blank. The footer stays put. |
| `morph` | The same thing appears on both slides and its change is the point (a number becoming a table row, a strip of slides coming forward) | `Morph` elements with the same `id` travel and resize; one copy is on screen at a time. Text scales by font-size ratio, so it never stretches, and swaps to the incoming copy in the first 61 ms. Outgoing blocks the traveller passes over leave in 160 ms (a box around a traveller, such as a KPI tile, loses its fill and border rather than staying as a bare frame); the rest of the outgoing slide holds for a third of the flight and is gone by 60%, crossfading with the incoming blocks, which arrive from 40%. Words that sit where the incoming slide has words of its own (an eyebrow, a heading) hand over instead: the outgoing line is gone by half the flight and the incoming one starts there, so two lines never print over each other. Blocks the traveller still has to cross, and words on its line, wait until it lands. Builds not yet reached stay hidden. |
| `{ zoom: id }` | The next slide is the inside of one part of this one | The camera flies into the `Morph id` element. The new slide opens whole, from the first frame, in a 16:9 window inside the target (as large as fits, with a small margin), so it is never cropped to the target's shape; the target's box stays opaque round it and scales with the camera, so the viewer clearly flies into the box. Scale grows evenly in log space about one fixed point, paced by `deckMotion.camera`, so the camera is visibly moving by 10% of the clock. The target's words hand over to the slide inside it in the first moments; everything around the target clears over the first quarter, before the camera has scaled it far enough to cut words off at the edge; the target's edge (border, ring) clears mid-flight, so no scaled-up border sweeps across the screen as the slide lands. |
| `fade` / `none` | Rarely | Crossfade / cut. |

**Whole-slide moves.** For a talk that wants the slide itself to move (the [Motion](specs/motion.md) style's decks; `/deck?deck=motion` shows each one). Pick one or two for a talk and keep to them; they move the slide, never what is on it, so builds, morphs and the footer still work inside it. Each reverses going back.

| Value | Says | What happens |
| --- | --- | --- |
| `push` | Next in a sequence | The incoming slide pushes the outgoing one off sideways, both on the travel curve, in 560 ms (`slow`). |
| `flip` | The other side of the same thing | The slide turns over like a card: the outgoing face turns to edge-on over the first half of 760 ms (`morph`), the incoming one turns in over the second, the card lifting a little through the turn. One face shows at a time. |
| `cube` | A new face of the topic | The two slides are adjacent faces of a cube turning about its centre, joined at their shared edge, pulling back a little mid-turn so both faces fit; 760 ms (`morph`). The far face darkens as it turns away. |
| `shutter` | A reveal: the answer behind the question | The incoming slide opens from a line across the middle, over the outgoing one, which steps back; 560 ms. |
| `blinds` | A list arriving, left to right | The incoming slide opens through eight vertical slats, each a little after the last (`blindsClip`); 560 ms. |
| `rise` | A statement coming into focus | The outgoing slide sinks back and blurs out (320 ms); the incoming one rises 72px into focus from a 10px blur, from 90 ms (560 ms). |

The turning moves share one camera on the canvas (`perspective: 3200px`, centred), so a turning slide never looms and a face never shows its back.

Every move reads `deckMotion` (quick 160, base 320, slow 560, morph 760, zoom 1150, bento pan 860, count 1200 ms, an advance's handoff at 90 ms; settle, exit, travel and camera curves), so a deck never mixes speeds. Reduced motion (`prefers-reduced-motion` or `motion="none"`) turns every move into a 160 ms fade with no movement.

Authoring notes:

- Wrap blocks in `Slide` so `advance` can stagger them. Keep each slide's blocks to a handful.
- `Morph` ids are per pair of slides. Put one on the zoom target. A morph with no shared ids falls back to a fade.
- Morph a number or a short phrase, not its container: wrap the value (`<Morph as="span">`), and the tile or panel around it fades its box.
- For a shape that grows (a strip of slide thumbnails that comes forward), size everything inside it in `em` and change only its `font-size`, so both copies have the same proportions and the morph is a pure scale. For text, give both copies the same weight, tracking and `max-width` in `ch`, so they break at the same words.
- Tables inside morph slides need `border-collapse: separate`, or their collapsed borders ignore row fades.
- `render` receives `{ step, active, thumbnail, theme, reducedMotion }`. `theme` is the deck's own `theme` prop, or `undefined` when the deck follows the page. Pass it straight on (`<ObjectScene theme={theme} />`) and take colours from roles, so both cases work. Render something still and cheap when `thumbnail` is true: the overview, read view and speaker view render every slide. Never start a WebGL scene in a thumbnail.

## Kinetic parts and the backdrop

Three parts move on a live slide and show their finished state in thumbnails, the read view, print and reduced motion. Every style can use them; the Motion style's decks do.

| Part | What it does |
| --- | --- |
| `<CountUp value={286884} suffix="+" />` | Counts from `from` (default 0) to `value` as its slide arrives, easing out over `deckMotion.count` (1200 ms), from the handoff. The final value holds the width, so the line never reflows; screen readers get the final value. Grouped with the value's own decimals unless `format` is given; `step` waits for a build. |
| `<LetterReveal>a line</LetterReveal>` | The line's letters rise 0.32em in from a 6px blur, left to right, each over 560 ms, the stagger shrinking with length so the last letter starts by 480 ms. Words never break; screen readers read the line once. Inside a title, wrap a headline's second voice: `<LetterReveal className="uipack-deck-em">`. |
| `<Polyhedra count={9} seed={1} />` | Wireframe solids (tetrahedron, cube, octahedron, icosahedron, dodecahedron, prism) drifting and turning slowly in the slide's margins, the far edges dashed, clear of the words even at the end of their drift: one bolder icosahedron with accent vertices, one in the accent, the rest faint. Pass it as `DeckPlayer backdrop`; it is drawn into every slide's background on the page's clock, so the field stays put as slides change and travels with a slide that turns or slides. Paused off screen, 30 frames a second on touch screens. A `ConsultingSlide` has no margin wide enough, so it shows none. `solids` places them yourself, and then nothing keeps them off the words. It is the deck's one ambient effect. |

`uipack-deck-em` (a span in a title or heading) sets a headline's second voice in the accent at display size (`--deck-accent-display`, the brighter accent large type may use).

A style can add two slide ornaments, off in Technical and on in Motion: a kicker before the eyebrow (the slide number in the accent and a rule, the eyebrow's words in muted ink; `--ui-slide-eyebrow-index`, `--ui-slide-eyebrow-accent`) and one footer segment per slide with the current one in the accent (`--ui-slide-progress`). Neither takes space or moves a region.

## Builds

`<Build step={n}>` reveals at step `n` (1-based). Next reveals the remaining builds before it changes slide; going back into a slide lands fully built.

## Bento slides

`Bento` lays out containers on a grid (`columns` × `rows`; each `BentoCell` spans `col` × `row`), Apple-keynote style. Give it a `tour` of cell IDs and Next moves a camera from cell to cell inside the bento's own box (the heading and footer stay put), dimming the rest; after the last stop it pulls back to the whole grid. A cell's `detail` replaces its face while the camera is on it: write it small, because the camera scales the cell up (up to `maxScale`, default 3), so a dense slide stays readable one box at a time.

```tsx
<Slide footer="Q3 review">
  <h2 className="uipack-deck-heading">The quarter on one page</h2>
  <Bento columns={6} rows={4} tour={["latency", "shipped"]}>
    <BentoCell id="latency" col={3} row={2} detail={<LatencyBreakdown />}>
      <p className="uipack-deck-bento-label">p95 latency</p>
      <p className="uipack-deck-bento-value">198<small>ms</small></p>
    </BentoCell>
    <BentoCell id="next" col={2} row={2} tone="ink">…</BentoCell>
  </Bento>
</Slide>
```

Every cell is also a `Morph` target with its ID, so the next slide can arrive with `transition: { zoom: "risk" }` and open out of that box (the example zooms from its risk cell into the risk slide). Tour stops count as build steps; thumbnails show the overview, and the read view and the PDF add a still per stop whose cell has a `detail`, captioned with the detail's first line, so a forwarded deck keeps what the camera showed. (A part of your own gets the same pages by setting `data-detail-stops="1 2"` and `data-tour="<id per step>"` on its root.) At a stop, the other cells step back (dimmed) and keep their summary faces wherever their words fit inside the bento's box; a face the edge would cut off is hidden, and a cell the edge cuts off is hidden whole, live and in the printed still (text or a sliver of a box cut off at the edge would read as a bug). A cell's face leaves before its detail arrives, so the two never overlap. No words ride the camera across the edge: through every pan (`deckMotion.pan`, 860 ms) each face follows its own words, and a detail each of its lines (list rows one by one), staying while they are inside the box and leaving just before the edge would cut them. Moving from cell to cell the details hand over: the cell being left keeps its detail until 420 ms (its lines leaving sooner as they reach the edge, the cell dimming to the pale surface as they go), and the next cell's arrives from 300 ms, line by line as each clears the edge. On the pull-back the focused cell's detail leaves by 250 ms and its face is back from about 30%; the other cells come in dimmed and each steps forward, face and tone together, once its words are inside the box, so none shows as a blank coloured block. Fill a detail to its box: a small chart or a short table reads better under the camera than a sentence floating in space. Classes for cell type: `uipack-deck-bento-label`, `-value`, `-title`, `-note`, and for details `-detail-title`, `-small`, `-list`. `/deck?deck=bento` is the example.

## Controls

| Key | Action |
| --- | --- |
| → ↓ Space PageDown | Next build, then next slide |
| ← ↑ Shift+Space PageUp | Back |
| Home / End | First / last slide |
| G | All slides: thumbnails, or the Storyline tab |
| S | Speaker view in a second window |
| F | Full screen |
| Swipe | Next or back on touch screens |

Keys work while the deck has focus (`keyboard="focus"`, the default) or anywhere on the page (`keyboard="global"`). Keys typed into inputs, and Space/Enter on buttons and links inside slides, are left alone. Mark a region `data-deck-keys="own"` to keep its keys.

All slides is a modal dialog: Tab and Shift+Tab cycle through its own controls (in every browser, WebKit included), Escape or a click on its background closes it and returns focus to the All slides button, picking a slide focuses the deck (so Space moves on), and the rest of the page is inert while it is open.

The stage never grows taller than the viewport leaves for it, so the slide and its controls fit on one screen: its width is capped at `(100svh − --deck-chrome) × 16/9`. `--deck-chrome` defaults to 76px (the controls); set it on the deck or an ancestor to include a page header above the deck, as the docs site does. The controls share the stage's width, so their right edge (Full screen) lines up with the slide's. Under a laptop-sized slide (below 860px) the tools tighten, and below 790px they show short names (PDF, Slides, Speaker; the full name stays the accessible name), so one row fits down to a slide about 610px wide. Narrower still, the tools move to a second row, right-aligned, and the host should count that row in `--deck-chrome` (the docs site measures the controls' height, trying one row first). On a wide, short window the docs site also moves its intro into a column beside the slide, so the slide starts right under the title, and sets its reference tables in two columns under the controls. Presenting (opened with `?view=present`, or Present pressed in the read view, which `onViewChange` reports), the docs site drops its header from `--deck-chrome` and scrolls past the header to the stage, so a laptop shows the slide as large as the window less one row of controls; the header stays in the page.

## Speaker view

The Speaker view button opens the same page with `presenter=1` (override with `presenterHref`) and the host renders `mode="presenter"`. Windows showing the same deck `id` stay in step over `BroadcastChannel`, both ways; opening a speaker window never moves the audience. It shows the current slide with a band under it: what the next press does (`Build 2 of 3: Policy…`, `camera to Where the 214 ms went`, the pull-back, or the next slide's name), the next slide, and a paced clock. On a wide screen the slide is sized so that band fits above the controls, and the talk track takes a column of its own beside them, a screen tall (`notes`: say, delivery, bridge, under the slide's role and the question it answers). At a camera stop the stop's part of the track (`notes.stops[id]`) leads as Say at this stop, with the slide's whole track in a closed disclosure under it. The clock shows elapsed time against the budget (the `minutes` prop, else `lint.minutes`, else the talk tracks' own length at 135 words a minute; cue notes are shorter than what you'll say, so pass `minutes` for a presented deck), this slide's planned window, and how far ahead or behind you are. The elapsed clock is a `role="timer"` and each number carries visually hidden words (Elapsed time, Time budget), so a screen reader names them; the host page supplies the window's title and h1 (the docs site's is a visually hidden "Tech talk deck, speaker view").

## Read view

`view="read"` (or the Read button) stacks every slide, fully built, with its claim (`headline`) as the heading, the short `title` small above it, and its talk track. Tour details appear as captioned stills under their slide. Use it on phones and for decks people read on their own after you have presented. The docs site opens it by default below 600px.

The read view keeps your place. Opened at a slide (`initial.slide`, so a shared `?slide=` link), it scrolls to that slide, and the head's button reads **Present from 05** and starts there. **Present from here** switches to the stage at that slide and, if the reader had scrolled the deck out of view, scrolls the deck back to the top of the viewport (smoothly, or at once under reduced motion). **Read** from the stage opens the reader at the current slide with focus on its Present from here button.

## PDF and print

The **PDF / Print** button prints every slide, fully built, one per 16:9 page (1280×720 CSS px, the 13.33×7.5 in slide size), appendix included; the browser's print dialog saves it as a PDF named after the deck's `title`. The player mounts a print copy at the end of `<body>`, and the print stylesheet hides the rest of the page while it prints, so the host page needs no print CSS of its own. A slide with tour details prints a page per detail after it. Pass `printNotes` to print each slide at half size with its notes on the same page: the headline (the claim, with the short title small above it, as each page's h2) and the delivery and next cues in a column beside it, and the talk track across the band under it. A tour's detail page carries the part of the talk track said at that stop: give it in `notes.stops`, keyed by the stop's cell ID (`stops: { latency: "The cache saved 140 of the 214 ms…" }`); without it the page repeats the slide's `say`. In place (`view="print"`), the pages scroll sideways in a narrow window inside a focusable region named Printable pages.

`view="print"` renders the same pages in place, for a print-only route, such as the docs site's `/deck?view=print` (add `&notes=1` for notes). In Chromium, `page.pdf({ preferCSSPageSize: true, printBackground: true })` on that page gives one page per slide and detail. The pages are light, even when the page around the deck is dark, unless the deck has a `theme` of its own. Notes always print light.

## Storyline and checks

Give slides a `role` (`cover`, `answer`, `context`, `problem`, `evidence`, `mechanism`, `option`, `recommendation`, `plan`, `risk`, `ask`, `demo`, `appendix`), a `headline` (the title on the slide: aim for 2–5 words when presented, the check stops at 6; the full conclusion when read alone) and its `points`. The overview's Storyline tab lists the headlines in order: read alone, they should outline the argument. Pass `lint` (or `lint={{ template: "decision-request", minutes: 10 }}`, adding `mode: "read-alone"` for a deck sent without you) to show `lintDeck` findings there: titles that are sentences to read out (presented) or labels rather than claims (read-alone), slides without a quantity, notes that are a script rather than cues or that repeat their slide, the same shape on every slide, repeated AI tells, a missing early answer, no concrete closing ask (an owner that is a placeholder, a hedged date, an ask slide without its object or the cost stated earlier), numbers without a named source, a template beat with no slide, missing or thin talk tracks, and length against the time budget. A deck with no roles still gets the answer-first and closing-ask checks, on roles read from its titles. Leave `lint` off for the audience. In development builds the player also warns in the console, once per slide, when a slide's on-slide heading (its first `h1` or `h2`) no longer says its `headline`, since the two are written separately. The templates, roles and every rule are in [deck storytelling](deck-storytelling.md).

## URL and position

`initial={{ slide: "id" | index, step }}` opens a position; `onPositionChange({ index, step, id })` reports each change after mount; `onViewChange("present" | "read")` reports a switch between presenting and the read view. The docs site keeps `?slide=` and `?step=` in the URL, and accepts `?theme=dark`, `?motion=none` and `?view=read|present|print` (`&notes=1` with print).

## Not included

No slide editor, no PowerPoint export, no autoplay. PDF comes from the browser's print dialog (above), so slides print as rendered: text stays selectable, but charts are not editable. Full screen uses the standard Fullscreen API (or WebKit's prefixed one); the button shows only where `document.fullscreenEnabled` is true or the prefixed method exists, so iPhone Safari, which has neither for a page element, gets no button that does nothing.
