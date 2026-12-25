# UI parts and the base skin

`uipack/base.css` gives plain HTML the look of the figures. `uipack/ui` has the parts a page is made of
around them: a header, sections, stat tiles, code blocks, a theme toggle, a command menu, and the parts that
say whose page it is. Use either one without the other. At the top of your stylesheet:

```css
@import "uipack/base.css"; /* plain HTML and the uipack-* classes */
@import "uipack/ui.css"; /* the parts below */
```

Each brings the roles and the fonts with it. A new app's own starter rules would win over `base.css`, so
[delete them first](agents/quickstart.md#1-install-and-import). A Tailwind app imports them
[another way](agents/quickstart.md#with-tailwind-v4).

Every part renders on the server and takes its colours, fonts and corners from the roles, so it follows
the page's style, brand and nearest light or dark theme. Two properties, set on any element around them,
line everything up: `--uipack-page-width` (72rem) and `--uipack-gutter`.

## The base skin

Import it and write HTML:

```html
<main>
  <h1>Deliveries</h1>
  <p>Six vans, one depot. <a href="/routes">See the routes</a>.</p>
  <table>
    <thead>
      <tr><th>Van</th><th>Status</th><th data-num>Stops</th></tr>
    </thead>
    <tbody>
      <tr>
        <td>North</td>
        <td data-label="Status"><span class="uipack-status" data-tone="ok">On time</span></td>
        <td data-label="Stops" data-num>14</td>
      </tr>
    </tbody>
  </table>
  <form>
    <label>Van name <input name="van" required /></label>
    <label><input type="checkbox" name="alerts" /> Text the driver</label>
    <button type="submit">Add the van</button>
  </form>
</main>
```

What to know about it:

- **Your CSS always wins.** The skin is in the layer `uipack.base` and its selectors have no specificity.
- **A page with no classes** is one 46rem column, or as wide as `uipack-page` when it has a `SiteHeader`. A
  `<header>` directly in the body is a row, the name at one end and its `<nav>` list at the other, with a hairline
  under it. A `<footer>` there is small label text under an ink rule.
- **An element with a class is yours.** It gets the type, the colours and the focus ring. Boxes, borders
  and spacing go only to elements with no class, or with a `uipack-*` class.
- **Numbers.** `data-num` on a cell and its heading aligns them right.
- **Tables on phones.** Give each `td` a `data-label` and a row becomes a labelled entry. Without it, the
  table scrolls inside its own box. For a wide table that a keyboard must scroll too, wrap it:
  `<div class="uipack-table" role="region" aria-label="Deliveries" tabindex="0">`.
- **Sorting.** A plain `<button>` inside `<th aria-sort="ascending">` gets the arrow.
- **Switches.** `<input type="checkbox" role="switch">`.

### Classes

| Class | Use |
| --- | --- |
| `uipack-btn` | A button or a link that looks like one. Add `uipack-btn--primary` or `uipack-btn--quiet`. `data-icon` makes it square, for an icon with an `aria-label`. |
| `uipack-card` | A framed box. A `<header>` or `<footer>` directly inside is a ruled strip. On an `<a>`, the whole card responds. |
| `uipack-field` | A label, its control and a line of help. Give an error `role="alert"`. |
| `uipack-input` | An input, select or textarea that already has other classes. |
| `uipack-table` | A table that already has other classes, or a scrolling box around one. |
| `uipack-status` | A state as a shape and a word: `data-tone="ok"`, `wait`, `bad` or `off`. Always write the word. |
| `uipack-empty` | What to show when there is nothing yet. |
| `uipack-dialog` | A `<dialog>`, or the popup of a Base UI or shadcn dialog. `uipack-backdrop` is for a library's backdrop. |
| `uipack-menu` | A menu, select or popover list: items by `role`, or a plain list of links. |
| `uipack-tabs` | Around a tab list and its panels, on the tab list, on a `<nav>` of links, or on a group of `aria-pressed` buttons. |
| `uipack-tooltip` | The tooltip's popup. |
| `uipack-page` | A wide page column with margins (`--uipack-page-width`). |
| `uipack-shell` | An app frame, below. |

A library's part keeps its own behaviour. The class reads the attributes it already sets
(`data-highlighted`, `data-state`, `data-disabled`, `aria-selected`):

```tsx
import { Menu } from "@base-ui/react/menu";

<Menu.Root>
  <Menu.Trigger className="uipack-btn">Export</Menu.Trigger>
  <Menu.Portal>
    <Menu.Positioner sideOffset={4}>
      <Menu.Popup className="uipack-menu">
        <Menu.Item>As CSV</Menu.Item>
        <Menu.Item disabled>As PDF</Menu.Item>
      </Menu.Popup>
    </Menu.Positioner>
  </Menu.Portal>
</Menu.Root>;
```

An app frame is an `<aside>` and a `<main>`. On a phone the aside becomes a bar at the top, and its links
scroll sideways. `data-tone="ink"` on the aside makes it dark.

```html
<div class="uipack-shell">
  <aside>
    <a href="/">Depot</a>
    <nav aria-label="Main">
      <a href="/" aria-current="page">Today</a>
      <a href="/vans">Vans</a>
    </nav>
  </aside>
  <main>
    <header>
      <h1>Today</h1>
      <button class="uipack-btn uipack-btn--primary">New delivery</button>
    </header>
  </main>
</div>
```

## Light and dark

`themeScript` sets both `data-theme` and `.dark`/`.light` on `<html>` before the first paint. `ThemeToggle`
changes both and stores the choice. While no choice is stored the page follows the system, live. Other tabs follow too. Give both the
same options; `ground` colours the phone's address bar through every `<meta name="theme-color">`.

```tsx
// app/layout.tsx, a server component
import { themeScript, ThemeToggle } from "uipack/ui";

const theme = { storageKey: "my-theme", ground: { light: "white", dark: "black" } };

export default function Layout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript(theme) }} />
      </head>
      <body>
        <ThemeToggle {...theme} />
        {children}
      </body>
    </html>
  );
}
```

`suppressHydrationWarning` is needed because the script adds an attribute that React did not render. The
default key is `uipack-theme`.

`useTheme()` returns `"light"` or `"dark"` in a client component, for code that cannot read CSS, such as a
canvas. It says `"light"` while the page hydrates, then the real theme.

The toggle changes the page before its click handler returns, so you can hold the click and replay it
inside `document.startViewTransition`.

## The signature

For somebody with several sites, or one site in several parts. `SiteMark` is a small mark with a cell for each,
up to four, and a dot on the one the reader is on. `SiteSet` lists them all in one plain row, for the end of
the footer you already have. `sites` defaults to the author's own four; pass yours. How those four use it is in
[the signature](signature.md).

```tsx
import { SiteHeader, SiteMark, SiteSet, ThemeToggle } from "uipack/ui";

const sites = [
  { id: "home", name: "Harbour", href: "https://harbour.example" },
  { id: "docs", name: "Docs", href: "https://docs.harbour.example" },
];

<SiteHeader
  brand={
    <>
      <SiteMark sites={sites} current="docs" /> Harbour
    </>
  }
  homeHref="/"
  links={[
    { label: "Guide", href: "/guide", current: true },
    { label: "Source", href: "https://git.example/harbour", external: true },
  ]}
  actions={<ThemeToggle />}
/>;

<SiteSet sites={sites} current="docs" by="Ada Example" href="https://ada.example" />;
```

- The dot hops into place once when the page loads, and again when its link is pointed at. `hop={false}`
  turns the first off. With reduced motion it does neither.
- `SiteSet` reads "One of two sites by Ada Example", then the sites. The count comes from the list. `by` is optional,
  and `href` links it. With one site it prints only "By Ada Example". A fifth site is listed without a mark.
- `linkAs` takes your framework's link component for links that stay on the site. The other sites are plain links.
- Put `SiteHeader` outside `uipack-page`: it has the same margins, and its rule runs the full width. On a narrow
  screen only its first row stays in view.
- [`FigureSignature`](figure-api.md#signature), from `uipack`, signs figures.

`TitleBlock` is a whole footer, ruled like the title block of an engineering drawing. It suits a site that looks
like a drawing, not every site. Elsewhere, keep an ordinary `<footer>`.

```tsx
import { TitleBlock } from "uipack/ui";

<TitleBlock
  sites={sites}
  current="docs"
  drawnBy="Ada Example"
  date="24 December 2026"
  links={[{ label: "Privacy", href: "/privacy" }]}
  note="Released under the MIT licence."
/>;
```

It is the page's `<footer>`: pass `as="div"` inside one you already have. `children`, such as a site map, get a
strip of their own. With one site in the list it leaves out the sheet number and the set of marks.

## Sections and rules

```tsx
import { DimensionRule, Section } from "uipack/ui";

<Section id="prices" title="What it costs" note="Prices before tax." rule>
  <p>One price for every harbour.</p>
</Section>;

<DimensionRule label="371 days" />;
```

`rule` opens the section with a `DimensionRule`: a hairline with a tick at each end. `level` sets the
heading (2, 3 or 4), and `eyebrow` puts a few words over it.

## Stat tiles

```tsx
import { StatTiles } from "uipack/ui";

<StatTiles
  items={[
    { label: "Berths taken", value: "18 of 24", delta: "+3 on last week", tone: "pos", trend: [12, 14, 15, 18] },
    { label: "Late boats", value: 2, delta: "+1 on last week", tone: "neg" },
  ]}
/>;
```

The sign of `delta` gives the arrow. `tone` (`pos`, `neg`, `neutral`) says whether that is good news: a rise
can be bad. The trend line is decoration, so say what matters in `delta`.

## Code blocks

```tsx
import { CodeBlock } from "uipack/ui";

<CodeBlock title="Tides for the week" lang="sh" code="harbour tides --days 7" />;
```

For colours, highlight the code in your build and pass the result as `html`, with the plain text still in
`code` for the copy button. `html` is inserted as it is, so never pass a visitor's text.

## Command menu

Run `npm install cmdk` first. The rest of `uipack/ui` works without it.

```tsx
import { CommandMenu } from "uipack/ui";

<CommandMenu
  placeholder="Search the docs"
  items={[
    { label: "Install", href: "/install", group: "Start" },
    { label: "Diagrams", href: "/diagrams", group: "Parts", hint: "Boxes, buses and layers", keywords: ["figure"] },
  ]}
/>;
```

It draws the search button and opens with it, ⌘K or Ctrl K (`hotkey` changes the letter, `false` turns it
off). Choosing an item opens its `href`. To use your router, pass `onSelect={(item) => router.push(item.href)}`
from a client component.

## Without JavaScript

The header, sections, tiles, code and title block are whole. The theme toggle, the copy button and the
search button are hidden, because they could not do anything, and the theme follows your CSS.
