/*
 * Landing page: one product, one drawing, one action.
 *
 * Copy this file and landing.css into your app. With plain CSS, clear the starter's own rules from
 * src/index.css or app/globals.css and @import these in that one stylesheet (each brings "uipack/styles.css"
 * with it, and one CSS file avoids duplicate @font-face rules in Vite):
 *
 *   @import "uipack/base.css";   // page column, buttons, card, field, input, table
 *   @import "uipack/ui.css";     // header, sections, dimension rule, title block, theme toggle
 *   @import "uipack/theme.css";  // the two drawings
 *
 * With Tailwind, import none of these from JavaScript: node_modules/uipack/docs/agents/quickstart.md has the lines
 * for your stylesheet.
 *
 * Settings: none are needed. For your own colours and faces, import "uipack/brand.css" as well and set
 * --ui-brand, --ui-neutral, --ui-radius-base, --ui-font-text and --ui-font-label on :root. Put
 * themeScript() from "uipack/ui" in <head> so a dark visitor never sees a light first paint.
 *
 * Lintel is an invented product. Replace the constants at the top; the drawings read them.
 */
"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import { Exploded, Figure, Label, useFontFloor, type ExplodedLayer } from "uipack";
import { DimensionRule, Section, SiteHeader, ThemeToggle, TitleBlock } from "uipack/ui";
import "./landing.css";

/** One site, so the title block prints no sheet number. List up to four and it links them. */
const SITE = [{ id: "lintel", name: "Lintel", href: "#overview" }];

const LINKS = [
  { label: "How it works", href: "#how" },
  { label: "Six homes", href: "#homes" },
  { label: "Questions", href: "#questions" },
];

/** Top layer first. The device is drawn one unit to the millimetre. */
const DEVICE = { w: 320, d: 240 };
const LAYERS: ExplodedLayer[] = [
  { label: "Paper display", sub: "no glow after dark" },
  { label: "Touch film", sub: "press a day to add", texture: "dots" },
  { label: "Main board", sub: "awake 48 s a day", texture: "grid" },
  { label: "Two cells", sub: "371 days a charge" },
  { label: "Oak back", sub: "hangs on one screw", texture: "hatch" },
];

const FACTS = [
  { name: "Size", value: "320 × 240 mm, 14 mm deep" },
  { name: "Shows", value: "Any calendar that has a private link" },
  { name: "Charging", value: "About once a year, by USB-C" },
];

/** The seconds one wake takes. They add up to 2, and 24 wakes a day make the 48 seconds. */
const WAKE = [
  { name: "Radio on", seconds: 0.5, power: 0.44 },
  { name: "Fetch changes", seconds: 0.9, power: 0.76 },
  { name: "Redraw", seconds: 0.6, power: 0.26 },
];

const STEPS = [
  {
    title: "You add an entry",
    text: "Use the calendar on your phone as you do now. Nobody in the house has to install anything.",
  },
  {
    title: "Lintel wakes on the hour",
    text: "It turns its radio on, asks each calendar what has changed, and turns the radio off again.",
  },
  {
    title: "The page redraws",
    text: "Only the days that changed are drawn again. Then it sleeps until the next hour.",
  },
];

/** Sample data. The median of the last column is 371 days, which is 53 weeks: the grid in the band. */
const HOMES = [
  { name: "Two flatmates", entries: 9, wakes: 24, days: 412 },
  { name: "Couple on shifts", entries: 14, wakes: 24, days: 396 },
  { name: "Family of three", entries: 18, wakes: 24, days: 379 },
  { name: "Family of five", entries: 31, wakes: 24, days: 363 },
  { name: "Shared house", entries: 27, wakes: 24, days: 351 },
  { name: "Home office", entries: 22, wakes: 48, days: 318 },
];
const LONGEST = Math.max(...HOMES.map((home) => home.days));
const WEEKS = 53;

const QUESTIONS = [
  {
    q: "Which calendars work?",
    a: "Lintel reads any calendar that can give you a private iCal link. You can add up to eight of them.",
  },
  {
    q: "Can I add something from the wall?",
    a: "Yes. Press a day and Lintel sends your phone a link to type the entry. It has no keyboard of its own.",
  },
  {
    q: "What if the wifi goes down?",
    a: "Lintel keeps showing the last page it fetched, with the time it was fetched in the corner.",
  },
  {
    q: "Can it update more often?",
    a: "Yes, up to twice an hour. It costs battery: in the sample homes above, the one that did this got 318 days from a charge.",
  },
];

const round = (n: number) => Math.round(n * 10) / 10;

/** Lays flat artwork on an isometric plate: x runs along the width, y along the depth. */
const onPlate = (x: number, y: number, scale = 1) =>
  `matrix(${[0.86603, 0.5, -0.86603, 0.5].map((n) => Math.round(n * scale * 10000) / 10000).join(" ")} ${x} ${y})`;

/** A dimension line inside a drawing. `reach` is how far its end lines run back to the part it measures. */
function Dimension({
  from,
  to,
  y,
  label,
  reach = 6,
  ground = "var(--uipack-bg)",
}: {
  from: number;
  to: number;
  y: number;
  label: string;
  reach?: number;
  ground?: string;
}) {
  const size = useFontFloor(12);
  return (
    <g>
      <path
        d={`M${from} ${y}H${to}M${from} ${y - reach}V${y + 6}M${to} ${y - reach}V${y + 6}`}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.6}
      />
      <text
        x={round((from + to) / 2)}
        y={round(y + size * 0.36)}
        textAnchor="middle"
        fontSize={size}
        fontFamily="var(--uipack-mono)"
        fill="currentColor"
        stroke={ground}
        strokeWidth={10}
        paintOrder="stroke"
      >
        {label}
      </text>
    </g>
  );
}

const CELL = { w: 23, h: 34, x: -20, y: -72 };
/** Day of the month: how many entries it holds. 1 June 2026 is a Monday, so the month fills five rows. */
const ENTRIES: Record<number, number> = { 2: 1, 4: 2, 5: 1, 11: 1, 12: 2, 13: 1, 16: 1, 18: 2, 20: 1, 29: 1, 30: 2 };
const TODAY = 9;

/** What the display shows: today on the left, the month on the right. Drawn flat, then laid on the top plate. */
function CalendarFace() {
  const right = CELL.x + CELL.w * 7;
  const bottom = CELL.y + CELL.h * 5;
  const columns = Array.from({ length: 8 }, (_, i) => `M${CELL.x + i * CELL.w} ${CELL.y}V${bottom}`).join("");
  const rows = Array.from({ length: 6 }, (_, i) => `M${CELL.x} ${CELL.y + i * CELL.h}H${right}`).join("");
  return (
    <g fill="currentColor" fontFamily="var(--ui-font-display)">
      <rect x={-148} y={-108} width={296} height={216} fill="var(--uipack-bg)" stroke="currentColor" strokeOpacity={0.4} />
      <text x={-136} y={-76} fontSize={20} fontWeight={600}>
        Tuesday
      </text>
      <text x={-141} y={16} fontSize={112} fontWeight={700} letterSpacing="-0.04em">
        {TODAY}
      </text>
      <text x={-136} y={42} fontSize={20} fontWeight={600}>
        June
      </text>
      <path d="M-136 54H-38" stroke="currentColor" strokeOpacity={0.4} />
      <text x={-136} y={71} fontSize={11}>
        15:00 Dentist
      </text>
      <text x={-136} y={88} fontSize={11}>
        Bins out
      </text>
      <path d={columns + rows} fill="none" stroke="currentColor" strokeOpacity={0.22} strokeWidth={0.8} />
      {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
        <text key={i} x={CELL.x + i * CELL.w + 4} y={CELL.y - 6} fontSize={9} fillOpacity={0.7}>
          {day}
        </text>
      ))}
      {Array.from({ length: 30 }, (_, i) => {
        const x = CELL.x + (i % 7) * CELL.w;
        const y = CELL.y + Math.floor(i / 7) * CELL.h;
        const today = i + 1 === TODAY;
        return (
          <g key={i} fill={today ? "var(--ui-on-accent-fill)" : undefined}>
            {today ? <rect x={x} y={y} width={CELL.w} height={CELL.h} fill="var(--ui-accent-fill)" /> : null}
            <text x={x + 4} y={y + 11} fontSize={9} fontWeight={today ? 700 : 400}>
              {i + 1}
            </text>
            {Array.from({ length: today ? 2 : (ENTRIES[i + 1] ?? 0) }, (_, n) => (
              <rect key={n} x={x + 4} y={y + 17 + n * 6} width={n ? 10 : 15} height={3} fillOpacity={n ? 0.55 : 0.9} />
            ))}
          </g>
        );
      })}
      {/* A week away, Monday 22 to Friday 26. */}
      <rect x={CELL.x + 4} y={CELL.y + 3 * CELL.h + 18} width={CELL.w * 5 - 8} height={7} />
    </g>
  );
}

/** The hero drawing: the device pulled apart, with its display showing a real month. */
function Device({ narrow = false }: { narrow?: boolean }) {
  const scale = narrow ? 0.425 : 1;
  const at = narrow
    ? { x: 108, y: 70, gap: 64, leader: 14, thickness: 7 }
    : { x: 290, y: 160, gap: 84, leader: 44, thickness: 14 };
  const floor = at.y + at.gap * (LAYERS.length - 1) + at.thickness;
  return (
    <>
      {narrow ? null : (
        <g transform={onPlate(at.x, floor)}>
          <Dimension
            from={-DEVICE.w / 2}
            to={DEVICE.w / 2}
            y={DEVICE.d / 2 + 30}
            reach={26}
            label={`${DEVICE.w} mm`}
            ground="var(--ui-paper)"
          />
          <g transform="rotate(-90)">
            <Dimension
              from={-DEVICE.d / 2}
              to={DEVICE.d / 2}
              y={DEVICE.w / 2 + 30}
              reach={26}
              label={`${DEVICE.d} mm`}
              ground="var(--ui-paper)"
            />
          </g>
        </g>
      )}
      <Exploded {...at} w={DEVICE.w * scale} d={DEVICE.d * scale} layers={LAYERS} labelSide="right" size={narrow ? 11 : 13} />
      <g className="lintel-face" aria-hidden="true">
        <g transform={onPlate(at.x, at.y, scale)}>
          <CalendarFace />
        </g>
      </g>
    </>
  );
}

/** One day on a ruler, a mark for each wake, and one wake drawn large enough to read. */
function OneDay({ narrow = false }: { narrow?: boolean }) {
  const g = narrow
    ? { left: 14, width: 332, dim: 20, hours: 50, top: 60, line: 84, ring: 11, box: { x: 14, w: 332, y: 130, h: 116 } }
    : { left: 40, width: 1040, dim: 24, hours: 60, top: 70, line: 98, ring: 17, box: { x: 200, w: 720, y: 184, h: 168 } };
  const at = (hour: number) => round(g.left + (hour / 24) * g.width);
  const base = g.box.y + g.box.h;
  const wake = at(9);
  const middle = (g.top + g.line) / 2;
  let start = g.box.x;
  return (
    <>
      <Dimension from={g.left} to={g.left + g.width} y={g.dim} label="24 hours, 24 wakes" />
      {(narrow ? [0, 12, 24] : [0, 6, 12, 18, 24]).map((hour) => (
        <Label
          key={hour}
          x={at(hour)}
          y={g.hours}
          anchor={hour === 0 ? "start" : hour === 24 ? "end" : "middle"}
          text={`${String(hour).padStart(2, "0")}:00`}
        />
      ))}
      <path d={`M${g.left} ${g.line}H${g.left + g.width}`} stroke="currentColor" />
      <path
        d={Array.from({ length: 24 }, (_, hour) => `M${at(hour)} ${g.line}V${g.top}`).join("")}
        stroke="currentColor"
        strokeWidth={2}
      />
      <path
        d={`M${wake - g.ring} ${middle + 4}L${g.box.x} ${g.box.y}M${wake + g.ring} ${middle + 4}L${g.box.x + g.box.w} ${g.box.y}`}
        stroke="var(--uipack-accent)"
        strokeDasharray="4 4"
      />
      <circle cx={wake} cy={middle} r={g.ring} fill="var(--uipack-bg)" stroke="var(--uipack-accent)" strokeWidth={2} />
      <path d={`M${wake} ${g.line}V${g.top}`} stroke="var(--uipack-accent)" strokeWidth={3} />
      <rect
        x={g.box.x}
        y={g.box.y}
        width={g.box.w}
        height={g.box.h}
        fill="var(--uipack-surface)"
        stroke="var(--uipack-accent)"
        strokeWidth={1.5}
      />
      {WAKE.map((step) => {
        const width = round((step.seconds / 2) * g.box.w);
        const height = round(step.power * g.box.h * (narrow ? 0.9 : 1));
        const x = round(start);
        start += width;
        return (
          <g key={step.name}>
            <rect
              x={x}
              y={base - height}
              width={width}
              height={height}
              fill="color-mix(in srgb, currentColor 14%, var(--uipack-surface))"
              stroke="currentColor"
            />
            <StepName x={round(x + width / 2)} y={base - height - 10} text={step.name} />
            <Dimension from={x} to={round(x + width)} y={base + 24} label={`${step.seconds} s`} />
          </g>
        );
      })}
      {narrow ? (
        <Label x={180} y={base + 60} anchor="middle" text="One wake, 2 seconds" accent />
      ) : (
        <>
          <Label x={40} y={base - 78} text="One wake" accent />
          <Label x={40} y={base - 58} text="2 seconds" />
        </>
      )}
    </>
  );
}

function StepName({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={useFontFloor(13)} fontWeight={600} fill="currentColor">
      {text}
    </text>
  );
}

/** 371 squares, one a day, fading as the charge runs down. The two in the accent are the charging days. */
function ChargeGrid() {
  return (
    <svg
      className="lintel-year"
      viewBox="0 0 1056 136"
      role="img"
      aria-label="A grid of 371 squares, one for each day between two charges. The squares fade as the charge runs down."
    >
      {Array.from({ length: WEEKS }, (_, week) => (
        <path
          key={week}
          d={Array.from({ length: 7 }, (_, day) => `M${week * 20} ${day * 20}h16v16h-16z`).join("")}
          fill="currentColor"
          fillOpacity={Math.round((0.95 - (week / WEEKS) * 0.8) * 100) / 100}
        />
      ))}
      <path d="M0 0h16v16h-16zM1040 120h16v16h-16z" fill="var(--ui-band-cta)" />
    </svg>
  );
}

function Reserve() {
  const [sent, setSent] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
  };
  return (
    <aside className="uipack-card lintel-reserve" id="reserve" aria-labelledby="reserve-title">
      <h2 id="reserve-title">Reserve one</h2>
      <p className="lintel-reserve__price">
        $240 <span>with postage, sample price</span>
      </p>
      <p>In the box: Lintel in an oak frame, one screw, a paper drilling guide and a cable.</p>
      <form onSubmit={submit}>
        <div className="uipack-field">
          <label htmlFor="reserve-email">Email</label>
          <input
            className="uipack-input"
            id="reserve-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </div>
        <button className="uipack-btn uipack-btn--primary" type="submit">
          Reserve a Lintel
        </button>
        <p className="lintel-small" role="status">
          {sent ? "This is a sample page, so nothing was sent." : "You pay when it ships."}
        </p>
      </form>
    </aside>
  );
}

export default function LandingPage() {
  return (
    <div className="lintel" id="overview">
      <SiteHeader brand="Lintel" homeHref="#overview" links={LINKS} actions={<ThemeToggle />} />

      <main>
        <div className="lintel-hero">
          <div className="uipack-page lintel-wrap">
            <h1>A wall calendar the whole house can read.</h1>
            <div className="lintel-hero__sheet">
              <div className="lintel-hero__words">
                <div>
                  <p className="lintel-lede">
                    Lintel hangs by the door and shows the calendars you already keep. It has no speaker, no camera and no light
                    of its own, so it reads like paper.
                  </p>
                  <p>
                    <a className="uipack-btn uipack-btn--primary" href="#reserve">
                      Reserve a Lintel
                    </a>
                  </p>
                </div>
                <dl className="lintel-facts">
                  {FACTS.map((fact) => (
                    <div key={fact.name}>
                      <dt>{fact.name}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="lintel-hero__drawing">
                <Figure
                  alt="Lintel pulled apart into five layers. From the front: a paper display showing June with Tuesday the 9th marked, a touch film, the main board, two battery cells and an oak back. It is 320 millimetres wide and 240 high."
                  viewBox="0 0 760 700"
                  narrow={<Device narrow />}
                  narrowViewBox="0 0 360 410"
                  narrowBelow={640}
                  background="plain"
                  chrome="quiet"
                  controls={false}
                >
                  <Device />
                </Figure>
              </div>
            </div>
          </div>
        </div>

        <div className="uipack-page lintel-wrap lintel-block">
          <Section
            id="how"
            className="lintel-ruled"
            title="Awake for 48 seconds a day"
            note="A paper display uses power only while it changes. Lintel changes it once an hour."
          >
            <Figure
              alt="A ruler of one day with 24 marks, one for each hourly wake. One wake is drawn larger: the radio is on for 0.5 seconds, changes are fetched for 0.9 seconds and the page redraws for 0.6 seconds."
              viewBox="0 0 1120 396"
              narrow={<OneDay narrow />}
              narrowViewBox="0 0 360 318"
              narrowBelow={760}
              chrome="quiet"
              controls={false}
            >
              <OneDay />
            </Figure>
            <ol className="lintel-steps">
              {STEPS.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </Section>
        </div>

        <div className="uipack-page lintel-wrap lintel-block">
          <Section id="homes" className="lintel-ruled" title="What six homes got from a charge">
            <div className="lintel-homes">
              <p className="lintel-homes__number">
                <strong>371</strong>
                <span>days, the median of six sample homes</span>
              </p>
              <div>
                <div
                  className="uipack-table lintel-scroll"
                  role="region"
                  aria-label="Battery life in six sample homes"
                  tabIndex={0}
                >
                  <table className="uipack-table">
                    <thead>
                      <tr>
                        <th scope="col">Home</th>
                        <th scope="col" data-num>
                          Entries a week
                        </th>
                        <th scope="col" data-num>
                          Wakes a day
                        </th>
                        <th scope="col">Days on one charge</th>
                      </tr>
                    </thead>
                    <tbody>
                      {HOMES.map((home) => (
                        <tr key={home.name}>
                          <th scope="row">{home.name}</th>
                          <td data-num>{home.entries}</td>
                          <td data-num>{home.wakes}</td>
                          <td>
                            <span
                              className="lintel-days"
                              style={{ "--share": Math.round((home.days / LONGEST) * 1000) / 1000 } as CSSProperties}
                            >
                              {home.days}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="lintel-small">
                  Sample data for an invented product. The number of entries makes little difference; waking twice an hour does.
                </p>
              </div>
            </div>
          </Section>
        </div>

        <section className="lintel-band" aria-labelledby="band-title">
          <div className="uipack-page lintel-wrap">
            <h2 id="band-title">The day you charge it, and the day you charge it again.</h2>
            <ChargeGrid />
            <DimensionRule label="371 days" />
          </div>
        </section>

        <div className="uipack-page lintel-wrap lintel-end">
          <Reserve />
          <Section id="questions" title="Questions">
            <dl className="lintel-questions">
              {QUESTIONS.map(({ q, a }) => (
                <div key={q}>
                  <dt>{q}</dt>
                  <dd>{a}</dd>
                </div>
              ))}
            </dl>
          </Section>
        </div>
      </main>

      <div className="uipack-page lintel-foot">
        <TitleBlock
          sites={SITE}
          current="lintel"
          drawnBy="The Lintel workshop"
          date="9 June 2026"
          note="Lintel is an invented product. The names, prices and measurements on this page are sample data."
        />
      </div>
    </div>
  );
}
