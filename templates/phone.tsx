/*
 * Phone app: three top-level places, a page below them, a form in a sheet, settings, an empty state and Undo.
 *
 * Copy this file and phone.css into your app. In a native shell (Capacitor), start your one stylesheet with these,
 * which leave out UiPack's font files, since a font named in the CSS is packed into the app:
 *
 *   @import "uipack/tokens.css";
 *   @import "uipack/parts/base.css";   // buttons, fields, switches
 *   @import "uipack/parts/mobile.css"; // the parts below
 *   @import "uipack/parts/brand.css";  // last: your inputs
 *
 * On the web, "uipack/base.css", "uipack/mobile.css" and "uipack/brand.css" do the same with the fonts of
 * "uipack/styles.css". index.html needs these lines, or there is no night and the page stops short of the phone's edges:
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

import { useState } from "react";
import {
  ActionDock,
  Answer,
  AppBar,
  BottomSheet,
  Choice,
  List,
  MobileApp,
  PickRow,
  Row,
  showToast,
  StepRow,
  SwitchRow,
  TabBar,
  usePages,
} from "uipack/mobile";
import "./phone.css";

type Light = "shade" | "bright" | "sun";
interface Plant {
  id: string;
  name: string;
  room: string;
  light: Light;
  /** Days between waterings, and since the last one. */
  every: number;
  ago: number;
}
const LIGHT: [Light, string][] = [
  ["shade", "Shade"],
  ["bright", "Bright"],
  ["sun", "Full sun"],
];
const PLANTS: Plant[] = [
  { id: "fern", name: "Boston fern", room: "Bathroom", light: "shade", every: 3, ago: 5 },
  { id: "basil", name: "Basil", room: "Kitchen", light: "sun", every: 2, ago: 2 },
  { id: "monstera", name: "Monstera", room: "Living room", light: "bright", every: 7, ago: 7 },
  { id: "aloe", name: "Aloe", room: "Bedroom", light: "sun", every: 21, ago: 9 },
  { id: "pothos", name: "Pothos", room: "Study", light: "shade", every: 8, ago: 2 },
];

const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
/** Days until it needs water; below zero it is late. */
const left = (p: Plant) => p.every - p.ago;
const when = (p: Plant) => (left(p) < 0 ? `${days(-left(p))} late` : left(p) === 0 ? "Today" : `In ${days(left(p))}`);

/** The addresses of the three places. */
const TABS = ["", "plants", "settings"];

/* The pack draws the arrows and signs of its parts. An app's own icons are paths like these, 24 units wide. */
const Icon = ({ d }: { d: string }) => (
  <svg className="uipack-mobile-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);
const DROP = "M12 3.5c3.6 4.2 5.5 7.2 5.5 10a5.5 5.5 0 0 1-11 0c0-2.8 1.9-5.8 5.5-10Z";
const LEAF = "M5 19C5 10 10 5 19.5 4.5 20 14 15 19 8 18M5 20c1-4 4-7.5 8-9.5";
const SLIDERS = "M4 7h9m5 0h2M4 17h2m5 0h9M15.5 4.5v5M8.5 14.5v5";
const PENCIL = "M4.5 19.5 5.5 15 16 4.5 19.5 8 9 18.5ZM13.5 7 17 10.5";

export default function PhoneApp() {
  const { at, move, titleRef, go, back } = usePages({ tabs: TABS });
  const [plants, setPlants] = useState(PLANTS);
  const [remind, setRemind] = useState(true);
  const [hour, setHour] = useState("8");
  // The address of the page whose sheet is open: a sheet belongs to its page, and goes when the page does.
  const [editing, setEditing] = useState<string>();

  const plant = plants.find((p) => `plants/${p.id}` === at);
  const thirsty = plants.filter((p) => left(p) <= 0).sort((a, b) => left(a) - left(b));
  const change = (id: string, next: Partial<Plant>) => setPlants((all) => all.map((p) => (p.id === id ? { ...p, ...next } : p)));
  const water = (p: Plant) => {
    change(p.id, { ago: 0 });
    showToast(`${p.name} watered`, { label: "Undo", onClick: () => change(p.id, { ago: p.ago }) });
  };

  if (plant)
    return (
      <MobileApp className="sprig">
        <AppBar
          title={plant.name}
          titleRef={titleRef}
          onBack={() => back("plants")}
          actions={[{ label: "Edit", icon: <Icon d={PENCIL} />, onClick: () => setEditing(at) }]}
        />
        <main key={at} className="uipack-mobile-page" data-move={move}>
          <Answer note={left(plant) <= 0 ? "Needs water" : "Until the next watering"}>{when(plant)}</Answer>
          <List label={plant.name}>
            <Row title="Last watered" value={plant.ago ? `${days(plant.ago)} ago` : "Today"} />
            <Row title="Every" value={days(plant.every)} />
            <Row title="Room" value={plant.room} />
            <Row title="Light" value={LIGHT.find(([id]) => id === plant.light)![1]} />
          </List>
          <ActionDock>
            {/* Not `disabled`: a button that turns off under the finger loses the focus. */}
            <button
              type="button"
              className="uipack-btn uipack-btn--primary"
              aria-disabled={plant.ago === 0}
              onClick={() => plant.ago && water(plant)}
            >
              {plant.ago ? "Watered it" : "Watered today"}
            </button>
          </ActionDock>
        </main>
        {editing === at && (
          <Edit
            plant={plant}
            onClose={() => setEditing(undefined)}
            save={(next) => {
              change(plant.id, next);
              setEditing(undefined);
              showToast("Saved");
            }}
            // The page goes first, then its plant.
            remove={() =>
              back("plants", () => {
                setPlants(plants.filter((p) => p !== plant));
                showToast(`${plant.name} deleted`, { label: "Undo", onClick: () => setPlants(plants) });
              })
            }
          />
        )}
      </MobileApp>
    );

  // An old link, or a plant that was deleted meanwhile.
  if (!TABS.includes(at))
    return (
      <MobileApp className="sprig">
        <AppBar title="Not here" titleRef={titleRef} onBack={() => back("plants")} />
        <main key={at} className="uipack-mobile-page" data-move={move}>
          <Answer note="It may have been deleted.">This plant is gone</Answer>
          <ActionDock>
            <button type="button" className="uipack-btn uipack-btn--primary" onClick={() => go("plants", true)}>
              See all plants
            </button>
          </ActionDock>
        </main>
      </MobileApp>
    );

  const tab = at;
  return (
    <MobileApp className="sprig">
      <AppBar title={tab === "plants" ? "Plants" : tab === "settings" ? "Settings" : "Today"} titleRef={titleRef} />
      <main key={tab} className="uipack-mobile-page" data-move={move}>
        {tab === "plants" ? (
          LIGHT.map(([id, words]) => <Group key={id} title={words} plants={plants.filter((p) => p.light === id)} />)
        ) : tab === "settings" ? (
          <List>
            <SwitchRow title="Remind me" checked={remind} onChange={setRemind} />
            {remind && (
              <PickRow
                title="At"
                value={hour}
                onChange={setHour}
                options={[
                  ["8", "8 am"],
                  ["12", "Noon"],
                  ["18", "6 pm"],
                ]}
              />
            )}
          </List>
        ) : thirsty.length ? (
          <>
            <Answer note={left(thirsty[0]) < 0 ? `${thirsty[0].name} is ${days(-left(thirsty[0]))} late` : "All due today"}>
              {thirsty.length} to water
            </Answer>
            <Group plants={thirsty} />
          </>
        ) : (
          <Answer note={`Next: ${[...plants].sort((a, b) => left(a) - left(b))[0]?.name ?? "add a plant first"}`}>
            Nothing to water
          </Answer>
        )}
      </main>
      <TabBar
        current={tab}
        items={[
          { id: "", label: "Today", icon: <Icon d={DROP} />, href: "#/" },
          { id: "plants", label: "Plants", icon: <Icon d={LEAF} />, href: "#/plants" },
          { id: "settings", label: "Settings", icon: <Icon d={SLIDERS} />, href: "#/settings" },
        ]}
      />
    </MobileApp>
  );
}

function Group({ title, plants }: { title?: string; plants: Plant[] }) {
  if (!plants.length) return null;
  return (
    <List title={title}>
      {plants.map((p) => (
        <Row key={p.id} title={p.name} note={p.room} value={when(p)} href={`#/plants/${p.id}`} />
      ))}
    </List>
  );
}

function Edit({
  plant,
  onClose,
  save,
  remove,
}: {
  plant: Plant;
  onClose: () => void;
  save: (next: Partial<Plant>) => void;
  remove: () => void;
}) {
  const [name, setName] = useState(plant.name);
  const [light, setLight] = useState(plant.light);
  const [every, setEvery] = useState(plant.every);
  return (
    <BottomSheet
      title={`Edit ${plant.name}`}
      onClose={onClose}
      unsaved={name !== plant.name || light !== plant.light || every !== plant.every}
    >
      <form
        className="sprig-form"
        onSubmit={(e) => {
          e.preventDefault();
          save({ name: name.trim() || plant.name, light, every });
        }}
      >
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" enterKeyHint="done" maxLength={30} />
        </label>
        <Choice label="Light" showLabel value={light} options={LIGHT} onPick={setLight} />
        <List>
          <StepRow title="Days between" label="Days between waterings" value={every} min={1} max={60} onChange={setEvery} />
        </List>
        <button type="submit" className="uipack-btn uipack-btn--primary">
          Save
        </button>
      </form>
      {/* Last and apart from Save. It can be undone, so it does not ask. */}
      <List className="sprig-apart">
        <Row title="Delete this plant" danger onAct={remove} />
      </List>
    </BottomSheet>
  );
}
