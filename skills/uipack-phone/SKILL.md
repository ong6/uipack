---
name: uipack-phone
description: >-
  Design and build a phone app in web screens with UiPack (Capacitor, or opened from the home screen), or make an existing
  one better: the home page, one-tap and slide actions on rows, looks to choose between, states, and a scripted check. Use for
  "phone app", "mobile app", "app screen", "make this app look good", "swipe action", "show me variations". Not for a
  website that is also read on a phone (uipack-page), or Swift and Kotlin screens.
---

# Build a phone app

Paths are relative to the package root: `node_modules/uipack/` in an app, or a clone of uipack.

Read [the recipe](../../docs/recipes/phone-app.md) for the setup and [the style guide](../../docs/system/mobile.md) for the rules. Look up a prop in [mobile parts](../../docs/mobile.md) before you use it. The brand, dark mode and what holds for every page are in the [quickstart](../../docs/agents/quickstart.md). This page is the order of work, and what goes wrong in it.

## 1. The moment

Write three lines before any screen: where the person stands, the one thing they want to know, and the one thing they then do, with how often. "Kitchen, one hand. Which plants need water? Waters them, three times a week." The answer is the largest text of the home page. The thing they do goes to step 3.

## 2. Looks, before pages

When the look is open, make two or three versions of the **home page only**, each with the same data, and let the person choose. They have to differ in the idea, not in the colour. Ask of each: what is the picture, what does the ground do, how does it look when all is done?

| Template | Idea | Fits |
| --- | --- | --- |
| `phone` | Panels on a tinted page, a portrait for every thing. The page fills with water when all is done | Most apps with a list of things to do |
| `phone-sill` | One scene that holds everything, and shows how each thing stands. The rows below it do the work | A few things with a life of their own: plants, pets, rooms |
| `phone-prints` | The pack's own colours and square corners. A picture develops when its task is done | An app that belongs to a UiPack site, or a tool with no brand yet |

Put them side by side in one image, by day and by night, with the finished state in it. Name the one you would take and why.

## 3. What a tap saves

For the one thing people do every day, count the taps from the closed app. It should be one, on the row itself: `TaskRow`.

- The button does it, a slide to the right does the same, and the same button takes it back. The row stays where it is.
- The rest of the row opens the page. So the row has no chevron, and the button and the page are two targets, 8px apart.
- Only that one thing. A second button on a row is a menu that nobody asked for. Nothing on a slide deletes.
- What is not due yet keeps the button, `quiet`.
- No message after a tap that the row already shows: it covers the next button. `announce()` says it to a screen reader.

## 4. One page whole, then the rest

Finish the home page in every state before you start the next page: nothing yet, one, many, late, all done, a name of 30 letters. The finished state is seen every day, so it is worth as much care as the first one. Then the page of one thing, the form in a sheet, the settings.

**Pictures.** Each thing in a list gets one that is different in shape and not only in colour, readable at 48px. The same picture, large, opens its page, and `data-carry` lets it grow there. Draw them as SVG with few shapes: a list with 1,700 nodes answers a tap visibly late.

## 5. Check

```sh
node node_modules/uipack/skills/uipack-phone/scripts/phone-check.mjs http://localhost:5173 "#/" "#/plants" "#/plants/fern"
```

It opens every page by day, by night, at 320px, with text at 200% and sideways, names what breaks a rule that can be measured, and puts all of it on `phone-check/sheet.png`. **Look at that picture.** A dull page passes the script.

Then by hand, with touch switched on in the browser: three quick taps on three rows, a double tap, a slide that turns back, Back from every page and sheet, delete and Undo, the first item added to an empty app. And the [rest of the list](../../docs/system/mobile.md#12-check-before-you-finish), on a phone when there is one.

**On an Android emulator**, look at the phone's own picture. The browser's screenshot is drawn afresh, so it hides what the screen kept from the frame before:

```sh
adb reverse tcp:5173 tcp:5173                        # the phone opens http://localhost:5173
adb shell input swipe 260 1500 680 1500 300          # a real finger: a tap is `input tap x y`
adb exec-out screencap -p > phone.png
adb shell settings put system font_scale 2.0         # the text size: only the native shell follows it, not Chrome
```

Take one of each page and one with the keyboard open. Strips of swapped colour across a large drawing can be the emulator's own graphics: start Chrome with `--disable-gpu-rasterization`, and what is still there is yours.

For a second opinion, give a reviewer who has not seen the work the pictures, two apps the person admires, and three questions: what does it tell you in two seconds, what would you press, what looks unfinished? Fix, and ask someone new.

## Report

What you built, the look you chose and why, what the script said, and what did not run: a real phone, Safari, VoiceOver, TalkBack.
