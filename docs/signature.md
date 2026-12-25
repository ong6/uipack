# The signature

What makes a site recognisably one of mine, and how each one carries it without losing its own look. Read it
before changing a header, a footer, a figure's frame or a tab icon on any of the four sites. Another project can
use the same parts with its own list, or none of this at all.

## The idea

**The name is the constant, and the mark goes with it.** "Ong Jun Xiong" is written once on the first screen of
each site (except `trading.junxiong.dev`, which omits the full name by design). Beside each site's name is a small
mark that says which of the four you are on. Both go where people already look: the header, the first screen, the
figures and the browser tab. Nothing is boxed, and no site changes its look to make room.

The mark is the 2x2 UiPack mark. Each site has a cell, and the dot sits on the site you are on.

| Cell | `current` | Name | Address |
| --- | --- | --- | --- |
| 0, top left | `main` | Jun Xiong | [junxiong.dev](https://junxiong.dev) |
| 1, top right | `notes` | Notes | [notes.junxiong.dev](https://notes.junxiong.dev) |
| 2, bottom left | `trading` | Trading | [trading.junxiong.dev](https://trading.junxiong.dev) |
| 3, bottom right | `ui` | UiPack | [ui.junxiong.dev](https://ui.junxiong.dev) |

They ship in that order as `ongSites` from `uipack/ui`.

## Where it goes

| Place | What is there | Part |
| --- | --- | --- |
| Header | The mark, then the site's own name in its own face. The same order and gap on every site | `SiteHeader`, `SiteMark` |
| First screen | "Ong Jun Xiong", once, as text (omitted on `trading.junxiong.dev`) | The site's own words |
| Figures | The mark and "junxiong.dev", small and muted, at the bottom right inside the frame | `FigureSignature` |
| Footer | The footer the site already has, then one plain row that names the four (`ui.junxiong.dev` uses `TitleBlock` instead) | `SiteSet` |
| Browser tab and share card | The mark with the dot on the site's cell, on its ground and in its accent. Trading keeps its dial icon | Image files in each site |

**The header.** The mark comes first and sits inside the link home. Its dot hops in once when the page loads, and
again when you point at the link. Nothing loops, and with reduced motion it is simply there.

```tsx
<SiteMark current="notes" />
```

**The footer.** `SiteSet` is one row with no box and no fill: "One of four sites by Ong Jun Xiong", then the sites,
each with its small mark. The current one is not a link. Leave out `by` where the footer already has the name.

```tsx
<SiteSet current="notes" by="Ong Jun Xiong" />
```

**The figures.** A screenshot of a figure travels further than the page it came from, so on these sites the frame is
signed. Wrap the site once, with its own cell:

```tsx
<FigureSignature site={{ cell: 1, href: "https://junxiong.dev", label: "junxiong.dev" }}>{children}</FigureSignature>
```

It is off unless a site asks for it, because UiPack is public and nobody else's figures should carry my name.
Decks, thumbnails and the open canvas's toolbar are never signed, and neither is a demo that stands for somebody
else's site. A static file takes the same object ([static export](figure-api.md#static-export)).

## What each site keeps

Palette, faces, layout, figures, footer and voice belong to the site. The parts read its roles, so they arrive in
its colours and type.

| Site | Stays its own | What differs in the signature |
| --- | --- | --- |
| Jun Xiong | Warm paper, one cobalt accent, strong sans titles over mono labels | The name is already in the footer, so its `SiteSet` has no `by` |
| Notes | A single text column, a serif for reading, one rust accent, no cards | `SiteSet` carries the name, so the footer doesn't say it again |
| Trading | Hairlines and white space, wide figures, amber for "this one", green and red for signed returns only | Approved exception: omits the owner's full name everywhere — links `junxiong.dev` in figures, uses `<SiteSet current="trading" />` without `by`, and keeps its dial as the tab icon |
| UiPack | The drawing itself: Prussian blue, amber, a drafting grid, navy in dark | Approved exception: its footer is a `TitleBlock` (which carries the 2x2 site map) instead of `SiteSet` |

**Approved exceptions.** Two sites depart from the default checklist by design:

1. **`trading.junxiong.dev` omits the owner's full name.** It never prints "Ong Jun Xiong" on the first screen, in
   figures, in the share card, or in the footer. Its figures link `junxiong.dev` with `<SiteMark current="trading" />`,
   and its footer renders `<SiteSet current="trading" />` without `by`.
2. **`ui.junxiong.dev` uses `TitleBlock` instead of `SiteSet`.** Because the docs site is styled as a technical
   drawing, its footer is a `TitleBlock` with the 2x2 site map built in, rather than a separate `SiteSet` row.

**Two parts are not the signature.** `TitleBlock`, a footer ruled like a drawing's title block, suits a site that
looks like a drawing, and of the four only UiPack uses it. `DimensionRule` opens a section where the homepage and
notes already had a hairline. Trading doesn't use it.

## Keeping it honest

- **Never recolour one site to match another.** If two sites start to look alike, the signature is doing too much.
- **Once each.** One mark in the header, the name once on the first screen, one row in the footer.
- **The mark means "which site".** Don't use it as a bullet, a loader or a background.
- **Only facts already on that site,** and no slogans.

## Using it for something else

Pass your own list, in reading order. The mark's cell comes from the position.

```tsx
const sites = [
  { id: "app", name: "Northlight", href: "https://northlight.example" },
  { id: "docs", name: "Docs", href: "https://docs.northlight.example" },
];

<SiteMark sites={sites} current="docs" />
<SiteSet sites={sites} current="docs" by="Northlight" />
```

`SiteMark` has four cells, so it takes up to four sites. `SiteSet` lists more, and those past the fourth get no
mark. With one site there is nothing to list: leave out the mark, and `SiteSet` prints only "By Northlight".
Props are in [ui.md](ui.md#the-signature).
