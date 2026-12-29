"use client";

// src/mobile/bars.tsx
import { useRef } from "react";
import { useIsoLayoutEffect } from "../env.js";
import { classes } from "../ui/links.js";
import { BackIcon } from "./icons.js";
import { jsx, jsxs } from "react/jsx-runtime";
function AppBar({ title, rest, onBack, backLabel = "Back", actions = [], titleRef, className }) {
  return /* @__PURE__ */ jsxs("header", { className: classes("uipack-appbar", className), children: [
    onBack && // The next page has this button too, and the second click of a double click would press it.
    /* @__PURE__ */ jsx("button", { type: "button", "aria-label": backLabel, onClick: (e) => e.detail < 2 && onBack(), children: /* @__PURE__ */ jsx(BackIcon, {}) }),
    /* @__PURE__ */ jsxs("h1", { ref: titleRef, tabIndex: -1, children: [
      rest && /* @__PURE__ */ jsx("span", { className: "uipack-appbar__rest", children: rest }),
      /* @__PURE__ */ jsx("span", { className: "uipack-appbar__title", children: title })
    ] }),
    actions.map((a) => /* @__PURE__ */ jsx("button", { type: "button", "aria-label": a.label, onClick: a.onClick, children: a.icon }, a.label))
  ] });
}
function useFoot() {
  const ref = useRef(null);
  useIsoLayoutEffect(() => {
    const foot = ref.current;
    const app = foot.closest(".uipack-mobile");
    if (!app) return;
    const write = () => app.style.setProperty("--uipack-foot", `${foot.offsetHeight}px`);
    write();
    const watch = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(write);
    watch?.observe(foot);
    return () => {
      watch?.disconnect();
      app.style.removeProperty("--uipack-foot");
    };
  }, []);
  return ref;
}
function ActionDock({ children, row, className }) {
  return /* @__PURE__ */ jsx("div", { ref: useFoot(), className: classes("uipack-dock", className), "data-row": row || void 0, children });
}
function TabBar({ items, current, label = "Main", className }) {
  return /* @__PURE__ */ jsx("nav", { ref: useFoot(), className: classes("uipack-tabbar", className), "aria-label": label, children: items.map((t) => /* @__PURE__ */ jsxs("a", { href: t.href, "aria-current": t.id === current ? "page" : void 0, children: [
    t.id === current && t.iconOn || t.icon,
    /* @__PURE__ */ jsx("span", { children: t.label })
  ] }, t.id)) });
}
export {
  ActionDock,
  AppBar,
  TabBar
};
