# Playing figures

`uipack/play`, with its stylesheet `uipack/play.css`, holds the clock, playback hook, controls and
transition helpers for a figure on a web page that tells its story by moving: a bar filling on
scroll, numbers rolling to their new values, a list sorting by travelling, a tab mark gliding under
the active choice, or a short caption crossfading in place.

Slides have their own moving parts ([deck player](deck.md)), and a diagram has its packets and its
entrance ([figure API](figure-api.md)). Use this entry when the picture itself changes over time.

## The promise

Every part keeps the rules in [style, motion](system/style.md#motion) and
[web principles, rule 14](web-principles.md#process):

1. **The finished picture is the page.** The server renders it and it paints first. A run clears it
   and draws it again, so no JavaScript, a capture, print or a reader who scrolls past costs only
   the motion. Until somebody scrolls, nothing below the screen is touched.
2. **It plays once, when it is seen**, then rests. Coming up from below, it is cleared just before it
   can be seen. One that was partly on screen as the page opened clears with the first scroll, so no
   answer is wiped while it is being read. Nobody is left looking at an empty figure: a reader who
   stops beside a strip of one gets the finished picture back, and its story later. Scrolled away
   mid-run, it lands. A page tells one long story (3 s or more) at a time: when another starts, the
   one before is over within half a second. Give it a name with `once` and it stays at rest when
   the reader comes back or loads the page again.
3. **Longer than 5 s has Pause and Replay** (`PlayButton`). In a figure of your own, call `land()`
   from `onPointerDown` so touching the picture ends its story at once.
4. **Reduced motion** and `<html data-uipack-entrance="off">` never leave the finished picture.
5. **One frame loop for the page**, stopped when nothing plays. Frames are drawn through refs, never
   React state. Transform, opacity and stroke change; the size and place of a box never do, so
   nothing around a figure shifts.

Client boundaries are set automatically on every built entry: `Ticker` and `PlayButton` cross to
the client on their own, and the clock helpers (`beat`, `mix`, `clamp01`, `easeOutQuint`,
`easeInOut`, `playTiming`) stay plain functions on the server. A component of your own that calls
`usePlayback`, `useFlip`, `useGlide` or `useSwapFade` starts with `"use client"` in Next.js, like
any file that calls a React hook.

## Play a story

`usePlayback` runs one story from `0` to `1`. The host draws each frame itself, through refs, and
the markup it renders is the finished picture.

```tsx
"use client";

import { useRef } from "react";
import { beat, easeOutQuint, PlayButton, usePlayback } from "uipack/play";
import "uipack/play.css";

export function Filling() {
  const root = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const playback = usePlayback(root, {
    duration: 1500,
    draw(p) {
      if (bar.current) bar.current.style.transform = `scaleX(${easeOutQuint(beat(p, 0.1, 1))})`;
    },
  });
  return (
    <figure ref={root} onPointerDown={(e) => e.target === bar.current && playback.land()}>
      <div ref={bar} style={{ height: 12, background: "var(--ui-accent)", transformOrigin: "left" }} />
      <PlayButton playback={playback} label="the filling" />
    </figure>
  );
}
```

| Part | Does |
| --- | --- |
| `usePlayback(ref, options)` | Plays when seen, once. Returns `phase`, `canPlay`, `play`, `pause`, `toggle`, `land`, `seek` |
| `beat(p, from, to)`, `mix`, `clamp01`, `easeOutQuint`, `easeInOut`, `playTiming` | One act of a longer story, interpolation, easing curves and standard durations |
| `PlayButton` | Pause while it runs, Play when paused, Replay after. Absent where motion is off |
| `Ticker`, `useFlip`, `useGlide`, `useSwapFade` | [Parts for any figure](#parts-for-any-figure) |

| `usePlayback` option | Means |
| --- | --- |
| `duration`, `draw(p)` | The length in ms, and one frame at `p`, 0 to 1 |
| `auto`, `threshold`, `delay` | Whether it starts by itself, how much of it must be on screen (0.35), and the wait after that (200 ms) |
| `once` | A name. Told once in a tab, whatever the reader reloads or returns to. `name@edition` is remembered on later visits too, until the edition changes: `reports@2026-05-04` |
| `rewind`, `from()` | How long the finished picture takes to go back to the start, and where a run starts if not at 0. A figure on screen as the page opens is better wound back than wiped |
| `part()` | The element that has to be on screen, where the figure is more than its story: the chart above a long table |
| `wait(p)` | True holds the story, for a stop that is not on screen yet. Never hold it at the start, where the figure is empty |
| `onLand` | The run has ended, or was cut short |

```uipack-demo play-story
Three staged bars driven by one usePlayback clock and a PlayButton.
```

## Parts for any figure

```tsx
"use client";

import { useRef, useState } from "react";
import { Ticker, useFlip, useGlide, useSwapFade } from "uipack/play";
import "uipack/play.css";

const TEAMS = [
  { name: "North", days: 9 },
  { name: "East", days: 4 },
];

export function Sorted() {
  const [by, setBy] = useState<"name" | "days">("name");
  const list = useRef<HTMLOListElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLElement>(null);
  const words = useRef<HTMLParagraphElement>(null);
  useFlip(list, by);
  useGlide(tabs, mark, "[aria-pressed=true]", by);
  useSwapFade(words, by);
  const rows = [...TEAMS].sort((a, b) => (by === "name" ? a.name.localeCompare(b.name) : b.days - a.days));
  return (
    <figure style={{ position: "relative" }}>
      <div ref={tabs} style={{ position: "relative" }}>
        <button type="button" aria-pressed={by === "name"} onClick={() => setBy("name")}>
          Name
        </button>
        <button type="button" aria-pressed={by === "days"} onClick={() => setBy("days")}>
          Days
        </button>
        <i ref={mark} style={{ position: "absolute", left: 0, bottom: 0, height: 2, background: "currentColor" }} />
      </div>
      <div style={{ position: "relative" }}>
        <p ref={words}>Sorted by {by}</p>
      </div>
      <ol ref={list}>
        {rows.map((team) => (
          <li key={team.name} data-flip={team.name}>
            {team.name} <Ticker value={team.days} />
          </li>
        ))}
      </ol>
    </figure>
  );
}
```

| Part | Does |
| --- | --- |
| `Ticker` | A number that rolls to its new `value`. The real number is in the page at once and holds the width. Props: `value`, `format`, `duration`, `align`, `className` |
| `useFlip(container, key, options)` | When `key` changes, children with `data-flip` travel to their new places. Options: `duration`, `stagger`, `selector`, `limit` |
| `useGlide(row, mark, active, key)` | `mark` slides under the item that `active` finds in `row` |
| `useSwapFade(ref, key, duration)` | Words that change with `key` cross-fade in place. The parent is positioned and reserves the height |

```uipack-demo play-parts
A list that sorts by travelling, a tab mark that slides, a caption that cross-fades and numbers that roll.
```

## Stylesheet

Import `uipack/play.css` wherever a page renders `PlayButton` or `Ticker`. It brings `uipack/styles.css`
with it (or in a Tailwind app, import `uipack/parts/play.css` inside `@layer components`).
