# Article parts

`uipack/article`, with its stylesheet `uipack/article.css`, provides the labelled blocks of a long article section, drawn in the same language as the SVG figures:

- **NoteCard** links to one of the author's own articles. **NoteCluster** groups cards in a dashed box with a responsive grid.
- **LayerHead** is a compact strip above a section heading: index, zone, one key number and a link back to the map.
- **TermList** ("Learn"), **Callout** (a self-test), **ChangeNote** ("What changed") and **LinkList** ("Go deeper") replace bold-label paragraphs that otherwise all look the same.
- **Sorter** is the one interactive part: the reader picks an item (a native radio) and sees which of 2–5 bins it belongs in, and why. CSS does the rest, so it works with JavaScript off.

Every part is plain markup: no hooks, no context, no JavaScript in the browser. `renderToStaticMarkup` output works without hydration and in a server component. Each part has a fixed HTML and class contract (below), so a host can emit the same markup from a Markdown pipeline (a rehype plugin) instead of React. The unit tests check that every class the components emit is documented here and styled, and that the stylesheet styles nothing else.

```tsx
import { renderToStaticMarkup } from "react-dom/server";
import { Callout, ChangeNote, LayerHead, LinkList, NoteCluster, Sorter, TermList } from "uipack/article";
import "uipack/article.css"; // once per page, or copy dist/article.css

const html = renderToStaticMarkup(
  <>
    <LayerHead index={8} zone="Serving and product" metric={{ value: "~10 GB", label: "KV cache, one 32k chat" }} mapHref="#ai-stack-layers" />
    <h3 id="inference">Inference</h3>
    {/* …the section's prose… */}
    <TermList terms={["KV cache and PagedAttention", "continuous batching", "prefix caching"]} />
    <ChangeNote kicker="2025–26">The KV cache became a storage tier. …</ChangeNote>
    <Callout kind="selftest">Why does one 32k-token conversation reduce how many users a GPU can serve at once?</Callout>
    <LinkList links={[{ href: "https://arxiv.org/abs/2309.06180", title: "The PagedAttention paper" }]} />
    <NoteCluster label="My notes on serving and product" notes={[{ href: "/prefill-vs-decode", title: "Prefill and decode want different machines", description: "…", date: "2026-08-30", minutes: 7, kicker: "Inference" }]} />
    <Sorter
      id="team-needs"
      label="Where does this need belong?"
      bins={[{ id: "knowledge", label: "Write it down" }, { id: "coordination", label: "Coordination logic" }]}
      items={[
        { id: "conventions", label: "Our review conventions", bin: "knowledge", why: "A fact any model follows once it can read it." },
        { id: "parallel", label: "Two agents editing one file", bin: "coordination", why: "No single session sees the other." },
        { id: "deploy", label: "The steps to deploy", bin: "knowledge", why: "A checklist the model can read and follow." },
      ]}
    />
  </>,
);
```

The playground renders every part on `/article`, inside a 40rem prose column with blog-like prose CSS; `?host=notes` maps the tokens to the notes site's palette. The example content is the Inference and Harness sections of [The AI stack, one constraint per layer](https://notes.junxiong.dev/ai-stack-roadmap), in [`examples/articleParts.tsx`](../examples/articleParts.tsx).

```uipack-demo article-parts wide
Every part inside a host article's 40rem prose column, with a switch to the notes site's palette.
```

## Visual language

| Mark | Drawn as | Used by |
| --- | --- | --- |
| Node box | `--uipack-surface-raised` fill, 1.25px edge at 70% ink, `--uipack-radius` (6px). Reserved for links. | NoteCard |
| Title | sans 600, 16px | NoteCard title, self-test question |
| Sub-label | 13px at 75% ink, sentence case | NoteCard description, cluster note, LayerHead metric label |
| Label | uppercase, 12px, letter-spacing 0.06em, 80% ink, `var(--uipack-label-font, var(--uipack-mono))` | every part except the metric label |
| Accent rule | 3px accent on the left, no fill, no other edge | Callout (self-test) |
| Ink rule | 1.25px at 70% ink on the left, no fill | ChangeNote |
| Inline list | 15px text, a centred `·` between items drawn in CSS | TermList |
| Numbers | mono | dates, minutes, counts, index, metric value, domains |
| Group | dashed 1.25px box at 50% ink, 10px radius, label inside at the top left | NoteCluster |
| Planned | dashed edge | NoteCard `status="planned"` |
| Marker | 8px square, 1.5px radius, accent | LayerHead index, self-test label |
| Emphasis, hover, focus | accent edge and accent title; focus adds a 2px accent ring | NoteCard, links, Sorter items |
| Choice marker | 10px square, 1.5px radius: a 1.25px ink edge at rest, filled accent when chosen | Sorter items and bins |
| Bin | 1.25px hairline edge, `--uipack-radius`, no fill; chosen, an accent edge drawn twice as heavy | Sorter |

Ink steps are `color-mix()` of `--uipack-fg` with transparent. Contrast, checked against the Technical palette and the notes site's in both themes: text at least 4.78:1 (accent title on the raised surface; ChangeNote's body at 85% ink is above 10:1), node edges at least 6:1, the self-test's accent rule at least 5.2:1, the dashed group edge at least 3.2:1. The group edge is 50% ink rather than the SVG groups' 40% so it clears 3:1.

## Theming and host setup

The parts read only `--uipack-*` custom properties, each with a Technical fallback that switches with `[data-theme="dark"]` or the OS setting, like `theme.css`:

| Token | Used for |
| --- | --- |
| `--uipack-fg` | ink; every ink step derives from it |
| `--uipack-surface-raised` | node fill |
| `--uipack-accent` | markers, emphasis, hover and focus |
| `--uipack-sans`, `--uipack-mono` | type |
| `--uipack-label-font` | uppercase labels (default mono; the notes site maps it to sans) |
| `--uipack-radius` | node radius (6px) |
| `--uipack-article-gap` | space above and below each block (1.5rem) |
| `--uipack-article-step` | space between consecutive TermList, ChangeNote, Callout and LinkList (0.9rem) |
| `--uipack-article-wide` | width of a wide cluster (min(56rem, 100vw − 2.5rem)) |

A host maps its palette on any ancestor of the parts. The notes site does this in its `.fig-html` block for charts; the article parts need the same mapping on the article (for example on `.prose`), or the parts fall back to the Technical palette.

Three rules reach outside a part, on purpose:

- `.uipack-layerhead + h1…h6` sets the heading's top margin to 4px, so the strip sits on its heading.
- TermList, ChangeNote, Callout and LinkList that follow each other read as one block: `--uipack-article-step` (0.9rem) apart, with the full `--uipack-article-gap` (1.5rem) above the first and below the last. This uses `:has()`; a browser without it keeps 1.5rem between them.
- `.uipack-cluster--wide` and `.uipack-sorter--wide` set their own width and a negative left margin, centring them on the text column, like the notes site's `.fig-media`.

Host prose rules (`.prose p`, `.prose ul`, `.prose li`, `.prose a`) do not reach the parts' own elements, whichever stylesheet loads last: every rule names two classes. Content passed in as children (links, emphasis, code in a Callout, ChangeNote or LinkList body) keeps the host's styling. ChangeNote's body also keeps the host's prose font.

Motion is small and only under `prefers-reduced-motion: no-preference`. Hover (on devices that hover) is a 160ms colour and border change with a short arrow nudge: 3px right on a NoteCard, 2px up on the LayerHead map link. Where the browser supports scroll-driven animations (`animation-timeline: view()`), a NoteCard settles in as it scrolls into view (fades in and rises 8px over the first part of its entry, on `cubic-bezier(0.2, 0.7, 0.2, 1)`); elsewhere, in print and under reduced motion it is simply there. In forced-colours mode the markers draw in `CanvasText` and focus rings in `Highlight`.

## Class contract

Markup is shown as `renderToStaticMarkup` emits it, reformatted. Required parts are marked; anything else may be left out. A host emitting the markup itself must keep the element types, the `role` and `aria-hidden` attributes, and the spaces between sibling spans inside a link (they keep words apart in its accessible name; layout ignores them). Arrows, the `·` separator and markers are CSS, not text.

### NoteCard

```html
<a class="uipack-notecard" href="/prefill-vs-decode">
  <span class="uipack-notecard__kicker">Inference</span>
  <span class="uipack-notecard__title">Prefill and decode want different machines</span>
  <span class="uipack-notecard__desc">LLM inference has two phases…</span>
  <span class="uipack-notecard__meta">
    <time class="uipack-notecard__date" datetime="2026-08-30">30 Aug 2026</time>
    <span class="uipack-notecard__time">7 min read</span>
    <span class="uipack-notecard__go" aria-hidden="true">→</span>
  </span>
</a>

<!-- status="planned": not a link, dashed -->
<div class="uipack-notecard uipack-notecard--planned">
  <span class="uipack-notecard__kicker">Harness</span>
  <span class="uipack-notecard__title">…</span>
  <span class="uipack-notecard__desc">…</span>
  <span class="uipack-notecard__meta"><span class="uipack-notecard__status">Coming next</span></span>
</div>
```

| Class | Element | Notes |
| --- | --- | --- |
| `uipack-notecard` | `a[href]` (required) | The whole card is one link. Its text, including the full description, is its accessible name. |
| `uipack-notecard--planned` | modifier on a `div` | Dashed edge, no link, no hover. |
| `uipack-notecard__kicker` | `span` | Label style, e.g. the layer. Optional. |
| `uipack-notecard__title` | `span` (required) | Not a heading: cards stay out of the page outline. |
| `uipack-notecard__desc` | `span` | Clamped to three lines on screen with `-webkit-line-clamp`; the text stays in the DOM. |
| `uipack-notecard__meta` | `span` (required) | Pinned to the card's bottom, so cards in a row align. |
| `uipack-notecard__date` | `time[datetime]` | Printed "30 Aug 2026" (`formatNoteDate`). A `·` separates it from the time. |
| `uipack-notecard__time` | `span` | "7 min read". |
| `uipack-notecard__go` | `span[aria-hidden="true"]` | The "→"; accent and nudged on hover. |
| `uipack-notecard__status` | `span` | Planned only: "Coming next", label style. |

Props: `href`, `title`, `description`, `date?` (ISO), `minutes?`, `kicker?`, `status?: "published" | "planned"`, `plannedLabel?` ("Coming next"), `minutesLabel?` ("min read"), `id?`, `className?`. A published card without `href` throws.

### NoteCluster

```html
<div class="uipack-cluster uipack-cluster--wide">
  <p class="uipack-cluster__head">
    <span class="uipack-cluster__label">My notes on serving and product</span>
    <span class="uipack-cluster__count" aria-hidden="true">4</span>
  </p>
  <p class="uipack-cluster__note">Optional line.</p>
  <ul class="uipack-cluster__grid" role="list">
    <li class="uipack-cluster__item"><a class="uipack-notecard" href="…">…</a></li>
  </ul>
</div>
```

| Class | Element | Notes |
| --- | --- | --- |
| `uipack-cluster` | `div` (required) | Dashed group box and the size container (`container: uipack-cluster / inline-size`). |
| `uipack-cluster--wide` | modifier | Width `--uipack-article-wide`, centred on the text column: the 56rem figure slot. |
| `uipack-cluster__head` | `p` (required) | Label and count on one line. |
| `uipack-cluster__label` | `span` (required) | Label style. |
| `uipack-cluster__count` | `span[aria-hidden="true"]` | Mono. Hidden from screen readers because the list announces its length. |
| `uipack-cluster__note` | `p` | Optional sub-label, 13px at 75% ink. |
| `uipack-cluster__grid` | `ul[role="list"]` (required) | `role="list"` keeps list semantics in Safari once `list-style` is removed. |
| `uipack-cluster__item` | `li` (required) | One card per item; the card fills the row's height. |

Grid: one column; two from 560px of cluster width; three from 860px (container queries on the cluster's content box, 525px and 825px). Cards in a row share its height, and each card's meta line sits on its bottom edge. Measured in Chromium (WebKit matches; the e2e tests hold both to these rules):

| Where | Cluster width | Columns | Card width | Card heights |
| --- | --- | --- | --- | --- |
| Playground text column, 40rem | 640px | 2 | 297px | 183.7px; four cards, two rows, all equal |
| Notes site text column, 44rem less padding | 664px | 2 | 309px | 183.7px; with a planned card, its row 205.3px, both equal |
| `wide`, 56rem slot (1440px viewport) | 896px | 3 | 279.3px | 205.3px (agents) or 183.7px (serving), equal per row |
| `wide` at an 896px viewport (slot is 100vw − 2.5rem) | 856px | 2 | 405px | 183.7px and 162.1px rows, equal per row |
| Phone, 390px viewport | 324–350px | 1 | 290–316px | each card its own height |

Props: `label`, `note?`, `notes?: NoteCardProps[]` or NoteCard `children`, `count?: number | false`, `wide?`, `id?`, `className?`.

### LayerHead

```html
<div class="uipack-layerhead">
  <div class="uipack-layerhead__row">
    <p class="uipack-layerhead__where">
      <span class="uipack-layerhead__index"><span class="uipack-layerhead__sr">Layer </span>08</span>
      <span class="uipack-layerhead__zone">Serving and product</span>
    </p>
    <p class="uipack-layerhead__metric">
      <span class="uipack-layerhead__value">~10 GB</span>
      <span class="uipack-layerhead__label">KV cache, one 32k chat</span>
    </p>
    <a class="uipack-layerhead__map" href="#ai-stack-layers">Map</a>
  </div>
</div>
<h3 id="inference">Inference</h3>
```

| Class | Element | Notes |
| --- | --- | --- |
| `uipack-layerhead` | `div` (required) | Hairline rule on top; the size container. Not a heading: the `h3` after it stays in the outline. |
| `uipack-layerhead__row` | `div` (required) | The grid. One line from 560px; narrower, the metric moves under the index and zone, and the map link stays top right. |
| `uipack-layerhead__where` | `p` (required) | Index and zone. |
| `uipack-layerhead__index` | `span` (required) | Mono 600, after an accent square marker. |
| `uipack-layerhead__sr` | `span` | Visually hidden "Layer " read before the number. |
| `uipack-layerhead__zone` | `span` | Label style. |
| `uipack-layerhead__metric` | `p` | Optional. |
| `uipack-layerhead__value` | `span` | Mono 600. |
| `uipack-layerhead__label` | `span` | Sentence case, 13px sans at 75% ink, not tracked, so units keep their case ("32k", "TB/s"). |
| `uipack-layerhead__map` | `a[href]` | Text "Map"; CSS draws the "↑" (not underlined, not read). 44px target. |

Props: `index` (a number is padded: 8 → "08"), `zone?`, `metric?: { value, label? }`, `mapHref?`, `mapLabel?` ("Map"), `indexLabel?` ("Layer"), `id?`, `className?`.

### TermList

```html
<div class="uipack-terms">
  <p class="uipack-terms__label">Learn</p>
  <ul class="uipack-terms__list" role="list">
    <li class="uipack-terms__term">continuous batching</li>
    <li class="uipack-terms__term">prefix caching</li>
  </ul>
</div>
```

| Class | Element | Notes |
| --- | --- | --- |
| `uipack-terms` | `div` (required) | |
| `uipack-terms__label` | `p` (required) | Label style. |
| `uipack-terms__list` | `ul[role="list"]` (required) | A plain inline list, 15px sans, not chips. |
| `uipack-terms__term` | `li` (required) | An atomic inline box with no border or fill, so lines break between terms and a term moves whole to the next line (a split term reads as two); only a term longer than the line wraps inside itself. Every term but the last ends with a centred `·` from CSS (not read aloud), so a wrapped line ends on a dot. Not a link. |

Props: `terms`, `label?` ("Learn"), `id?`, `className?`.

### Callout (self-test, note)

```html
<div class="uipack-callout uipack-callout--selftest">
  <p class="uipack-callout__label">Self-test</p>
  <div class="uipack-callout__body">Why does one 32k-token conversation…?</div>
</div>
```

| Class | Element | Notes |
| --- | --- | --- |
| `uipack-callout` | `div` (required) | Not a box (the filled node box means a link): no fill, no edge but a 3px rule on the left. |
| `uipack-callout--selftest` | modifier | Accent rule, square marker before the label; the body is set like a node title (sans 600, 16px), a question to answer before moving on. |
| `uipack-callout--note` | modifier | Generic aside: a 3px rule at 50% ink, no marker, body 15px regular. |
| `uipack-callout__label` | `p` (required) | "Self-test" or "Note", label style. |
| `uipack-callout__body` | `div` (required) | Inline children; host link and code styles apply. |

Props: `kind?: "selftest" | "note"` (default selftest), `label?`, `children`, `id?`, `className?`.

### ChangeNote

```html
<div class="uipack-change">
  <p class="uipack-change__label">What changed <span class="uipack-change__kicker">2025–26</span></p>
  <div class="uipack-change__body">The KV cache became a storage tier. …</div>
</div>
```

| Class | Element | Notes |
| --- | --- | --- |
| `uipack-change` | `div` (required) | Quieter than a Callout: no fill, a 1.25px rule at 70% ink on the left. The weight and the colour of the rule tell it from a self-test's 3px accent rule. |
| `uipack-change__label` | `p` (required) | Label style. |
| `uipack-change__kicker` | `span` | Mono, not uppercase, 75% ink. |
| `uipack-change__body` | `div` (required) | The host's prose font at 0.94em, ink at 85%; links keep the host's colour. |

Props: `label?` ("What changed"), `kicker?`, `children`, `id?`, `className?`.

### LinkList

```html
<div class="uipack-links">
  <p class="uipack-links__label">Go deeper</p>
  <ul class="uipack-links__list" role="list">
    <li class="uipack-links__item">
      <a class="uipack-links__link" href="https://arxiv.org/abs/2309.06180">
        <span class="uipack-links__title">The PagedAttention paper</span>
        <span class="uipack-links__domain">arxiv.org</span>
      </a>
    </li>
  </ul>
  <div class="uipack-links__body">Inline fallback…</div>
</div>
```

| Class | Element | Notes |
| --- | --- | --- |
| `uipack-links` | `div` (required) | The size container. |
| `uipack-links__label` | `p` (required) | Label style. |
| `uipack-links__list` | `ul[role="list"]` | Rows between hairlines. |
| `uipack-links__item` | `li` | |
| `uipack-links__link` | `a[href]` | 44px row. Title left, domain right; below 420px of width the domain moves under the title. |
| `uipack-links__title` | `span` | Underlined; accent on hover and focus. |
| `uipack-links__domain` | `span` | Mono, 75% ink. From `linkDomain(href)` ("www." dropped); none for relative links. Inside the link, so it is part of the name. |
| `uipack-links__body` | `div` | Inline children: after the rows, or instead of them when links cannot be split out. |

Props: `label?` ("Go deeper"), `links?: { href, title, domain?: string | false }[]`, `children?`, `id?`, `className?`. A list with neither links nor children throws.

### Sorter

Pick an item, see where it belongs. The items are one native radio group (keyboard: Tab into the group, arrow keys move the choice; a focused row gets a 2px accent ring); the chosen item's bin takes an accent edge drawn twice as heavy and a filled marker, and its answer (the bin's name and why) shows under the bins. Every other bin stays neutral. No JavaScript: `article.css` keys the checked radio to its bin and answer by position (`data-n`, `data-bin`) with `:has()`.

```html
<div class="uipack-sorter" id="team-needs">
  <p class="uipack-sorter__label" id="team-needs-label">Where does this need belong?</p>
  <p class="uipack-sorter__note">Pick a need to see where it goes and why.</p>
  <div class="uipack-sorter__grid">
    <div class="uipack-sorter__items" role="radiogroup" aria-labelledby="team-needs-label">
      <label class="uipack-sorter__item">
        <input class="uipack-sorter__input" type="radio" name="team-needs" id="team-needs-conventions" value="conventions"
          checked aria-describedby="team-needs-conventions-why" data-n="1" data-bin="1">
        <span class="uipack-sorter__text">Our naming and review conventions</span>
      </label>
      <!-- one label per item -->
    </div>
    <div class="uipack-sorter__board">
      <ul class="uipack-sorter__bins" role="list" data-bins="4">
        <li class="uipack-sorter__bin" data-bin="1">
          <span class="uipack-sorter__bin-label">Write it down</span>
          <span class="uipack-sorter__bin-note">Knowledge</span>
        </li>
        <!-- one li per bin -->
      </ul>
      <div class="uipack-sorter__answers">
        <div class="uipack-sorter__answer" id="team-needs-conventions-why" data-n="1">
          <p class="uipack-sorter__answer-head">
            <span class="uipack-sorter__answer-item">Our naming and review conventions</span>
            <span class="uipack-sorter__answer-bin">Write it down</span>
          </p>
          <div class="uipack-sorter__why">A fact about how this team works. …</div>
        </div>
        <!-- one answer per item, in item order -->
      </div>
    </div>
  </div>
</div>
```

| Class | Element | Notes |
| --- | --- | --- |
| `uipack-sorter` | `div[id]` (required) | The size container. Its id scopes the radio group's `name` and every id inside: `<id>-label`, `<id>-<item>`, `<id>-<item>-why`. |
| `uipack-sorter--wide` | modifier | Width `--uipack-article-wide`, centred on the text column, like a wide cluster. |
| `uipack-sorter__label` | `p`, or `h2`–`h6` with `headingLevel` (required) | Label style; names the radio group. |
| `uipack-sorter__note` | `p` | Optional sub-label, 13px at 75% ink. |
| `uipack-sorter__grid` | `div` (required) | One column; from 560px of sorter width, items and board side by side (2 : 3). |
| `uipack-sorter__items` | `div[role="radiogroup"][aria-labelledby]` (required) | Rows between hairlines. |
| `uipack-sorter__item` | `label` (required) | A 44px row wrapping its radio, so a tap anywhere on it chooses, and focusing the radio never scrolls the page. The square marker is its `::before`; chosen, the marker fills and the text turns 600. |
| `uipack-sorter__input` | `input[type="radio"][data-n][data-bin]` (required) | `data-n`: the item's position, 1–9. `data-bin`: its bin's position, 1–5. `aria-describedby` points at its answer, so a screen reader reads the answer with the choice. Visually hidden where `:has()` works, a native radio elsewhere. |
| `uipack-sorter__text` | `span` (required) | The item's label, sans 15px. |
| `uipack-sorter__board` | `div` (required) | Bins, then the answer. |
| `uipack-sorter__bins` | `ul[role="list"][data-bins]` (required) | `data-bins`: how many bins. Two or four bins: two columns at every width; three or five: as many columns as fit at 8.5rem or more. |
| `uipack-sorter__bin` | `li[data-bin]` (required) | `data-bin`: its position, 1–5. Edged, never filled. |
| `uipack-sorter__bin-label` | `span` (required) | Sans 600, 14px, after a hollow marker; accent with a filled marker when chosen. |
| `uipack-sorter__bin-note` | `span` | Optional, 13px at 75% ink. |
| `uipack-sorter__answers` | `div` (required) | Every answer in one grid cell, so its height is the tallest answer's and the page below never moves when the choice changes. |
| `uipack-sorter__answer` | `div[id][data-n]` (required) | One per item, in item order. A 3px accent rule on the left. Only the chosen item's is visible (and in the accessibility tree). |
| `uipack-sorter__answer-head` | `p` (required) | Item and bin on one line. |
| `uipack-sorter__answer-item` | `span` (required) | The item's label again, sans 600 14px, so each answer reads on its own. |
| `uipack-sorter__answer-bin` | `span` (required) | The bin's label in label style and accent, after a CSS "→" that is not read aloud. |
| `uipack-sorter__why` | `div` (required) | Why, in the host's prose font at 0.94em, like ChangeNote's body. |

Props:

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `id` | `string` | required | Starts with a letter; letters, digits, `-`, `_`. Unique on the page. |
| `label` | `ReactNode` | required | The group's name. |
| `note` | `ReactNode` | none | One line under the label. |
| `bins` | `{ id: string; label: ReactNode; note?: ReactNode }[]` | required | 2 to 5. |
| `items` | `{ id: string; label: ReactNode; bin: string; why: ReactNode }[]` | required | 3 to 9; `bin` is a bin's `id`. |
| `defaultItem` | `string` | the first item | The item checked at first. |
| `headingLevel` | `"none" \| 2 \| 3 \| 4 \| 5 \| 6` | `"none"` | `"none"` draws the label as a `p`, out of the outline like every other part's label. |
| `wide` | `boolean` | `false` | The 56rem figure slot. |
| `className` | `string` | none | |

Limits:

- It throws on a bad id, fewer than 2 or more than 5 bins, fewer than 3 or more than 9 items, a duplicate id, an item whose `bin` names no bin (the message lists the bins), a missing `label` or `why`, or a `defaultItem` that is not an item. The limits are hard because the stylesheet has one rule per position.
- Where `:has()` is unsupported (before Chrome 105, Safari 15.4, Firefox 121) the radios stay native, no bin is marked, and every answer shows, each naming its item and its bin: readable, not interactive. Without the stylesheet it is the same list.
- The choice is not kept across reloads or in the URL; each page load starts at `defaultItem`.
- A host emitting the markup itself must keep `data-n` and `data-bin` in step with the item and bin order.

## Helpers

- `formatNoteDate("2026-08-30")` → "30 Aug 2026", read as a calendar date (no time zone shift); anything else is returned unchanged.
- `linkDomain(href)` → the host name without "www.", or `undefined` for relative, hash and non-http links.
- `layerIndex(8)` → "08".

They have no React dependency in their logic, so a rehype plugin can import them and print exactly what the components print.

## Verification

How the parts are tested, the measured section rhythm and the screenshots are in
[Article verification](article-verification.md).
