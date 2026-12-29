/*
 * The phone app of phone.tsx in UiPack's own look: its colours, its type and its square corners, with no brand input set.
 * What it adds is the blue of a cyanotype. A plant is a print, pale while it needs water, and the water develops it.
 *
 * Copy this file and phone-prints.css, and from the folder phone/: sprig.ts (what the app knows), pieces.tsx and pieces.css
 * (the form, the settings and the second line of a row) and prints.tsx (what this look draws).
 *
 * Load "uipack/base.css", "uipack/mobile.css" and "uipack/brand.css", in this order. In a native shell (Capacitor), load
 * "uipack/tokens.css", "uipack/parts/base.css", "uipack/parts/mobile.css" and "uipack/parts/brand.css" instead: they name no
 * font file, and a font that is named is packed into the app. This look is set in IBM Plex, so add an @font-face for each
 * file it uses: IBM Plex Sans 400, 500, 600 and 700, from "uipack/fonts/ibm-plex-sans-latin-400-normal.woff2" and so on, and
 * IBM Plex Mono 400, from "uipack/fonts/ibm-plex-mono-latin-400-normal.woff2", for the dates.
 *
 * index.html needs these lines, or there is no night and the page stops short of the phone's edges:
 *
 *   <html lang="en" data-ui-theme="system">
 *   <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
 *
 * The rules behind it: node_modules/uipack/docs/system/mobile.md. The shell, Back and the bars:
 * node_modules/uipack/docs/recipes/phone-app.md.
 *
 * Sprig is an invented app and every plant is sample data.
 */
"use client";

import { type CSSProperties, useState } from "react";
import {
  ActionDock,
  AppBar,
  Facts,
  LargeTitle,
  List,
  MobileApp,
  Row,
  showToast,
  TabBar,
  TaskButton,
  TaskRow,
  usePages,
} from "uipack/mobile";
import { Note, PlantSheet, Settings } from "./phone/pieces";
import { CALENDAR, DROP, LEAF, PENCIL, PLUS, Print, SLIDERS } from "./phone/prints";
import { ago, cap, date, day, days, type Kind, left, LIGHT, morning, type Plant, state, useSprig, watered } from "./phone/sprig";
import "./phone-prints.css";

const PLACES = [
  { id: "", label: "Today", href: "#/", icon: CALENDAR },
  { id: "plants", label: "Plants", href: "#/plants", icon: LEAF },
  { id: "settings", label: "Settings", href: "#/settings", icon: SLIDERS },
];
const TABS = PLACES.map((p) => p.id);
/** The pictures to pick from, in the form. */
const picture = (kind: Kind) => <Print kind={kind} />;
/** So many prints are on the sheet over "All watered". */
const ROOM = 5;

export default function PhoneApp() {
  const { at, move, titleRef, go, back } = usePages({ tabs: TABS });
  const sprig = useSprig();
  // The address of the page whose sheet is open: a sheet belongs to its page, and goes when the page does.
  const [editing, setEditing] = useState<string>();
  const close = () => setEditing(undefined);
  if (editing !== undefined && editing !== at) close();

  const plant = sprig.plants.find((p) => `plants/${p.id}` === at);
  if (plant)
    return (
      <MobileApp className="sprig">
        <AppBar
          title={plant.name}
          titleRef={titleRef}
          onBack={() => back("plants")}
          actions={[{ label: `Edit ${plant.name}`, icon: PENCIL, onClick: () => setEditing(at) }]}
        />
        <main key={at} className="uipack-mobile-page" data-move={move}>
          <div className="sprig-head sprig-tall">
            <Plate p={plant} carry />
            <LargeTitle over={plant.name}>{state(plant)}</LargeTitle>
          </div>
          {plant.last !== undefined && <Dimension p={plant} />}
          <Facts
            items={[
              ["Water every", plant.every === 1 ? "day" : days(plant.every)],
              ...(plant.room ? [["Room", plant.room] as const] : []),
              ["Light", LIGHT.find(([id]) => id === plant.light)![1]],
            ]}
          />
          <ActionDock>
            <TaskButton
              done={watered(plant)}
              onDone={(done) => sprig.water(plant, done)}
              doText={<>{DROP} Water</>}
              undoText="Undo watering"
            />
          </ActionDock>
        </main>
        {editing === at && (
          <PlantSheet
            plant={plant}
            picture={picture}
            onClose={close}
            save={(facts) => {
              sprig.save(plant.id, facts);
              close();
              showToast(`${facts.name} saved`);
            }}
            // The page goes first, then its plant.
            remove={() =>
              back("plants", () => showToast(`${plant.name} deleted`, { label: "Undo", onClick: sprig.remove(plant) }))
            }
          />
        )}
      </MobileApp>
    );

  // An old link, or a plant that was deleted meanwhile.
  if (!TABS.includes(at))
    return (
      <MobileApp className="sprig">
        <AppBar title="Plant not found" titleRef={titleRef} onBack={() => back("plants")} />
        <main key={at} className="uipack-mobile-page" data-move={move}>
          <div className="sprig-head sprig-tall">
            <Plate />
            <LargeTitle note="It may have been deleted.">Plant not found</LargeTitle>
          </div>
          <ActionDock>
            <button type="button" className="uipack-btn sprig-plain" onClick={() => go("plants", true)}>
              See all plants
            </button>
          </ActionDock>
        </main>
      </MobileApp>
    );

  const { plants, today, due, coming } = sprig;
  // What was watered today is left out: its own row says when it is due again.
  const next = coming.filter((p) => !today.includes(p)).slice(0, 4);
  const empty = !plants.length && at !== "settings";
  const title = at === "" || empty ? sprig.answer : PLACES.find((p) => p.id === at)!.label;
  // Nothing is due, so every print has developed.
  const done = today.length ? today : coming;

  const row = (p: Plant, room = false) => (
    <TaskRow
      key={p.id}
      lead={<Plate p={p} carry />}
      title={p.name}
      note={<Note p={p} room={room} />}
      href={`#/plants/${p.id}`}
      done={watered(p)}
      onDone={(done) => sprig.water(p, done)}
      doLabel={`Water ${p.name}`}
      undoLabel={`Undo watering ${p.name}`}
      slideText={["Water", "Undo"]}
      icon={DROP}
      quiet={morning(p) > 0}
    />
  );
  return (
    <MobileApp className="sprig">
      <AppBar
        title={title}
        rest={at === "" && <Day n={0} />}
        titleRef={titleRef}
        actions={at === "plants" ? [{ label: "Add a plant", icon: PLUS, onClick: () => setEditing(at) }] : undefined}
      />
      <main key={at} className="uipack-mobile-page" data-move={move}>
        {at === "settings" ? (
          <>
            <div className="sprig-head">
              <LargeTitle>{title}</LargeTitle>
            </div>
            <Settings {...sprig} />
          </>
        ) : empty ? (
          <>
            <div className="sprig-head sprig-tall">
              <Plate />
              <LargeTitle note={sprig.why}>{title}</LargeTitle>
            </div>
            <button type="button" className="uipack-btn uipack-btn--wide sprig-plain" onClick={() => setEditing(at)}>
              Add a plant
            </button>
          </>
        ) : at === "plants" ? (
          <>
            <div className="sprig-head">
              <LargeTitle>{title}</LargeTitle>
            </div>
            {sprig.rooms.map((room) => (
              <List key={room.name} title={room.name || "No room"}>
                {room.plants.map((p) => row(p))}
              </List>
            ))}
          </>
        ) : (
          <>
            <div className="sprig-head sprig-day">
              <LargeTitle note={sprig.why}>{title}</LargeTitle>
              {/* One print on the other, the first on top. Watered, it develops and then goes, and the next lies there. */}
              <div className="sprig-pile" aria-hidden="true">
                {[...today].reverse().map((p) => (
                  <Plate key={p.id} p={p} />
                ))}
              </div>
              {/* All of them on one sheet, once all are watered. */}
              <div className="sprig-contact" data-on={!due.length || undefined} aria-hidden="true">
                {done.slice(0, ROOM).map((p) => (
                  <Plate key={p.id} p={p} />
                ))}
                {done.length > ROOM && <p>+{done.length - ROOM} more</p>}
              </div>
            </div>
            {today.length > 0 && <List label="Today">{today.map((p) => row(p, true))}</List>}
            {next.length > 0 && (
              <List title="Next">
                {next.map((p) => (
                  <Row
                    key={p.id}
                    lead={<Plate p={p} carry />}
                    title={p.name}
                    value={cap(day(left(p)))}
                    href={`#/plants/${p.id}`}
                  />
                ))}
              </List>
            )}
          </>
        )}
      </main>
      <TabBar current={at} items={PLACES} />
      {editing === at && at !== "settings" && (
        <PlantSheet
          picture={picture}
          onClose={close}
          save={(facts, last) => {
            const id = sprig.add(facts, last);
            close();
            // Its row says that it is there, once it is in view.
            requestAnimationFrame(() => document.querySelector(`[href="#/plants/${id}"]`)?.scrollIntoView({ block: "center" }));
          }}
        />
      )}
    </MobileApp>
  );
}

/* ==================== Its own parts ==================== */
/** A plant's print. It is pale while the plant needs water, and hangs when that is late. No plant is a first pair of leaves. */
const Plate = ({ p, carry }: { p?: Plant; carry?: boolean }) => (
  <span
    className="sprig-plate"
    data-state={!p || left(p) === 0 ? "due" : left(p) < 0 ? "late" : undefined}
    // The same on the small print and the large one, so it grows from the row into the page.
    data-carry={carry ? `plants/${p!.id}` : undefined}
  >
    <Print kind={p?.kind ?? "sprout"} />
  </span>
);

/** The day that is n days from now, as a date. */
const Day = ({ n }: { n: number }) => (
  <span className="sprig-date">{date(n, { weekday: "short", day: "numeric", month: "short" })}</span>
);

/** A dimension line from the last watering to the day it is due, with a tick for each day. When it is late, on to today. */
function Dimension({ p }: { p: Plant }) {
  const late = left(p) < 0;
  const gone = ago(p)!;
  const long = Math.max(p.every, gone);
  // Two of the three days are at the ends. This is the third one, which is named above the line.
  const mark = (late ? p.every : gone) / long;
  return (
    <div className="sprig-dimension" data-late={late || undefined} style={{ "--mark": mark, "--days": long } as CSSProperties}>
      <p>
        {late ? (
          <>
            Due <Day n={left(p)} />
          </>
        ) : (
          mark > 0 && mark < 1 && "Today"
        )}
      </p>
      <div aria-hidden="true" />
      <p>
        Watered <Day n={-gone} />
      </p>
      <p>
        {late ? "Today" : "Due"} <Day n={Math.max(0, left(p))} />
      </p>
    </div>
  );
}
