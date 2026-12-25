---
spec: docs-site
site: ui.junxiong.dev (the UiPack docs site)
extends: technical
pages: [landing, documentation]
layouts: { landing: product-landing, documentation: docs-shell }
components: { diagrams: blueprint, 3d: ink }
diagram-themes: { default: blueprint }
status: implemented
values: apps/ui/src/site-palette.css
---

# Docs site spec

What the UiPack docs site at [ui.junxiong.dev](https://ui.junxiong.dev) sets on top of the
[Technical spec](technical.md). Read it before changing the site's navigation, widths, type sizes or landing
page. Everything it doesn't mention is Technical's. It is also the example of a spec that extends another and
lists only its differences.

## Identity

The drawing itself: the fullest version of the look the other sites quote. Every colour is Technical's as the
package ships it, so what a page shows is what a project gets. It carries
[the signature](../signature.md) of the owner's four sites.

## Role values

None of its own. Light is the cool white sheet; dark is Technical's navy. Demos, previews and figures sit on the
same ground as the page.

**Theme.** Follows the visitor's system (`prefers-color-scheme`) until the reader chooses light or dark.
`?theme=light` or `?theme=dark` in the address wins, then the stored choice (`uipack-theme`), then the system
preference. A script in the head of `apps/ui/index.html` sets it before the first paint without writing to
`localStorage`. The Content-Security-Policy in `apps/ui/vercel.json` allows that script by its hash, so the hash
changes when the script does.

## Navigation

Five sections in the sidebar: Start, Build, Rules, Check and Reference. The pages in each are `docsManifest` in
`apps/ui/src/docs-manifest.ts`.

**Hues.** Each section has one, used for its icon, the breadcrumb chip, the sidebar's marker and its search
results. Never for text, links or status, and always beside the section's name. Each is a Technical role, set in
`apps/ui/src/site-palette.css`:

| Section | Role |
| --- | --- |
| Start | `--ui-ink` |
| Build | `--ui-flow-request` |
| Rules | `--ui-accent` |
| Check | `--ui-flow-response` |
| Reference | `--ui-data-4` |

**The marker.** The UiPack mark hops down the sidebar to the page the reader is on, and down "On this page" as
they read. A trip is over within a second and starts from the page they left. Nothing waits for it, and with
reduced motion it is drawn in place. The current page is also marked by weight and a tinted row.

**The header's mark** is `SiteMark`, before the site's name. It says which of the four sites this is and does not
change between sections.

### Page changes

Every page is a full load that should not feel like one:

- The ground is right from the first byte, from an inline style in `index.html`.
- The first frame is the whole page: its module and its Markdown are named in the document.
- The header, sidebar and rail stay put while the content cross-fades over 160ms, where the browser has
  cross-document view transitions. Elsewhere the new page simply appears.
- A link is fetched, or prerendered where the browser can, when the reader points at it.
- Back and Forward return to the same scroll position (`apps/ui/src/scroll-memory.ts`).

**Search** is one dialog over every page's title, headings and text, opened with ⌘K or Ctrl-K or from the header.

## Type

Technical's faces. Sizes are variables on the frame in `apps/ui/src/showcase.css`:

| Role | Value |
| --- | --- |
| Page title | 52px, 38px on small screens, 36px below 500px; line height 1.15; tracking −0.035em |
| Section heading | 26px, 23px below 500px; the same tracking |
| Smaller headings | Technical's tracking |
| Leading | Display 1.15, labels 1.3, text 1.6, prose 1.78 |
| Mono caps labels | One tracking, 0.06em |

## Shape

Two radii. Technical's `--ui-radius` for the header's controls, the section chip, the landing page and the Assets
cards. And 4px (`--show-radius`) for a docs page's own furniture: code blocks, inline code, sidebar rows and the
controls around a demo.

## Layout

**One fluid width.** Every view and the header share a centred column: the window less a gutter on each side (32px,
24px below 1024px, 16px below 720px), up to 1600px. So the logo and the theme button never move between pages.
Only grounds and rules run the full window.

### Landing

`product-landing`, at `/`, widened to the site column. The words are data in `apps/ui/src/landing/content.ts`, the
figures are live parts. "by Ong Jun Xiong", linked to junxiong.dev, is on the first screen. The footer is
`TitleBlock` with the site map inside it, which suits this site because it looks like a drawing.

### Documentation

`docs-shell`, with these widths:

| Region | This site |
| --- | --- |
| Header | 64px, sticky: mark and name, tabs, search, theme |
| Sidebar | 216px, on the column's start edge; a drawer below 900px |
| Page | The rest. Prose keeps a 37em measure; tables, code, figures and demos take the full page |
| On this page | 208px on the end edge; a disclosure above the page from 900 to 1180px |
| A page of demos | No rail, so the demos have its width too |
| A wide table | Scrolls in its own focusable box |

A page template is shown whole, at the window's width, under the site's header.

## Writing style

Technical's: plain and specific, the answer first, headings that are plain names, "UiPack" for the product.

## Component looks

`blueprint` diagrams in the built-in theme, and `ink` 3D. Both are the package's own. The gallery's figures are
signed with `FigureSignature`, cell 3. Template and brand demos are not, because they stand for other people's sites.

## Search engines

Every response carries `X-Robots-Tag: noindex` (`apps/ui/vercel.json`), since the site is a reference and not
something to be found by search. `robots.txt` still lets agents read the pages, `llms.txt` and the Markdown files.
