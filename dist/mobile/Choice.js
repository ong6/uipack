"use client";

// src/mobile/Choice.tsx
import { useId } from "react";
import { classes } from "../ui/links.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Choice({ label, showLabel, value, options, onPick, className }) {
  const name = useId();
  return /* @__PURE__ */ jsxs("fieldset", { className: classes("uipack-choice", className), children: [
    /* @__PURE__ */ jsx("legend", { "data-hidden": !showLabel || void 0, children: label }),
    /* @__PURE__ */ jsx("div", { children: options.map(([v, words]) => /* @__PURE__ */ jsxs("label", { children: [
      /* @__PURE__ */ jsx(
        "input",
        {
          type: "radio",
          name,
          value: v,
          checked: v === value,
          onChange: () => onPick(v),
          onClick: () => v === value && onPick(v)
        }
      ),
      /* @__PURE__ */ jsx("span", { children: words })
    ] }, v)) })
  ] });
}
function PictureChoice({ label, value, options, onPick, showWords, className }) {
  const name = useId();
  return /* @__PURE__ */ jsxs("fieldset", { className: classes("uipack-pictures", className), children: [
    /* @__PURE__ */ jsx("legend", { children: label }),
    /* @__PURE__ */ jsx("div", { children: options.map(([v, words, picture]) => /* @__PURE__ */ jsxs("label", { children: [
      /* @__PURE__ */ jsx("input", { type: "radio", name, value: v, checked: v === value, onChange: () => onPick(v) }),
      /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: picture }),
      /* @__PURE__ */ jsx("span", { "data-hidden": !showWords || void 0, children: words })
    ] }, v)) })
  ] });
}
export {
  Choice,
  PictureChoice
};
