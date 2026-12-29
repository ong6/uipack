"use client";

// src/mobile/Toast.tsx
import { useEffect, useState } from "react";
import { hideToast, useMessage } from "./shell.js";
import { jsx, jsxs } from "react/jsx-runtime";
var STAYS = { plain: 5e3, action: 1e4 };
function ToastRegion({ live }) {
  const message = useMessage();
  const [held, setHeld] = useState(false);
  const shown = live ? message : null;
  useEffect(() => {
    if (!shown || held) return;
    const t = setTimeout(hideToast, shown.action ? STAYS.action : STAYS.plain);
    return () => clearTimeout(t);
  }, [shown, held]);
  return /* @__PURE__ */ jsx("div", { className: "uipack-toast", role: "status", children: shown && /* @__PURE__ */ jsxs(
    "div",
    {
      className: "uipack-toast__box",
      onPointerEnter: () => setHeld(true),
      onPointerLeave: () => setHeld(false),
      onFocus: () => setHeld(true),
      onBlur: () => setHeld(false),
      children: [
        /* @__PURE__ */ jsx("span", { children: shown.text }),
        shown.action && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: () => {
              const { onClick } = shown.action;
              setHeld(false);
              hideToast();
              onClick();
            },
            children: shown.action.label
          }
        )
      ]
    },
    shown.id
  ) });
}
export {
  ToastRegion
};
