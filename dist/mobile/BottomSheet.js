"use client";

// src/mobile/BottomSheet.tsx
import { useEffect, useId, useRef, useState } from "react";
import { useIsoLayoutEffect, useLatest } from "../env.js";
import { classes } from "../ui/links.js";
import { CloseIcon } from "./icons.js";
import { giveBack, openSheet, useSheets } from "./shell.js";
import { ToastRegion } from "./Toast.js";
import { jsx, jsxs } from "react/jsx-runtime";
var first = (b) => b?.focus();
var PULL = 80;
function BottomSheet({
  title,
  onClose,
  children,
  unsaved,
  askText = { ask: "Discard your changes?", keep: "Keep editing", discard: "Discard" },
  closeLabel = "Close",
  className
}) {
  const dialog = useRef(null);
  const heading = useRef(null);
  const changed = useRef(false);
  const sent = useRef(false);
  const from = useRef(null);
  const before = useRef(null);
  const id = useId();
  const [asking, setAsking] = useState(false);
  const [self, setSelf] = useState(null);
  const top = useSheets().at(-1)?.dialog === self;
  const close = useLatest(onClose);
  const pull = (y) => {
    if (dialog.current) dialog.current.style.translate = y > 0 ? `0 ${y}px` : "";
  };
  const question = useRef(null);
  const hold = (on) => {
    for (const e of question.current?.parentElement?.children ?? [])
      if (e !== question.current && !e.matches(".uipack-toast")) e.toggleAttribute("inert", on);
  };
  const keep = () => {
    hold(false);
    setAsking(false);
    const field = before.current;
    const there = field instanceof HTMLElement && field !== document.body && dialog.current?.contains(field);
    (there ? field : heading.current)?.focus({ preventScroll: true });
  };
  const toLose = () => unsaved === true || unsaved === "auto" && changed.current;
  const ask = () => {
    pull(0);
    if (asking) keep();
    else if (toLose()) {
      before.current = document.activeElement;
      setAsking(true);
    } else close.current();
  };
  const latestAsk = useLatest(ask);
  useIsoLayoutEffect(() => {
    if (asking) hold(true);
  }, [asking]);
  useIsoLayoutEffect(() => {
    const d = dialog.current;
    const back = document.activeElement;
    if (!d.open) d.showModal();
    heading.current?.focus({ preventScroll: true });
    setSelf(d);
    const leave = openSheet({ dialog: d, ask: () => latestAsk.current() });
    return () => {
      leave();
      d.close();
      if (back?.isConnected) giveBack(back);
      queueMicrotask(() => document.activeElement === document.body && giveBack(null));
    };
  }, []);
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const fit = () => {
      const under = Math.max(0, window.innerHeight - view.height - view.offsetTop);
      dialog.current?.style.setProperty("--uipack-keyboard", `${under > 60 ? Math.round(under) : 0}px`);
    };
    fit();
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
    };
  }, []);
  const drag = {
    onPointerDown: (e) => {
      if (e.target.closest("button")) return;
      from.current = e.clientY;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e) => {
      if (from.current !== null) pull(e.clientY - from.current);
    },
    onPointerUp: (e) => {
      const y = from.current === null ? 0 : e.clientY - from.current;
      from.current = null;
      if (y > PULL) ask();
      else pull(0);
    },
    onPointerCancel: () => {
      from.current = null;
      pull(0);
    }
  };
  return /* @__PURE__ */ jsx(
    "dialog",
    {
      ref: dialog,
      className: classes("uipack-bottomsheet", className),
      "aria-labelledby": id,
      onKeyDown: (e) => {
        if (e.key !== "Escape" || e.defaultPrevented || e.nativeEvent.isComposing) return;
        if (e.target.closest("dialog") !== e.currentTarget) return;
        if (e.currentTarget.querySelector("[popover]:popover-open")) return;
        e.preventDefault();
        if (!e.repeat) ask();
      },
      onCancel: (e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        ask();
      },
      onSubmit: (e) => {
        const by = e.nativeEvent.submitter;
        const how = by?.getAttribute("formmethod") ?? e.target.getAttribute("method");
        sent.current = how?.toLowerCase() === "dialog";
      },
      onClose: (e) => {
        const d = e.currentTarget;
        if (e.target !== d || d.open) return;
        if (sent.current || !toLose()) return close.current();
        d.showModal();
        if (asking) question.current?.querySelector("button")?.focus();
        else ask();
      },
      onClick: (e) => {
        if (e.target === e.currentTarget) ask();
      },
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          className: "uipack-bottomsheet__body",
          onInput: () => changed.current = true,
          onChange: () => changed.current = true,
          children: [
            /* @__PURE__ */ jsxs("header", { ...drag, children: [
              /* @__PURE__ */ jsx("h2", { id, ref: heading, tabIndex: -1, children: title }),
              /* @__PURE__ */ jsx("button", { type: "button", "aria-label": closeLabel, onClick: ask, children: /* @__PURE__ */ jsx(CloseIcon, {}) })
            ] }),
            children,
            asking && /* @__PURE__ */ jsxs("div", { ref: question, className: "uipack-bottomsheet__ask", role: "alertdialog", "aria-label": askText.ask, children: [
              /* @__PURE__ */ jsx("p", { children: askText.ask }),
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("button", { type: "button", className: "uipack-btn", ref: first, onClick: keep, children: askText.keep }),
                /* @__PURE__ */ jsx("button", { type: "button", className: "uipack-btn uipack-btn--danger", onClick: () => close.current(), children: askText.discard })
              ] })
            ] }),
            /* @__PURE__ */ jsx(ToastRegion, { live: top })
          ]
        }
      )
    }
  );
}
export {
  BottomSheet
};
