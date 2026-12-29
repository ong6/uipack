/*
 * Phone app: what is due, done in one tap or one slide; every plant, a page for each, a form in a sheet, settings, and
 * the states between: nothing due, all done, nothing yet, gone.
 *
 * Copy this file and phone.css, and from the folder phone/: sprig.ts (what the app knows), pieces.tsx and pieces.css (the
 * form, the settings and the second line of a row) and portraits.tsx (what this look draws).
 *
 * In a native shell (Capacitor), start your one stylesheet with these. They leave out UiPack's font files, since a font
 * named in the CSS is packed into the app:
 *
 *   @import "uipack/tokens.css";
 *   @import "uipack/parts/base.css";   // buttons, fields, switches
 *   @import "uipack/parts/mobile.css"; // the parts below
 *   @import "uipack/parts/brand.css";  // last: phone.css sets your inputs
 *
 * Only the headlines are in a font that is not the phone's own. For it, add one @font-face: "Instrument Sans", weight 700,
 * from "uipack/fonts/instrument-sans-latin-700-normal.woff2". On the web, "uipack/base.css", "uipack/mobile.css" and
 * "uipack/brand.css" do all of this with the fonts of "uipack/styles.css".
 *
 * index.html needs these lines, or there is no night and the page stops short of the phone's edges:
 *
 *   <html lang="en" data-ui-theme="system">
 *   <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
 *
 * The rules behind it: node_modules/uipack/docs/system/mobile.md. The shell, Back and the bars:
 * node_modules/uipack/docs/recipes/phone-app.md. The same app in other looks: phone-sill and phone-prints.
 *
 * Sprig is an invented app and every plant is sample data.
 */
"use client";

import { useState } from "react";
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
import { CALENDAR, DROP, LEAF, PENCIL, PLUS, Portrait, SLIDERS } from "./phone/portraits";
import { Course, Note, PlantSheet, Settings } from "./phone/pieces";
import { cap, date, day, days, type Kind, left, LIGHT, morning, type Plant, state, useSprig, watered } from "./phone/sprig";
import "./phone.css";

const PLACES = [
  { id: "", label: "Today", href: "#/", icon: CALENDAR },
  { id: "plants", label: "Plants", href: "#/plants", icon: LEAF },
  { id: "settings", label: "Settings", href: "#/settings", icon: SLIDERS },
];
const TABS = PLACES.map((p) => p.id);
/** The pictures to pick from, in the form. */
const picture = (kind: Kind) => <Portrait kind={kind} />;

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
      // The ground of the picture is the ground of the page's top, up to the phone's own bar.
      <MobileApp look="panels" className={`sprig sprig-plant sprig-${plant.kind}`}>
        <AppBar
          title={plant.name}
          titleRef={titleRef}
          onBack={() => back("plants")}
          actions={[{ label: `Edit ${plant.name}`, icon: PENCIL, onClick: () => setEditing(at) }]}
        />
        <main key={at} className="uipack-mobile-page" data-move={move}>
          <Picture p={plant} large />
          <LargeTitle over={plant.name}>{state(plant)}</LargeTitle>
          {plant.last !== undefined && <Course p={plant} />}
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
      <MobileApp look="panels" className="sprig sprig-plant sprig-pot">
        <AppBar title="Plant not found" titleRef={titleRef} onBack={() => back("plants")} />
        <main key={at} className="uipack-mobile-page" data-move={move}>
          <Portrait kind="pot" className="sprig-large" />
          <LargeTitle note="It may have been deleted.">Plant not found</LargeTitle>
          <ActionDock>
            <button type="button" className="uipack-btn uipack-btn--primary" onClick={() => go("plants", true)}>
              See all plants
            </button>
          </ActionDock>
        </main>
      </MobileApp>
    );

  const { plants, today, due } = sprig;
  // What was watered today is left out: its own row says when it is due again.
  const next = sprig.coming.filter((p) => !today.includes(p)).slice(0, 4);
  const empty = !plants.length && at !== "settings";
  const title = at === "" || empty ? sprig.answer : PLACES.find((p) => p.id === at)!.label;
  // The one the page is about: it leans in beside the words.
  const first = due[0] ?? today[0] ?? sprig.coming[0];
  // The ground is the state: once all is watered, the head of Today stands in water.
  const wet = at === "" && today.length > 0 && !due.length;

  const row = (p: Plant, room = false) => (
    <TaskRow
      key={p.id}
      lead={<Picture p={p} />}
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
    <MobileApp look="panels" className={wet ? "sprig sprig-wet" : "sprig"}>
      <AppBar
        title={title}
        rest={at === "" && date(0, { weekday: "long", day: "numeric", month: "long" })}
        titleRef={titleRef}
        actions={at === "plants" ? [{ label: "Add a plant", icon: PLUS, onClick: () => setEditing(at) }] : undefined}
      />
      <main key={at} className="uipack-mobile-page" data-move={move}>
        {at === "settings" ? (
          <>
            <LargeTitle>{title}</LargeTitle>
            <Settings {...sprig} />
          </>
        ) : empty ? (
          <>
            <LargeTitle note={sprig.why}>{title}</LargeTitle>
            <Portrait kind="pot" className="sprig-inset" />
            <button type="button" className="uipack-btn uipack-btn--primary uipack-btn--wide" onClick={() => setEditing(at)}>
              Add a plant
            </button>
          </>
        ) : at === "plants" ? (
          <>
            <LargeTitle>{title}</LargeTitle>
            {sprig.rooms.map((room) => (
              <List key={room.name} title={room.name || "No room"}>
                {room.plants.map((p) => row(p))}
              </List>
            ))}
          </>
        ) : (
          <>
            <div className="sprig-day">
              <Portrait key={first.id} kind={first.kind} state={left(first) < 0 ? "late" : undefined} className="sprig-lean" />
              <div className="sprig-pool" aria-hidden="true">
                <svg viewBox="0 0 390 12" preserveAspectRatio="none">
                  <path d="M0 0H390V6C357 6 325 12 292 9S228 1 195 3 130 12 97 11 33 6 0 6Z" />
                </svg>
              </div>
              <LargeTitle note={sprig.why}>{title}</LargeTitle>
              {today.length > 0 && <List label="Today">{today.map((p) => row(p, true))}</List>}
            </div>
            {next.length > 0 && (
              <List title="Next">
                {next.map((p) => (
                  <Row key={p.id} lead={<Picture p={p} />} title={p.name} value={cap(day(left(p)))} href={`#/plants/${p.id}`} />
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
/** A plant's portrait, which shows how it stands: dry when it is late, and wet leaves when it was watered today. */
const Picture = ({ p, large }: { p: Plant; large?: boolean }) => (
  <Portrait
    kind={p.kind}
    className={large ? "sprig-large" : undefined}
    state={watered(p) ? "wet" : left(p) < 0 ? "late" : undefined}
    // The same on the small picture and the large one, so it grows from the row into the page.
    data-carry={`plants/${p.id}`}
  />
);
