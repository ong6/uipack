"use client";

// src/mobile/rows.tsx
import { useEffect, useId, useRef } from "react";
import { useLatest } from "../env.js";
import { classes } from "../ui/links.js";
import { MinusIcon, PlusIcon } from "./icons.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function List({ children, title, label, className }) {
  const id = useId();
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    title && /* @__PURE__ */ jsx("h2", { id, className: "uipack-list-title", children: title }),
    /* @__PURE__ */ jsx("ul", { role: "list", className: classes("uipack-list", className), "aria-label": label, "aria-labelledby": title ? id : void 0, children })
  ] });
}
var Words = ({ title, note, lead }) => /* @__PURE__ */ jsxs(Fragment, { children: [
  lead && /* @__PURE__ */ jsx("span", { className: "uipack-lead", children: lead }),
  /* @__PURE__ */ jsxs("span", { className: "uipack-row__text", children: [
    /* @__PURE__ */ jsx("span", { className: "uipack-row__title", children: title }),
    note && /* @__PURE__ */ jsx("small", { children: note })
  ] })
] });
function Row({ value, onOpen, href, onAct, danger, disabled, className, ...text }) {
  const body = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Words, { ...text }),
    value !== void 0 && value !== null && /* @__PURE__ */ jsx("span", { className: "uipack-row__value", children: value })
  ] });
  const look = {
    className: classes("uipack-row", className),
    "data-sign": onOpen || href !== void 0 ? "open" : void 0,
    "data-danger": danger || void 0
  };
  return /* @__PURE__ */ jsx("li", { children: href !== void 0 ? /* @__PURE__ */ jsx("a", { ...look, href, children: body }) : onOpen || onAct ? /* @__PURE__ */ jsx("button", { type: "button", ...look, disabled, onClick: onOpen ?? onAct, children: body }) : /* @__PURE__ */ jsx("div", { ...look, children: body }) });
}
function PickRow({ value, options, onChange, className, ...text }) {
  return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("label", { className: classes("uipack-row", className), "data-sign": "pick", children: [
    /* @__PURE__ */ jsx(Words, { ...text }),
    /* @__PURE__ */ jsx("span", { className: "uipack-row__value", "aria-hidden": "true", children: options.find(([v]) => v === value)?.[1] }),
    /* @__PURE__ */ jsx("select", { value, onChange: (e) => onChange(e.target.value), children: options.map(([v, words]) => /* @__PURE__ */ jsx("option", { value: v, children: words }, v)) })
  ] }) });
}
function SwitchRow({ checked, defaultChecked, name, onChange, className, ...text }) {
  return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("label", { className: classes("uipack-row", className), children: [
    /* @__PURE__ */ jsx(Words, { ...text }),
    /* @__PURE__ */ jsx(
      "input",
      {
        type: "checkbox",
        role: "switch",
        name,
        checked,
        defaultChecked,
        onChange: (e) => onChange?.(e.target.checked)
      }
    )
  ] }) });
}
function useHold(act) {
  const latest = useLatest(act);
  const timer = useRef(0);
  const held = useRef(false);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  return (by) => ({
    onPointerDown: () => {
      held.current = false;
      const go = () => {
        held.current = true;
        latest.current(by);
        timer.current = window.setTimeout(go, 90);
      };
      stop();
      timer.current = window.setTimeout(go, 500);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    // A long press opens a menu on Android, and the count would stop.
    onContextMenu: (e) => e.preventDefault(),
    onClick: (e) => {
      if (!held.current || !e.detail) latest.current(by);
      held.current = false;
    }
  });
}
function StepRow({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  fewer = "One fewer",
  more = "One more",
  className,
  ...text
}) {
  const hold = useHold((by) => {
    if (value + by >= min && value + by <= max) onChange(value + by);
  });
  return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("div", { className: classes("uipack-row", className), children: [
    /* @__PURE__ */ jsx(Words, { ...text }),
    /* @__PURE__ */ jsxs("span", { className: "uipack-step", role: "group", "aria-label": label, children: [
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": fewer, "aria-disabled": value - step < min, ...hold(-step), children: /* @__PURE__ */ jsx(MinusIcon, {}) }),
      /* @__PURE__ */ jsx("output", { children: value }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": more, "aria-disabled": value + step > max, ...hold(step), children: /* @__PURE__ */ jsx(PlusIcon, {}) })
    ] })
  ] }) });
}
function Answer({ children, note, className }) {
  return /* @__PURE__ */ jsxs("p", { className: classes("uipack-answer", className), children: [
    /* @__PURE__ */ jsx("strong", { children }),
    note && /* @__PURE__ */ jsx("span", { children: note })
  ] });
}
function LargeTitle({ children, note, over, className }) {
  const head = useRef(null);
  useEffect(() => {
    const bar = head.current.closest(".uipack-mobile")?.querySelector(".uipack-appbar");
    if (!bar || typeof IntersectionObserver === "undefined") return;
    const watch = new IntersectionObserver(
      ([{ intersectionRatio: seen }]) => {
        if (seen > 0.99) delete bar.dataset.under;
        else bar.dataset.under = seen ? "some" : "all";
      },
      { rootMargin: `-${bar.offsetHeight}px 0px 0px`, threshold: [0, 0.99] }
    );
    watch.observe(head.current.querySelector(".uipack-large__over, strong"));
    return () => {
      watch.disconnect();
      delete bar.dataset.under;
    };
  }, []);
  return /* @__PURE__ */ jsxs("div", { ref: head, className: classes("uipack-large", className), children: [
    over && /* @__PURE__ */ jsx("p", { className: "uipack-large__over", "aria-hidden": "true", children: over }),
    /* @__PURE__ */ jsx(Answer, { note, children: over ? children : /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children }) })
  ] });
}
function Facts({ items, className }) {
  return /* @__PURE__ */ jsx("dl", { className: classes("uipack-facts", className), children: items.map(([what, is], i) => /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsx("dt", { children: what }),
    /* @__PURE__ */ jsx("dd", { children: is })
  ] }, i)) });
}
export {
  Answer,
  Facts,
  LargeTitle,
  List,
  PickRow,
  Row,
  StepRow,
  SwitchRow
};
