"use client";

// src/mobile/MobileApp.tsx
import { useEffect, useRef } from "react";
import { useIsoLayoutEffect, useLatest } from "../env.js";
import { classes } from "../ui/links.js";
import { useSheets } from "./shell.js";
import { ToastRegion } from "./Toast.js";
import { jsx, jsxs } from "react/jsx-runtime";
function flatten(colours) {
  const canvas = Object.assign(document.createElement("canvas"), { width: 1, height: 1 });
  const c = canvas.getContext("2d");
  if (!c) return colours[0];
  for (const colour of colours) {
    c.fillStyle = colour;
    c.fillRect(0, 0, 1, 1);
  }
  return `#${[...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
var ground = (e, pseudo) => getComputedStyle(e, pseudo).backgroundColor;
function MobileApp({ children, onGround, className }) {
  const root = useRef(null);
  const sheets = useSheets();
  const tell = useLatest(onGround);
  const last = useRef("");
  useIsoLayoutEffect(() => {
    const app = root.current;
    const measure = () => {
      const probe = document.createElement("span");
      probe.style.cssText = "position:absolute;visibility:hidden;font-size:16px";
      app.append(probe);
      const scale = parseFloat(getComputedStyle(probe).fontSize) / 16 || 1;
      probe.remove();
      app.style.setProperty("--uipack-text-scale", String(Math.round(scale * 100) / 100));
    };
    measure();
    document.addEventListener("visibilitychange", measure);
    return () => document.removeEventListener("visibilitychange", measure);
  }, []);
  useEffect(() => {
    const app = root.current;
    const look = () => {
      const page = ground(document.body);
      const bar = app.querySelector(".uipack-appbar");
      const foot = app.querySelector(".uipack-dock, .uipack-tabbar");
      const over = sheets.map(({ dialog }) => ground(dialog, "::backdrop"));
      const top = flatten([page, ...bar ? [ground(bar)] : [], ...over]);
      const sheet = sheets.at(-1);
      const bottom = sheet ? flatten([page, ground(sheet.dialog)]) : flatten([page, ...foot ? [ground(foot)] : []]);
      if (last.current === top + bottom) return;
      last.current = top + bottom;
      for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.setAttribute("content", top);
      tell.current?.({ top, bottom });
    };
    look();
    let frame = 0;
    const soon = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(look);
    };
    const watch = new MutationObserver(soon);
    watch.observe(app, { childList: true, subtree: true });
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-ui-theme", "class"] });
    const scheme = window.matchMedia?.("(prefers-color-scheme: dark)");
    scheme?.addEventListener("change", soon);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      scheme?.removeEventListener("change", soon);
    };
  }, [sheets, tell]);
  return /* @__PURE__ */ jsxs("div", { ref: root, className: classes("uipack-mobile", className), children: [
    children,
    /* @__PURE__ */ jsx(ToastRegion, { live: sheets.length === 0 })
  ] });
}
export {
  MobileApp
};
