/*
 * Article: a long read with one wide drawing, a table, a code block and margin notes.
 *
 * Copy this file and article.css into your app. With plain CSS, clear the starter's own rules from
 * src/index.css or app/globals.css and @import these in that one stylesheet (each brings "uipack/styles.css"
 * with it, and one CSS file avoids duplicate @font-face rules in Vite):
 *
 *   @import "uipack/base.css";    // page column, table
 *   @import "uipack/ui.css";      // header, dimension rule, code block, title block, theme toggle
 *   @import "uipack/theme.css";   // the drawing
 *   @import "uipack/article.css"; // the callout and the note card
 *
 * With Tailwind, import none of these from JavaScript: node_modules/uipack/docs/agents/quickstart.md has the lines
 * for your stylesheet.
 *
 * Settings: none are needed. For your own colours and faces, import "uipack/brand.css" as well and set
 * --ui-brand, --ui-neutral, --ui-radius-base, --ui-font-text and --ui-font-label on :root. Put
 * themeScript() from "uipack/ui" in <head> so a dark visitor never sees a light first paint.
 *
 * The ferry, the route and the 28 crossings are invented. The drawing and the table are both computed from
 * STREAMS with the function printed in the code block, so the words, the figure and the numbers agree.
 */
"use client";

import type { ReactNode } from "react";
import { Figure, Label, useFontFloor } from "uipack";
import { Callout, NoteCard } from "uipack/article";
import { CodeBlock, DimensionRule, SiteHeader, ThemeToggle, TitleBlock } from "uipack/ui";
import "./article.css";

/** One sheet, so the title block prints no sheet number. List up to four and it links them. */
const SHEET = [{ id: "article", name: "The last ferry", href: "#article" }];

const LINKS = [
  { label: "28 crossings", href: "#crossings" },
  { label: "The tide", href: "#tide" },
  { label: "The rule", href: "#rule" },
];

const STOPS = [
  { name: "Town", km: 0 },
  { name: "Low Light", km: 6 },
  { name: "Sand Eyot", km: 11 },
  { name: "Mainland", km: 18 },
];

/** Speed through the water, in km/h, and minutes alongside at each stop. */
const SPEED = 24;
const STOP_MINUTES = 4.5;
/** Minutes after 21:30: the last arrival that leaves time for the walk, and the train. */
const LAST_USEFUL = 58;
const TRAIN = 64;

/** Sample data: the stream on each of 28 nights, in km/h against the boat. Negative runs with it. */
const STREAMS = [
  2.7, 1.8, 0.6, -0.7, -1.9, -2.7, -3.1, -2.9, -2.2, -1.1, 0.2, 1.4, 2.4, 3, 3, 2.5, 1.6, 0.3, -1, -2.1, -2.8, -3.1, -2.8, -2,
  -0.8, 0.5, 1.7, 2.6,
];

/** Where the boat is and when: [minutes after 21:30, km from Town], with a flat step at each stop. */
function crossing(stream: number) {
  const points: [number, number][] = [[0, 0]];
  let minutes = 0;
  for (let i = 1; i < STOPS.length; i += 1) {
    minutes += ((STOPS[i].km - STOPS[i - 1].km) / (SPEED - stream)) * 60;
    points.push([minutes, STOPS[i].km]);
    if (i < STOPS.length - 1) {
      minutes += STOP_MINUTES;
      points.push([minutes, STOPS[i].km]);
    }
  }
  return { points, arrives: minutes };
}

const NIGHTS = STREAMS.map((stream) => ({ stream, ...crossing(stream) }));
const FIRST = Math.min(...NIGHTS.map((night) => night.arrives));
const LAST = Math.max(...NIGHTS.map((night) => night.arrives));

/** The hair added before rounding down keeps a whole minute whole. */
const clock = (minutes: number) => {
  const total = 21 * 60 + 30 + Math.floor(minutes + 1e-6);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

const ROWS = [
  { name: "With the boat, 2 km/h or more", has: (s: number) => s <= -2 },
  { name: "With the boat, less than 2", has: (s: number) => s > -2 && s < 0 },
  { name: "Against it, less than 2", has: (s: number) => s >= 0 && s < 2 },
  { name: "Against it, 2 km/h or more", has: (s: number) => s >= 2 },
].map(({ name, has }) => {
  const nights = NIGHTS.filter((night) => has(night.stream));
  const arrivals = nights.map((night) => night.arrives);
  return {
    name,
    nights: nights.length,
    from: clock(Math.min(...arrivals)),
    to: clock(Math.max(...arrivals)),
    missed: arrivals.filter((minutes) => minutes > LAST_USEFUL).length,
  };
});

const RULE = `const route = { km: 18, stops: 2 };

// stream: km/h against the boat, negative when it runs with it
function crossingMinutes(stream: number) {
  const sailing = (route.km / (24 - stream)) * 60;
  return sailing + route.stops * 4.5;
}

crossingMinutes(0); // 54
crossingMinutes(3); // 60.4
crossingMinutes(-3); // 49`;

const round = (n: number) => Math.round(n * 10) / 10;

/** Time along one axis and the route along the other. A phone gets time running down the page. */
function Crossings({ narrow = false }: { narrow?: boolean }) {
  const at = (minutes: number, km: number): [number, number] =>
    narrow ? [round(62 + km * 15.4), round(58 + minutes * 6.6)] : [round(140 + minutes * 12.7), round(72 + km * 20)];
  const path = (points: [number, number][]) =>
    points
      .map(([minutes, km], i) => {
        const [x, y] = at(minutes, km);
        return `${i ? "L" : "M"}${x} ${y}`;
      })
      .join("");
  const line = (a: [number, number], b: [number, number]) => path([a, b]);
  const pier = STOPS[STOPS.length - 1].km;
  const [useful] = at(LAST_USEFUL, pier);
  const [train, quay] = at(TRAIN, pier);
  const [first] = at(FIRST, pier);
  const [last] = at(LAST, pier);
  return (
    <>
      <path
        d={[0, 10, 20, 30, 40, 50, 60, 70].map((minutes) => line([minutes, 0], [minutes, pier])).join("")}
        stroke="currentColor"
        strokeOpacity={0.14}
      />
      <path d={STOPS.map(({ km }) => line([0, km], [70, km])).join("")} stroke="currentColor" strokeOpacity={0.5} />
      {[0, 10, 20, 30, 40, 50, 60, 70].map((minutes) => {
        const [x, y] = at(minutes, 0);
        return narrow ? (
          <Label key={minutes} x={6} y={y + 4} text={clock(minutes)} />
        ) : (
          <Label key={minutes} x={x} y={y - 20} anchor="middle" text={clock(minutes)} />
        );
      })}
      {STOPS.map(({ name, km }, i) => {
        const [x, y] = at(0, km);
        return narrow ? (
          <StopName key={name} x={x} y={y - 16} anchor={i === STOPS.length - 1 ? "end" : "middle"} name={name} />
        ) : (
          <StopName key={name} x={x - 14} y={y + 5} anchor="end" name={name} />
        );
      })}

      <g fill="none" stroke="currentColor" strokeOpacity={0.42} strokeLinejoin="round">
        {NIGHTS.map((night, i) => (night.arrives > LAST_USEFUL ? null : <path key={i} d={path(night.points)} />))}
      </g>
      <g fill="none" stroke="var(--uipack-accent)" strokeWidth={1.75} strokeLinejoin="round">
        {NIGHTS.map((night, i) => (night.arrives > LAST_USEFUL ? <path key={i} d={path(night.points)} /> : null))}
      </g>
      <path d={path(crossing(0).points)} fill="none" stroke="currentColor" strokeWidth={2.25} strokeDasharray="7 5" />

      {narrow ? (
        <>
          <path d={`M${train - 24} ${quay}h36`} stroke="currentColor" strokeWidth={4} />
          <Label x={train - 32} y={quay + 4} anchor="end" text="Train 22:34" />
          <Label x={train - 32} y={quay + 22} anchor="end" text="6 min walk to it" />
        </>
      ) : (
        <>
          <path d={`M${train} ${quay - 26}V${quay + 12}`} stroke="currentColor" strokeWidth={4} />
          <Label x={train + 12} y={quay - 24} text="Train" />
          <Label x={train + 12} y={quay - 6} text="22:34" />
          <Span from={useful} to={train} y={quay + 34} label="6 min walk" />
          <Span from={first} to={last} y={quay + 78} label="28 arrivals" />
        </>
      )}
    </>
  );
}

function StopName({ x, y, anchor, name }: { x: number; y: number; anchor: "middle" | "end"; name: string }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={useFontFloor(14)} fontWeight={600} fill="currentColor">
      {name}
    </text>
  );
}

/** A dimension line inside the drawing, its label under it. */
function Span({ from, to, y, label }: { from: number; to: number; y: number; label: string }) {
  return (
    <g>
      <path d={`M${from} ${y}H${to}M${from} ${y - 6}v12M${to} ${y - 6}v12`} stroke="currentColor" />
      <Label x={round((from + to) / 2)} y={y + 22} anchor="middle" text={label} />
    </g>
  );
}

interface PartProps {
  id: string;
  title: string;
  /** What the rule over the part measures. Without one the rule is a plain hairline. */
  measure?: string;
  aside?: ReactNode;
  children: ReactNode;
}

function Part({ id, title, measure, aside, children }: PartProps) {
  return (
    <section className="ferry-part" id={id} aria-labelledby={`${id}-title`}>
      {measure ? <DimensionRule className="ferry-rule" label={measure} /> : <hr className="ferry-rule" />}
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
      {aside ? <div className="ferry-aside">{aside}</div> : null}
    </section>
  );
}

export default function ArticlePage() {
  const missed = NIGHTS.filter((night) => night.arrives > LAST_USEFUL).length;
  return (
    <div className="ferry">
      <SiteHeader brand="Slack Water" homeHref="#article" links={LINKS} actions={<ThemeToggle />} />

      <main className="ferry-page">
        <article className="uipack-page ferry-article" id="article">
          <header className="ferry-head">
            <h1>Why the last ferry missed the train</h1>
            <p className="ferry-meta">
              <time dateTime="2026-06-09">9 June 2026</time>
              <br />
              Four minutes to read
            </p>
            <p className="ferry-lede">
              On most nights the 21:30 boat reaches the mainland in time for the last train. On some it does not, and nobody could
              say which nights those would be. I timed {NIGHTS.length} crossings to find out.
            </p>
          </header>

          <Part
            id="complaint"
            title="The complaint"
            measure={`${STOPS[STOPS.length - 1].km} km, ${STOPS.length} stops`}
            aside={
              <Callout kind="note" label="Sample article">
                The ferry, the route and every crossing here are invented for this template.
              </Callout>
            }
          >
            <div className="ferry-prose">
              <p>
                The Skerry Line runs one boat between four stops. Its last sailing leaves Town at 21:30 and is due at the mainland
                at 22:24. The last train leaves at 22:34, and the walk from the pier to the platform takes six minutes. A boat
                that keeps to the timetable leaves four minutes to spare.
              </p>
              <p>
                Passengers who had missed the train said the crew were slow. The crew said they sailed the same way every night.
                Both accounts were given in good faith and they could not both be the whole story, so I stopped asking and started
                timing.
              </p>
            </div>
          </Part>

          <Part id="crossings" title="28 crossings">
            <div className="ferry-prose">
              <p>
                Each line below is one night. It starts at Town and drops to the mainland. A flat step is a stop, and every stop
                took four and a half minutes. The slope between the steps is the speed of the boat, and that is the part that
                moves.
              </p>
            </div>
            <div className="ferry-wide">
              <Figure
                number="Figure 1"
                title="Every stop takes the same time, and the sailing between them does not"
                headingLevel={3}
                caption="Distance against time for the 21:30 sailing on 28 nights. The dashed line is the timetable."
                alt={`28 lines fan out from Town at 21:30 and reach the mainland between ${clock(FIRST)} and ${clock(LAST)}. ${missed} of them arrive after 22:28, too late to walk to the 22:34 train.`}
                viewBox="0 0 1080 540"
                narrow={<Crossings narrow />}
                narrowViewBox="0 0 360 540"
                narrowBelow={760}
                chrome="quiet"
                controls={false}
                footer={
                  <ul className="ferry-key">
                    <li data-line="made">In time for the train, {NIGHTS.length - missed} nights</li>
                    <li data-line="missed">Too late for it, {missed} nights</li>
                    <li data-line="timetable">Timetable</li>
                  </ul>
                }
              >
                <Crossings />
              </Figure>
            </div>
            <div className="ferry-prose">
              <p>
                On {NIGHTS.length - missed} nights the boat was alongside by 22:28 and there was time to walk. On {missed} nights
                it was not. The earliest arrival was {clock(FIRST)} and the latest was {clock(LAST)}, nearly twelve minutes apart,
                with the same boat, the same crew and the same route.
              </p>
            </div>
          </Part>

          <Part
            id="tide"
            title="The tide"
            aside={
              <p>
                The stream is the speed of the tide along the route. I took it from the harbour&rsquo;s printed tables, at the
                hour of each sailing.
              </p>
            }
          >
            <div className="ferry-prose">
              <p>
                The boat makes 24 km/h through the water. The timetable needs its speed over the ground, which is less when the
                stream runs against it and more when the stream runs with it. Over 18 km, a stream of 3 km/h against the boat
                costs a little over six minutes. The same stream behind it saves five.
              </p>
              <p>The timetable assumes no stream at all. Sorting the nights by stream puts every miss in one row.</p>
              <table className="uipack-table" aria-label="Arrivals by stream">
                <thead>
                  <tr>
                    <th scope="col">Stream</th>
                    <th scope="col" data-num>
                      Nights
                    </th>
                    <th scope="col" data-num>
                      Arrived
                    </th>
                    <th scope="col" data-num>
                      Too late
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((row) => (
                    <tr key={row.name}>
                      <th scope="row">{row.name}</th>
                      <td data-num data-label="Nights">
                        {row.nights}
                      </td>
                      <td data-num data-label="Arrived">
                        {row.from} to {row.to}
                      </td>
                      <td data-num data-label="Too late">
                        {row.missed}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>
                High water comes about 50 minutes later each day. The 21:30 sailing therefore meets the tide in a different state
                every night, and the bad nights arrive in runs. That is why it looked like a crew in a mood.
              </p>
            </div>
          </Part>

          <Part id="rule" title="The rule">
            <div className="ferry-prose">
              <p>
                Tide tables are printed a year ahead, so the late nights can be known a year ahead as well. This function gives
                the length of a crossing for any stream.
              </p>
              <CodeBlock title="crossing.ts" lang="ts" code={RULE} />
              <p>
                The boat has 58 minutes before the walk to the platform becomes too long. That allows a stream of just under 2
                km/h. On nights when the table shows more than that, the boat should leave at 21:25.
              </p>
              <p>
                I ran the same 28 nights again with that one change. All {missed} late boats arrive by 22:26, and the other{" "}
                {NIGHTS.length - missed} sailings stay as they are.
              </p>
            </div>
          </Part>

          <Part id="next" title="What this leaves out">
            <div className="ferry-prose">
              <p>
                Twenty-eight nights cover about two rounds of spring and neap tides in one calm month. I had no strong wind, no
                fog and no boat so full that it was slow to unload. A winter gale against the tide could be slower than anything
                here, and I would want to time a few before anyone prints the new timetable.
              </p>
              <NoteCard
                href="https://example.com/reading-a-tide-table"
                kicker="Read next"
                title="Reading a tide table"
                description="How to find the stream for any hour, with one worked example from the same harbour."
                date="2026-05-18"
                minutes={6}
              />
            </div>
          </Part>
        </article>
      </main>

      <div className="uipack-page ferry-foot">
        <TitleBlock
          sites={SHEET}
          current="article"
          drawnBy="Slack Water"
          date="9 June 2026"
          note="Slack Water is an invented publication. The article and its data are samples."
        />
      </div>
    </div>
  );
}
