# Style contract

What a style is, every role a part may ask for, and where each value comes from. This is a core rule:
it holds for every site. To give a page your own colours and faces, read [theming](../theming.md)
first; this page is the full list behind it. A value shown as an example comes from the
[Technical spec](../specs/technical.md), the package's own look.

A style is a **set of values for named roles**. Layouts and content ask for a role (`--ui-ink-2`,
`--ui-accent`). A style answers with values. A different style gives different answers and leaves the
questions alone. Light and dark are two halves of one style, not two styles. See
[the system overview](README.md) for how style fits with writing and layout.

The package ships two: Technical, the default, and [Motion](../specs/motion.md), for talk decks. A site
with its own brand sets a few inputs in `uipack/brand.css` and gets the whole set from them. What a
spec may choose, and what holds for every site, is in [What a spec may set](spec-settings.md).

## The role contract

The roles live in `src/styles/`. `roles.css` holds what every style shares: the light and dark hosts,
the scales and the derived roles. Each style is one file of values keyed by `data-ui-style`
(`technical.css`, also on `:root`, and `motion.css`). `test/style-roles.test.tsx` fails if a style
leaves a role out or a text colour drops under 4.5:1.

When a brief or a spec doesn't give a value, derive it: set the brand inputs, let
`uipack/brand.css` work out the rest, and list what was chosen ([how](../specs/README.md#writing-one)).
Don't leave a `TODO` in place of a value.

The colour roles, live from this site's own values. The docs site shows Technical as shipped: the cool
white sheet in light and the pack's navy in dark ([its spec](../specs/docs-site.md#role-values)):

```uipack-demo role-swatches wide
The colour roles as swatches, light and dark side by side, each named by its custom property, with the fonts the style loads.
```

### Two halves

A style sets each base colour as two plain values, and `roles.css` joins them:

```css
[data-ui-style="technical"] {
  --ui-ink--light: #0b2748;
  --ui-ink--dark: #edf3fb;
}
/* roles.css, once for every style, on every host */
--ui-ink: light-dark(var(--ui-ink--light), var(--ui-ink--dark));
```

Parts read the joined role, `--ui-ink`. Sites and styles set the halves. The halves inherit, so a dark
panel in a light page keeps the site's colours, and a deck in another style keeps the page's theme. The
join is repeated on every host because Vite and Next.js rewrite `light-dark()` for older browsers into
variables that settle on the element that declares them.

A joined role can be set too, in plain CSS. It reaches down to the next host, which joins its own
halves again, so set it on each host the site uses.

### Light and dark

A part follows the nearest theme host. With none, it is light.

| Host | Theme |
| --- | --- |
| `.light`, `data-theme="light"`, `data-ui-theme="light"` | Light |
| `.dark`, `data-theme="dark"`, `data-ui-theme="dark"` | Dark |
| `data-ui-theme="system"` | The reader's system setting |

They are equal and they nest. Only `roles.css` sets `color-scheme`; a component never does. On screen the
hosts outrank a page-wide `:root { color-scheme: light dark }`, which some starters ship. In print they
don't, so a print stylesheet can turn a page light.

### Colour

| Role | Means |
| --- | --- |
| `--ui-paper` | The page |
| `--ui-surface` | A card, panel or canvas on the page |
| `--ui-surface-raised` | A part raised off that: a node, a menu, a dialog |
| `--ui-surface-2` | A tint: hover, a table head, a well |
| `--ui-ink`, `-2`, `-3` | Text and strokes at three levels. On all four surfaces, ink-2 holds 7:1 and ink-3 holds 4.5:1 |
| `--ui-ink-disabled` | A control that can't be used, about 3:1. Never text people need to read |
| `--ui-line`, `-soft`, `-solid` | Borders; grid and hairlines; an opaque line where layers would show through |
| `--ui-accent`, `--ui-on-accent` | The one highlighted thing, as type or a solid ground, and text on it |
| `--ui-accent-ink` | The accent as small text. The accent itself, unless a style's accent is too bright to read |
| `--ui-accent-fill`, `--ui-on-accent-fill` | The accent as a filled area: brighter than the text-safe one, and the text on it |
| `--ui-accent-stroke` | The accent as a line or a mark: a drawing's one path, a link's underline, a focus ring. 3:1 on all four surfaces, so it is brighter than the text-safe accent. Never small text |
| `--ui-accent-surface`, `-ink-2`, `-line` | A deck's accent slide: its inner surface, second ink and rule |
| `--ui-flow-request`, `-response`, `-change`, `-error` | What moves in a diagram, always with a shape. `-error` is a failed or declined branch |
| `--ui-data-pos`, `-neg`, `-neg-ink`, `-context` | Signed values, always with a sign or an arrow; the negative as small text; the quiet grey |
| `--ui-data-1` to `-4`, `--ui-on-data-1` to `-4` | Series colours and the label on each |
| `--ui-alert`, `--ui-warn` | A failed state and a warning, as text or a mark |
| `--ui-inv-paper`, `-surface`, `-node`, `-ink`, `-ink-2`, `-line`, `-accent` | The inverse inside a style: a deck's ink slide |
| `--ui-band-fill`, `-ink`, `-ink-2`, `-cta`, `--ui-on-band-cta` | A closing band and its button. Always dark, in the light theme and in the dark one. For a part that flips with the theme, use `--ui-inv-*` |

Flow, signed data, alert and warning colours keep their hue under any brand, because the hue carries
meaning.

### Scales

Every style shares these steps. Use a step, not a number of your own. Space follows `--ui-density`.

<!-- generated:scales -->
| Role | Value |
| --- | --- |
| `--ui-text-1` | `12px` |
| `--ui-text-2` | `14px` |
| `--ui-text-3` | `16px` |
| `--ui-text-4` | `20px` |
| `--ui-text-5` | `28px` |
| `--ui-text-6` | `40px` |
| `--ui-text-7` | `56px` |
| `--ui-text-display` | `clamp(44px, 24px + 5.5vw, 96px)` |
| `--ui-z-raised` | `1` |
| `--ui-z-sticky` | `20` |
| `--ui-z-overlay` | `40` |
| `--ui-z-modal` | `60` |
| `--ui-space-1` | `calc(4px * var(--ui-density))` |
| `--ui-space-2` | `calc(8px * var(--ui-density))` |
| `--ui-space-3` | `calc(12px * var(--ui-density))` |
| `--ui-space-4` | `calc(16px * var(--ui-density))` |
| `--ui-space-5` | `calc(24px * var(--ui-density))` |
| `--ui-space-6` | `calc(40px * var(--ui-density))` |
| `--ui-space-7` | `calc(64px * var(--ui-density))` |
| `--ui-space-8` | `calc(96px * var(--ui-density))` |
<!-- /generated -->

### Type, shape, depth and motion

| Role | Means |
| --- | --- |
| `--ui-font-text`, `-label`, `-display`, `-heading` | The faces: text; labels and code; headlines; small headings such as a figure's title |
| `--ui-slide-font-text`, `-label`, `-display` | The same for slides, where a style wants others |
| `--ui-display-weight`, `-tracking`, `-case` | How a headline is set. The tracking is for about 28px and up |
| `--ui-slide-display-tracking` | Tracking of slide titles |
| `--ui-label-weight`, `-tracking`, `-case` | The one voice of small labels, in figures, section heads and table heads: 500, tracked 0.06em, capitals or none |
| `--ui-measure` | Line length of running text |
| `--ui-radius`, `-sm`, `-xs`, `-pill` | Corners of a container, a control, a mark, a pill |
| `--ui-node-radius` | Corners of a box inside a drawing |
| `--ui-stroke`, `--ui-rule-width` | Line weight in a drawing and in CSS |
| `--ui-density` | Scales the space steps |
| `--ui-shadow-1`, `-2`, `-3` | A card at rest, a card under the pointer, a menu or a dialog. Tinted by the ink; raised parts only |
| `--ui-edge` | A 1px light line inside the top edge, visible in dark. It is one more shadow: `box-shadow: var(--ui-edge), var(--ui-shadow-1)` |
| `--ui-dur-quick`, `-base`, `-slow` | Durations |
| `--ui-ease-settle`, `--ui-ease-travel` | Curves for things that arrive and things that cross |
| `--ui-press` | The transform of a control while it is held down. `none` with reduced motion |

### Ornament and page parts

A layout leaves named places; a style paints them. They never take space or move a box, so a style
changes how a page looks and never where anything sits. Technical's are in
[its spec](../specs/technical.md#ornaments).

```uipack-demo ornament-slots wide
The same markup with its ornament slots painted by Technical: the hero backdrop, the eyebrow marker, the card frame and the primary button.
```

| Role | Painted where |
| --- | --- |
| `--ui-backdrop`, `--ui-backdrop-mask` | Behind the hero |
| `--ui-canvas-pattern` | A figure's canvas |
| `--ui-marker-size`, `-shape`, `-color` | The mark before an eyebrow |
| `--ui-em-style`, `-color`, `-decoration` | The key phrase in a headline |
| `--ui-nav-fill`, `--ui-nav-blur` | A sticky header |
| `--ui-frame-border` | The border of a card or framed window |
| `--ui-card-fill`, `-pad`, `-shadow` | A raised card |
| `--ui-stat-divider` | Between stats |
| `--ui-cta-fill`, `--ui-on-cta`, `--ui-cta-shadow`, `--ui-cta-shadow-hover` | The primary button |
| `--ui-quote-fill`, `-mark`, `-rule` | A quote |
| `--ui-slide-eyebrow-index`, `--ui-slide-eyebrow-accent` | A slide's eyebrow: show the slide number before it (`inline-flex` or `none`); its words in the accent (1) or the second ink (0) |
| `--ui-slide-progress` | One footer segment per slide (`flex` or `none`) |

### Derived roles

`roles.css` works these out, so a style or a brand doesn't set them: the lines (ink, thinned to 26% and
13%), `--ui-accent-surface`, `-ink-2` and `-line`, `--ui-node`, the first three series colours and the
labels on all four, everything under `--ui-inv-*` and `--ui-band-*`, the shadows and the edge, the space
steps, and the button, card, quote, nav and marker colours. `--ui-accent-ink` and `--ui-accent-stroke` are
the accent itself in a half that a style leaves out. A style that needs a different one sets it in its own
block, for both themes.

A component keeps no colours of its own. If it needs one that no role gives, it mixes one from the
roles, so a site that changes the roles changes all of it. There is one named exception:
`--tune-letterbox`, the backdrop of a full-screen deck, which is the style's dark ground taken
nearly to black.

A role keeps its meaning on every site. Whatever hue a spec gives `--ui-accent`, it marks the single
thing that matters. A spec may not add a second accent.

## Brand, Tailwind and shadcn/ui

Four optional stylesheets fill or hand on the same roles. Each starts with the lines to paste.
`uipack/parts/*` holds the same stylesheets without the tokens, for an app where one of the last three has
already brought them.

| Import | What it does |
| --- | --- |
| `uipack/brand.css` | Works out every colour, corner and face from about five inputs. A second brand inside a page goes on an element with `data-ui-brand` |
| `uipack/tailwind.css` | Gives Tailwind v4 the roles as utilities (`bg-surface`, `text-ink-2`, `rounded-ui`, `p-ui-4`) and a `dark:` that follows the theme hosts. The parts follow from `uipack/parts/*` with `layer(components)`, so utilities win over them, and `uipack/parts/brand.css` goes last, without a layer. Import nothing from JavaScript ([the lines](../agents/quickstart.md)) |
| `uipack/shadcn.css` | Gives a shadcn/ui app this look: fills `--background`, `--primary`, `--radius` and the rest from the roles |
| `uipack/inherit-shadcn.css` | The reverse: fills the roles from the app's shadcn/ui variables, so the pack takes the app's look |

Cascade layers, lowest first: `uipack.tokens` (the styles), `uipack.brand`, `uipack.base`
(`uipack/base.css`). Any rule outside a layer beats them.

## Specs and component looks

Diagrams and the 3D ink line art are component looks: a spec picks them in `components:`, and each
is `fixed` or `flex` ([every look](../components/README.md)).

| What | For | Values | Guide |
| --- | --- | --- | --- |
| **Site specs** | One per website: its brand inputs, layouts, voice | The site's CSS, or `src/styles/<id>.css` for a style UiPack ships | [Site registry](../specs/registry.md), [Technical spec](../specs/technical.md) |
| **Blueprint diagrams** (`flex`) | Architecture figures, presets, charts | One grammar; colours, faces and canvas from the site's diagram theme | [Diagram look](../components/diagrams.md) |
| **3D ink line art** (`flex`) | Object scenes | The page's paper, ink and accent | [3D looks](../components/3d.md), [3D object scenes](../objects.md) |

The `uiStyle` prop (`Figure`, `DeckPlayer`, `SlideStarter`) and `data-ui-style` on any element set the
style; the nearest one wins, and with nothing set it is Technical. `uiStyles` in `uipack` registers
the styles with their fonts and the face to preload.

`defineDiagramTheme` colours the figures alone. An accent is enough, with an ink and a paper if you have
them; it works out the rest and keeps strokes at 3:1 and words at 4.5:1:

```ts
const mine = defineDiagramTheme({ name: "mine", accent: "#6d28d9" });
```

### Faces

A spec names three faces (display, text, label) and how the display face is set. The pack's own are
self-hosted, latin-only woff2 in `uipack/fonts/*` (`src/styles/fonts.css`, carried by every entry
stylesheet), each with a metric-matched local fallback, and a browser fetches a face only when the
active style uses it. Preload only the active style's display face (`uiStyles[].preload`). Static
SVG export (`uipack/static`) cannot load web fonts and names the spec's faces before the system
stacks. Mono captions and secondary text stay at 12px or more and 4.5:1 in both themes. Use the
spec's own faces and never add a new one; a different face is a spec change, or the brand inputs
`--ui-font-text`, `--ui-font-label` and `--ui-font-display`. Technical's faces are in [its spec](../specs/technical.md#type).

### Shared finish rules (every style)

- **One accent**, on one thing per unit.
- **Glow means selection.** It is never ambient. The one exception is a drillable node's soft glow
  ([Design direction](../design-direction.md)).
- **Hierarchy by weight and opacity**, not by more hues. Text at 100 / 87 / 66% of one ink.
- **Navigation hues are a spec's choice.** A spec may give each section of a site's navigation a
  hue of its own ([what a spec may set](spec-settings.md), Navigation). It marks place, never text:
  only the section's icon, the current-place marker and the page's breadcrumb chip, always beside
  the section's label, at 3:1 or more as a mark on every ground. Text stays the ink ramp and the
  accent stays the one accent.
- **Contrast** of at least 4.5:1 for small text and 3:1 for large, in both themes.
- **Radius scale**: one container radius per site (example, Technical: 0, square).
- **Shadows belong to raised parts**, and take the ink's hue. A flat panel is told apart by its surface.
- **Texture is optional and quiet**: a grid at 6% ink for the major lines and 3% for the minor, or
  dots at about 13%. One ambient effect per viewport.

## Diagrams

The diagram style card: the [Blueprint look](../components/diagrams.md), whose grammar below is the
same on every site; colours, faces and the canvas ground come from a
[diagram theme](../components/diagrams.md#diagram-themes) (the site's default, optionally one per
page). Every figure, preset, chart and article part follows it. Values are in SVG
user units for a `viewBox` drawn at about its rendered width.

| Element | Rule |
| --- | --- |
| Frame | `Figure` card: IBM Plex Mono eyebrow `FIGURE 01 · TOPIC`, title in the heading face (IBM Plex Sans 20 / 700), one-line caption, legend, Pause / Replay top-right; 1px border at 26% ink, square corners |
| Canvas | Surface fill with the style's canvas pattern (`--ui-canvas-pattern`: Technical's drafting film, 12px minor and 60px major hairlines); no inner frame. The grid lives here and behind the hero only, never as page wallpaper |
| Node | 6px radius inside the drawing (only the frame is square), surface fill, 1 stroke at 70% ink (accent at 100%); label 13 / 600, optional mono sub-label at 75%; optional icon slot |
| Colour jobs | Accent: numbered steps and the one thing. Request cyan: the main flow. Response green: the return path. Violet: async change. Red (`--uipack-token-error`): an error or declined branch |
| Group | Solid: 6px radius, 60% fill, 80% stroke. **Dashed** (an environment, a boundary, an async region): 10px radius, `4 4` dash at 40%; tracked-caps title inside, top-left |
| Lane | Mono uppercase header (11), `2 6` dotted divider at 15% |
| Chip | 24 tall, pill (or 4px "tag"), 10px label; filled chips are a 28% (dark) wash |
| Connector | 1.25 stroke, orthogonal (straight or one bend), **one arrowhead at the end, in the request direction**; `5 4` dash means async; stops 2 short of a border, 4 at the head end |
| Response | The same path ridden backwards by a reversed packet, never a second arrowhead. Two relations between the same boxes are two connectors 16 apart. Fan-in uses `Bus` with a junction dot |
| Packet | The flow's shape (square request, circle response, diamond change) in its colour, 1.5 page-colour outline; only on the claim's flows, one kind per direction |
| Accent | The claim's path only: nodes, connectors and packets share one `flow` id so hover traces it |
| Type floor | 11 CSS px rendered (`Figure minFont`); below that, author a narrow drawing |
| Legend | Shape-coded tokens; prefer writing `async · queue` on the line over a legend entry |

Data charts (`uipack/charts`, consulting charts) use the same node spec: surface fill, 1px edges at
70% ink, square corners, tracked caps labels, dashed groups, square legend swatches, flat bars, no outer
frame.

## Slides

Slides take the spec's roles through the deck tokens and the deck's type scale (example, Technical:
the slide headline is IBM Plex Sans 700, the same face as the page and figure headings). Sizes are
canvas px on the 1920×1080 canvas, so they scale with the slide.

| Text | Size / weight | Face |
| --- | --- | --- |
| Eyebrow | 24 / 600, 0.14em, caps, **accent** | label |
| Cover title | 120, in the style's display weight and slide tracking (Technical: 700, −0.035em) | display |
| Slide headline | 76, the same weight, 0.004em looser | display |
| Lede | 42 | text |
| Body | 32 | text |
| Node label in a slide | 26 | text |
| Label / footer | 22, 0.1em caps, ink-2 | label |
| Hero number | 360, −0.06em | display |
| Consulting floor | Nothing under 20 (about 14px when shown at 1366 wide) | |

- A slide with an embedded figure uses the figure's diagram style unchanged. Don't restyle a
  figure to fit a slide.
- Consulting slides add the data colours above. Emphasis is the default (accent on the one bar
  that matters, a context grey on the rest). Categorical is for stacked bars and unhighlighted lines.
- Dark slides and `ink`-tone cells take the dark value set. A deck never mixes styles between slides.

## Web

A site's spec paints its web pages from `uipack/styles.css` roles and its own HTML/CSS primitives:
its ornament roles decide how the parts are drawn, never where they sit. The hero
shows the product's real output (a filled rota, table or record), never a blank panel: a stepped
product demo rests on its fullest finished screen. Example: Technical draws a web page as an
engineering drawing ([its ornaments](../specs/technical.md#ornaments)).

Every style keeps one accent, 4.5:1 small text in both themes and reduced motion. A figure on a web
page takes the page's text and label faces, frame and radius, and its flows stay in the style's
palette.

## Motion

Motion feel is part of the style, so it lives in tokens:

| Token | Value | Use |
| --- | --- | --- |
| hover | 120–160ms `ease` | colour, border, fill, opacity |
| quick | 160ms | outgoing slide, reduced-motion fade |
| base | 320ms | blocks settling |
| slow | 560ms | large moves; a whole slide that pushes, opens (shutter, blinds) or rises |
| morph | 760ms | shared elements travelling; a whole slide turning (flip, cube) |
| zoom | 1150ms | camera into a part |
| pan | 860ms | bento camera |
| count | 1200ms, ease-out-quint | a number counting up to its value (`CountUp`) |
| reveal | 560ms a letter, 0.32em rise from 6px blur, staggered so the last starts by 480ms | a headline's letters rising in (`LetterReveal`) |
| entrance | about 600ms, ease-out-quint, 6px rise from 2px blur, staggered 0–240ms by position | figures scrolling in |
| settle curve | `cubic-bezier(0.2, 0.7, 0.2, 1)` | anything that arrives |
| travel curve | `cubic-bezier(0.55, 0, 0.15, 1)` | anything that crosses the screen |
| nudge | 2–3px | arrows on hover |

Hover changes stroke, fill and opacity only, never layout. A 3D style may add physical motion
(springs, exponential follow), but its UI controls still use these timings.

## 3D

Every 3D object is drawn in one style, ink line art, refined over time rather than branching into multiple looks. The scene's subject and its camera stops are writing and layout; the drawing
is the style.

| Look | Character |
| --- | --- |
| Ink line art | One physical object per subject floating on the page: unlit faces in the page's paper, a constant 2px ink silhouette and 1px creases, one accent part; light lines on a slightly lifted ground in dark |

Shared 3D rules: the scene's colours are the page's roles (`paper`, `ink`, `accent`; a part's
`inkRole` picks among paper, shade, dark and accent, [src/objects/LOOK.md](../../src/objects/LOOK.md));
one accent part per subject; flows keep their shapes and colours; labels are crisp HTML in label
type, never textured text; no photographic textures; desktops paint at 60fps at most and phones at
30; reduced motion shows an authored still pose.

## Where the code stands

1. `src/styles/roles.css` declares the layers, the theme hosts, the scales and the derived roles. Each
   style is one value set. Every entry's stylesheet in `dist/` brings `uipack/styles.css`, the role layer,
   with it, so one import is enough.
2. Every entry aliases its private names to roles (`--deck-fg: var(--ui-ink)`).
3. `Figure`, `DeckPlayer` and `SlideStarter` take `uiStyle`, and any element can set `data-ui-style`.
4. A new style is one value set in `src/styles/` plus a `uiStyles` entry
   ([how](../specs/README.md#building-a-style-from-a-spec)). It adds a component only when it adds a part.
5. `src/styles/technical-values.ts` repeats Technical's colours for output that can't read CSS, such as a
   static SVG. A test keeps the two the same.

Known gap: figures and slides do not read the hero's backdrop or the marker roles.
