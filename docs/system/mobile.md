# Mobile style guide

How a phone app made of web screens looks and behaves in UiPack: in a native shell such as Capacitor, or opened from
the home screen. Read it before you design or change one. The parts that already follow it are in
[mobile parts](../mobile.md), the steps in [the recipe](../recipes/phone-app.md), and a whole app to copy in
`templates/phone.tsx`.

It is for apps people hold. A website on a phone keeps the [layout floors](layout/README.md#floors-what-holds-on-every-site).
It does not cover Swift or Kotlin screens.

Where a rule has a number, the app's `STYLE.md` may ask for more, never for less.

## 1. Start from the hand

The reader is standing, has one hand free and gives the screen two seconds.

| Do | Number | Why |
| --- | --- | --- |
| One answer on each page, first and largest | About 40 words on the first view, names and numbers aside | It is read in a glance or not at all |
| One main action, in the bar at the bottom | One filled button per view, 56px high | The thumb rests there. Two filled buttons are a question |
| The one thing done every day has a button on its row | One button on a row: filled while it is due, outlined before that, pale with a tick once it is done | Three plants are three taps, not three pages. What is left to do stands out by itself |
| Rare actions behind one menu at the top | Two icons at most in the top bar | The top corners are the hardest place to reach |
| Cut what explains the interface | No caption about how a screen works | If it needs one, change the screen |

Check it: look at the page for two seconds, then say what it told you and what you would press.

## 2. The frame

```text
┌──────────────────────────┐  the phone's bar: the page's own ground behind it
│ ←  Title               ⋮ │  AppBar, 56px, stays
├──────────────────────────┤
│ The answer               │  the page, 20px at each side
│ Row                    › │  rows from edge to edge, hairlines between
│ Row                    › │
├──────────────────────────┤
│ [     Main action      ] │  ActionDock, stays, or TabBar on a top-level page
└──────────────────────────┘  the phone's bar again: the ground of what is above it
```

- **One foot.** A page has an `ActionDock`, a `TabBar` or neither. Never both. Is there one thing the app is opened to do, such
  as record or start? Then home has the dock, and the other places are rows or behind the icon at the top. On a page with
  tabs the main action is a full-width button right under the answer.
- **The page scrolls, not a box in it.** The document itself is the scroller, so the phone's own gestures work.
- **At most 640px wide,** centred, on a tablet or a phone on its side.
- **On its side,** a phone is about 360px high. The bars stay; a picture takes at most half of the height.

**Space tells what belongs together.** Four steps are enough, and the same ones on every page:

| Between | Space |
| --- | --- |
| The answer and the line that explains it | 8 to 12px |
| The answer and its evidence, or two buttons of one question | 16px, buttons 8px |
| One group and the next, with a heading or without | 24px |
| Rows of one list | None: a hairline |

**The answer is 28 to 40px,** a single number up to 60px. Body text is 16 or 17px, so nothing between 23 and 28px: two sizes
that are almost the same look like a mistake.

### Three pages, and what goes wrong on them

```text
 A LIST, WEAK                  A LIST, GOOD
 ┌────────────────────────┐    ┌────────────────────────┐
 │ Plants              ⚙ ⋮│    │ Today                ☰ │
 │ Tap a plant for details│    │ 2 to water             │  the answer, 40px
 │ Boston fern            │    │ Boston fern is 2 days… │  why, 16px
 │ Status: overdue (2d)   │    ├────────────────────────┤
 │ [Water] [Edit] [Delete]│    │ ▒ Boston fern      (◌) │  a tap waters it, the rest
 │ Basil                  │    │ ▒ Basil            (◌) │  of the row opens it
 │ [Water] [Edit] [Delete]│    ├────────────────────────┤
 └────────────────────────┘    │ Today  Plants  Settings│
                               └────────────────────────┘
 Six buttons and a caption     The page answers before it is touched.
 before any answer.            What is done every day is one tap. The rest is on the plant's page.
```

```text
 ONE THING, WEAK               ONE THING, GOOD
 ┌────────────────────────┐    ┌────────────────────────┐
 │ ← Tuesday              │    │ ← Tuesday            ⋮ │
 │ Distance      8.2 km   │    │ Your fastest 5 km      │  the answer
 │ Time          44:10    │    │ 1:12 quicker than May  │
 │ Pace          5:23     │    │ ╱╲___╱╲__  ← here      │  the evidence, one mark on it
 │ Heart rate    151      │    ├────────────────────────┤
 │ Climb         64 m     │    │ 8.2 km · 44:10         │  the rest, small
 │ (chart, 8 colours)     │    │ [      Run it again   ]│
 └────────────────────────┘    └────────────────────────┘
 Every number, no answer.      One finding, one picture that proves it.
```

**A picture is evidence, not decoration.** Use one when it proves the answer: a photo, a map, a chart, a drawing on a frame of
video. Put it directly under the answer, from edge to edge. Mark the one thing to look at, and at most three more. Name each
mark in one or two short words beside it. If the page still needs a paragraph, the picture is of the wrong thing.

**In a row a small picture helps to find the thing.** Each has its own shape, readable at 48px. A screen reader skips it.

```text
 A FORM, WEAK                  A FORM, GOOD
 │ Name      [Basil     ] │    │ Name                   │
 │ Days      [ 2 ]        │    │ [Basil               ] │
 │ [Delete]  [Save]       │    │ Days between     − 2 + │
                               │ [        Save        ] │
                               │                        │
                               │ Delete this plant      │  last, apart, in words
 Delete and Save side by       Labels above, so nothing is squeezed at 320px.
 side, under one thumb.
```

**A chart on a phone** has one line, 180 to 240px high, from edge to edge. The goal is a straight line with its name on it.
Label the first and the last value and nothing between them. Space the points by their dates. Draw it as an SVG of your
own from the roles; [`SeriesChart`](../charts.md#serieschart) is for a page people sit in front of.

**Not in the hand,** but on a stand, a wall or a bench: what must be read from there is about 48px for each metre, so the
limit above does not hold, and nothing else is on that page. Keep the screen awake while it runs (`navigator.wakeLock`).

## 3. The phone's bars

The app draws from edge to edge. Its ground continues behind the status bar and behind the home indicator.

- `viewport-fit=cover` in the viewport tag, or the page stops short and leaves two strips.
- Space for the bars comes from `--uipack-inset-top` and `--uipack-inset-bottom`. The parts use them already. Your own
  sticky or full-height element has to add them itself.
- **Before Android WebView 140 the page cannot reach the bars.** Capacitor then pads it, reports insets of zero and
  shows the window's colour in the strips. Give the shell the colours from `onGround`, and set its window colour to
  the page's ground, exactly ([how](../recipes/phone-app.md#the-phones-bars)).
- Dark icons on a light ground and the reverse: set the bars' style with the app's theme, not the phone's.

Check it: no strip of another colour above or below any page, with a sheet open and closed, by day and by night.

## 4. Where am I, and Back

| Structure | Use it when | How it moves |
| --- | --- | --- |
| One home, pages below it | The app is about one kind of thing | A page comes in from the right and Back returns it, 200ms |
| Tabs | Three to five places of equal weight | Places swap with a 120ms fade. Tabs show on those pages only |
| A bottom sheet | A short task about the page behind it, done in under a minute | Up from the bottom, 220ms |
| A page | Anything longer, or with something to open inside it | As above |

- **Back from any tab leads to the first one,** then out of the app. It never walks through the tabs that were opened.
- **A link up is Back.** To a page that is already behind this one the app goes back; it does not open it a second time.
- **Back does one thing at a time:** it closes a sheet, else it goes one page up, else it leaves the app. The phone's
  button, the edge swipe and the arrow do the same.
- [`usePages`](../mobile.md#pages) does the two points above and the five below.
- **Every page has an address,** so Back, a notification and a restart all find it.
- **Going back returns to the same place on the page.** Going forward starts at the top.
- **A new page takes the focus to its title,** so a screen reader starts there.
- Opened from outside, a deep page's Back goes to the page above it.
- The next item of a series replaces the page, so Back leaves the series in one step.

## 5. Sheets

- X, Back, a tap outside and a pull on the header all close it. With something unsaved in it they ask first.
- The title takes the focus when it opens, not the X: a ring round the X looks like the thing to press.
- At least 24px of the page stays in view above it.
- One level. A step that needs a second sheet replaces the first, or is a page.
- What is behind the sheet is dimmed by half. `::backdrop` inherits no variables before Chrome 122 and Safari 17.4: give a
  scrim of your own a plain colour, or `var(--role, black)`.
- The keyboard never covers the field or the button. Put the button after the last field, not in a bar.
- A menu is a sheet of rows: what corrects things first, what deletes last and apart.

## 6. Type, and text at 200%

- **Body is 16px or 17px,** the second line of a row 14px or 15px, and nothing people need is below 12px. Fields are
  16px at least, or iOS zooms in.
- **Few steps.** A page uses three or four sizes, and one of them is large.
- **Weight does the work of grey.** In sun, light grey text is gone. `--ui-ink-2` is the lightest text a phone app needs.
- **Text grows to 200% and nothing is cut.** Names wrap; they never end in "Pla…" where somebody has to choose
  between them. Only the top bar's title may be shortened,
  and only after two lines.

**Text size on Android changes `font-size` and nothing else.** Not `em`, not `rem`, not an icon, not a width. So:

- A box around words gets its width from the words: `min-width: fit-content` and `flex-wrap`, never `13em`.
- Large type grows less, because it is large already:
  `font-size: calc(var(--ui-text-6) * var(--uipack-display-scale))`.
- An icon beside words grows with them, up to 1.4 times: `calc(24px * var(--uipack-icon-scale))`.

`MobileApp` measures the setting and writes `--uipack-text-scale`, which the other two come from. On an
iPhone it reads the setting through the system's own font, which grows with it. That has not been tried on a device, so do
not promise it there before you have.

## 7. Touch

| Thing | Size |
| --- | --- |
| Anything you tap | 48 by 48px, its picture may be smaller |
| The main action | 56px high, the full width |
| A row | 60px high, 72px with a picture. All of it answers: its button in its own 48px, the page everywhere else |
| Between two targets that do different things | 8px |

- **Press shows at once,** within 80ms: a darker ground, or `--ui-press`. There is no hover to announce anything.
- **A gesture is a shortcut,** never the only way. A slide on a row does what its button does. It acts when the finger lets go past 96px, and going back cancels it. It never deletes.
- **The sign says what a tap does.** A chevron opens a page or a sheet, two carets choose a value, no sign acts here.
  The same thing has the same sign on every page. A row with a button of its own has no chevron.
- **A button does not vanish or turn off under the finger.** The focus would fall to the top of the page. Change its words, or
  use `aria-disabled` and ignore the tap.
- **What was done on a row can be undone there** until the reader leaves the page, and the row stays where it was. It needs no message, which would cover the next row.
- **A quick second tap is the same tap.** For 400ms the button does not take back what it just did.
- **Undo beats "are you sure?".** Do it, say it, and offer Undo for ten seconds. Ask first only for what cannot come
  back.
- **What deletes does not look like its neighbour.** One red button per question, the milder choice in the ordinary
  look, and the consequence in the words: "Delete with the video". Closing the sheet is the way out.

## 8. Colour, in sun and at night

- **The accent is for the main action,** and at most one other meaning the app names in its `STYLE.md`. A chosen
  option is filled with ink instead.
- Text is 4.5:1 or more, large text and marks 3:1. The answer and the main action are in ink or on the
  accent, at 7:1 where the brand allows it: screens are dimmer outdoors than any tool measures. A ring or a dot in a light accent needs an ink edge on a light ground.
- A state is a word first and a colour second.
- **Night is designed, not inverted.** Grounds are dark and not black, a raised sheet is lighter than the page, and
  pictures stay as they are. Follow the phone, and let the reader choose.
- **Words on a picture** get a dark edge or a ground of their own, 14px or more on screen, and stay off the thing
  they name. When there is no room for every word, drop the least useful one.

## 9. States

Design these with the page, not after it.

| State | Shows |
| --- | --- |
| Nothing yet | What will be here, and the one button that starts it |
| Working | How long is left, or a bar that moves. Say when the reader may leave |
| Waiting on something else | What for, and that it goes on by itself |
| Failed | What happened in plain words, what is safe, one button |
| No connection | What still works. An app that never needs one says nothing |
| All done | A page of its own, seen every day: the best one of the app, with the next thing on it |
| Done | A message for five seconds, over the action bar, never over the button |
| Gone | That it was deleted, and the way home |
| Uncertain | The value, and one word that says so, once |

A message shows inside the open sheet when there is one, since nothing behind a sheet can be read or pressed.

## 10. Motion

A page, a sheet and a message each have one short movement, listed above. A picture may take the reader from its row to its page. A row follows the finger and springs back. When the last thing is done, the page may answer once, in under half a second. Nothing else moves by itself. With reduced
motion nothing moves and nothing is missing. Native scrolling stays native.

## 11. What goes into the app

- Fonts: one family, one file for each alphabet you need. A font named in the CSS is packed even if no page uses it, so
  start from `uipack/tokens.css`, which names none.
- **The build translates the colours.** They are written with `light-dark()`, which came with WebView 123 and Safari 17.5. Vite 8
  and Next.js rewrite it for older ones. Vite 6 and 7 do not: every ground and line is then missing there, and nothing
  warns you. [Set it](../recipes/phone-app.md#older-phones), and look at the app once in an old engine.
- **Never derive a colour from a `light-dark()` pair** with `oklch(from …)`. It is right in a new browser, and closes the page
  in Chrome 124 on Android ([what is safe](../theming.md#inputs)).
- The oldest phone: with that, the parts are written for Android WebView 119 and Safari 17. `brand.css` needs WebView 119 or
  [Safari 18](../theming.md#inputs). WebView updates through the Play Store on most phones, but not on every old one. Decide
  the oldest you accept, and try it.

## 12. Check before you finish

[`phone-check.mjs`](../../skills/uipack-phone/SKILL.md#5-check) measures the second, third, eighth and part of the first, on every page. The rest on an emulator or a phone, not only in a narrow browser window:

- [ ] Each page passes the two-second look, and has one filled button at most, the buttons of rows that are due aside.
- [ ] 320px wide: nothing is cut or scrolls sideways.
- [ ] Text at 200%: every word whole, the main action in view or one short scroll away.
- [ ] Night: every page and every sheet.
- [ ] No strip of another colour at either end, with a sheet open too.
- [ ] Back from every page and every sheet, by the phone's own button or swipe.
- [ ] The keyboard open in every form: field and button in view.
- [ ] Every target is 48px. Measure it; the eye is generous.
- [ ] A screen reader names every control, starts each page at its title and reads each message.
- [ ] Reduced motion. Airplane mode. A full phone, if the app saves files.

Report which of these ran on a real phone, which on an emulator, and which did not run.

Based on [Material 3](https://m3.material.io/foundations), Apple's
[Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) and
[Capacitor's SystemBars](https://capacitorjs.com/docs/apis/system-bars). 48px is Material's target, larger than Apple's 44 points. Where a line above goes further than they do, it is
UiPack's own choice.
