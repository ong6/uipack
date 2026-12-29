"use client";
// Where the reader is in the app: the address after the "#", how they got there and how far down each page was.
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useIsoLayoutEffect } from "../env";
import { hideToast } from "./shell";

export type PageMove = "in" | "back" | "swap";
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
let plan: { replace?: boolean; to?: number } = {};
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
  trail = [{ at, top: 0 }];
  place = { at, top: 0 };
};
const now = () => {
  if (!place) begin();
  return place!;
};
function changed() {
  const at = read();
  const from = trail.at(-1)!;
  const { replace, to } = plan;
  plan = {};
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
  // A message about the page behind would cover the new one. Going back keeps it, for its Undo.
  if (move === "in") hideToast();
  place = { at, move, top: trail.at(-1)!.top };
  listeners.forEach((f) => f());
  const then = after;
  after = undefined;
  then?.();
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
  // Already there: nothing will change, so nothing is waited for.
  if (trail.length < 2 && read() === up) return then?.();
  after = then;
  if (trail.length > 1) history.back();
  else go(up, true);
}

/**
 * The page on screen, from the address, so that links (`href="#/plants/basil"`), a restart and Back all work. A page
 * that was scrolled comes back where it was. `tabs` are the addresses of the top-level places, which swap.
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
