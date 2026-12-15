# Smooth scrolling

Design specification for a site-level wheel-easing scroll helper on a landing page: when it is on,
when it stays native, how it handles keys and anchors, and the controller contract. UiPack does not
ship a smooth-scroll runtime; implement this in your site's own script when a page opts in. It is
rule 22 of the [web principles](web-principles.md).

## The rule

22. **Ease the wheel, keep the real scroll.** Smooth wheel scrolling is opt-in and dependency-free.
    When enabled on a landing page, it intercepts the wheel and moves the window's real scroll
    position toward a target each frame with a time-based exponential follow:
    `y += (target − y) · (1 − e^(−rate·dt))`, where `rate = −ln(1 − lerp) · 60`. Use a default
    `lerp` of `0.1` (10% of the gap per 1/60 s at any frame rate; a 500px wheel settles in about a
    second). Because the page really scrolls, `position: sticky`, scroll events,
    `IntersectionObserver`, scroll reveals and scroll-driven transforms keep working.
    - **When it is on:** only for a fine, hovering pointer (`(hover: hover) and (pointer: fine)`)
      without `prefers-reduced-motion`, and follow runtime changes to either media query. Touch,
      coarse pointers and reduced motion scroll natively.
    - **When it stays native:** Ctrl/⌘ + wheel (zoom and pinch), Shift + wheel and mostly-horizontal
      deltas. Stay native over anything that can scroll on its own, such as `overflow: auto` or
      `scroll` regions, an open `<dialog>`, a page locked by a modal, or an opt-out attribute like
      `[data-smooth-scroll-prevent]`. Take over only when the wheel's scroll chain is the page.
    - **Delta units:** treat `deltaMode` lines as 40px and pages as 87.5% of the viewport, as on
      Page Down. Pass pixel deltas (Chrome, Safari, trackpads) through unchanged.
    - **Keyboard:** Space, Page Up/Down, arrows and Home/End stay native. Browsers already animate
      them and own their focus rules (inputs, buttons, scroll containers). A scroll the helper did
      not make should cancel easing when it follows a scroll key or lasts three frames running (a
      dragged scrollbar, find in page). Carry a one-off shift along instead: that is the browser
      keeping content still while something above it resized (scroll anchoring, a late font).
      Grabbing a classic scrollbar or hiding the tab (`visibilitychange`) also stops easing.
    - **Anchors:** handle same-page `#id` links whether or not wheel easing is active. Scroll to the
      target (eased with a fine pointer, the browser's own smooth scroll on touch, an instant jump
      under reduced motion). Update the hash with `history.pushState`, so there is no second jump,
      and move focus to the target with `tabindex="-1"` and `{ preventScroll: true }`, so keyboard
      and screen-reader users continue from there. Compute the landing offset from the target's
      `scroll-margin-top` plus the page's `scroll-padding-top`. In your site CSS, give every `[id]`
      section a `scroll-margin-top` that clears your sticky header (for example `5rem`), and tuck
      each section's top padding so its first line lands roughly 40px below the header instead of
      leaving a 96px gap. Without JavaScript, apply `scroll-behavior: smooth` on `<html>` only
      inside `@media (prefers-reduced-motion: no-preference)`. While your script eases, set
      `scroll-behavior: auto` inline on `<html>` so native smooth scroll and RAF easing never stack.
      Ensure every nav link points at a real section id (such as `#how`, `#demo`, `#proof`,
      `#pricing`).
    - **Controller contract:** expose `scrollTo(target, { offset, duration, immediate })` (accepting
      a y position, element or selector: exponential follow when `duration` is omitted,
      exponential-out tween when given, or browser smooth scroll when easing is off), plus `stop()`,
      `enabled`, and `destroy()`. On unmount/destroy, remove every listener and restore the inline
      `scroll-behavior` style.

