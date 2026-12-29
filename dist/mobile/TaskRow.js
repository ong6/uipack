"use client";

// src/mobile/TaskRow.tsx
import { useRef } from "react";
import { classes } from "../ui/links.js";
import { CheckIcon } from "./icons.js";
import { useSwipe } from "./swipe.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var TWICE = 400;
function useTask(done, onDone) {
  const last = useRef(-TWICE);
  const act = () => {
    const now = performance.now();
    const meant = now - last.current >= TWICE;
    last.current = now;
    if (meant) onDone(!done);
  };
  return act;
}
function TaskRow({
  title,
  note,
  lead,
  href,
  onOpen,
  done,
  onDone,
  doLabel,
  undoLabel,
  slideText = ["Done", "Undo"],
  icon,
  quiet,
  className
}) {
  const act = useTask(done, onDone);
  const { row, surface, on } = useSwipe(act);
  const words = /* @__PURE__ */ jsxs(Fragment, { children: [
    lead && /* @__PURE__ */ jsx("span", { className: "uipack-lead", "aria-hidden": "true", children: lead }),
    /* @__PURE__ */ jsxs("span", { className: "uipack-row__text", children: [
      /* @__PURE__ */ jsx("span", { className: "uipack-row__title", children: title }),
      note && /* @__PURE__ */ jsx("small", { children: note })
    ] })
  ] });
  return /* @__PURE__ */ jsxs(
    "li",
    {
      ref: row,
      className: classes("uipack-task", className),
      "data-done": done || void 0,
      "data-quiet": quiet || void 0,
      ...on,
      children: [
        /* @__PURE__ */ jsxs("span", { className: "uipack-task__under", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsxs("span", { children: [
            icon,
            /* @__PURE__ */ jsx("span", { children: slideText[0] })
          ] }),
          /* @__PURE__ */ jsx("span", { children: /* @__PURE__ */ jsx("span", { children: slideText[1] }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { ref: surface, className: "uipack-task__surface", children: [
          href !== void 0 ? /* @__PURE__ */ jsx("a", { className: "uipack-row", href, draggable: false, children: words }) : onOpen ? /* @__PURE__ */ jsx("button", { type: "button", className: "uipack-row", onClick: onOpen, children: words }) : /* @__PURE__ */ jsx("div", { className: "uipack-row", children: words }),
          /* @__PURE__ */ jsx("button", { type: "button", className: "uipack-task__do", "data-act": "", "aria-label": done ? undoLabel : doLabel, onClick: act, children: /* @__PURE__ */ jsxs("span", { children: [
            icon,
            /* @__PURE__ */ jsx(CheckIcon, {})
          ] }) })
        ] })
      ]
    }
  );
}
function TaskButton({ done, onDone, doText, undoText, className }) {
  const act = useTask(done, onDone);
  return /* @__PURE__ */ jsx("button", { type: "button", className: classes(done ? "uipack-btn" : "uipack-btn uipack-btn--primary", className), onClick: act, children: done ? undoText : doText });
}
export {
  TaskButton,
  TaskRow
};
