# What belongs in UiPack

Where a new part should live: in the site that needs it, or in this package. Read it before adding a
component to either.

## The rule

| What you have | Where it goes |
| --- | --- |
| A page part one site needs | That site, built from [roles](theming.md#roles) |
| A page part a second site now needs | UiPack, `src/ui`. Move it, and delete the first copy |
| A figure made for one site or one article | That site, always. It is what makes the site its own |
| A drawing primitive (a mark, a connector, a node shape) that figures on two sites share | UiPack, with the figure parts |
| Machinery hard to get right twice: playback, zoom, keyboard selection, a WebGL stage | UiPack from the start |
| Page copy, routing, data loading | The site |

The second use is the test because the first tells you what one page wanted, and the second tells you
which parts of it were general.

A figure is the exception. Two sites may both need "a chart", and that is `SeriesChart`. They never both
need the figure that explains one site's own story. Figures built on the shared parts already look
related, so there is nothing to gain by moving them.

## When a part you need is missing

Write it in your project, with roles for every colour, face, radius and space, and say so in your report.
Do not stop to change UiPack, and do not invent a prop on an existing part. If a second site wants it
later, the move is short, because it already reads roles.

## Moving a part in

1. **Look first.** Search [ui.md](ui.md), [figure parts](figure-api.md) and the package's exports. Extending
   an existing part beats adding a near copy.
2. **Take out what was the site's.** Content, links and theme arrive as props. No framework imports: a link
   component comes in through `linkAs`.
3. **Keep heavy things optional.** Three.js, cmdk and Markdown stay behind their own entry or an optional peer.
4. **Follow the file list** in [contributing](contributing.md): source, CSS, tests, docs, gallery entry.
5. **Move both sites to it** and delete their copies in the same change. A part with two versions is worse
   than one in the wrong place.

## 3D subjects and modelled animation

A 3D subject starts in the site that needs it, through `ObjectScene`'s
[`subject` prop](objects.md#a-sites-own-subject), and moves into UiPack when a second site wants it. Every
subject is built in code and drawn one way, in ink line art ([look and recipe](../src/objects/LOOK.md)).
