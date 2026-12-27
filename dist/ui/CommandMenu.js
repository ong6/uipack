"use client";

// src/ui/CommandMenu.tsx
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { classes } from "./links.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var loading;
async function importCmdk() {
  try {
    const peer = await import("cmdk");
    if (!peer.Command || !peer.useCommandState) throw new Error("Missing cmdk exports");
    return peer;
  } catch (error) {
    loading = void 0;
    console.error("uipack/ui: CommandMenu needs the cmdk package (npm install cmdk).", error);
    return null;
  }
}
var loadCmdk = () => loading ?? (loading = importCmdk());
var never = () => () => {
};
var modifier = () => /Mac|iPhone|iPad/.test(navigator.platform) ? "\u2318" : "Ctrl";
var modifierOnServer = () => "Ctrl";
function open(item) {
  if (!item.href) return;
  if (item.external) window.open(item.href, "_blank", "noopener,noreferrer");
  else window.location.assign(item.href);
}
function CommandMenu({
  items,
  placeholder = "Search",
  hotkey = "k",
  onSelect,
  label = "Search",
  className
}) {
  const dialog = useRef(null);
  const pressedOutside = useRef(false);
  const [isOpen, setOpen] = useState(false);
  const [cmdk, setCmdk] = useState();
  const mod = useSyncExternalStore(never, modifier, modifierOnServer);
  const height = useVisibleHeight(isOpen);
  const load = useCallback(() => {
    loadCmdk().then((found) => setCmdk(() => found));
  }, []);
  const show = useCallback(() => {
    load();
    setOpen(true);
  }, [load]);
  const close = useCallback(() => dialog.current?.close(), []);
  useEffect(() => {
    const el = dialog.current;
    if (!isOpen || !el || el.open) return;
    el.showModal();
    el.querySelector("input")?.focus();
  }, [isOpen]);
  useEffect(() => {
    if (!hotkey) return;
    const onKey = (event) => {
      if (event.key === "Meta" || event.key === "Control") load();
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() === hotkey.toLowerCase()) {
        event.preventDefault();
        if (event.repeat) return;
        if (dialog.current?.open) close();
        else show();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey, load, show, close]);
  const choose = (item) => {
    close();
    (onSelect ?? open)(item);
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        className: classes("uipack-command-open", className),
        "aria-haspopup": "dialog",
        "aria-keyshortcuts": hotkey ? `Meta+${hotkey.toUpperCase()} Control+${hotkey.toUpperCase()}` : void 0,
        onClick: show,
        onPointerEnter: load,
        onFocus: load,
        children: [
          /* @__PURE__ */ jsx(Glass, {}),
          /* @__PURE__ */ jsx("span", { className: "uipack-command-open__word", children: label }),
          hotkey ? /* @__PURE__ */ jsxs("kbd", { "aria-hidden": "true", children: [
            mod,
            " ",
            hotkey.toUpperCase()
          ] }) : null
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      "dialog",
      {
        ref: dialog,
        className: "uipack-command",
        "aria-label": label,
        style: height ? { "--uipack-command-height": `${height}px` } : void 0,
        onClose: () => setOpen(false),
        onPointerDown: (event) => {
          pressedOutside.current = event.target === event.currentTarget;
        },
        onClick: (event) => {
          if (pressedOutside.current && event.target === event.currentTarget) close();
        },
        children: !isOpen ? null : cmdk ? /* @__PURE__ */ jsx(Palette, { cmdk, items, placeholder, label, onChoose: choose, onClose: close }) : /* @__PURE__ */ jsxs("div", { className: "uipack-command__wait", children: [
          /* @__PURE__ */ jsx("p", { role: "status", children: cmdk === null ? "Search could not be loaded." : "Loading search" }),
          /* @__PURE__ */ jsx(CloseButton, { onClose: close })
        ] })
      }
    )
  ] });
}
function Palette({
  cmdk: { Command, useCommandState },
  items,
  placeholder,
  label,
  onChoose,
  onClose
}) {
  const [search, setSearch] = useState("");
  const typed = search.trim();
  const groups = /* @__PURE__ */ new Map([["", []]]);
  items.forEach((item, index) => {
    const group = item.group ?? "";
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push({ item, key: `${item.label} ${index}` });
  });
  const row = ({ item, key }) => /* @__PURE__ */ jsxs(
    Command.Item,
    {
      value: key,
      keywords: [item.hint ?? "", item.group ?? "", ...item.keywords ?? []],
      onSelect: () => onChoose(item),
      children: [
        /* @__PURE__ */ jsxs("span", { className: "uipack-command__label", children: [
          item.label,
          item.external ? /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("span", { className: "uipack-ui-out", "aria-hidden": "true", children: "\u2197" }),
            /* @__PURE__ */ jsx("span", { className: "uipack-ui-sr", children: " (opens in a new tab)" })
          ] }) : null
        ] }),
        item.hint ? /* @__PURE__ */ jsx("span", { className: "uipack-command__hint", children: item.hint }) : null
      ]
    },
    key
  );
  return /* @__PURE__ */ jsxs(Command, { label, loop: true, vimBindings: false, children: [
    /* @__PURE__ */ jsxs("div", { className: "uipack-command__field", children: [
      /* @__PURE__ */ jsx(Glass, {}),
      /* @__PURE__ */ jsx(Command.Input, { autoFocus: true, value: search, onValueChange: setSearch, placeholder }),
      /* @__PURE__ */ jsx(CloseButton, { onClose })
    ] }),
    /* @__PURE__ */ jsxs(Command.List, { label: "Results", children: [
      /* @__PURE__ */ jsx(Command.Empty, { children: typed ? `Nothing matches \u201C${typed}\u201D.` : "Nothing to search yet." }),
      [...groups].map(
        ([group, rows]) => group ? /* @__PURE__ */ jsx(Command.Group, { heading: group, children: rows.map(row) }, group) : rows.map(row)
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "uipack-command__keys", "aria-hidden": "true", children: [
      /* @__PURE__ */ jsxs("span", { children: [
        /* @__PURE__ */ jsx("kbd", { children: "\u2191" }),
        " ",
        /* @__PURE__ */ jsx("kbd", { children: "\u2193" }),
        " move"
      ] }),
      /* @__PURE__ */ jsxs("span", { children: [
        /* @__PURE__ */ jsx("kbd", { children: "Enter" }),
        " open"
      ] }),
      /* @__PURE__ */ jsxs("span", { children: [
        /* @__PURE__ */ jsx("kbd", { children: "Esc" }),
        " close"
      ] })
    ] }),
    /* @__PURE__ */ jsx(ResultCount, { useCommandState, typed })
  ] });
}
function ResultCount({ useCommandState, typed }) {
  const count = useCommandState((state) => state.filtered.count);
  const [said, setSaid] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setSaid(typed ? `${count} ${count === 1 ? "result" : "results"}` : ""), 450);
    return () => clearTimeout(timer);
  }, [count, typed]);
  return /* @__PURE__ */ jsx("div", { className: "uipack-ui-sr", "aria-live": "polite", children: said });
}
function CloseButton({ onClose }) {
  return /* @__PURE__ */ jsx("button", { type: "button", className: "uipack-command__close", onClick: onClose, children: "Close" });
}
function Glass() {
  return /* @__PURE__ */ jsxs("svg", { className: "uipack-command__glass", viewBox: "0 0 16 16", width: "16", height: "16", "aria-hidden": "true", focusable: "false", children: [
    /* @__PURE__ */ jsx("circle", { cx: "7", cy: "7", r: "4.75" }),
    /* @__PURE__ */ jsx("path", { d: "M10.5 10.5 14 14" })
  ] });
}
function useVisibleHeight(active) {
  const [height, setHeight] = useState();
  useEffect(() => {
    const view = window.visualViewport;
    if (!active || !view) return;
    const measure = () => setHeight(Math.round(view.height));
    measure();
    view.addEventListener("resize", measure);
    return () => view.removeEventListener("resize", measure);
  }, [active]);
  return height;
}
export {
  CommandMenu
};
