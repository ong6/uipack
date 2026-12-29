/* What the looks of Sprig share: the second line of a row, the line from one watering to the next, the settings and the
   form. Their colours come from the look, and so does the picture in the form. */
import { type ReactNode, useId, useState } from "react";
import { BottomSheet, Choice, List, PickRow, PictureChoice, Row, StepRow, SwitchRow } from "uipack/mobile";
import {
  ago,
  date,
  day,
  days,
  type Kind,
  KINDS,
  kindFor,
  left,
  LIGHT,
  type Plant,
  type PlantFacts,
  shortDate,
  type Sprig,
  watered,
} from "./sprig";
import "./pieces.css";

/** The second line of a row, in one or two parts. */
export function Note({ p, room }: { p: Plant; room: boolean }) {
  const n = left(p);
  const parts: ReactNode[] = watered(p)
    ? ["Watered", `due ${day(n)}`]
    : [n < 0 ? <b>{days(-n)} late</b> : n === 0 ? <strong>Due today</strong> : `Due ${day(n)}`, room && p.room];
  return (
    <span className="sprig-note">
      {parts.filter(Boolean).map((part, i) => (
        <span key={i}>{part}</span>
      ))}
    </span>
  );
}

/** One line from the last watering to the day it is due, with today on it. When it is late, on to today. Blueprint has its own. */
export function Course({ p }: { p: Plant }) {
  const late = left(p) < 0;
  const gone = ago(p)!;
  const long = Math.max(p.every, gone);
  const due = `${(p.every / long) * 100}%`;
  const now = `${(gone / long) * 100}%`;
  // Two of the three days are at the ends. The third is named above the line, and leans inwards near an end.
  const between = late ? due : now;
  return (
    <div className="sprig-course">
      <p style={{ left: between, translate: `-${between} 0` }}>
        {late ? `Due ${shortDate(left(p))}` : gone > 0 && left(p) > 0 && "Today"}
      </p>
      <div className="sprig-course__line" aria-hidden="true">
        <i className="sprig-course__all" />
        <i className="sprig-course__gone" style={{ width: late ? due : now }} />
        {late && <i className="sprig-course__over" style={{ left: due }} />}
        <i className="sprig-course__start" />
        <i className="sprig-course__due" style={{ left: due }} />
        <i className="sprig-course__now" style={{ left: now }} />
      </div>
      <div className="sprig-course__ends">
        <p>
          Watered <span>{shortDate(-gone)}</span>
        </p>
        <p>
          {late ? "Today" : "Due"}{" "}
          <span>{late ? date(0, { weekday: "short", day: "numeric", month: "short" }) : shortDate(left(p))}</span>
        </p>
      </div>
    </div>
  );
}

export function Settings({ reminder, setReminder }: Pick<Sprig, "reminder" | "setReminder">) {
  return (
    <>
      <List label="Reminder">
        <SwitchRow
          title="Remind me to water"
          note="On days when a plant is due"
          checked={reminder.on}
          onChange={(on) => setReminder({ ...reminder, on })}
        />
        {reminder.on && (
          <PickRow
            title="Time"
            value={reminder.hour}
            onChange={(hour) => setReminder({ ...reminder, hour })}
            options={[
              ["8", "8 am"],
              ["12", "Noon"],
              ["18", "6 pm"],
            ]}
          />
        )}
      </List>
      <Appearance />
    </>
  );
}

/** Day or night. `data-ui-theme` is the pack's own switch, and "system" follows the phone. */
function Appearance() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.uiTheme ?? "system");
  return (
    <List label="Appearance">
      <PickRow
        title="Appearance"
        value={theme}
        onChange={(next) => {
          document.documentElement.dataset.uiTheme = next;
          setTheme(next);
        }}
        options={[
          ["system", "Same as phone"],
          ["light", "Light"],
          ["dark", "Dark"],
        ]}
      />
    </List>
  );
}

const LAST = [
  ["0", "Today"],
  ["1", "Yesterday"],
  ["", "Not sure"],
] as const;

export interface PlantSheetProps {
  /** The one to edit. Without it, the form adds one. */
  plant?: Plant;
  picture: (kind: Kind) => ReactNode;
  onClose: () => void;
  /** `last` is how many days ago a new plant was watered, when somebody knows. */
  save: (facts: PlantFacts, last?: number) => void;
  remove?: () => void;
}
export function PlantSheet({ plant, picture, onClose, save, remove }: PlantSheetProps) {
  const [name, setName] = useState(plant?.name ?? "");
  // Until a picture is picked the name picks one.
  const [picked, setPicked] = useState(plant?.kind);
  const [room, setRoom] = useState(plant?.room ?? "");
  const [light, setLight] = useState(plant?.light ?? "bright");
  const [every, setEvery] = useState(plant?.every ?? 7);
  const [last, setLast] = useState<(typeof LAST)[number][0]>("");
  const form = [name, picked, room, light, every, last];
  const [start] = useState(form);
  const [asked, setAsked] = useState(false);
  const unnamed = asked && !name.trim();
  const error = useId();
  const text = { autoComplete: "off", enterKeyHint: "done", maxLength: 30 } as const;
  return (
    <BottomSheet
      title={plant ? `Edit ${plant.name}` : "Add a plant"}
      onClose={onClose}
      unsaved={form.some((value, i) => value !== start[i])}
    >
      <form
        className="sprig-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim())
            return save(
              { name: name.trim(), kind: picked ?? kindFor(name), room: room.trim(), light, every },
              last ? Number(last) : undefined,
            );
          setAsked(true);
          e.currentTarget.querySelector("input")?.focus();
        }}
      >
        <div className="uipack-fields">
          <label>
            Name
            <input
              {...text}
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={unnamed}
              aria-describedby={unnamed ? error : undefined}
            />
          </label>
          {unnamed && (
            <p id={error} role="alert">
              Give it a name first.
            </p>
          )}
          <label>
            Room
            <input {...text} value={room} onChange={(e) => setRoom(e.target.value)} />
          </label>
        </div>
        <PictureChoice
          label="Picture"
          value={picked ?? kindFor(name)}
          options={KINDS.map(([id, word]) => [id, word, picture(id)])}
          onPick={setPicked}
        />
        {!plant && <Choice label="Last watered" showLabel value={last} options={LAST} onPick={setLast} />}
        <List>
          <StepRow
            title="Days between waterings"
            label="Days between waterings"
            value={every}
            min={1}
            max={60}
            onChange={setEvery}
          />
        </List>
        <Choice label="Light" showLabel value={light} options={LIGHT} onPick={setLight} />
        <button type="submit" className="uipack-btn uipack-btn--primary">
          {plant ? "Save" : "Add plant"}
        </button>
      </form>
      {/* Last and apart from Save. It can be undone, so it does not ask. */}
      {remove && (
        <List>
          <Row title="Delete plant" danger onAct={remove} />
        </List>
      )}
    </BottomSheet>
  );
}
