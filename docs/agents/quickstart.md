# Quickstart

Everything needed to build one good landing page, app page or article with UiPack. **A phone app** has its own path: the
[recipe](../recipes/phone-app.md), then the [mobile style guide](../system/mobile.md). Read this page, copy a
template, build, check. Open another document only when this one sends you there.

If the repo has a `STYLE.md`, read it too. It is that site's look and it wins over the defaults here.

## 1. Install and import

```sh
npm install --allow-remote=root https://github.com/ong6/uipack/archive/refs/tags/v3.1.0.tar.gz
```

Put `allow-remote=root` in the project's `.npmrc` too, or npm 12 refuses the next install. React 18 or later.

**In a new app, clear the starter's styles first:** every rule in Vite's `src/index.css` and `src/App.css`, or in
Next.js's `app/globals.css`. They are in no layer, so they would beat `uipack/base.css`. Then start
`src/index.css` or `app/globals.css` with:

```css
@import "uipack/base.css"; /* plain HTML and the uipack-* classes */
@import "uipack/ui.css"; /* the parts in uipack/ui */
@import "uipack/brand.css"; /* last: the whole look, from your inputs */
```

Above the brand line, add one for each other entry you use: `uipack/theme.css` (figures), `charts.css`,
`article.css`, `docs.css`. Each brings the variables and fonts, `uipack/styles.css`, with it.

A site that already has its own look keeps its styles: [theming](../theming.md#a-host-with-its-own-look).

### With Tailwind v4

Use these lines instead. Import no UiPack stylesheet from JavaScript, or it beats your utilities.

<!-- The one copy of these lines in the docs. The other documents link here. -->

```css
@import "tailwindcss";
@import "uipack/tailwind.css";
@import "uipack/parts/base.css" layer(components);
@import "uipack/parts/ui.css" layer(components);
@import "uipack/parts/theme.css" layer(components);
@import "uipack/parts/brand.css";
```

Other entries take the same form as `theme.css`. In a shadcn/ui app, keep its variables and replace the
`uipack/tailwind.css` line with one of these:

- `uipack/shadcn.css` gives the app this look, or your brand's.
- `uipack/inherit-shadcn.css` gives the pack's parts the app's look. Leave out the brand line.

## 2. Set the brand

Five inputs, below the imports. Everything else is worked out from them, light and dark. These values are an
example; choose your own.

```css
:root {
  --ui-brand: #1f6f5c; /* the one accent */
  --ui-neutral: #1c2b28; /* the ink; surfaces and greys take its hue */
  --ui-radius-base: 6px; /* 0 is square */
  --ui-font-text: "Figtree", system-ui, sans-serif;
  --ui-font-label: "JetBrains Mono", ui-monospace, monospace;
}
```

Optional: `--ui-font-display`, `--ui-tint` (the neutral's hue in the surfaces), `--ui-density`. Load your own font
files. If one derived colour is wrong, set both its halves, such as `--ui-paper--light` and `--ui-paper--dark`:
`--ui-paper` itself, set on `:root`, stops at the next theme host.

**When the brief leaves a value out, choose it and say so.** Take the brand colour from the logo or the
product, a neutral close to its hue, a radius and faces that suit the subject. Don't stop to ask, and don't
leave a `TODO`. Facts are different: never make up a number, a customer, a quote or a price. Leave it out.

## 3. Dark mode

A part follows the nearest theme host: `.dark`, `.light`, `data-theme="dark|light"` or
`data-ui-theme="dark|light|system"`. With none, it is light. Put the script in `<head>`, so the first
paint is right, and `ThemeToggle` in the header.

```tsx
// Next.js, app/layout.tsx
import { themeScript } from "uipack/ui";

<html lang="en" suppressHydrationWarning>
  <head>
    <script dangerouslySetInnerHTML={{ __html: themeScript() }} />
  </head>
  <body>{children}</body>
</html>;
```

```ts
// Vite, vite.config.ts
import { themeScript } from "uipack/ui";
// one more entry in plugins:
{ name: "theme", transformIndexHtml: () => [{ tag: "script", children: themeScript(), injectTo: "head-prepend" }] }
```

Until the reader chooses, the page follows their system. A site that already stores a choice passes its key to
both: `themeScript({ storageKey })` and `<ThemeToggle storageKey={…} />`.

## 4. Start from a template

Whole pages, each a `.tsx` and a `.css` in `node_modules/uipack/templates/`. Copy the pair, then change the
words, the order and the figure. The top of the file lists the stylesheets it needs. The products in them are
invented: keep the structure that suits you and none of the facts. The reasoning is in the
[recipes](../recipes/README.md).

| You are building | Start from |
| --- | --- |
| A landing or product page | `landing.tsx` |
| A dashboard or an app page | `dashboard.tsx` |
| A phone app, in a native shell or on the home screen | `phone.tsx` ([recipe](../recipes/phone-app.md)) |
| An article | `article.tsx` |
| A set of docs pages | `DocsLayout` from `uipack/docs` ([docs layout](../docs-layout.md)) |
| Slides | `starterDeck(template)` from `uipack/deck` ([deck](../deck.md)) |

## 5. The parts

From `uipack/ui`. Props in full: [ui.md](../ui.md).

```tsx
<SiteHeader
  brand="Northlight"
  homeHref="/"
  links={[{ label: "Docs", href: "/docs", current: true }]} // linkAs={Link} for a framework's link
  actions={<ThemeToggle />}
/>

<Section id="how" title="How a build runs" note="One sentence that sets it up.">…</Section>

<StatTiles
  items={[
    { label: "Median build", value: "4m 10s", delta: "-60 s since March", tone: "pos", trend: [310, 298, 270, 250] },
    { label: "Queued now", value: "3" },
  ]}
/> // the sign gives the arrow; tone (pos, neg, neutral) says if it is good news

<CodeBlock lang="sh" title="Install" code="npm install northlight" /> // with a copy button
<CommandMenu items={items} label="Search docs" /> // npm install cmdk first
<DimensionRule label="371 builds" /> // a hairline with a tick at each end; the label is a real measure
```

Plain HTML gets the look from `base.css`: headings, links, lists, tables, forms, a header and a footer. The classes:

```html
<main class="uipack-page">…</main>  <!-- the wide page column. SiteHeader goes outside it -->
<div class="uipack-shell"><aside>…</aside><main>…</main></div>  <!-- an app frame -->
<a class="uipack-btn uipack-btn--primary" href="/start">Start free</a>
<button class="uipack-btn uipack-btn--quiet">Cancel</button>
<button class="uipack-btn" data-icon aria-label="Close"><svg>…</svg></button>
<article class="uipack-card">…</article>
<div class="uipack-field"><label for="email">Email</label><input id="email" type="email" /></div>
<table>…</table>  <!-- data-num aligns a number; data-label on a td names it on a phone -->
<span class="uipack-status" data-tone="ok">Passed</span>  <!-- ok, wait, bad, off -->
<div class="uipack-empty">No runs yet. <a href="/new">Start one</a></div>
<dialog class="uipack-dialog">…</dialog>
```

An element with a class of your own loses its box: `uipack-input` or `uipack-table` gives it back. Also
`uipack-menu`, `uipack-tabs`, `uipack-tooltip`, and `uipack-backdrop` for a dialog library: [ui.md](../ui.md#classes).

Charts, a figure and article parts. In Next.js App Router, passing a function prop such as `formatValue` to
`SeriesChart` requires a Client Component (`"use client"` at the top of the file); `Callout` and `pipeline`
work in Server Components too.

```tsx
"use client";

import { SeriesChart } from "uipack/charts"; // charts.css
import { pipeline } from "uipack/presets"; // theme.css
import { Callout } from "uipack/article"; // article.css

<SeriesChart
  title="Build time"
  series={[{ id: "main", label: "main", points: [{ x: "2026-10-01", y: 4.8 }, { x: "2026-10-08", y: 4.1 }] }]}
  baseline={null}
  formatValue={(v) => `${v} min`}
/>
<Callout kind="note">An aside, or with kind="selftest" a question for the reader.</Callout>
{pipeline({
  figure: { title: "Slow work waits behind a queue", caption: "Embedding drains at its own pace.", alt: "Receive, a queue, then embed." },
  stages: [{ label: "Receive" }, { label: "Embed" }],
  queue: { label: "Queue", after: 0, depth: 3 },
})}
```

When the point is specific to this page, draw it. `Figure` gives SVG a caption, a frame and a name for screen
readers. Draw from the real numbers, and give a wide drawing a `narrow` one for phones.

```tsx
import { Figure, Label } from "uipack"; // theme.css

<Figure
  title="A minute off every build"
  caption="Median build on the main branch, to scale."
  alt="Two bars. March is 310 seconds; October is shorter, at 250."
  viewBox="0 0 640 150"
  chrome="quiet"
  controls={false}
>
  <Label x={40} y={26} text="March, 5m 10s" />
  <rect x={40} y={36} width={310 * 1.5} height={24} fill="var(--ui-data-context)" />
  <Label x={40} y={86} text="October, 4m 10s" accent />
  <rect x={40} y={96} width={250 * 1.5} height={24} fill="var(--ui-accent-fill)" />
</Figure>
```

**Nothing fits?** Write the part in your own project, with roles, and mention it in your report. Don't invent a
prop, and don't stop to change UiPack.

Your own CSS reads roles, never raw values:

| For | Roles |
| --- | --- |
| Boxes | `--ui-paper`, `--ui-surface`, `--ui-surface-raised`, `--ui-surface-2`; `--ui-line` |
| Text | `--ui-ink`, `-2`, `-3`. `--ui-ink-disabled` is for disabled controls only |
| Accent | `--ui-accent-ink` for text, `--ui-accent-stroke` for lines, `--ui-accent-fill` with `--ui-on-accent-fill` for filled areas |
| Type | `--ui-text-1` to `-7` (12, 14, 16, 20, 28, 40, 56px), `--ui-text-display` |
| Space | `--ui-space-1` to `-8` (4, 8, 12, 16, 24, 40, 64, 96px) |
| Depth and shape | `--ui-shadow-1` a card, `-2` its hover, `-3` a menu; `--ui-radius`, `-sm`, `-xs`, `-pill` |
| Faces and motion | `--ui-font-display`, `-text`, `-label`; `--ui-dur-quick`, `--ui-ease-settle` |

## 6. The design rules that matter

1. **Decide what the page must make someone believe.** The first screen says it and shows it with the real
   thing: actual output, a working figure, real rows.
2. **Let the content pick the layout.** There is no fixed section order, hero shape or column width. Leave out
   any section you have no facts for.
3. **One accent, one filled button per view.** The accent marks what matters most.
4. **Make size do the work.** Few type steps, far apart, and text at 45 to 80 characters a line.
5. **Space groups things.** Small gaps inside a group, large ones between groups.
6. **Raise only what is raised.** Most things sit flat on the page. Not every group needs a card.
7. **One memorable moment per page.** Everything around it stays quiet. Motion shows something changing, plays
   once and rests on the finished state.
8. **Say it plainly.** Short, specific words. Section heads name what the reader gets.

**Recognisable:** figures that could not sit on another page, mono labels on things that are measured, numbers
with their baseline, hairlines and paper rather than boxes in boxes.

**Generic:** a centred headline over three icon cards. Purple gradients, glass and glow. A row of invented
statistics. An eyebrow over every heading. Emoji as icons. Everything fading in on scroll. This pack's
defaults, left untouched on someone else's brand.

## 7. Check before you finish

Look at the page in a browser you launched, at 1440 and 390 wide, light and dark.

- [ ] No sideways scroll at 390. Wide tables and drawings scroll in their own frame.
- [ ] Text contrast is 4.5:1 or more (3:1 for large text), in both themes.
- [ ] Every control works from the keyboard, shows focus, and is at least 44px on touch.
- [ ] Status never depends on colour alone.
- [ ] One `h1`, no skipped heading levels, links are `<a href>`, images have `alt`.
- [ ] With reduced motion the page is complete and still.
- [ ] No hex or `font-family` outside the brand inputs. No `TODO`. Nothing made up.
- [ ] No console errors.

Then report: what you built, the brand values you chose, any part you wrote yourself, and what you could not
check. If you had no browser, say so.

## When you need more

| For | Read |
| --- | --- |
| Themes, Tailwind, shadcn/ui, a site with its own look | [theming](../theming.md) |
| Drawing a diagram by hand | [diagrams](../diagrams.md), [figure parts](../figure-api.md) |
| Everything else, by entry | [the documentation](../README.md) |
| The owner's four sites: the name, the mark, the footer | [signature](../signature.md) |
| Several agents on one site | [multi-agent build](multi-agent-build.md) |
| Changing UiPack itself | [AGENTS.md](../../AGENTS.md) |
