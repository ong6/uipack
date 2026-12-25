# Playing figures

`uipack/play`, with its stylesheet `uipack/play.css`, is for a figure on a web page that tells its
story by moving: items stopping where they ended, a field thinning out through checks, days
passing, marks being sorted. A page that shows one of them can import that figure's stylesheet alone
([size](#size)). The entry has two halves: the **clock and small parts** any figure can use,
and **ready figures** that take data and words.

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
   answer is wiped while it is being read. Nobody is left looking at an empty
   figure: a reader who stops beside a strip of one gets the finished picture back, and its story later. Scrolled away mid-run, it lands. A page tells one long story
   (3 s or more) at a time: when another starts, the one before is over within half a second. Give it a
   name with `once` and it stays at rest when the reader comes back or loads the page again.
3. **Longer than 5 s has Pause and Replay** (`PlayButton`). Touching a ready figure lands it at once; in
   one of your own, call `land()` from its `onPointerDown`.
4. **Reduced motion** and `<html data-uipack-entrance="off">` never leave the finished picture.
5. **Nothing on its way claims a value it never had.** A count follows what has landed or stands
   still, a number waits for its mark or its row, and a ranking keeps its date until the lines arrive.
6. **One frame loop for the page**, stopped when nothing plays. Frames are drawn through refs, never
   React state. Transform, opacity, stroke and the course of a drawn line change; the size and place
   of a box never do, so nothing around a figure shifts.

In Next.js, use these parts from a file that starts with `"use client"`. The package sets no client
boundary of its own.

## Play your own

`usePlayback` runs one story from 0 to 1. The host draws each frame itself, through refs, and the
markup it renders is the finished picture.

```tsx
import { useRef } from "react";
import { beat, PlayButton, usePlayback } from "uipack/play";
import "uipack/theme.css";
import "uipack/play.css";

export function Filling() {
  const root = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const playback = usePlayback(root, {
    duration: 1500,
    draw(p) {
      if (bar.current) bar.current.style.transform = `scaleX(${beat(p, 0.1, 1)})`;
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
| `beat(p, from, to)`, `mix`, `clamp01`, `easeOutQuint`, `easeInOut` | One act of a longer story, and the easing inside it |
| `PlayButton` | Pause while it runs, Replay after. Takes a `usePlayback` or a `useRace`. Absent where motion is off |
| `Ticker`, `useFlip`, `useGlide`, `useSwapFade`, `Telling`, `useCarry` | [Parts for any figure](#parts-for-any-figure) |

| `usePlayback` option | Means |
| --- | --- |
| `duration`, `draw(p)` | The length in ms, and one frame at `p`, 0 to 1 |
| `auto`, `threshold`, `delay` | Whether it starts by itself, how much of it must be on screen (0.35), and the wait after that (200 ms) |
| `once` | A name. Told once in a tab, whatever the reader reloads or returns to. `name@edition` is remembered on later visits too, until the edition changes: `reports@2026-05-04` |
| `rewind`, `from()` | How long the finished picture takes to go back to the start, and where a run starts if not at 0. A figure on screen as the page opens is better wound back than wiped |
| `part()` | The element that has to be on screen, where the figure is more than its story: the chart above a long table |
| `wait(p)` | True holds the story, for a stop that is not on screen yet. Never hold it at the start, where the figure is empty |
| `onLand` | The run has ended, or was cut short |

## Ready figures

### SpokeDial

Every item leaves the rim and runs towards the number in the middle, stopping at the ring where it
ended. Use it when most things stop early and few, or none, arrive.

```tsx
import { useState } from "react";
import { SpokeDial } from "uipack/play";

const GROUPS = [
  { id: "editor-fixed", sector: "editor", ring: "fixed", count: 46 },
  { id: "editor-open", sector: "editor", ring: "open", count: 3 },
];
const SECTORS = [{ id: "editor", label: "Editor" }];
const RINGS = [
  { id: "fixed", label: "Fixed", r: 190, count: 46 },
  { id: "open", label: "Still open", r: 130, count: 3, live: true },
];

export function Reports() {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <SpokeDial
      groups={GROUPS}
      sectors={SECTORS}
      rings={RINGS}
      total={{ label: "Reported", value: 49 }}
      goal={{ label: "Lost data", value: 0 }}
      value={picked}
      onChange={setPicked}
      label="Bug reports, one group at a time"
      describe={(i) => `${GROUPS[i].count} reports, ${GROUPS[i].ring}`}
      playLabel="the count"
    />
  );
}
```

| Prop | Means |
| --- | --- |
| `groups` | `{ id, sector, ring, count }`, in the order they stand round the dial. Neighbours in one sector share a label |
| `sectors`, `rings` | `{ id, label }`, and `{ id, label, r, count, tone?, live?, broken?, hint? }` from the outside in |
| `total`, `goal` | `{ label, value }` for the first row, and for the last row and the middle, which never counts up |
| `value`, `onChange(index, by)` | The picked group, or null. `onPeek(index)` follows a mouse, `home` is where the mark rests |
| `label`, `describe(index)`, `playLabel` | Words for a screen reader and for the button |
| `once` | As in `usePlayback` |

A ring's `r` is between 84 (the middle) and 318 (the rim). `live` marks what has not been stopped yet:
it runs last and keeps its colour, while all others run in ink until they stop. `broken` draws dashes,
so a kind never depends on colour alone.

```uipack-demo play-dial
180 invented bug reports: each stops at the ring where it ended, and none lost data.
```

### TallyMatrix

One mark per item, sorted by two questions at once. The same marks start as one pile and end as a
table whose counts filter whatever the host shows below.

```tsx
import { useState } from "react";
import { TallyMatrix, type TallyPick } from "uipack/play";

export function Ends() {
  const [picked, setPicked] = useState<TallyPick>({ row: null, column: null });
  return (
    <TallyMatrix
      rows={[{ id: "editor", label: "Editor" }]}
      columns={[{ id: "fixed", label: "Fixed", tone: "var(--ui-ink)" }]}
      cells={[{ row: "editor", column: "fixed", count: 46 }]}
      caption="Bug reports by area and by how each ended"
      corner="Area"
      picked={picked}
      onPick={setPicked}
      pileLabel="46 reports, unsorted"
    />
  );
}
```

| Prop | Means |
| --- | --- |
| `rows`, `columns` | `{ id, label }`. A column may add `tone`, `broken`, `note` and `width` |
| `cells` | `{ row, column, count }`, one mark for each of `count` |
| `caption`, `corner`, `hint` | What the table is, the head of its first column, and the line over it |
| `picked`, `onPick(next, count)` | What is chosen, and the number that was pressed, for `useCarry` |
| `pileLabel` | Said over the unsorted pile |
| `auto`, `once`, `duration`, `storyLabel` | As in `usePlayback`, and the word after Replay |

It is a table from 1,200 px of its own width. Below that each row becomes a card with the counts above.

`picked` is `{ row, column }`, either of them null. A list below can take the chosen number with
[`useCarry`](#parts-for-any-figure). Columns after the largest one land last, after a pause, so put what matters there.
`pileLabel` says what the pile is while its counts still read 0.

```uipack-demo play-tally wide
The same 180 reports as one unsorted pile that sorts itself by area.
```

### Winnow and Courier

`Winnow` thins a field of lines at each check, to scale. `Courier` sends one token along a route: it
calls back at every stop, can wait, and can be refused. Both are drawn by the host's `usePlayback`.

```tsx
import { useRef } from "react";
import { beat, Courier, type CourierHandle, courierPlan, usePlayback, Winnow, type WinnowHandle } from "uipack/play";

const FIELD = 2000;
const plan = courierPlan({
  legs: [{ points: [[300, 80], [520, 80]] }],
  stops: [{ id: "check", at: [400, 80], hold: 200 }],
  refused: { at: [508, 80], mark: "bar" },
});

export function Checks({ onStop }: { onStop: (id: string | null) => void }) {
  const root = useRef<SVGSVGElement>(null);
  const field = useRef<WinnowHandle>(null);
  const courier = useRef<CourierHandle>(null);
  const duration = FIELD + plan.duration;
  usePlayback(root, {
    duration,
    draw(p) {
      field.current?.draw(beat(p, 0, FIELD / duration));
      courier.current?.draw(beat(p, FIELD / duration, 1));
    },
  });
  return (
    <svg ref={root} viewBox="0 0 540 220" role="img" aria-label="Sixty lines thin out at a check. One goes on and is refused.">
      <Winnow ref={field} lines={60} start={24} step={3} from={0} to={300} gates={[{ at: 120, first: 0, keep: 36 }]} />
      <Courier ref={courier} plan={plan} defs="checks" onStop={(state) => onStop(state.here)} />
    </svg>
  );
}
```

| `Winnow` prop | Means |
| --- | --- |
| `lines`, `start`, `step` | How many lines, where the first one lies across the way they travel, and the gap between two |
| `from`, `to` | Where they come in and where the last of them end |
| `gates` | `{ at, first, keep, openings? }`: where a check stands, the first line it lets through and how many. `openings` are centres of gaps for what is not in the field |
| `onFlow(flow)` | The shares that have entered, passed and been refused, for the counts beside it |

| `courierPlan` input | Means |
| --- | --- |
| `legs` | `{ points }`, each a run of corners. Two legs are joined straight through whatever stands between them |
| `stops` | `{ id, at, hold? }`: where the token calls, and how long it waits (200 ms). 0 passes through |
| `refused` | `{ at, mark }`: where it is turned back, and what stops it |

| `Courier` prop | Means |
| --- | --- |
| `plan`, `defs` | What `courierPlan` returned, and the id of the figure's `<Defs>` for the arrowheads |
| `token` | False lights the way with nothing travelling on it: a signal |
| `onStop(state)` | `{ reached, here, refused, done }`, at every stop. `done` is the finished picture |

Both have one method on their ref, `draw(q)`: 0 before anything has set off, 1 the finished picture.
`plan.duration` is the courier's time in ms. On a tall figure, `wait` in `usePlayback` can hold the
story until the next stop is on screen; say so there, with something to press.

```uipack-demo play-winnow wide
A field of reports thinning out at two checks, then one token refused at a third.
```

### RaceChart, RaceRuler and RankTower

Lines draw from their heads and a table beside them answers, all on one clock held by `useRace`.
A run goes from stop to stop and rests at each. The lines travel first. As they arrive the words change
(`beat`), and a moment later the ranking (`ranked`), its date, order and numbers together. Until then it
steps back and keeps those of the stop before. So one thing asks to be watched at a time, and any frame is true. Drag the ruler, press a row to follow its line, or let it run. `RaceStrip`
adds a small second chart on the same time axis.

```tsx
import { useRef, useState } from "react";
import { PlayButton, RaceChart, RaceRuler, RaceStrip, RankTower, useRace } from "uipack/play";

const LAST = 3;
const VALUES: Record<string, number[]> = { ada: [0, 2, 1, 4], bo: [0, 1, 3, 2], pacer: [0, 0, 0, 0] };
const LINES = [{ id: "ada", name: "Ada" }, { id: "bo", name: "Bo" }, { id: "pacer", name: "Pacer", base: true }];
const MEASURES = {
  distance: { values: VALUES, domain: [-5, 5] as const, grid: [{ at: 0, text: "Pacer", base: true }], format: (km: number) => `${km} km` },
};
const RAIN = [0, 6, 2, 0];
const TURNS = [2];
const day = (n: number) => `Day ${n}`;

export function Walk() {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(LAST);
  const [follow, setFollow] = useState("ada");
  const race = useRace(root, { last: LAST, step, onStep: setStep, marks: TURNS });
  const order = Object.keys(VALUES).sort((a, b) => VALUES[b][race.ranked] - VALUES[a][race.ranked]);
  return (
    <figure ref={root}>
      <PlayButton playback={race} label="the walk" />
      <RaceRuler race={race} label="Day" stepName={day} labels={[{ at: 1, text: day(1) }]} />
      <RaceChart race={race} lines={LINES} measures={MEASURES} measure="distance" follow={follow} stepName={day}>
        <RaceStrip race={race} values={RAIN} domain={[0, 8]}>
          Rain {RAIN[step]} mm
        </RaceStrip>
      </RaceChart>
      <RankTower
        race={race}
        label={`Ranking on ${day(race.ranked)}`}
        head={<span role="columnheader">Walker</span>}
        rows={LINES.map(({ id, name, base }) => ({
          id,
          base,
          action: base ? undefined : `Follow ${name}`,
          cells: (
            <span role="cell">
              {name} {VALUES[id][race.ranked]} km
            </span>
          ),
        }))}
        order={order}
        follow={follow}
        onFollow={setFollow}
      />
    </figure>
  );
}
```

| `useRace` option | Means |
| --- | --- |
| `last`, `step`, `onStep` | The last step, the one shown, and what to call when time moves inside the figure |
| `marks` | Steps worth a moment: a run rests longer there and the ruler lifts a flag. Memoise it |
| `duration`, `rate` | A whole run in ms (default 12,000), and 2 for twice as fast |
| `auto` | False opens at rest |
| `from` | Where the first run starts: for a reader who is back, the step they saw last. A run they ask for is always whole |

| It returns | For |
| --- | --- |
| `step` | The last step completed, which changes as the lines pass it: for a date or a count beside them |
| `beat` | The step a sentence is about. While a run plays it is the last stop reached |
| `ranked` | The step the ranking is about, for its order, numbers and label alike: `beat`, a moment later |
| `toggle`, `phase`, `canPlay` | What `PlayButton` needs: pass it the whole race |
| `play`, `stop`, `go(step)` | The host's own buttons. Under reduced motion, `PlayButton` hides itself while a custom button calling `play()` steps through one session at a time |
| `cue` | The mark just reached, and the last step as a run arrives |
| `roll`, `dragging` | How long a `Ticker` beside it may roll, and a finger on the figure |

| `RaceChart` prop | Means |
| --- | --- |
| `race` | What `useRace` returned. `RaceRuler`, `RaceStrip` and `RankTower` take it too |
| `lines` | `{ id, name, short?, end?, base?, tint? }`. `end` is the last step with a value of its own: after it the line is held and its head is hollow |
| `measures`, `measure` | `{ values, domain, grid, format }` by name, and the one shown. A change bends the lines across |
| `follow`, `group` | The one line in the accent, or null and the ids of lines followed together, each in its `tint` |
| `lift`, `onLift(id)` | Lines brought forward for now, and what the pointer is near |
| `band` | `{ mid, half(step), end }`: a range round one line. Say on the figure whose it is |
| `onPick(step, id)` | A tap on the chart. Default: go to that step |
| `stepName(step)`, `notes` | Words for the reading under the pointer, and the host's own inside the plot |

| `RaceRuler` prop | Means |
| --- | --- |
| `label`, `stepName`, `valueText` | What the slider moves, and how a step is said on its knob and to a screen reader |
| `labels`, `marks` | `{ at, text }`: words along it, left out where there is no room, and flags that lift as a run reaches them |

| `RaceStrip` prop | Means |
| --- | --- |
| `values`, `domain`, `end` | One number a step, its scale, and the last step with a value of its own |
| `voidFrom` | From this step the line means nothing, so the rest is hatched |

| `RankTower` prop | Means |
| --- | --- |
| `label`, `head` | Names the table with its date, and the column heads after the place |
| `rows` | `{ id, cells, action?, base?, tint? }`. `action` names the button that follows a row; without it there is none |
| `order` | Ids, best first, at `race.ranked` |
| `follow`, `group`, `lift` | As on the chart. These rows set off first |
| `onFollow(id)`, `onLift(id)` | A row was pressed, or is under the pointer |
| `rail` | `{ width, plot, row }` in px: hairlines from each line's head to its row. They let go while the lines travel |

`values` holds one number a step for each line, from step 0, the common start. While a run plays, the
cells after a row's name wait for the row to reach its place. A line lifted alone, by `lift`, has its
name at its head, so give it the line a mark is about while `cue` names that mark. Keep `lines`, `measures` and `marks` the same objects between renders.

```uipack-demo play-race wide
Six invented walkers against a pacer for 30 days, with the ranking beside them.
```

### GapBoard

Every row leaves one reference line for its own distance from it. Give rows a `range` and the bands
open first, so each distance is seen against what it could be by chance.

```tsx
import { GapBoard } from "uipack/play";

export const Teams = () => (
  <GapBoard
    rows={[
      { id: "north", name: "North", gap: 9.4, range: 6 },
      { id: "plan", name: "The plan", gap: null },
    ]}
    reference="Plan"
    headings={{ name: "Team", gap: "Days early", range: "Usual spread" }}
    format={(days) => days.toFixed(1)}
    once="teams"
  />
);
```

| Prop | Means |
| --- | --- |
| `rows` | `{ id, name, gap, range?, value?, href? }`, in the order they are listed |
| `reference`, `headings` | The word at the line, and `{ name, gap, value?, basis?, range? }` over the columns |
| `format(gap)`, `formatTick(gap)`, `step` | How a gap and a mark on the scale are written, and the distance between two marks |
| `ends`, `more(hidden)` | Rows shown at each end of a narrow board, and the words beside the checkbox |
| `link` | What a row with an `href` is drawn with, such as a router's link |
| `duration`, `once` | As in `usePlayback` |

The row whose `gap` is null is the reference. On a phone the rows between the two ends fold away
behind a checkbox; `ends` says how many stay.

```uipack-demo play-gaps wide
Eight teams leaving the plan's line for how early or late each one finished. Two got past their usual spread.
```

### Runway

One tick for every step planned, filled in up to now. The count beside it is as many ticks as stand.

```tsx
import { Runway } from "uipack/play";

export const Nights = () => <Runway done={34} total={90} unit="of 90 nights" once="nights" />;
```

`delay` lets rows seen together start in turn, and `duration` and `once` are as in `usePlayback`.

```uipack-demo play-runway wide
Two rows of planned steps, filled in up to now.
```

## Parts for any figure

```tsx
import { useRef, useState } from "react";
import { Ticker, useCarry, useFlip, useGlide, useSwapFade } from "uipack/play";

const TEAMS = [{ name: "North", days: 9 }, { name: "East", days: 4 }];

export function Sorted() {
  const [by, setBy] = useState<"name" | "days">("name");
  const list = useRef<HTMLOListElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLElement>(null);
  const words = useRef<HTMLParagraphElement>(null);
  const total = useRef<HTMLElement>(null);
  const [sum, setSum] = useState(0);
  useFlip(list, by);
  useGlide(tabs, mark, "[aria-pressed=true]", by);
  useSwapFade(words, by);
  const carry = useCarry(total, sum);
  const rows = [...TEAMS].sort((a, b) => (by === "name" ? a.name.localeCompare(b.name) : b.days - a.days));
  return (
    <figure style={{ position: "relative" }}>
      <div ref={tabs} style={{ position: "relative" }}>
        <button type="button" aria-pressed={by === "name"} onClick={() => setBy("name")}>Name</button>
        <button type="button" aria-pressed={by === "days"} onClick={() => setBy("days")}>Days</button>
        <i ref={mark} style={{ position: "absolute", left: 0, bottom: 0, height: 2, background: "currentColor" }} />
      </div>
      <p ref={words}>Sorted by {by}</p>
      <ol ref={list}>
        {rows.map((team) => (
          <li key={team.name} data-flip={team.name}>
            {team.name}{" "}
            <button type="button" onClick={(e) => { carry(e.currentTarget); setSum(team.days); }}>{team.days}</button>
          </li>
        ))}
      </ol>
      <p>Chosen: <b ref={total}><Ticker value={sum} /></b></p>
    </figure>
  );
}
```

| Part | Does |
| --- | --- |
| `Ticker` | A number that rolls to its new `value`. The real number is in the page at once and holds the width. `format`, `duration`, `align` |
| `useFlip(container, key, options)` | When `key` changes, children with `data-flip` travel to their new places. `duration`, `stagger`, `selector`, `limit` |
| `useGlide(row, mark, active, key)` | `mark` slides under the item that `active` finds in `row` |
| `useSwapFade(ref, key)` | Words that change with `key` cross-fade in place. The parent is positioned and reserves the height |
| `useCarry(to, key)` | Returns a function for the element that was pressed. Change `key` after it, and a copy of its text travels to `to` |
| `Telling` | A sentence that appears a phrase at a time. All of it is in the page from the start |

`Telling` is drawn by a story, like any other part of it:

```tsx
import { useRef } from "react";
import { Telling, type TellingHandle, usePlayback } from "uipack/play";

const PHRASES = ["The report comes in,", "a test repeats it,"];

export function Told() {
  const root = useRef<HTMLParagraphElement>(null);
  const words = useRef<TellingHandle>(null);
  usePlayback(root, { duration: 2400, draw: (p) => words.current?.draw(Math.floor(p * 3.99)) });
  return (
    <p ref={root}>
      <Telling ref={words} phrases={PHRASES} end="and it is fixed." />
    </p>
  );
}
```

```uipack-demo play-parts
A list that sorts by travelling, a tab mark that slides and numbers that roll.
```

## Size

`uipack/play.css` holds every figure. A page that shows only some of them can import those instead,
from the list below. Each brings the shared small parts (`uipack/play/base.css`) with it, and the
JavaScript of a figure nobody imports is dropped by the bundler.

| Stylesheet | For |
| --- | --- |
| `uipack/play/base.css` | `PlayButton`, `Ticker`, and a figure of your own |
| `uipack/play/spoke-dial.css` | `SpokeDial` |
| `uipack/play/winnow.css` | `Winnow`, `Courier`, `Telling` |
| `uipack/play/race.css` | `RaceChart`, `RaceRuler`, `RaceStrip`, `RankTower` |
| `uipack/play/tally.css` | `TallyMatrix`, `useCarry` |
| `uipack/play/board.css` | `GapBoard`, `Runway` |
