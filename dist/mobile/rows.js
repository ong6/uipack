"use client";

// src/mobile/rows.tsx
import { useId } from "react";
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
  lead,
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
  const to = (next) => {
    if (next >= min && next <= max) onChange(next);
  };
  return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("div", { className: classes("uipack-row", className), children: [
    /* @__PURE__ */ jsx(Words, { ...text }),
    /* @__PURE__ */ jsxs("span", { className: "uipack-step", role: "group", "aria-label": label, children: [
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": fewer, "aria-disabled": value - step < min, onClick: () => to(value - step), children: /* @__PURE__ */ jsx(MinusIcon, {}) }),
      /* @__PURE__ */ jsx("output", { children: value }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": more, "aria-disabled": value + step > max, onClick: () => to(value + step), children: /* @__PURE__ */ jsx(PlusIcon, {}) })
    ] })
  ] }) });
}
function Answer({ children, note, className }) {
  return /* @__PURE__ */ jsxs("p", { className: classes("uipack-answer", className), children: [
    /* @__PURE__ */ jsx("strong", { children }),
    note && /* @__PURE__ */ jsx("span", { children: note })
  ] });
}
export {
  Answer,
  List,
  PickRow,
  Row,
  StepRow,
  SwitchRow
};
