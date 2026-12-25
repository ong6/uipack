"use client";

// src/ui/ThemeToggle.tsx
import { useEffect, useSyncExternalStore } from "react";
import { classes } from "./links.js";
import { THEME_STORAGE_KEY } from "./theme.js";
import { flipTheme, followTheme, shownTheme, subscribeTheme } from "./theme-store.js";
import { jsx, jsxs } from "react/jsx-runtime";
var onServer = () => "light";
function useTheme() {
  return useSyncExternalStore(subscribeTheme, shownTheme, onServer);
}
function ThemeToggle({ storageKey = THEME_STORAGE_KEY, ground, className }) {
  const theme = useTheme();
  const light = ground?.light;
  const dark = ground?.dark;
  const paint = light && dark ? { light, dark } : void 0;
  useEffect(
    () => followTheme(storageKey, light && dark ? { light, dark } : void 0),
    // The two colours, not the object: a caller usually writes it inline.
    [storageKey, light, dark]
  );
  const label = theme === "dark" ? "Use light theme" : "Use dark theme";
  return /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      className: classes("uipack-themetoggle", className),
      "aria-label": label,
      title: label,
      onClick: () => flipTheme(storageKey, paint),
      children: /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 24 24", width: "18", height: "18", "aria-hidden": "true", focusable: "false", children: [
        /* @__PURE__ */ jsx("path", { className: "uipack-themetoggle__moon", d: "M20 14.5A8.5 8.5 0 1 1 9.5 4a6.6 6.6 0 0 0 10.5 10.5z" }),
        /* @__PURE__ */ jsxs("g", { className: "uipack-themetoggle__sun", children: [
          /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "4.25" }),
          /* @__PURE__ */ jsx("path", { d: "M12 2.5v2.25M12 19.25v2.25M2.5 12h2.25M19.25 12h2.25" }),
          /* @__PURE__ */ jsx("path", { d: "M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" })
        ] })
      ] })
    }
  );
}
export {
  ThemeToggle,
  useTheme
};
