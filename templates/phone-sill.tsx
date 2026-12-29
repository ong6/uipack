/*
 * Phone app, another look: the plants stand together on a window sill, and the late ones droop. When the last one is
 * watered the sun comes in. The same app as phone.tsx, on the plain "edges" look of the pack.
 *
 * Copy this file and phone-sill.css, and from the folder phone/: sprig.ts (what the app knows), pieces.tsx and pieces.css
 * (the form, the settings and the second line of a row) and windowsill.tsx (what this look draws).
 *
 * Load "uipack/base.css", "uipack/mobile.css" and "uipack/brand.css", in this order. In a native shell (Capacitor), load
 * "uipack/tokens.css", "uipack/parts/base.css", "uipack/parts/mobile.css" and "uipack/parts/brand.css" instead: they name no
 * font file, and a font that is named is packed into the app. This look is set in Instrument Sans, so add an @font-face for
 * each of its weights: 400, 500 and 700, from "uipack/fonts/instrument-sans-latin-400-normal.woff2" and so on.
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

import { type CSSProperties, type ReactNode, useState } from "react";
import {
  ActionDock,
  Answer,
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
import { Course, Note, PlantSheet, Settings } from "./phone/pieces";
import { cap, date, day, days, type Kind, left, LIGHT, morning, type Plant, state, useSprig, watered } from "./phone/sprig";
import { DROP, high, LEAF, PANES, PENCIL, PlantPicture, PLUS, SLIDERS, TODAY } from "./phone/windowsill";
import "./phone-sill.css";

const PLACES = [
  { id: "", label: "Today", href: "#/", icon: TODAY },
  { id: "plants", label: "Plants", href: "#/plants", icon: LEAF },
  { id: "settings", label: "Settings", href: "#/settings", icon: SLIDERS },
];
const TABS = PLACES.map((p) => p.id);
/** The pictures to pick from, in the form. */
const picture = (kind: Kind) => <PlantPicture kind={kind} small />;
/** So many plants stand on the sill of Today. */
const ROOM = 5;
/** How low it hangs, from 0 to 1. It stands until its day, sinks on it, and hangs once it is two days late. */
const droop = (p: Plant) => (left(p) > 0 ? 0 : Math.min(1, 0.45 - 0.3 * left(p)));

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
      <MobileApp className={watered(plant) ? "sprig sprig-sunny" : "sprig"}>
        <AppBar
          title={plant.name}
          titleRef={titleRef}
          onBack={() => back("plants")}
          actions={[{ label: `Edit ${plant.name}`, icon: PENCIL, onClick: () => setEditing(at) }]}
        />
        <main key={at} className="uipack-mobile-page" data-move={move}>
          <Wall plants={[plant]} large>
            <Answer>{state(plant)}</Answer>
          </Wall>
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
              className="sprig-water"
              done={watered(plant)}
              onDone={(done) => sprig.water(plant, done)}
              doText="Water"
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
        <AppBar title="Plant" titleRef={titleRef} onBack={() => back("plants")} />
        <main key={at} className="uipack-mobile-page" data-move={move}>
          <Wall plants={[]} large>
            <Answer note="It may have been deleted.">Plant not found</Answer>
          </Wall>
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
  const next = sprig.coming.filter((p) => !today.includes(p));
  const empty = !plants.length && at !== "settings";
  const title = at === "" ? sprig.answer : PLACES.find((p) => p.id === at)!.label;

  const row = (p: Plant, room = false) => (
    <TaskRow
      key={p.id}
      lead={<Picture p={p} carry small />}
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
    <MobileApp
      className={`sprig ${at === "" ? "sprig-today" : ""} ${at === "" && today.length && !due.length ? "sprig-sunny" : ""}`}
    >
      <AppBar
        title={title}
        rest={at === "" && date(0, { weekday: "long", day: "numeric", month: "long" })}
        titleRef={titleRef}
        actions={at === "plants" ? [{ label: "Add a plant", icon: PLUS, onClick: () => setEditing(at) }] : undefined}
      />
      <main key={at} className="uipack-mobile-page" data-move={move}>
        {at === "settings" ? (
          <>
            <Settings {...sprig} />
          </>
        ) : at === "plants" && !empty ? (
          sprig.rooms.map((room) => (
            <List key={room.name} title={room.name || "No room"}>
              {room.plants.map((p) => row(p))}
            </List>
          ))
        ) : (
          <>
            <Wall plants={[...today, ...next].slice(0, ROOM)} more={today.length - ROOM} large={empty}>
              {at === "" ? <LargeTitle note={sprig.why}>{title}</LargeTitle> : <Answer note={sprig.why}>{sprig.answer}</Answer>}
            </Wall>
            {empty && (
              <button type="button" className="uipack-btn uipack-btn--primary uipack-btn--wide" onClick={() => setEditing(at)}>
                Add a plant
              </button>
            )}
            {today.length > 0 && <List label="Today">{today.map((p) => row(p, true))}</List>}
            {next.length > 0 && (
              <List title="Next">
                {next.slice(0, 4).map((p) => (
                  <Row
                    key={p.id}
                    lead={<Picture p={p} carry small />}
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
/** `carry` grows it from its row into its page. A page has one of those for each plant, so the sill on Today has none. */
const Picture = ({ p, carry, ...rest }: { p: Plant; carry?: boolean; small?: boolean; top?: number }) => (
  <PlantPicture {...rest} kind={p.kind} droop={droop(p)} wet={watered(p)} data-carry={carry ? `plants/${p.id}` : undefined} />
);

/** The words on the wall, and the plants on its sill, with how many `more` there are. Without a plant, an empty pot. */
function Wall({ plants, more = 0, large, children }: { plants: Plant[]; more?: number; large?: boolean; children: ReactNode }) {
  // The low ones first, on the left, where the words are.
  const row = [...plants].sort((a, b) => high(a.kind) - high(b.kind));
  const top = high(row.at(-1)?.kind ?? "pot");
  // With four or more, the words have the room over the first three.
  const room = row.length > 3 ? top - high(row[2].kind) : 0;
  return (
    <div className="sprig-wall">
      {children}
      <div className="sprig-sill" data-large={large || undefined} style={{ "--top": top, "--room": room } as CSSProperties}>
        {PANES}
        <div className="sprig-stand">
          {row.length ? (
            row.map((p) => <Picture key={p.id} p={p} top={top} carry={large} />)
          ) : (
            <PlantPicture kind="pot" top={top} />
          )}
        </div>
        {more > 0 && (
          <p className="sprig-more" aria-hidden="true">
            +{more} more
          </p>
        )}
      </div>
    </div>
  );
}
