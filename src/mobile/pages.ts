"use client";
// Where the reader is in the app: the address after the "#", how they got there and how far down each page was.
import { useEffect, useRef, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { useIsoLayoutEffect } from "../env";
import { closeSheet, hideToast } from "./shell";

/** "carry": a picture takes the reader over, and nothing else moves. */
export type PageMove = "in" | "back" | "swap" | "carry";
interface Place {
  at: string;
  move?: PageMove;
  /** Where to scroll to. */
  top: number;
}

const START: Place = { at: "", top: 0 };
let place: Place | null = null;
let trail: { at: string; top: number }[] = [];
/** What the next change of address means. Without it, it is a link, or the phone's Back. */
let plan: { replace?: boolean; to?: number; own?: boolean } = {};
/** The next change of address only takes back a Back that closed a sheet. */
let undone = false;
let tabs: readonly string[] = [];
/** What waits until the page has gone. */
let after: (() => void) | undefined;
const listeners = new Set<() => void>();

/** A link to a page of the app is the same step as `go`. One that opens elsewhere is left alone. */
function follow(e: MouseEvent) {
  const link = (e.target as Element | null)?.closest?.("a");
  const href = link?.getAttribute("href");
  if (
    !href?.startsWith("#/") ||
    e.defaultPrevented ||
    e.button ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey ||
    link!.target
  )
    return;
  e.preventDefault();
  go(href.slice(2));
}

/** The browser writes "crème fraîche" as "cr%C3%A8me%20fra%C3%AEche". The app gets back what it asked for. */
const plain = (at: string) => {
  try {
    return decodeURI(at);
  } catch {
    // A "%" of its own.
    return at;
  }
};
const read = () => plain(location.hash.replace(/^#?\/?/, ""));
const begin = () => {
  const at = read();
  // After a reload the browser still has the pages behind this one, so the way back is read from its own entry.
  const kept: unknown = history.state?.uipackTrail;
  trail = Array.isArray(kept) && kept.at(-1)?.at === at ? kept : [{ at, top: 0 }];
  place = { at, top: 0 };
};
const keep = () => history.replaceState({ ...history.state, uipackTrail: trail }, "");
const now = () => {
  if (!place) begin();
  return place!;
};
/** The picture of the page at this address, if it is on screen: in its row, or large on the page itself. */
const picture = (address: string) =>
  [...document.querySelectorAll<HTMLElement>("[data-carry]")].find((el) => {
    const box = el.getBoundingClientRect();
    return el.dataset.carry === address && box.bottom > 0 && box.top < innerHeight;
  });
const CARRY = "uipack-carry";
let moving: ViewTransition | undefined;
/**
 * While a picture moves the browser gives every tap to the root element. A tap ends the movement, and goes to what is
 * under it on the new page: whoever is quick is not made to wait.
 */
function early() {
  const run = moving;
  run?.skipTransition();
  document.addEventListener(
    "click",
    (e) => {
      if (e.target !== document.documentElement) return;
      void run?.updateCallbackDone.then(() => {
        const under = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("a, button");
        under?.focus({ preventScroll: true });
        under?.click();
      });
    },
    { once: true, capture: true },
  );
}
/** Draws the new page while the browser moves the picture from where it is to where it will be. */
function carry(el: HTMLElement, address: string, way: "in" | "back", draw: () => void) {
  const root = document.documentElement;
  root.dataset.uipackCarry = way;
  el.style.setProperty("view-transition-name", CARRY);
  let next: HTMLElement | undefined;
  const run = document.startViewTransition(() => {
    flushSync(draw);
    el.style.removeProperty("view-transition-name");
    next = picture(address);
    next?.style.setProperty("view-transition-name", CARRY);
  });
  // A second step cuts the first one short. That is no error.
  run.ready.catch(() => {});
  moving = run;
  document.addEventListener("pointerdown", early, { capture: true });
  void run.finished.finally(() => {
    next?.style.removeProperty("view-transition-name");
    if (moving !== run) return;
    delete root.dataset.uipackCarry;
    document.removeEventListener("pointerdown", early, { capture: true });
  });
}

function changed() {
  const at = read();
  const from = trail.at(-1)!;
  const { replace, to, own } = plan;
  plan = {};
  if (undone) {
    undone = false;
    return;
  }
  // Back closes a sheet before it leaves a page, and a sheet with something unsaved asks. The browser has gone back
  // already, so it is sent forward again.
  if (!own && !replace && to === undefined && trail.at(-2)?.at === at && closeSheet()) {
    undone = true;
    history.forward();
    return;
  }
  // The old page is still on screen here.
  from.top = scrollY;
  let move: PageMove = tabs.includes(from.at) && tabs.includes(at) ? "swap" : "in";
  if (to !== undefined) {
    trail.length = to + 1;
    if (move === "in") move = "back";
  } else if (replace) {
    trail[trail.length - 1] = { at, top: 0 };
    move = "swap";
  } else if (trail.at(-2)?.at === at) {
    trail.pop();
    if (move === "in") move = "back";
  } else trail.push({ at, top: 0 });
  keep();
  // A message about the page behind would cover the new one. Going back keeps it, for its Undo.
  if (move === "in") hideToast();
  const then = after;
  after = undefined;
  // The picture belongs to the deeper of the two pages.
  const deep = move === "in" ? at : move === "back" ? from.at : undefined;
  const el =
    deep !== undefined &&
    "startViewTransition" in document &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    picture(deep);
  place = { at, move: el ? "carry" : move, top: trail.at(-1)!.top };
  const draw = () => {
    listeners.forEach((f) => f());
    then?.();
  };
  if (el) carry(el, deep, move === "in" ? "in" : "back", draw);
  else draw();
}
function subscribe(f: () => void) {
  if (!listeners.size) {
    history.scrollRestoration = "manual";
    addEventListener("hashchange", changed);
    document.addEventListener("click", follow);
    if (now().at !== read()) begin();
  }
  listeners.add(f);
  return () => {
    listeners.delete(f);
    if (listeners.size) return;
    removeEventListener("hashchange", changed);
    document.removeEventListener("click", follow);
  };
}

/**
 * Opens a page, by the address without "#/". With `replace` it takes the place of this one, so Back skips it.
 * A page that is already behind this one is gone back to, so Back never leads down again.
 */
function go(address: string, replace = false) {
  const to = plain(address);
  const here = read();
  if (here === to) return;
  const behind = trail.findIndex((x) => x.at === to);
  if (behind >= 0) {
    plan = { to: behind };
    history.go(behind - trail.length + 1);
  } else if (replace || !to || (here && tabs.includes(here) && tabs.includes(to))) {
    // From one tab to another too: Back from any of them leads home, as Android's own apps do.
    if (!to) trail = trail.slice(-1);
    plan = { replace: true };
    location.replace(`#/${to}`);
  } else location.hash = `/${to}`;
}
/**
 * Back one page, or to `up` when the app was opened right here. The address changes a moment later. `then` waits for
 * it: what a page deletes about itself goes there, or the page is drawn once more without it.
 */
function back(up = "", then?: () => void) {
  // The second click of a double click, before the first has turned the page.
  if (plan.own) return;
  // Already there: nothing will change, so nothing is waited for.
  if (trail.length < 2 && read() === up) return then?.();
  after = then;
  if (trail.length > 1) {
    plan = { own: true };
    history.back();
  } else go(up, true);
}

/**
 * The page on screen, from the address, so that links (`href="#/plants/basil"`), a restart and Back all work. A page
 * that was scrolled comes back where it was. `tabs` are the addresses of the top-level places, which swap.
 *
 * A picture that is in a row and large on the page behind it grows from one into the other: give both
 * `data-carry="plants/basil"`, the address of that page.
 */
export function usePages(options: { tabs?: readonly string[] } = {}) {
  const { at, move, top } = useSyncExternalStore(subscribe, now, () => START);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const names = options.tabs;
  useEffect(() => {
    tabs = names ?? [];
  }, [names]);
  // Before the page is painted, so it never shows at the wrong height. The braces matter: some browsers return
  // a promise from scrollTo, and React would call it as a clean-up.
  useIsoLayoutEffect(() => {
    if (first.current) return;
    scrollTo(0, top);
  }, [at, top]);
  useEffect(() => {
    // A screen reader starts at the new page's name.
    if (first.current) first.current = false;
    else titleRef.current?.focus({ preventScroll: true });
  }, [at]);
  return { at, move, titleRef, go, back };
}
