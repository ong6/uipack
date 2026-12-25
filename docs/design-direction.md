# Design direction

What UiPack's own look is trying to be, and the finish every new part ships with. For anyone changing a part,
a figure or the pack's default style. To use the pack, read the [quickstart](agents/quickstart.md).

## The look

Technical is an engineering drawing. An ordinary app should look clearly better after a few CSS imports and
five settings, and still not look like every other app.

- **Paper and ink.** Cool white paper and Prussian ink in light; the same drawing in navy, the way a
  blueprint is, in dark. Three surface steps you can tell apart.
- **One amber accent.** It marks the thing that matters most.
- **Type does the shouting.** IBM Plex Sans 700, large and tight, for headlines. IBM Plex Mono for labels,
  readings and code.
- **Mostly flat.** Hairlines and space separate things. A soft shadow in the ink's own tint appears only under
  something raised.
- **The grid is faint** and stays behind openings and drawings. It is never wallpaper.
- **The dimension line** opens a main section.

The values are in the [Technical spec](specs/technical.md), and what each role means is in the
[style contract](system/style.md). Other brands change the values through [inputs](theming.md#inputs); the finish
below holds whatever the brand.

## Colour jobs in a drawing

They are fixed, so a reader learns them once. Shape repeats each one.

| Kind | Shape | Role |
| --- | --- | --- |
| Request, the main flow | Square | `--ui-flow-request` |
| Response, the return path | Circle | `--ui-flow-response` |
| Change | Diamond | `--ui-flow-change` |
| Error or a declined branch | A cross where it stops | `--ui-flow-error` |

The accent marks the one highlighted path. Data colours are separate: `--ui-data-pos` and `--ui-data-neg` are for
signed numbers and always come with a sign or an arrow.

## Selecting

Click or tap a part to select it. Enter and Space do the same. A drawing is one Tab stop, and the arrow keys move
between its parts. Selecting another part replaces the selection. Selecting it again, Escape, or the empty canvas
clears it.

A selection must reveal something: a short `hint` beside the part, or its flow highlighted. A part with neither is
not a button. A node with an `href` is a link and behaves like one. Lines, lane headings and moving tokens are
never controls.

Glow means selected, and never carries that alone.

## Interaction polish: the standard for every new part, figure and page

- **Answer the pointer.** Anything that names a flow, a file or a row responds to hover with stroke, fill or
  opacity. Never with layout, and never with a glow. Light what tells the parts apart: when lighting a flow would light the
  whole figure, light the box and its own connectors instead.
- **One timing.** 120 to 160ms for colour and opacity, `--ui-ease-settle` for things that arrive. Hover sits inside
  `@media (hover: hover)`, and transitions inside `@media (prefers-reduced-motion: no-preference)`.
- **Press is felt.** Buttons use `--ui-press`.
- **Move only while watched.** Packets stop while their drawing is off screen or the tab is hidden.
- **Quiet frame.** Controls are small icon buttons with names, and the legend sits under the drawing it explains.
- **Case belongs to the style.** Write labels in normal case; `--ui-label-case` sets the small mono ones.
- **Draw first, animate second.** A figure is complete from the first frame. If it starts below the fold it washes
  in once, in under a second, unless more than 25% of it is already in view when it is first seen. Nothing waits hidden for an observer, so a screenshot or a fast scroll always
  finds it whole. `<html data-uipack-entrance="off">` turns the entrance off. HTML charts and article parts only move:
  a layer stack's bands, note cards, sorters and step sliders rise 8px into place, and nothing fades. Chart rows have no
  entrance.
- **Cards in a row** share a height, with their actions on one line.
- **One response for each interaction.** Nothing suggests a click where there is none.

## On a phone

A figure has an authored narrow drawing. A dense one without it keeps a readable width and scrolls in its frame.
Opening a canvas gives the wide drawing with zoom and scroll. Check overflow, label size, clipping, focus and
reduced motion at 390.

## Canvas and presentation

A canvas is for inspecting: a native modal dialog that holds focus, closes with Escape and returns focus to the
button that opened it. Presenting is a separate, full-window view. Free 3D orbit is not supported; 3D zoom follows
the authored camera.

## Before a change is done

Look at it in a browser, light and dark, at 1440 and 390. Try it with a keyboard, by touch and with reduced
motion. Report what you tested apart from what you think of it.
