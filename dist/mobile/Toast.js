"use client";

// src/mobile/Toast.tsx
import { useEffect, useState } from "react";
import { giveBack, hideToast, useMessage, useSaid } from "./shell.js";
import { jsx, jsxs } from "react/jsx-runtime";
var STAYS = { plain: 5e3, action: 1e4 };
function ToastRegion({ live }) {
  const message = useMessage();
  const said = useSaid();
  const [held, setHeld] = useState(false);
  const shown = live ? message : null;
  useEffect(() => {
    if (!shown || held) return;
    const t = setTimeout(hideToast, shown.action ? STAYS.action : STAYS.plain);
    return () => clearTimeout(t);
  }, [shown, held]);
  return /* @__PURE__ */ jsxs("div", { className: "uipack-toast", role: "status", children: [
    shown && // No key: the next message changes the words of this one, and does not come in again.
    /* @__PURE__ */ jsxs(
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
                const { action, from } = shown;
                setHeld(false);
                hideToast();
                action.onClick();
                giveBack(from);
              },
              children: shown.action.label
            }
          )
        ]
      }
    ),
    live && said && /* @__PURE__ */ jsx("span", { className: "uipack-said", children: said.text }, said.id)
  ] });
}
export {
  ToastRegion
};
