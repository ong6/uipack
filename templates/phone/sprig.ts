// What Sprig knows, without how it looks: the plants, the days, and what can be done to a plant. Every phone template
// uses this one file. An app of your own replaces it, and keeps the shape: pages read from it and call it.
//
// It is a sample: nothing is saved, so a reload starts with the sample plants again, and the reminder only shows its rows.
// Yours saves `plants` where it changes them, and asks the phone for a notification when the reminder is on.
import { useEffect, useState } from "react";
import { announce } from "uipack/mobile";

/** The pictures there are, with a name for each. "Other" is last: a plant that is none of these. */
export const KINDS = [
  ["fern", "Fern"],
  ["basil", "Basil"],
  ["monstera", "Monstera"],
  ["aloe", "Aloe"],
  ["pothos", "Pothos"],
  ["snake", "Snake plant"],
  ["pilea", "Pilea"],
  ["lily", "Peace lily"],
  ["other", "Other"],
] as const;
export type Kind = (typeof KINDS)[number][0];
/** "Sweet basil" gets the basil. A name that asks for none gets the plain plant. */
export const kindFor = (name: string): Kind => KINDS.find(([id]) => name.toLowerCase().includes(id))?.[0] ?? "other";

export type Light = "shade" | "bright" | "sun";
export const LIGHT: [Light, string][] = [
  ["shade", "Shade"],
  ["bright", "Bright"],
  ["sun", "Full sun"],
];

/** What the form asks for. */
export interface PlantFacts {
  name: string;
  kind: Kind;
  /** Empty when it was left out. */
  room: string;
  light: Light;
  /** Days between waterings. */
  every: number;
}
/** All of it can be saved as it is: JSON.stringify(plants). */
export interface Plant extends PlantFacts {
  id: string;
  /** The day it was last watered, as a number (see `dayNumber`). A new plant may have none: nobody knows when. */
  last?: number;
  /** The one before that, for Undo. */
  before?: number;
}

/* ==================== Days, and words for them ==================== */
/** Today as a number that grows by one each midnight where the reader is. */
export const dayNumber = () => {
  const d = new Date();
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
};
/** Days since it was watered. */
export const ago = (p: Plant) => (p.last === undefined ? undefined : dayNumber() - p.last);
export const watered = (p: Plant) => p.last === dayNumber();
const until = (p: Plant, last?: number) => (last === undefined ? 0 : last + p.every - dayNumber());
/** Days until it needs water; below zero it is late. A plant nobody has watered yet is due. */
export const left = (p: Plant) => until(p, p.last);
/** The same this morning. A plant that is watered keeps its place in the list until tomorrow. */
export const morning = (p: Plant) => until(p, watered(p) ? p.before : p.last);

/** Sample data: invented plants, in invented rooms, each watered some days ago. */
const SAMPLE: (PlantFacts & { id: string; ago: number })[] = [
  { id: "fern", name: "Boston fern", kind: "fern", room: "Bathroom", light: "shade", every: 3, ago: 5 },
  { id: "basil", name: "Basil", kind: "basil", room: "Kitchen", light: "sun", every: 2, ago: 2 },
  { id: "monstera", name: "Monstera", kind: "monstera", room: "Living room", light: "bright", every: 7, ago: 7 },
  { id: "aloe", name: "Aloe", kind: "aloe", room: "Bedroom", light: "sun", every: 21, ago: 9 },
  { id: "pothos", name: "Pothos", kind: "pothos", room: "Living room", light: "shade", every: 8, ago: 2 },
  { id: "snake", name: "Snake plant", kind: "snake", room: "Bedroom", light: "shade", every: 14, ago: 5 },
  { id: "pilea", name: "Pilea", kind: "pilea", room: "Kitchen", light: "bright", every: 7, ago: 4 },
  { id: "lily", name: "Peace lily", kind: "lily", room: "Bathroom", light: "shade", every: 5, ago: 4 },
];

export const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** The date n days from now. It is the reader's own date, so draw these pages in the browser and not on a server. */
export function date(n: number, how: Intl.DateTimeFormatOptions) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("en-GB", how);
}
export const shortDate = (n: number) => (n ? date(n, { weekday: "short", day: "numeric", month: "short" }) : "Today");
/** A day in a word or two. A weekday is easier to plan with than a number of days. */
export const day = (n: number) =>
  n === 0 ? "today" : n === 1 ? "tomorrow" : n < 7 ? date(n, { weekday: "long" }) : date(n, { day: "numeric", month: "short" });

/** How a plant stands, for the largest words of its page. */
export function state(p: Plant) {
  if (watered(p)) return "Watered today";
  const n = left(p);
  if (n < 0) return `${days(-n)} late`;
  return `Due ${n < 2 ? day(n) : `in ${days(n)}`}`;
}

/* ==================== The plants, and what can be done ==================== */
export function useSprig() {
  const [plants, setPlants] = useState<Plant[]>(() => SAMPLE.map(({ ago, ...p }) => ({ ...p, last: dayNumber() - ago })));
  const [reminder, setReminder] = useState({ on: true, hour: "8" });
  // An app stays open for days, in the background or on the kitchen table. At midnight every page says another day.
  const [, setToday] = useState(dayNumber);
  useEffect(() => {
    let timer = 0;
    const wait = () => {
      const midnight = new Date();
      midnight.setHours(24, 0, 1, 0);
      clearTimeout(timer);
      timer = window.setTimeout(look, midnight.getTime() - Date.now());
    };
    const look = () => {
      setToday(dayNumber());
      wait();
    };
    wait();
    // A timer sleeps with the phone.
    document.addEventListener("visibilitychange", look);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", look);
    };
  }, []);
  const change = (id: string, to: (p: Plant) => Plant) => setPlants((all) => all.map((p) => (p.id === id ? to(p) : p)));

  /**
   * What today asks for, done or not, and what was watered before its day. The latest first, then room by room. Nothing
   * moves when it is watered.
   */
  const today = plants
    .filter((p) => morning(p) <= 0 || watered(p))
    .sort((a, b) => morning(a) - morning(b) || a.room.localeCompare(b.room));
  const due = today.filter((p) => !watered(p));
  /** Every plant with a day ahead of it, the nearest first. One that was watered today counts, on its new day. */
  const coming = plants.filter((p) => left(p) > 0).sort((a, b) => left(a) - left(b));

  /** The plants of each room, in the order of the alphabet. "kitchen" and "Kitchen" are one. */
  const rooms = [...new Set(plants.map((p) => p.room.toLowerCase()))].sort().map((room) => {
    const list = plants.filter((p) => p.room.toLowerCase() === room);
    return { name: list[0].room, plants: list };
  });

  /** The page's answer and the reason for it. */
  let answer = due.length ? `${due.length} to water` : today.length ? "All watered" : "Nothing to water";
  let why = "";
  if (!plants.length) [answer, why] = ["No plants yet", "Add one to see when it needs water."];
  else if (!due.length) why = `${coming[0].name} is next, ${left(coming[0]) > 1 ? "on " : ""}${day(left(coming[0]))}`;
  else if (left(due[0]) < 0) why = `${due[0].name} is ${days(-left(due[0]))} late`;
  else why = due.length > 1 ? "All due today" : `${due[0].name} is due today`;

  return {
    plants,
    reminder,
    setReminder,
    today,
    due,
    coming,
    rooms,
    answer,
    why,
    /** `false` takes it back. The row shows it, so it is only said. */
    water(p: Plant, done = true) {
      const still = due.filter((x) => x.id !== p.id).length;
      change(p.id, (x) => (done ? { ...x, before: x.last, last: dayNumber() } : { ...x, last: x.before, before: undefined }));
      if (done) announce(`${p.name} watered. ${still ? `${still} to water` : "All watered"}.`);
      else announce(`${p.name} is not watered.`);
    },
    /** `last` is how many days ago it was watered. Without it the plant is due today. Gives back its id. */
    add(facts: PlantFacts, last?: number) {
      const id = `${facts.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
      const plant: Plant = { ...facts, id, last: last === undefined ? undefined : dayNumber() - last };
      setPlants((all) => [...all, plant]);
      announce(`${facts.name} added, due ${day(left(plant))}.`);
      return id;
    },
    save: (id: string, facts: PlantFacts) => change(id, (p) => ({ ...p, ...facts })),
    /** Gives back what puts it where it was, and touches no other plant. */
    remove(plant: Plant) {
      const place = plants.findIndex((p) => p.id === plant.id);
      setPlants((all) => all.filter((p) => p.id !== plant.id));
      return () => setPlants((all) => [...all.slice(0, place), plant, ...all.slice(place)]);
    },
  };
}
export type Sprig = ReturnType<typeof useSprig>;
