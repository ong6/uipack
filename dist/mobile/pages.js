"use client";

// src/mobile/pages.ts
import { useEffect, useRef, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { useIsoLayoutEffect } from "../env.js";
import { closeSheet, hideToast } from "./shell.js";
var START = { at: "", top: 0 };
var place = null;
var trail = [];
var plan = {};
var undone = false;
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
  const kept = history.state?.uipackTrail;
  trail = Array.isArray(kept) && kept.at(-1)?.at === at ? kept : [{ at, top: 0 }];
  place = { at, top: 0 };
};
var keep = () => history.replaceState({ ...history.state, uipackTrail: trail }, "");
var now = () => {
  if (!place) begin();
  return place;
};
var picture = (address) => [...document.querySelectorAll("[data-carry]")].find((el) => {
  const box = el.getBoundingClientRect();
  return el.dataset.carry === address && box.bottom > 0 && box.top < innerHeight;
});
var CARRY = "uipack-carry";
var moving;
function early() {
  const run = moving;
  run?.skipTransition();
  document.addEventListener(
    "click",
    (e) => {
      if (e.target !== document.documentElement) return;
      void run?.updateCallbackDone.then(() => {
        const under = document.elementFromPoint(e.clientX, e.clientY)?.closest("a, button");
        under?.focus({ preventScroll: true });
        under?.click();
      });
    },
    { once: true, capture: true }
  );
}
function carry(el, address, way, draw) {
  const root = document.documentElement;
  root.dataset.uipackCarry = way;
  el.style.setProperty("view-transition-name", CARRY);
  let next;
  const run = document.startViewTransition(() => {
    flushSync(draw);
    el.style.removeProperty("view-transition-name");
    next = picture(address);
    next?.style.setProperty("view-transition-name", CARRY);
  });
  run.ready.catch(() => {
  });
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
  const from = trail.at(-1);
  const { replace, to, own } = plan;
  plan = {};
  if (undone) {
    undone = false;
    return;
  }
  if (!own && !replace && to === void 0 && trail.at(-2)?.at === at && closeSheet()) {
    undone = true;
    history.forward();
    return;
  }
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
  keep();
  if (move === "in") hideToast();
  const then = after;
  after = void 0;
  const deep = move === "in" ? at : move === "back" ? from.at : void 0;
  const el = deep !== void 0 && "startViewTransition" in document && !matchMedia("(prefers-reduced-motion: reduce)").matches && picture(deep);
  place = { at, move: el ? "carry" : move, top: trail.at(-1).top };
  const draw = () => {
    listeners.forEach((f) => f());
    then?.();
  };
  if (el) carry(el, deep, move === "in" ? "in" : "back", draw);
  else draw();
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
  if (plan.own) return;
  if (trail.length < 2 && read() === up) return then?.();
  after = then;
  if (trail.length > 1) {
    plan = { own: true };
    history.back();
  } else go(up, true);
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
