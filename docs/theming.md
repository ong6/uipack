# Theming

How to give UiPack a brand, how light and dark work, and how it fits beside Tailwind, shadcn/ui or a
look the host already has. The short version is in the [quickstart](agents/quickstart.md).

Three words are used throughout:

- An **input** is a value you set: your brand colour, your font.
- A **role** is a named job, such as `--ui-accent` or `--ui-ink-2`. Parts read only roles.
- A **style** is a full set of role values. The pack ships two: Technical, the default, and
  [Motion](specs/motion.md), for talk decks.

## Inputs

Import `uipack/brand.css` after the pack's other stylesheets, then set the inputs below it.

```css
:root {
  --ui-brand: #1f6f5c;
  --ui-neutral: #1c2b28;
  --ui-radius-base: 6px;
  --ui-font-text: "Figtree", system-ui, sans-serif;
  --ui-font-label: "JetBrains Mono", ui-monospace, monospace;
}
```

| Input | Sets |
| --- | --- |
| `--ui-brand` | The one accent. The text-safe accent, the brighter accent fill, focus rings and highlighted data come from it |
| `--ui-neutral` | The ink, and the hue of every ground, surface, line and grey |
| `--ui-radius-base` | Every corner. `0` is square |
| `--ui-font-text` | Body text and controls, and headlines unless you set a display face |
| `--ui-font-label` | Labels, code, figures' captions and metadata |
| `--ui-font-display` (optional) | Headlines |
| `--ui-tint` (optional) | How much of the neutral's hue the surfaces carry: 0 to 1.5, default 1. 0 is plain grey |
| `--ui-density` (optional) | Scales the space steps. Default 1 |

`brand.css` keeps small text at 4.5:1 or more, so a very light or very dark brand colour is moved for
text and stays almost as it is in `--ui-accent-fill`. Look at both before you decide the colour is wrong.

**One plain colour for each input, never `light-dark()`.** `brand.css` works out the night by itself. In your own CSS
too, never write `oklch(from var(--x) …)` where `--x` is a `light-dark()` pair: Chrome 124 on Android closes the page.
`color-mix()` of a pair is safe, and so is a pair of two worked-out colours.

For a second brand inside a page, put `data-ui-brand` on its element and set the inputs there. `brand.css` needs
Chrome 119, Safari 18 or Firefox 128; an older browser shows Technical's colours with your corners and faces.

Without `brand.css` the page has Technical's own look. Use that for work that should look like UiPack.

**Fonts.** The pack serves only its own faces (`uipack/fonts/*`). Load yours the usual way, for example
with `next/font` or an `@font-face`, and name it in the input. Give each a fallback of similar width.

## Roles

Set a colour directly when one derived value is wrong for you. Each base colour has a light half and a dark
half. Set both on `:root`. An ordinary rule in your CSS wins, since the pack's values sit in a cascade layer:

```css
:root {
  --ui-surface-2--light: #eef2ee;
  --ui-surface-2--dark: #22302c;
}
```

**Set the halves, not the joined role.** Every theme host joins the two halves again, so they reach the whole
page. A value given to `--ui-surface-2` itself on `:root` stops at the first `.dark` section inside.

Some roles have no halves. A line or a shadow is worked out from the others on each host, so set the role on
every theme host you use. A radius, a face or a duration has one value: set it on `:root`.

Two families have one member for each job:

- **Text.** `--ui-ink`, `--ui-ink-2` and `--ui-ink-3` are three levels, all readable on every surface.
  `--ui-ink-disabled` is fainter, for disabled controls only. Never use it for text people need to read.
- **Accent.** `--ui-accent-ink` for small text, `--ui-accent-stroke` for lines and marks, and `--ui-accent-fill` with
  `--ui-on-accent-fill` for filled areas.

The roles you are most likely to read are listed in the [quickstart](agents/quickstart.md#5-the-parts).
The full contract, with what each role means, is in [the style contract](system/style.md).

Two kinds of colour have their own names, because they carry meaning and should not follow the brand
by accident:

- `--ui-flow-*` colours what moves in a diagram: request, response, change, error. Set them through a
  [diagram theme](components/diagrams.md#diagram-themes), which covers live figures, static exports
  and dark mode together. A site that has no theme and wants only a different hue may set the role's two
  halves on `:root`, once, for the whole site. Never on a single figure.
- `--ui-data-*` colours charts. `--ui-data-pos` and `--ui-data-neg` are for signed numbers.

## Scales

Every style has these. Use a step from the scale, not a number of your own.

| Scale | Steps |
| --- | --- |
| Type | `--ui-text-1` 12px, `-2` 14px, `-3` 16px, `-4` 20px, `-5` 28px, `-6` 40px, `-7` 56px, and `--ui-text-display`, which grows with the window to about 96px |
| Space | `--ui-space-1` to `-8`: 4, 8, 12, 16, 24, 40, 64, 96px, times `--ui-density` |
| Depth | `--ui-shadow-1` a card at rest, `-2` a card under the pointer, `-3` a menu or dialog; `--ui-edge`, a 1px inner highlight that shows in dark |
| Layers | `--ui-z-raised` 1, `--ui-z-sticky` 20, `--ui-z-overlay` 40, `--ui-z-modal` 60 |
| Corners | `--ui-radius`, `-sm`, `-xs`, `-pill`, and `--ui-node-radius` for boxes in a diagram |
| Motion | `--ui-dur-quick`, `-base`, `-slow`; `--ui-ease-settle` for things that arrive, `--ui-ease-travel` for things that cross; `--ui-press`, the pressed transform |

## Light and dark

The pack never picks a theme. A part follows the nearest **theme host** around it. With none, it is
light.

| Host | Theme |
| --- | --- |
| `.light`, `data-theme="light"`, `data-ui-theme="light"` | Light |
| `.dark`, `data-theme="dark"`, `data-ui-theme="dark"` | Dark |
| `data-ui-theme="system"` | Whatever the reader's system is set to |

They are equal, and they nest: a dark band inside a light page is `<section class="dark">`. Use the one
your app already has.

An app that offers day, night and "same as the phone" writes `light`, `dark` or `system` to `data-ui-theme` alone.
`data-theme` has no word for the third.

`themeScript()` and `ThemeToggle` from `uipack/ui` set both `data-theme` and `.dark`/`.light` on `<html>`, before
the first paint and when the reader chooses. The [quickstart](agents/quickstart.md#3-dark-mode) shows both in Next.js
and Vite. Until the reader chooses, the page follows their system, keeping both attributes in step on OS changes too. `useTheme()` gives the theme to code that needs it, such as a
canvas or a map; for colours use roles, which are right from the first frame.

Three things to know:

- **`theme` props are for exceptions.** Leave them out and a part follows the page. Pass
  `theme="dark"` only to hold one part in a theme, such as a preview.
- **Declare your own `light-dark()` variables on each theme host you use.** Vite and Next.js rewrite them into
  variables that settle where they are declared, so one set only on `:root` keeps the root's theme inside a
  nested `.dark` section. The pack's own colours avoid this with [their halves](#roles).
- **Match the browser's bar.** Pass `ground: { light, dark }`, your two page colours, to `themeScript` and
  `ThemeToggle`. They keep every `<meta name="theme-color">` in step.

## Tailwind

Tailwind v4 takes every UiPack stylesheet in your main CSS file. The lines to paste are in the
[quickstart](agents/quickstart.md#with-tailwind-v4). What each one does:

- **`uipack/tailwind.css`** goes after `tailwindcss`. It brings the variables and fonts, and gives the roles to
  Tailwind as utilities.
- **`uipack/parts/*`** are the same stylesheets without those variables and fonts, which would otherwise be repeated in
  each. They take `layer(components)`, so utilities win and `p-8` on a UiPack part does what it says. Import none
  from JavaScript: there a stylesheet is outside every layer and beats your utilities.
- **`uipack/parts/brand.css`** goes last and takes no layer.

| For | Utilities |
| --- | --- |
| Colour | The role's name: `bg-surface`, `text-ink-2`, `border-line`, `bg-accent-fill`, `text-on-accent-fill` |
| Type | `text-ui-1` to `text-ui-7`, `text-ui-display`; `font-sans`, `font-mono`, `font-display` |
| Space | `p-ui-4`, `gap-ui-5`, `mt-ui-7`: the steps 1 to 8 |
| Shape and depth | `rounded-ui`, `rounded-ui-sm`, `-xs`, `-pill`; `shadow-ui-1` to `shadow-ui-3` |
| Motion | `ease-settle`, `ease-travel` |

`dark:` follows the [theme hosts](#light-and-dark). An `@custom-variant dark` of your own, later in the file,
replaces it.

## shadcn/ui

Pick a direction. Importing both makes a loop, since each reads what the other writes. Either one replaces the
`uipack/tailwind.css` line in the [same block](agents/quickstart.md#with-tailwind-v4).

| You want | Import | Result |
| --- | --- | --- |
| The app to look like UiPack or your brand inputs | `uipack/shadcn.css` | Fills shadcn's variables (`--background`, `--primary`, `--border` and the rest) from the roles |
| UiPack's parts to look like the app | `uipack/inherit-shadcn.css` | Fills the roles from the app's existing shadcn variables, light and dark |

Adding figures or charts to a finished shadcn app is nearly always the second.

**With `uipack/shadcn.css`:** it brings `uipack/tailwind.css` with it. Keep the brand line for your own colours. Your
`:root` and `.dark` blocks can stay; keep your `@theme inline` block.

**With `uipack/inherit-shadcn.css`:** leave out `uipack/tailwind.css` and the brand line. The app's own colours
and faces are the source here. It needs shadcn's variables as whole colours
(`oklch(…)` or `#hex`), not the older bare `0 0% 100%`. Faces come from `--font-sans` and `--font-mono`, or
from Geist's variables. If yours have other names, set `--ui-font-text` and `--ui-font-label`.

**Dark mode with shadcn/ui:** `themeScript()` and `ThemeToggle` from `uipack/ui` keep both `data-theme` and
`.dark`/`.light` in step on `<html>` out of the box (including live OS preference changes before a choice is
stored), so shadcn's `.dark` variables and Tailwind's `dark:` utilities follow without extra glue.

## A host with its own look

Do not restyle a site to fit the pack. Bring the pack to the site:

1. **shadcn variables?** Use `uipack/inherit-shadcn.css` ([how](#shadcnui)) and stop.
2. **Its own CSS variables?** Point the inputs at them: `--ui-brand: var(--color-primary)`, and the same
   for the ink, radius and faces. Import `brand.css`. If the site has exact surfaces that must match,
   set the two halves of those roles: `--ui-paper--light` and `--ui-paper--dark`, and the same for
   `--ui-surface`. If the site has one variable that changes with its theme, set `--ui-paper: var(--page)`
   instead, on `:root` and on every theme host inside it.
3. **Leave out `uipack/base.css`** unless you want plain HTML restyled. Its rules are weak on purpose, so any host rule
   beats them, but unstyled elements would change.
4. **Its own dark switch?** If it sets `.dark`, `.light` or `data-theme`, keep it and leave out `ThemeToggle`. If it uses
   another name, set `data-ui-theme` next to it.
5. **Take only what you need.** One figure needs `uipack/theme.css`, `uipack/brand.css` and your inputs, nothing else.

## Where the CSS sits

Tokens, the brand and `base.css` are in cascade layers (`uipack.tokens`, `uipack.brand`, `uipack.base`). Any rule
of yours that is not in a layer beats them, with no `!important`.

**Component CSS is not in a layer.** `theme.css`, `ui.css`, `charts.css` and the others are ordinary
rules scoped to their own class, so that a host's element reset cannot flatten them. To change how a
part looks, set a role on it or on something around it:

```css
.report .uipack-series {
  --ui-data-1: var(--ui-ink);
}
```

If you must override a declaration, match the part's own class and load your stylesheet after it. The
exception is a [Tailwind](#tailwind) site, which puts component CSS in Tailwind's `components` layer itself.

**Import them together, in one stylesheet of yours.** Each one works alone and brings the variables and fonts it
needs. Vite includes those once when the imports share a stylesheet, and once for every import made from
JavaScript. A new app's starter rules are in no layer and would beat `base.css`, so
[delete them first](agents/quickstart.md#1-install-and-import).

## When a new style is worth it

Inputs cover a brand. A new style, with its own value for every role, is for a look the inputs cannot
reach and that UiPack itself must render, such as a second deck style. It is a change to UiPack:
[building a style from a spec](specs/README.md#building-a-style-from-a-spec).
