/*
 * Dashboard: an app page with a plan, stat tiles, a chart, a dense table, a form, an empty state and a dialog.
 *
 * Copy this file and dashboard.css into your app. With plain CSS, clear the starter's own rules from
 * src/index.css or app/globals.css and @import these in that one stylesheet (each brings "uipack/styles.css"
 * with it, and one CSS file avoids duplicate @font-face rules in Vite):
 *
 *   @import "uipack/base.css";   // shell, buttons, card, field, input, table, status, empty, dialog
 *   @import "uipack/ui.css";     // stat tiles, theme toggle
 *   @import "uipack/charts.css"; // the chart
 *   @import "uipack/theme.css";  // the pontoon plan
 *
 * With Tailwind, import none of these from JavaScript: node_modules/uipack/docs/agents/quickstart.md has the lines
 * for your stylesheet.
 *
 * Settings: none are needed. A denser screen is one line, --ui-density: 0.8 on :root. For your own colours and
 * faces, import "uipack/brand.css" as well and set --ui-brand, --ui-neutral, --ui-radius-base, --ui-font-text and
 * --ui-font-label. Put themeScript() from "uipack/ui" in <head> so a dark visitor never sees a light first paint.
 *
 * Quay is an invented product and every boat is sample data. The headline, the plan, the tiles and the end of the
 * chart are all counted from BOOKINGS, so they cannot disagree with the table.
 */
"use client";

import { useRef, useState, type FormEvent } from "react";
import { Figure, useFontFloor } from "uipack";
import { SeriesChart } from "uipack/charts";
import { StatTiles, ThemeToggle } from "uipack/ui";
import "./dashboard.css";

type State = "in" | "due" | "late" | "left";

interface Booking {
  berth: string;
  boat: string;
  /** Metres. */
  length: number;
  arrives: string;
  nights: number;
  state: State;
  paid: boolean;
}

const VIEWS = [
  { id: "tonight", name: "Tonight", href: "#tonight" },
  { id: "bookings", name: "Bookings", href: "#bookings" },
  { id: "nights", name: "Nights", href: "#nights" },
  { id: "settings", name: "Settings", href: "#settings" },
];

/** Pounds per metre of boat, per night. Sample price. */
const RATE = 2.9;
/** A berth is 12 metres long. */
const BERTH_LENGTH = 12;
const PER_SIDE = 12;
const BERTHS = ["A", "B"].flatMap((side) => Array.from({ length: PER_SIDE }, (_, i) => `${side}${i + 1}`));

const BOOKINGS: Booking[] = [
  { berth: "A8", boat: "Old Money", length: 11.6, arrives: "15:00", nights: 1, state: "late", paid: false },
  { berth: "A5", boat: "Fennel", length: 11.2, arrives: "18:30", nights: 2, state: "due", paid: true },
  { berth: "B3", boat: "Wren", length: 8.4, arrives: "19:15", nights: 1, state: "due", paid: false },
  { berth: "B8", boat: "Lodestar", length: 11.4, arrives: "20:00", nights: 3, state: "due", paid: true },
  { berth: "A1", boat: "Marigold", length: 9.2, arrives: "11:20", nights: 2, state: "in", paid: true },
  { berth: "A2", boat: "Kestrel", length: 10.4, arrives: "Mon", nights: 4, state: "in", paid: true },
  { berth: "A4", boat: "Small Hours", length: 8.1, arrives: "13:05", nights: 1, state: "in", paid: false },
  { berth: "A7", boat: "Tern", length: 9.8, arrives: "12:40", nights: 1, state: "in", paid: true },
  { berth: "A9", boat: "Juniper", length: 8.6, arrives: "Sun", nights: 5, state: "in", paid: true },
  { berth: "A11", boat: "Harriet B", length: 10.9, arrives: "14:10", nights: 2, state: "in", paid: true },
  { berth: "B1", boat: "Skylark", length: 7.9, arrives: "Mon", nights: 3, state: "in", paid: true },
  { berth: "B2", boat: "Two Brothers", length: 11, arrives: "10:45", nights: 1, state: "in", paid: false },
  { berth: "B5", boat: "Penny Plain", length: 9.5, arrives: "14:35", nights: 2, state: "in", paid: true },
  { berth: "B6", boat: "Calloway", length: 10.1, arrives: "Sat", nights: 7, state: "in", paid: true },
  { berth: "B10", boat: "Bluestocking", length: 9, arrives: "15:20", nights: 1, state: "in", paid: true },
  { berth: "A3", boat: "Patience", length: 8.8, arrives: "Mon", nights: 1, state: "left", paid: true },
  { berth: "B12", boat: "Halcyon", length: 10.6, arrives: "Sun", nights: 2, state: "left", paid: true },
];

/** The shape and colour come from uipack-status; the word is always there. */
const STATUS: Record<State, { tone: "ok" | "wait" | "bad" | "off"; word: string }> = {
  in: { tone: "ok", word: "In berth" },
  due: { tone: "wait", word: "Due" },
  late: { tone: "bad", word: "Late" },
  left: { tone: "off", word: "Left" },
};

const FILTERS: { id: State | "all"; name: string }[] = [
  { id: "all", name: "All" },
  { id: "due", name: "Due" },
  { id: "in", name: "In berth" },
  { id: "left", name: "Left" },
];

/** Berths taken on each of the last 28 nights, Wednesday 13 May to Tuesday 9 June. Tonight is counted live. */
const NIGHTS = [9, 10, 14, 16, 12, 9, 8, 9, 11, 15, 18, 14, 13, 10, 11, 14, 22, 24, 19, 12, 11, 12, 13, 17, 19, 15, 12];
const LAST_YEAR = [7, 8, 11, 13, 10, 7, 6, 7, 9, 12, 14, 11, 11, 8, 9, 10, 15, 18, 15, 10, 8, 9, 10, 13, 15, 12, 9, 11];
const dateOf = (i: number) => (i < 19 ? `2026-05-${13 + i}` : `2026-06-${String(i - 18).padStart(2, "0")}`);
const shortDate = (iso: string) => `${Number(iso.slice(8))} ${iso.slice(5, 7) === "05" ? "May" : "June"}`;

const taken = (b: Booking) => b.state !== "left";
const price = (b: Booking) => Math.round(b.length * b.nights * RATE);

const round = (n: number) => Math.round(n * 10) / 10;

/** A hull with its bow at the origin, running down the page for `l` units. */
function hull(l: number) {
  const beam = round(l * 0.15);
  const bow = round(l * 0.135);
  const stern = round(l * 0.12);
  const [a, b, c] = [round(l * 0.12), round(l * 0.36), round(l * 0.62)];
  return `M0 0C${bow} ${a} ${beam} ${b} ${beam} ${c}L${stern} ${l}H${-stern}L${-beam} ${c}C${-beam} ${b} ${-bow} ${a} 0 0Z`;
}

function Boat({ booking, picked }: { booking: Booking; picked: boolean }) {
  const l = round(booking.length * 10);
  const half = round(l * 0.08);
  const top = round(l * 0.42);
  return (
    <g className="quay-boat" data-state={booking.state} data-picked={picked || undefined}>
      <path className="quay-boat__hull" d={hull(l)} />
      <path
        className="quay-boat__deck"
        d={`M${-half} ${top}h${2 * half}v${round(l * 0.32)}h${-2 * half}zM0 ${round(l * 0.1)}V${top}`}
      />
    </g>
  );
}

interface BerthNameProps {
  x: number;
  y: number;
  name: string;
  anchor: "start" | "middle" | "end";
  free: boolean;
  picked: boolean;
}

function BerthName({ x, y, name, anchor, free, picked }: BerthNameProps) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={useFontFloor(12)}
      fontFamily="var(--uipack-mono)"
      fontWeight={free ? 400 : 600}
      fill={picked ? "var(--uipack-accent-ink)" : free ? "var(--uipack-muted)" : "currentColor"}
    >
      {name}
    </text>
  );
}

interface PontoonProps {
  bookings: Booking[];
  picked: string | null;
  narrow?: boolean;
}

/** Two rows of berths on one walkway, to scale: ten units to the metre. On a phone the walkway runs down the page. */
function Pontoon({ bookings, picked, narrow = false }: PontoonProps) {
  const pitch = narrow ? 38 : 84;
  const start = narrow ? 14 : 48;
  const walk = narrow ? { near: 146, far: 214 } : { near: 146, far: 192 };
  const length = BERTH_LENGTH * 10;
  const end = start + PER_SIDE * pitch;
  const dividers = Array.from({ length: PER_SIDE + 1 }, (_, i) => {
    const at = start + i * pitch;
    return narrow
      ? `M${walk.near} ${at}h${-length}M${walk.far} ${at}h${length}`
      : `M${at} ${walk.near}v${-length}M${at} ${walk.far}v${length}`;
  }).join("");
  return (
    <>
      <path d={dividers} fill="none" stroke="currentColor" strokeOpacity={0.35} />
      {narrow ? (
        <rect x={walk.near} y={0} width={walk.far - walk.near} height={end + 14} className="quay-walk" />
      ) : (
        <rect x={0} y={walk.near} width={end + 16} height={walk.far - walk.near} className="quay-walk" />
      )}
      {BERTHS.map((name, n) => {
        const near = n < PER_SIDE;
        const at = start + (n % PER_SIDE) * pitch + pitch / 2;
        const edge = near ? walk.near - 7 : walk.far + 7;
        const booking = bookings.find((b) => b.berth === name && taken(b));
        // The hull is drawn with its bow at the walkway, so each side turns it to face away.
        const turn = narrow ? (near ? 90 : -90) : near ? 180 : 0;
        const spot = narrow ? `translate(${edge} ${at}) rotate(${turn})` : `translate(${at} ${edge}) rotate(${turn})`;
        const label: Pick<BerthNameProps, "x" | "y" | "anchor"> = narrow
          ? { x: near ? walk.near + 5 : walk.far - 5, y: at + 4, anchor: near ? "start" : "end" }
          : { x: at, y: near ? walk.near + 16 : walk.far - 7, anchor: "middle" };
        return (
          <g key={name}>
            {booking ? (
              <g transform={spot}>
                <Boat booking={booking} picked={picked === name} />
              </g>
            ) : null}
            <BerthName {...label} name={name} free={!booking} picked={picked === name} />
          </g>
        );
      })}
      {narrow ? null : <SlipLength x={end + 26} from={walk.near - length} to={walk.near} />}
    </>
  );
}

function SlipLength({ x, from, to }: { x: number; from: number; to: number }) {
  const size = useFontFloor(12);
  return (
    <g>
      <path
        d={`M${x} ${from}V${to}M${x - 6} ${from}h12M${x - 6} ${to}h12`}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.6}
      />
      <text x={x + 10} y={(from + to) / 2 + size * 0.36} fontSize={size} fontFamily="var(--uipack-mono)" fill="currentColor">
        {BERTH_LENGTH} m
      </text>
    </g>
  );
}

function Status({ state }: { state: State }) {
  return (
    <span className="uipack-status" data-tone={STATUS[state].tone}>
      {STATUS[state].word}
    </span>
  );
}

/** Matches the hull fill and dashed/error outline drawn on the pontoon plan. */
function PlanKeyItem({ state }: { state: Exclude<State, "left"> }) {
  return (
    <span className="quay-key__item" data-state={state}>
      <svg className="quay-key__mark" viewBox="0 0 28 14" width="24" height="12" aria-hidden="true">
        <g className="quay-boat" data-state={state}>
          <path className="quay-boat__hull" d="M26 7C22 3 17 2 11 2L2 3V11L11 12C17 12 22 11 26 7Z" />
        </g>
      </svg>
      {STATUS[state].word}
    </span>
  );
}

function Settings() {
  const [saved, setSaved] = useState(false);
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(true);
  };
  return (
    <form className="uipack-card quay-panel" id="settings" onSubmit={save} onChange={() => setSaved(false)}>
      <h2>Late boats</h2>
      <div className="quay-fields">
        <div className="uipack-field">
          <label htmlFor="quay-hold">Hold the berth for</label>
          <select className="uipack-input" id="quay-hold" name="hold" defaultValue="4">
            <option value="2">2 hours</option>
            <option value="4">4 hours</option>
            <option value="0">The whole night</option>
          </select>
        </div>
        <div className="uipack-field">
          <label htmlFor="quay-last">Latest arrival</label>
          <input className="uipack-input" id="quay-last" name="last" type="time" defaultValue="22:00" />
        </div>
      </div>
      <div className="uipack-field">
        <label htmlFor="quay-text">Message to the skipper</label>
        <textarea
          className="uipack-input"
          id="quay-text"
          name="text"
          rows={3}
          aria-describedby="quay-text-help"
          defaultValue="We are holding your berth until 19:00. Call the office if you need longer."
        />
        <small id="quay-text-help">Sent by text one hour after the arrival time passes.</small>
      </div>
      <label>
        <input type="checkbox" name="call" defaultChecked />
        Remind the office to call if there is no reply
      </label>
      <div className="quay-actions">
        <button className="uipack-btn" type="submit">
          Save
        </button>
        <p role="status">{saved ? "Saved. This is a sample form, so nothing left the page." : ""}</p>
      </div>
    </form>
  );
}

export default function DashboardPage() {
  const [bookings, setBookings] = useState(BOOKINGS);
  const [filter, setFilter] = useState<State | "all">("all");
  const [picked, setPicked] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const tonight = bookings.filter(taken);
  const due = tonight.filter((b) => b.state === "due" || b.state === "late");
  const late = tonight.filter((b) => b.state === "late");
  const unpaid = tonight.filter((b) => !b.paid);
  const owed = unpaid.reduce((sum, b) => sum + price(b), 0);
  const freeBerths = BERTHS.filter((name) => !tonight.some((b) => b.berth === name));
  const nights = [...NIGHTS, tonight.length];
  const change = tonight.length - nights[nights.length - 8];
  // "Due" lists the late boats too: the office is still waiting for both.
  const rows = bookings.filter((b) => filter === "all" || b.state === filter || (filter === "due" && b.state === "late"));
  const chosen = tonight.find((b) => b.berth === picked);

  const open = () => dialog.current?.showModal();
  const book = (event: FormEvent<HTMLFormElement>) => {
    const form = event.currentTarget;
    const data = new FormData(form);
    const berth = String(data.get("berth"));
    setBookings((all) => [
      {
        berth,
        boat: String(data.get("boat")),
        length: Number(data.get("length")),
        arrives: String(data.get("arrives")),
        nights: Number(data.get("nights")),
        state: "due",
        paid: false,
      },
      ...all.filter((b) => b.berth !== berth || taken(b)),
    ]);
    setPicked(berth);
    setFilter("all");
    form.reset();
  };

  return (
    <div className="uipack-shell quay">
      <aside>
        <a href="#tonight">Quay</a>
        <nav aria-label="Quay">
          {VIEWS.map((view, i) => (
            <a key={view.id} href={view.href} aria-current={i === 0 ? "page" : undefined}>
              {view.name}
            </a>
          ))}
        </nav>
        <footer>
          <p>
            Sample Harbour
            <br />
            Invented product, sample data
          </p>
          <ThemeToggle />
        </footer>
      </aside>

      <main id="tonight">
        <header>
          <div>
            <h1>
              {freeBerths.length} {freeBerths.length === 1 ? "berth" : "berths"} free tonight
            </h1>
            <p>Tuesday 9 June, counted at 16:10</p>
          </div>
          <button className="uipack-btn uipack-btn--primary" type="button" onClick={open} disabled={freeBerths.length === 0}>
            New booking
          </button>
        </header>

        <Figure
          className="quay-plan"
          alt={`Plan of the pontoon. ${tonight.length} of ${BERTHS.length} berths are taken. Free berths: ${freeBerths.join(", ")}.`}
          viewBox="0 0 1140 338"
          narrow={<Pontoon bookings={bookings} picked={picked} narrow />}
          narrowViewBox="0 0 360 484"
          narrowBelow={760}
          chrome="quiet"
          controls={false}
          footer={
            <div className="quay-key">
              <PlanKeyItem state="in" />
              <PlanKeyItem state="due" />
              <PlanKeyItem state="late" />
              <p role="status">
                {chosen
                  ? `${chosen.boat} in ${chosen.berth}, ${chosen.length} m`
                  : "Pick a boat in the table to find it on the plan."}
              </p>
            </div>
          }
        >
          <Pontoon bookings={bookings} picked={picked} />
        </Figure>

        <StatTiles
          items={[
            {
              label: "Berths taken",
              value: `${tonight.length} of ${BERTHS.length}`,
              delta: `${change < 0 ? "−" : "+"}${Math.abs(change)} on last Tuesday`,
              tone: change < 0 ? "neg" : "pos",
              trend: nights.slice(-8),
            },
            {
              label: "Still to arrive",
              value: String(due.length),
              delta: late.length ? `${late.length} late` : "None late",
              tone: late.length ? "neg" : "neutral",
              trend: [3, 5, 6, 8, 5, 3, 2, due.length],
            },
            {
              label: "Still to collect",
              value: `£${owed}`,
              delta: `From ${unpaid.length} boats`,
              trend: [140, 96, 210, 260, 180, 75, 88, owed],
            },
            {
              label: "Fuel sold this week",
              value: "1,840 L",
              delta: "−6% on last week",
              trend: [1510, 1620, 1590, 1780, 2210, 1990, 1957, 1840],
            },
          ]}
        />

        <div className="quay-records">
          <section id="bookings" aria-labelledby="bookings-title">
            <div className="quay-head">
              <h2 id="bookings-title">Bookings</h2>
              <div className="quay-filter" role="group" aria-label="Which bookings to show">
                {FILTERS.map(({ id, name }) => (
                  <button
                    key={id}
                    className="uipack-btn uipack-btn--quiet"
                    type="button"
                    aria-pressed={filter === id}
                    onClick={() => setFilter(id)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
            <div className="uipack-table quay-scroll" role="region" aria-label="Bookings table" tabIndex={0}>
              <table className="uipack-table quay-table">
                <thead>
                  <tr>
                    <th scope="col">Berth</th>
                    <th scope="col">Boat</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="quay-wide" data-num>
                      Length
                    </th>
                    <th scope="col" className="quay-wide" data-num>
                      Arrives
                    </th>
                    <th scope="col" className="quay-wide" data-num>
                      Nights
                    </th>
                    <th scope="col" data-num>
                      To pay
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((b) => (
                    <tr key={b.berth} data-state={picked === b.berth && taken(b) ? "selected" : undefined}>
                      <td className="quay-berth">{b.berth}</td>
                      <th scope="row">
                        {taken(b) ? (
                          <button
                            type="button"
                            aria-pressed={picked === b.berth}
                            onClick={() => setPicked(picked === b.berth ? null : b.berth)}
                          >
                            {b.boat}
                          </button>
                        ) : (
                          <span>{b.boat}</span>
                        )}
                      </th>
                      <td>
                        <Status state={b.state} />
                      </td>
                      <td className="quay-wide" data-num>
                        {b.length.toFixed(1)} m
                      </td>
                      <td className="quay-wide" data-num>
                        {b.arrives}
                      </td>
                      <td className="quay-wide" data-num>
                        {b.nights}
                      </td>
                      <td data-num>{b.paid ? "Paid" : `£${price(b)}`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="quay-waiting" aria-labelledby="waiting-title">
            <h2 id="waiting-title">Waiting list</h2>
            <div className="uipack-empty">
              <svg
                viewBox="0 0 120 96"
                width="120"
                height="96"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path d="M4 72c10 0 10 6 20 6s10-6 20-6 10 6 20 6 10-6 20-6 10 6 20 6 6-3 12-5" strokeOpacity={0.5} />
                <path d="M44 68l8-36h16l8 36M49 46h22M46 58h28M60 32V18M52 18h16" />
                <circle cx={60} cy={11} r={5} fill="var(--ui-accent-fill)" />
              </svg>
              <h3>Nobody is waiting</h3>
              <p>When every berth is taken, new requests are kept here in the order they came in.</p>
            </div>
          </section>
        </div>

        <div className="quay-lower" id="nights">
          <SeriesChart
            title="Berths taken each night"
            subtitle="13 May to 9 June, 24 berths"
            ariaLabel="Berths taken each night for four weeks, this year and last year. The regatta on 30 May filled all 24."
            series={[
              {
                id: "this-year",
                label: "This year",
                color: "var(--ui-data-1)",
                area: true,
                points: nights.map((y, i) => ({ x: dateOf(i), y })),
              },
              { id: "last-year", label: "Last year", dashed: true, points: LAST_YEAR.map((y, i) => ({ x: dateOf(i), y })) },
            ]}
            markers={[{ x: "2026-05-30", label: "Regatta" }]}
            formatValue={(value) => String(Math.round(value))}
            formatX={shortDate}
            height={320}
          />
          <Settings />
        </div>
      </main>

      <dialog className="uipack-dialog" ref={dialog} aria-labelledby="book-title">
        <form className="quay-panel" method="dialog" onSubmit={book}>
          <h2 id="book-title">New booking</h2>
          <div className="uipack-field">
            <label htmlFor="book-boat">Boat</label>
            <input className="uipack-input" id="book-boat" name="boat" autoComplete="off" required />
          </div>
          <div className="quay-fields">
            <div className="uipack-field">
              <label htmlFor="book-length">Length in metres</label>
              <input
                className="uipack-input"
                id="book-length"
                name="length"
                type="number"
                min={4}
                max={BERTH_LENGTH}
                step={0.1}
                defaultValue={9}
                required
              />
            </div>
            <div className="uipack-field">
              <label htmlFor="book-berth">Berth</label>
              <select className="uipack-input" id="book-berth" name="berth">
                {freeBerths.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </div>
            <div className="uipack-field">
              <label htmlFor="book-arrives">Arrives</label>
              <input className="uipack-input" id="book-arrives" name="arrives" type="time" defaultValue="19:00" required />
            </div>
            <div className="uipack-field">
              <label htmlFor="book-nights">Nights</label>
              <input
                className="uipack-input"
                id="book-nights"
                name="nights"
                type="number"
                min={1}
                max={14}
                defaultValue={1}
                required
              />
            </div>
          </div>
          <div className="quay-actions">
            <button className="uipack-btn uipack-btn--primary" type="submit">
              Book the berth
            </button>
            <button className="uipack-btn uipack-btn--quiet" type="button" onClick={() => dialog.current?.close()}>
              Cancel
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
