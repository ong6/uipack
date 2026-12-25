"use client";

// src/ui/CopyButton.tsx
import { useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var WORDS = { idle: "Copy", done: "Copied", failed: "Not copied" };
function CopyButton({ text }) {
  const [state, setState] = useState("idle");
  const timer = useRef(void 0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    let next = "done";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      next = "failed";
    }
    setState(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2e3);
  };
  return /* @__PURE__ */ jsxs("button", { type: "button", className: "uipack-code__copy", "data-state": state, onClick: copy, children: [
    /* @__PURE__ */ jsx("span", { "aria-live": "polite", children: WORDS[state] }),
    /* @__PURE__ */ jsx("span", { className: "uipack-ui-sr", children: " code" })
  ] });
}
export {
  CopyButton
};
