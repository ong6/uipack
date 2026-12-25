"use client";
// src/docs/DocsNavigation.tsx
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useIsoLayoutEffect } from "../env.js";
import { inertProps } from "../inert.js";
import {
  flyNavMarker,
  MarkerGlyph,
  markerTransform,
  NAV_DOCK_X,
  NAV_SUB_DOCK_X,
  NAV_TRIP_INSET,
  navRoute,
  navTripChange,
  navTripDuration,
  prefersReducedMotion,
  readNavMemory,
  visibleRoute,
  writeNavMemory
} from "./DocsMarkers.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var keyOf = (section) => section.id ?? section.title;
function flatItems(items) {
  return items.flatMap((item) => [item, ...flatItems(item.items ?? [])]);
}
var hasHref = (section, href) => flatItems(section.items).some((item) => item.href === href);
function captionRuns(items) {
  const runs = [];
  for (const item of items) {
    const last = runs[runs.length - 1];
    if (last && last.caption === item.group) last.items.push(item);
    else runs.push({ caption: item.group, items: [item] });
  }
  return runs;
}
var hueStyle = (hue) => hue ? { "--docs-hue": hue } : void 0;
var trackStyle = (hue, dot) => ({ ...hue ? { "--docs-hue": hue } : {}, ...dot ? { "--docs-marker-dot": dot } : {} });
function NavigationItem({ item, activeHref }) {
  return /* @__PURE__ */ jsxs("li", { children: [
    /* @__PURE__ */ jsx("a", { href: item.href, "aria-current": item.href === activeHref ? "page" : void 0, children: item.title }),
    item.items && item.items.length > 0 && /* @__PURE__ */ jsx("ul", { className: "uipack-docs__nav-sub", "aria-label": item.title, children: item.items.map((sub) => /* @__PURE__ */ jsx(NavigationItem, { item: sub, activeHref }, sub.href)) })
  ] });
}
function Chevron() {
  return /* @__PURE__ */ jsx("svg", { className: "uipack-docs__nav-chevron", viewBox: "0 0 24 24", width: "14", height: "14", "aria-hidden": "true", focusable: "false", children: /* @__PURE__ */ jsx("path", { d: "m9 6 6 6-6 6" }) });
}
function SectionNavigation({
  sections,
  activeHref,
  label,
  collapsible,
  marker,
  live,
  dot,
  memoryKey,
  onTrip,
  morph = "none",
  travels
}) {
  const uid = useId();
  const navRef = useRef(null);
  const glyph = useRef(null);
  const trail = useRef(null);
  const portal = useRef(null);
  const svg = useRef(null);
  const activeSection = sections.find((s) => hasHref(s, activeHref));
  const activeKey = activeSection ? keyOf(activeSection) : void 0;
  const keys = sections.map(keyOf);
  const [memory] = useState(() => travels && marker !== "bar" ? readNavMemory(memoryKey) : null);
  const trip = memory && memory.href !== activeHref ? memory : null;
  const [open, setOpen] = useState(() => {
    const set = new Set(memory ? memory.open.filter((k) => keys.includes(k)) : []);
    if (activeKey) set.add(activeKey);
    return set;
  });
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);
  const flying = useRef(false);
  const pending = useRef(!!trip && marker !== "bar");
  const [leaving, setLeaving] = useState(() => !!trip && marker !== "bar" && !prefersReducedMotion());
  const leftSection = leaving && trip ? sections.find((s) => hasHref(s, trip.href)) : void 0;
  const shown = leaving && trip ? { hue: leftSection?.hue ?? activeSection?.hue, live: trip.live ?? live, dot: trip.dot ?? dot } : null;
  const remember = useCallback(() => {
    const scroller = navRef.current?.closest(".uipack-docs__sidebar");
    writeNavMemory(memoryKey, { href: activeHref, open: [...openRef.current], scroll: scroller?.scrollTop ?? 0, live, dot });
  }, [memoryKey, activeHref, live, dot]);
  useEffect(() => {
    if (!memoryKey || !travels) return;
    addEventListener("pagehide", remember);
    return () => removeEventListener("pagehide", remember);
  }, [memoryKey, travels, remember]);
  useIsoLayoutEffect(() => {
    if (!memory) return;
    const scroller = navRef.current?.closest(".uipack-docs__sidebar");
    if (scroller) scroller.scrollTop = memory.scroll;
  }, [memory]);
  const dockOf = useCallback((a) => {
    const nav = navRef.current;
    if (!nav || !a) return null;
    const top = nav.getBoundingClientRect().top;
    const r = a.getBoundingClientRect();
    return { x: a.closest(".uipack-docs__nav-sub") ? NAV_SUB_DOCK_X : NAV_DOCK_X, y: r.top - top + r.height / 2 };
  }, []);
  const draw = useCallback((x, y, deg, path = "", sx = 1, sy = 1, centred = false, ring = 0) => {
    glyph.current?.setAttribute("transform", markerTransform(x, y, deg, sx, sy, centred));
    trail.current?.setAttribute("d", path);
    if (portal.current) {
      portal.current.setAttribute("cx", x.toFixed(2));
      portal.current.setAttribute("cy", y.toFixed(2));
      portal.current.setAttribute("r", (11 * ring).toFixed(2));
    }
  }, []);
  const dock = useCallback(() => {
    const nav = navRef.current;
    if (!nav || !svg.current || flying.current || !nav.offsetParent) return;
    if (pending.current) {
      svg.current.setAttribute("data-hidden", "");
      return;
    }
    svg.current.setAttribute("height", String(nav.scrollHeight));
    svg.current.setAttribute("viewBox", `0 0 64 ${nav.scrollHeight}`);
    const a = nav.querySelector('a[aria-current="page"]');
    const shut = !a || !!a.closest(".uipack-docs__nav-section:not([data-open])");
    svg.current.toggleAttribute("data-hidden", shut);
    const p = dockOf(a);
    if (p && !shut) draw(p.x, p.y, 0, "");
  }, [dockOf, draw]);
  useIsoLayoutEffect(() => {
    if (marker === "bar") return;
    dock();
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => dock());
    observer.observe(nav);
    return () => observer.disconnect();
  }, [marker, dock, open]);
  useEffect(() => {
    const nav = navRef.current;
    if (!trip || marker === "bar") return;
    pending.current = false;
    const settleInPlace = () => {
      setLeaving(false);
      dock();
    };
    if (!nav || !nav.offsetParent || prefersReducedMotion()) return settleInPlace();
    const esc = (s) => typeof CSS !== "undefined" && CSS.escape ? CSS.escape(s) : s.replace(/"/g, '\\"');
    const target = nav.querySelector('a[aria-current="page"]');
    const old = nav.querySelector(`a[href="${esc(trip.href)}"]`);
    const oldShut = old?.closest(".uipack-docs__nav-section:not([data-open])");
    const oldHeading = oldShut?.querySelector(".uipack-docs__nav-heading")?.getBoundingClientRect();
    const from = oldHeading ? { x: NAV_DOCK_X, y: oldHeading.top - nav.getBoundingClientRect().top + oldHeading.height / 2 } : dockOf(old);
    const to = dockOf(target);
    if (!from || !to || !svg.current) return settleInPlace();
    const scroller = nav.closest(".uipack-docs__sidebar");
    const revealTop = () => {
      if (!scroller || !target) return null;
      const sr = scroller.getBoundingClientRect();
      const tr = target.getBoundingClientRect();
      if (tr.top >= sr.top + 24 && tr.bottom <= sr.bottom - 24) return null;
      const most = scroller.scrollHeight - scroller.clientHeight;
      return Math.max(0, Math.min(most, scroller.scrollTop + tr.top - sr.top - sr.height / 2));
    };
    const reveal = (behavior = "smooth") => {
      const top = revealTop();
      if (top !== null) scroller?.scrollTo({ top, behavior });
    };
    const whole = navRoute(from, to);
    let route = whole;
    if (scroller) {
      const sr = scroller.getBoundingClientRect();
      const top = sr.top - nav.getBoundingClientRect().top;
      const shift = (revealTop() ?? scroller.scrollTop) - scroller.scrollTop;
      route = visibleRoute(whole, top + shift + NAV_TRIP_INSET, top + shift + sr.height - NAV_TRIP_INSET);
      const start = route[0].y;
      reveal(start >= top && start <= top + sr.height ? "smooth" : "instant");
    }
    flying.current = true;
    svg.current.removeAttribute("data-hidden");
    svg.current.setAttribute("data-flying", "");
    const changes = marker === "mark" && (trip.live !== live || trip.dot !== dot) ? morph : "none";
    onTrip?.(navTripDuration(route, marker, changes), changes === "none" ? void 0 : navTripChange(route));
    const arrive = () => setLeaving(false);
    const hueFrame = marker === "plane" ? requestAnimationFrame(arrive) : 0;
    const cancel = flyNavMarker(
      route,
      marker,
      draw,
      () => {
        flying.current = false;
        arrive();
        svg.current?.removeAttribute("data-flying");
        dock();
      },
      void 0,
      arrive,
      changes
    );
    const track = svg.current;
    return () => {
      cancel();
      cancelAnimationFrame(hueFrame);
      flying.current = false;
      track.removeAttribute("data-flying");
    };
  }, []);
  const toggle = (key) => setOpen((s) => {
    const next = new Set(s);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    return next;
  });
  const travelling = marker !== "bar";
  return /* @__PURE__ */ jsxs(
    "nav",
    {
      ref: navRef,
      className: "uipack-docs__navigation",
      "aria-label": label,
      "data-collapsible": collapsible ? "" : void 0,
      "data-marker": travelling ? marker : void 0,
      onClick: (e) => {
        if (e.target.closest("a[href]")) remember();
      },
      children: [
        travelling && /* @__PURE__ */ jsxs(
          "svg",
          {
            ref: svg,
            className: "uipack-docs__nav-track",
            "aria-hidden": "true",
            focusable: "false",
            style: trackStyle(shown ? shown.hue : activeSection?.hue, shown ? shown.dot : dot),
            "data-hidden": "",
            children: [
              /* @__PURE__ */ jsx("path", { ref: trail, className: "uipack-docs__nav-trail" }),
              /* @__PURE__ */ jsx("circle", { ref: portal, className: "uipack-docs__nav-portal", r: "0" }),
              /* @__PURE__ */ jsx("g", { ref: glyph, className: "uipack-docs__marker", children: /* @__PURE__ */ jsx(MarkerGlyph, { shape: marker, live: shown ? shown.live : live }) })
            ]
          }
        ),
        sections.map((section) => {
          const key = keyOf(section);
          const isOpen = !collapsible || open.has(key);
          const bodyId = `${uid}-${key.replace(/\W+/g, "-")}`;
          const count = flatItems(section.items).length;
          const runs = captionRuns(section.items).map((run, i) => /* @__PURE__ */ jsxs("div", { className: "uipack-docs__nav-group", children: [
            run.caption && /* @__PURE__ */ jsx("p", { className: "uipack-docs__nav-caption", children: run.caption }),
            /* @__PURE__ */ jsx("ul", { children: run.items.map((item) => /* @__PURE__ */ jsx(NavigationItem, { item, activeHref }, item.href)) })
          ] }, `${run.caption ?? ""}-${i}`));
          return /* @__PURE__ */ jsx(
            "section",
            {
              className: "uipack-docs__nav-section",
              "data-nav-section": key,
              "data-open": isOpen ? "" : void 0,
              style: hueStyle(section.hue),
              children: collapsible ? /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("h2", { className: "uipack-docs__nav-heading", children: /* @__PURE__ */ jsxs("button", { type: "button", "aria-expanded": isOpen, "aria-controls": bodyId, onClick: () => toggle(key), children: [
                  section.icon && /* @__PURE__ */ jsx("span", { className: "uipack-docs__nav-icon", "aria-hidden": "true", children: section.icon }),
                  /* @__PURE__ */ jsx("span", { className: "uipack-docs__nav-label", children: section.title }),
                  /* @__PURE__ */ jsx("span", { className: "uipack-docs__nav-count", "aria-hidden": "true", children: count }),
                  /* @__PURE__ */ jsx(Chevron, {})
                ] }) }),
                /* @__PURE__ */ jsx("div", { className: "uipack-docs__nav-body", id: bodyId, ...inertProps(!isOpen), children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("div", { className: "uipack-docs__nav-inner", children: runs }) }) })
              ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsxs("h2", { className: "uipack-docs__nav-heading", children: [
                  section.icon && /* @__PURE__ */ jsx("span", { className: "uipack-docs__nav-icon", "aria-hidden": "true", children: section.icon }),
                  section.title
                ] }),
                runs
              ] })
            },
            key
          );
        })
      ]
    }
  );
}
export {
  SectionNavigation,
  flatItems
};
