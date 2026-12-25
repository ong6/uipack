"use client";
// src/CanvasView.tsx
import { useCallback, useEffect, useRef } from "react";
import { useLatest } from "./env.js";
import { useCanvasGestures } from "./canvas-gestures.js";
import { createPortal } from "react-dom";
import { DIAGRAM_CARRIERS } from "./diagram-theme.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var CANVAS_TOKENS = ["--uipack-bg", "--uipack-surface", "--uipack-fg", "--uipack-muted", "--uipack-border", "--uipack-accent"];
function modeAt(el) {
  const scheme = getComputedStyle(el).colorScheme ?? "";
  if (!/\bdark\b/.test(scheme)) return "light";
  return !/\blight\b/.test(scheme) || window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function CanvasView({
  open,
  onClose,
  title,
  children,
  zoom,
  theme,
  uiStyle,
  restoreFocus,
  layout
}) {
  const content = useRef(null);
  const gestures = useCanvasGestures(content, open, zoom);
  const dialog = useRef(null);
  const anchor = useRef(null);
  const actionsRef = useLatest(gestures);
  useEffect(() => {
    if (!open) return;
    const keyboard = (event) => {
      const target = event.target;
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || target.isContentEditable || target.closest("input, select, textarea"))
        return;
      if (!dialog.current?.contains(target) && target !== document.body) return;
      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        actionsRef.current.step(1.25);
      }
      if (event.key === "-") {
        event.preventDefault();
        actionsRef.current.step(0.8);
      }
      if (event.key === "0") {
        event.preventDefault();
        actionsRef.current.reset();
      }
    };
    document.addEventListener("keydown", keyboard);
    return () => document.removeEventListener("keydown", keyboard);
  }, [open, actionsRef]);
  const closeRef = useLatest(onClose);
  const restoreRef = useLatest(restoreFocus);
  const returnFocus = useCallback(
    (opener) => restoreRef.current ? restoreRef.current() : opener?.focus(),
    [restoreRef]
  );
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.showModal();
    return () => {
      document.body.style.overflow = previous;
      requestAnimationFrame(() => returnFocus(opener));
    };
  }, [open, returnFocus]);
  useEffect(() => {
    const node = dialog.current;
    if (!open || !node) return;
    const scope = anchor.current ? getComputedStyle(anchor.current) : null;
    for (const name of DIAGRAM_CARRIERS) {
      const value = scope?.getPropertyValue(name).trim();
      if (value) node.style.setProperty(name, value);
      else node.style.removeProperty(name);
    }
    const mode = theme ?? (anchor.current ? modeAt(anchor.current) : void 0);
    if (mode && mode !== modeAt(document.body)) node.dataset.theme = mode;
    else delete node.dataset.theme;
    const source = node.querySelector(".uipack");
    if (!source) return;
    const style = getComputedStyle(source);
    for (const name of CANVAS_TOKENS) {
      const value = style.getPropertyValue(name).trim();
      if (value) node.style.setProperty(name, value);
      else node.style.removeProperty(name);
    }
  }, [open, theme]);
  if (!open || typeof document === "undefined") return /* @__PURE__ */ jsx(Fragment, { children });
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { ref: anchor, hidden: true }),
    createPortal(
      /* @__PURE__ */ jsxs(
        "dialog",
        {
          ref: dialog,
          className: "uipack-canvas-dialog",
          "data-ui-style": uiStyle,
          "aria-label": title,
          onCancel: (e) => {
            e.preventDefault();
            closeRef.current();
          },
          children: [
            /* @__PURE__ */ jsxs("div", { className: "uipack-canvas-toolbar", children: [
              /* @__PURE__ */ jsx("strong", { children: title }),
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    "aria-label": "Zoom out",
                    title: "Zoom out (\u2212)",
                    disabled: zoom.value <= zoom.min,
                    onClick: () => gestures.step(0.8),
                    children: "\u2212"
                  }
                ),
                /* @__PURE__ */ jsxs(
                  "span",
                  {
                    role: "meter",
                    "aria-label": "Zoom level",
                    "aria-valuemin": zoom.min * 100,
                    "aria-valuemax": zoom.max * 100,
                    "aria-valuenow": Math.round(zoom.value * 100),
                    "aria-valuetext": `${Math.round(zoom.value * 100)}%`,
                    children: [
                      Math.round(zoom.value * 100),
                      "%"
                    ]
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    "aria-label": "Zoom in",
                    title: "Zoom in (+)",
                    disabled: zoom.value >= zoom.max,
                    onClick: () => gestures.step(1.25),
                    children: "+"
                  }
                ),
                /* @__PURE__ */ jsx("button", { type: "button", title: "Reset view (0)", onClick: gestures.reset, children: "Fit" }),
                /* @__PURE__ */ jsx("button", { type: "button", onClick: onClose, autoFocus: true, children: "Close canvas" })
              ] })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "uipack-canvas-hint", children: "Pinch to zoom \xB7 Two-finger scroll \xB7 + / \u2212 to zoom \xB7 0 to reset" }),
            /* @__PURE__ */ jsx("div", { ref: content, className: `uipack-canvas-content${layout ? ` uipack-canvas-content--${layout}` : ""}`, children })
          ]
        }
      ),
      document.body
    )
  ] });
}
export {
  CanvasView
};
