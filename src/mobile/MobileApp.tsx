"use client";
import { type KeyboardEvent, type ReactNode, useEffect, useRef } from "react";
import { useIsoLayoutEffect, useLatest } from "../env";
import { classes } from "../ui/links";
import { useSheets } from "./shell";
import { ToastRegion } from "./Toast";

/** The colours at the two ends of the screen, as `#rrggbb`: what a native shell can read. */
export interface SystemGround {
  top: string;
  bottom: string;
}

export interface MobileAppProps {
  children: ReactNode;
  /**
   * Called when the colour at the top or the bottom of the screen changes: another page, an action bar, an
   * open sheet, night. A native shell paints it behind the phone's bars where the page cannot reach them
   * (Android WebView before 140). `<meta name="theme-color">` is kept in step without it.
   */
  onGround?: (ground: SystemGround) => void;
  /**
   * "edges", the default: rows from edge to edge with hairlines, for one long list. "panels": rows in inset panels on a
   * tinted page, clear bars and round controls, for pages with several groups.
   */
  look?: "edges" | "panels";
  className?: string;
}

/** The colours of an element and what lies over it, flattened to one opaque colour by drawing them. */
function flatten(colours: string[]): string {
  const canvas = Object.assign(document.createElement("canvas"), { width: 1, height: 1 });
  const c = canvas.getContext("2d");
  if (!c) return colours[0];
  for (const colour of colours) {
    c.fillStyle = colour;
    c.fillRect(0, 0, 1, 1);
  }
  return `#${[...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
/** A key that is held down presses a button once. Only minus and plus go on counting. */
const once = (e: KeyboardEvent) => {
  if (!e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
  if ((e.target as Element).closest("button, a, summary") && !(e.target as Element).closest(".uipack-step")) e.preventDefault();
};
/**
 * How much larger the reader wants the text. Android has done it already, to every font size and to nothing else. An
 * iPhone only says it, in the size of its own body text (17px as it comes), and the page has to ask for the same.
 */
function textScale(app: HTMLElement) {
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
const ground = (e: Element, pseudo?: string) => getComputedStyle(e, pseudo).backgroundColor;

/**
 * The root of a phone app: 48px controls, the safe areas, the reader's text size and the message region.
 * Everything else in `uipack/mobile` goes inside it. It draws no frame of its own.
 */
export function MobileApp({ children, onGround, look, className }: MobileAppProps) {
  const root = useRef<HTMLDivElement>(null);
  const sheets = useSheets();
  const tell = useLatest(onGround);
  const last = useRef("");

  // This gives CSS the number, so display type can grow less and icons can grow along.
  useIsoLayoutEffect(() => {
    const app = root.current!;
    const measure = () => app.style.setProperty("--uipack-text-scale", String(Math.round(textScale(app) * 100) / 100));
    measure();
    document.addEventListener("visibilitychange", measure);
    return () => document.removeEventListener("visibilitychange", measure);
  }, []);

  // Another page, bar or theme is a change in the document, whoever made it.
  useEffect(() => {
    const app = root.current!;
    const read = () => {
      const page = ground(document.body);
      const bar = app.querySelector(".uipack-appbar");
      const foot = app.querySelector(".uipack-dock, .uipack-tabbar");
      const over = sheets.map(({ dialog }) => ground(dialog, "::backdrop"));
      const top = flatten([page, ...(bar ? [ground(bar)] : []), ...over]);
      const sheet = sheets.at(-1);
      const bottom = sheet ? flatten([page, ground(sheet.dialog)]) : flatten([page, ...(foot ? [ground(foot)] : [])]);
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
    // The class too: the app can take another ground, such as a page that turns blue once everything is done.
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

  return (
    <div
      ref={root}
      className={classes("uipack-mobile", className)}
      data-look={look === "panels" ? look : undefined}
      onKeyDown={once}
    >
      {children}
      <ToastRegion live={sheets.length === 0} />
    </div>
  );
}
