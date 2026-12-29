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
var once = (e) => {
  if (!e.repeat || e.key !== "Enter" && e.key !== " ") return;
  if (e.target.closest("button, a, summary") && !e.target.closest(".uipack-step")) e.preventDefault();
};
function textScale(app) {
  const root = document.documentElement;
  const iphone = CSS.supports?.("-webkit-touch-callout", "none");
  const probe = document.createElement("span");
  probe.style.cssText = `position:absolute;visibility:hidden;-webkit-text-size-adjust:none;${iphone ? "font:-apple-system-body" : "font-size:16px"}`;
  app.append(probe);
  const size = parseFloat(getComputedStyle(probe).fontSize);
  probe.remove();
  if (!iphone) return size / 16 || 1;
  const scale = Math.min(2, Math.max(1, size / 17 || 1));
  root.style.setProperty("-webkit-text-size-adjust", `${Math.round(scale * 100)}%`);
  return scale;
}
var ground = (e, pseudo) => getComputedStyle(e, pseudo).backgroundColor;
function MobileApp({ children, onGround, look, className }) {
  const root = useRef(null);
  const sheets = useSheets();
  const tell = useLatest(onGround);
  const last = useRef("");
  useIsoLayoutEffect(() => {
    const app = root.current;
    const measure = () => app.style.setProperty("--uipack-text-scale", String(Math.round(textScale(app) * 100) / 100));
    measure();
    document.addEventListener("visibilitychange", measure);
    return () => document.removeEventListener("visibilitychange", measure);
  }, []);
  useEffect(() => {
    const app = root.current;
    const read = () => {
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
    read();
    let frame = 0;
    const soon = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(read);
    };
    const watch = new MutationObserver(soon);
    watch.observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "data-under"] });
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-ui-theme", "class"] });
    const scheme = window.matchMedia?.("(prefers-color-scheme: dark)");
    scheme?.addEventListener("change", soon);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      scheme?.removeEventListener("change", soon);
    };
  }, [sheets, tell]);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: root,
      className: classes("uipack-mobile", className),
      "data-look": look === "panels" ? look : void 0,
      onKeyDown: once,
      children: [
        children,
        /* @__PURE__ */ jsx(ToastRegion, { live: sheets.length === 0 })
      ]
    }
  );
}
export {
  MobileApp
};
