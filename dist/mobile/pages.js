"use client";

// src/mobile/pages.ts
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useIsoLayoutEffect } from "../env.js";
import { hideToast } from "./shell.js";
var START = { at: "", top: 0 };
var place = null;
var trail = [];
var plan = {};
var tabs = [];
var after;
var listeners = /* @__PURE__ */ new Set();
function follow(e) {
  const link = e.target?.closest?.("a");
  const href = link?.getAttribute("href");
  if (!href?.startsWith("#/") || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target)
    return;
  e.preventDefault();
  go(href.slice(2));
}
var plain = (at) => {
  try {
    return decodeURI(at);
  } catch {
    return at;
  }
};
var read = () => plain(location.hash.replace(/^#?\/?/, ""));
var begin = () => {
  const at = read();
  trail = [{ at, top: 0 }];
  place = { at, top: 0 };
};
var now = () => {
  if (!place) begin();
  return place;
};
function changed() {
  const at = read();
  const from = trail.at(-1);
  const { replace, to } = plan;
  plan = {};
  from.top = scrollY;
  let move = tabs.includes(from.at) && tabs.includes(at) ? "swap" : "in";
  if (to !== void 0) {
    trail.length = to + 1;
    if (move === "in") move = "back";
  } else if (replace) {
    trail[trail.length - 1] = { at, top: 0 };
    move = "swap";
  } else if (trail.at(-2)?.at === at) {
    trail.pop();
    if (move === "in") move = "back";
  } else trail.push({ at, top: 0 });
  if (move === "in") hideToast();
  place = { at, move, top: trail.at(-1).top };
  listeners.forEach((f) => f());
  const then = after;
  after = void 0;
  then?.();
}
function subscribe(f) {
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
function go(address, replace = false) {
  const to = plain(address);
  const here = read();
  if (here === to) return;
  const behind = trail.findIndex((x) => x.at === to);
  if (behind >= 0) {
    plan = { to: behind };
    history.go(behind - trail.length + 1);
  } else if (replace || !to || here && tabs.includes(here) && tabs.includes(to)) {
    if (!to) trail = trail.slice(-1);
    plan = { replace: true };
    location.replace(`#/${to}`);
  } else location.hash = `/${to}`;
}
function back(up = "", then) {
  if (trail.length < 2 && read() === up) return then?.();
  after = then;
  if (trail.length > 1) history.back();
  else go(up, true);
}
function usePages(options = {}) {
  const { at, move, top } = useSyncExternalStore(subscribe, now, () => START);
  const titleRef = useRef(null);
  const first = useRef(true);
  const names = options.tabs;
  useEffect(() => {
    tabs = names ?? [];
  }, [names]);
  useIsoLayoutEffect(() => {
    if (first.current) return;
    scrollTo(0, top);
  }, [at, top]);
  useEffect(() => {
    if (first.current) first.current = false;
    else titleRef.current?.focus({ preventScroll: true });
  }, [at]);
  return { at, move, titleRef, go, back };
}
export {
  usePages
};
