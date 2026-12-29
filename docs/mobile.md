# Mobile parts

`uipack/mobile` has the parts of a phone app made of web screens: the frame, bars, rows, choices, sheets and
messages. They follow the [mobile style guide](system/mobile.md). To build an app, start from
[the recipe](recipes/phone-app.md) and `templates/phone.tsx`.

They are for an app somebody holds. A website uses [page parts](ui.md), on a phone as well.

```css
/* In a native shell. No font files; add your own @font-face. */
@import "uipack/tokens.css";
@import "uipack/parts/base.css";
@import "uipack/parts/mobile.css";
@import "uipack/parts/brand.css"; /* last */
```

On the web, `uipack/base.css`, `uipack/mobile.css` and `uipack/brand.css` do the same and bring UiPack's fonts.
`base.css` is needed: it draws the buttons, fields and switches inside the parts.

```tsx
import { ActionDock, AppBar, List, MobileApp, Row } from "uipack/mobile";

<MobileApp>
  <AppBar title="Today" actions={[{ label: "Settings", icon: <svg className="uipack-mobile-icon">…</svg>, onClick: openSettings }]} />
  <main className="uipack-mobile-page">
    <List label="To water">
      <Row title="Basil" note="Kitchen" value="Today" href="#/plants/basil" />
    </List>
    <ActionDock>
      <button className="uipack-btn uipack-btn--primary">Add a plant</button>
    </ActionDock>
  </main>
</MobileApp>;
```

All of them render on the server. Everything goes inside one `MobileApp`.

## The frame

| Part | Props | What it does |
| --- | --- | --- |
| `MobileApp` | `onGround?`, `className?` | The root: 48px controls, safe areas, the text size, messages. `onGround({ top, bottom })` hears, as `#rrggbb`, which colours meet the phone's bars ([why](system/mobile.md#3-the-phones-bars)). It keeps `<meta name="theme-color">` in step |
| `AppBar` | `title`, `onBack?`, `backLabel?`, `actions?`, `titleRef?` | The top bar, with the page's `h1`. `actions` are `{ label, icon, onClick }`, two at most. Focus `titleRef` when the page changes |
| `ActionDock` | `children`, `row?` | The bar at the bottom that holds the main action. The last thing in the page. `row` puts two buttons side by side while their words fit |
| `TabBar` | `items`, `current`, `label?` | Three to five places: `{ id, label, icon, href }`. After the page, not in it |

## Pages

```tsx
const { at, move, titleRef, go, back } = usePages({ tabs: ["", "plants", "settings"] });
```

The page on screen comes from the address after `#/`, so links, Back and a restart work. `at` is that address, `""` at
home. `usePages` returns to where a page was scrolled, focuses `titleRef` on a new page, and takes a message away when
the reader goes on (not when they go back, so Undo stays). Call it once, at the root.

- `go("plants/basil")` opens a page, and a link with `href="#/plants/basil"` does the same. When that page is already behind this
  one, both go back to it. `go(to, true)` replaces the one on screen.
- `back("plants")` goes back, or to that address when the app was opened right here. The address changes a moment later,
  so a page that deletes its own thing does it in the second argument: `back("plants", () => remove(plant))`.
- An address with spaces or accents comes back in `at` as you gave it. Keep `/`, `?`, `#` and `%` out of an
  id that goes into one.
- `move` is for `data-move` on the page. The addresses in `tabs` swap, and Back from any
  of them leads home. Write that array outside the component.

An app with a router of its own keeps it, and does these things there.

Classes: `uipack-mobile-page` on the `<main>`. Give it a new `key` for each page and `data-move="in"`, `"back"` or
`"swap"`, and it moves in once. The parts bring their own arrows and signs; the icons of your actions and tabs you draw, or take from a set:
`uipack-mobile-icon` sizes and strokes a 24-unit outline `<svg>`. On a button,
`uipack-btn--danger` is for what deletes and `uipack-btn--wide` fills the width.

## Rows

`List` holds them, or any `<li>` of your own. `title` puts a heading above a group. Each has `title`, `note?` (a second line) and `lead?` (a picture before
the words).

| Part | Props besides those | Sign at its end |
| --- | --- | --- |
| `Row` | `value?`, and one of `href`, `onOpen` (a page or a sheet), `onAct` (here and now), or none for plain text; `danger?`, `disabled?` | A chevron for the first two |
| `PickRow` | `value`, `options` as `[id, words]`, `onChange` | Two carets. Opens the phone's own list |
| `SwitchRow` | `checked`, `onChange`; or `name` and `defaultChecked` in a form | The switch |
| `StepRow` | `label`, `value`, `min`, `max`, `step?`, `onChange`; `fewer?`, `more?` name its buttons | Minus, the number, plus |

A long value goes under the words when both don't fit. A time is a row of your own: `<li><label className="uipack-row">At <input
type="time" /></label></li>`. A number that can be far from where it starts is a field with `inputMode="numeric"`, not a `StepRow`.

`<Answer note="Boston fern is 2 days late">2 to water</Answer>` is what the page has to say, first and largest.

## Choice

```tsx
<Choice label="Light" showLabel value={light} options={[["shade", "Shade"], ["sun", "Full sun"]]} onPick={setLight} />
```

One of two to four, all in view. The parts are equal and never narrower than their words, so at 200% text they stack
instead of being cut. They are native radio buttons. `value={null}` chooses nothing. `onPick` also hears a tap on the
option that is already chosen, so a guess can be confirmed.

## Bottom sheet

```tsx
{editing && (
  <BottomSheet title="Edit Basil" unsaved="auto" onClose={() => setEditing(false)}>
    <form>…</form>
  </BottomSheet>
)}
```

Render it to open it. `onClose` is called by X, Escape, a tap outside and a pull on the header; stop rendering it there.

- `unsaved` asks "Discard your changes?" first. Pass `true` while there is something to lose, or `"auto"` for a plain
  form: it notices the first thing typed or chosen in a field. A `StepRow` is not a field, nor is a value your own code
  sets, so compute it there. `askText`
  changes the words, `closeLabel` the X's name. Back or Escape at that question means "keep editing".
- `closeSheet()` closes the one on top the same way and says whether there was one. Call it for the phone's Back
  ([how](recipes/phone-app.md#back)).
- What is wrong with a form stands above its button, in words, in an element with `role="alert"`. Then focus the field.
- It is a modal `<dialog>`. Focus starts at the title, stays inside, and returns to where it was
  (Safari gives a tapped button no focus, so there it has nowhere to return to). It stays above the
  on-screen keyboard.

`uipack-dialog` is the centred box of a website. Use this one in an app.

## Messages

```ts
import { hideToast, showToast } from "uipack/mobile";

showToast("Basil watered", { label: "Undo", onClick: undo });
```

They work from anywhere, not only in a component. One shows at a time, above the foot, or inside the open sheet. It
stays five seconds, or ten with an action, and longer while it is touched or focused. `hideToast()` takes it away; `usePages`
does that when the reader opens another page. A page that must keep a message shows it in the page.

## Properties

Set on `.uipack-mobile`, for an app's own look:

| Property | Default | |
| --- | --- | --- |
| `--uipack-gutter` | 20px | The page's margin |
| `--uipack-bar-height` | 56px | The top bar |
| `--uipack-mobile-width` | 640px | The widest it gets |
| `--uipack-dock-ground`, `-ink`, `-line` | Paper, ink, the line | The action bar, for an app that gives it a colour |
| `--uipack-bleed` | 100vmax | How far the bars at the bottom go beyond the app on a wide screen. `0px` inside a frame |
| `--uipack-chosen`, `--uipack-on-chosen` | Ink, paper | A chosen option |

And read in your own CSS: `--uipack-inset-top`, `-bottom`, `-left`, `-right` (the safe areas), `--uipack-text-scale`
(the reader's text size, 1 to 2), `--uipack-display-scale` and `--uipack-icon-scale`
([what they are for](system/mobile.md#6-type-and-text-at-200)), `--uipack-foot` (the height of the bar at the bottom).

## Limits

Android WebView 119 or Safari 17 and newer. Not in it: swipe actions on a row, pull to refresh, a date picker of its own
(use the phone's: `<input type="date">`), and landscape layouts beyond the same column.
