"use client";
// src/docs/DocsMarkers.tsx
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { useIsoLayoutEffect } from "../env.js";
import { jsx, jsxs } from "react/jsx-runtime";
var MARK_CELLS = [
  [-3.65, -3.65],
  [3.65, -3.65],
  [-3.65, 3.65],
  [3.65, 3.65]
];
var MARK_FOOT = 6.8;
function MarkerGlyph({ shape, live = 3 }) {
  if (shape === "mark")
    return /* @__PURE__ */ jsx("g", { className: "uipack-docs__marker-mark", children: MARK_CELLS.map(([cx, cy], cell) => /* @__PURE__ */ jsx(
      "rect",
      {
        "data-cell": cell,
        "data-live": cell === live ? "" : void 0,
        x: cx - 2.5,
        y: cy - 2.5,
        width: "5",
        height: "5",
        rx: cell === live ? 2.5 : 1
      },
      cell
    )) });
  return /* @__PURE__ */ jsxs("g", { className: "uipack-docs__marker-plane", children: [
    /* @__PURE__ */ jsx("path", { className: "uipack-docs__marker-body", d: "M7 0-6.5-6-3.2 0-6.5 6Z" }),
    /* @__PURE__ */ jsx("path", { className: "uipack-docs__marker-fold", d: "M-3.2 0H6" })
  ] });
}
function polyline(points) {
  const cum = [0];
  for (let i = 1; i < points.length; i++)
    cum.push(cum[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  const total = cum[cum.length - 1] ?? 0;
  const at = (l) => {
    if (points.length < 2) return { x: points[0]?.x ?? 0, y: points[0]?.y ?? 0, i: 1, angle: Math.PI / 2 };
    for (let i = 1; i < points.length; i++) {
      if (l <= cum[i] || i === points.length - 1) {
        const a = points[i - 1];
        const b = points[i];
        const seg = cum[i] - cum[i - 1] || 1;
        const t = Math.max(0, Math.min(1, (l - cum[i - 1]) / seg));
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, i, angle: Math.atan2(b.y - a.y, b.x - a.x) };
      }
    }
    return { x: 0, y: 0, i: 1, angle: 0 };
  };
  const slice = (from, to) => {
    const a = at(Math.max(0, from));
    const b = at(Math.min(total, to));
    const mid = points.slice(a.i, b.i);
    return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}${mid.map((q) => `L${q.x} ${q.y}`).join("")}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  };
  return { points, cum, total, at, slice };
}
var easeInOut = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
var prefersReducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
var subscribeActivation = (change) => {
  document.addEventListener("prerenderingchange", change);
  return () => document.removeEventListener("prerenderingchange", change);
};
var isActivated = () => !document.prerendering;
var useActivated = () => useSyncExternalStore(subscribeActivation, isActivated, () => true);
var hopCount = (length, duration) => Math.max(1, Math.min(9, Math.round(length / 36), Math.floor(duration / 100)));
var hopDuration = (length, most = 900) => Math.min(most, 300 + length * 2);
var HOP_LIFT = 7;
var HOP_LIFT_LEFT = 4.2;
var HOP_FLIGHT = 0.8;
function seeded(seed) {
  let a = Math.round(seed) | 0;
  return () => {
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var HOP_KINDS = ["hop", "flip", "lean", "skip", "pop"];
var PLAIN_HOP = { kind: "hop", side: 1, height: 1 };
function hopPlan(seed, hops) {
  const next = seeded(seed);
  const plan = [];
  for (let i = 0; i < hops; i++) {
    const kinds = HOP_KINDS.filter((kind) => kind !== plan[i - 1]?.kind);
    plan.push({
      kind: kinds[Math.floor(next() * kinds.length)],
      side: next() < 0.34 ? -1 : 1,
      height: 0.75 + next() * 0.5
    });
  }
  return plan;
}
var smooth = (f) => f * f * (3 - 2 * f);
function hopPose(t, hops, length, plan) {
  if (t >= 1) return { hop: hops - 1, along: 1, lift: 0, deg: 0, sx: 1, sy: 1 };
  const scaled = Math.max(0, t) * hops;
  const hop = Math.min(hops - 1, Math.floor(scaled));
  const u = scaled - hop;
  const step = plan?.[hop] ?? PLAIN_HOP;
  const height = Math.min(
    step.side < 0 ? HOP_LIFT_LEFT : HOP_LIFT,
    Math.max(4, Math.min(HOP_LIFT, length / hops * 0.2)) * step.height * (step.side < 0 ? 0.6 : 1)
  );
  if (u < HOP_FLIGHT) {
    const f = u / HOP_FLIGHT;
    const eased = smooth(f);
    const arc = step.kind === "skip" ? 0.8 * Math.abs(Math.sin(2 * Math.PI * f)) : 4 * f * (1 - f);
    const deg = step.kind === "flip" ? 360 * eased * step.side : step.kind === "lean" ? 16 * Math.sin(2 * Math.PI * f) : 0;
    const swell = step.kind === "pop" ? 0.18 * arc : 0;
    return {
      hop,
      // Half even, half eased: it leaves and meets the line gently without stalling there.
      along: (hop + 0.5 * f + 0.5 * eased) / hops,
      lift: step.side * height * arc,
      deg,
      sx: 1 - 0.04 * arc + swell,
      sy: 1 + 0.05 * arc + swell
    };
  }
  const squash = Math.sin(Math.PI * (u - HOP_FLIGHT) / (1 - HOP_FLIGHT));
  return { hop, along: (hop + 1) / hops, lift: 0, deg: 0, sx: 1 + 0.1 * squash, sy: 1 - 0.12 * squash };
}
var MORPH_MS = 560;
function morphPose(m) {
  const ring = m < 0.25 ? smooth(m / 0.25) : m > 0.78 ? 1 - smooth((m - 0.78) / 0.22) : 1;
  const scale = m < 0.2 ? 1 : m < 0.45 ? 1 - smooth((m - 0.2) / 0.25) : m < 0.55 ? 0 : m < 0.8 ? 1.1 * smooth((m - 0.55) / 0.25) : 1.1 - 0.1 * smooth((m - 0.8) / 0.2);
  return { scale, deg: 360 * smooth(Math.min(1, Math.max(0, (m - 0.2) / 0.6))), ring, swapped: m >= 0.5 };
}
function markerTransform(x, y, deg, sx = 1, sy = 1, centred = false) {
  if (sx === 1 && sy === 1) return `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${deg.toFixed(1)})`;
  const at = `translate(${x.toFixed(2)} ${(y + (centred ? 0 : (1 - sy) * MARK_FOOT)).toFixed(2)})`;
  return `${at}${deg ? ` rotate(${deg.toFixed(1)})` : ""} scale(${sx.toFixed(3)} ${sy.toFixed(3)})`;
}
function ContentsRail({
  items,
  current,
  shape,
  live,
  onPick
}) {
  const box = useRef(null);
  const svg = useRef(null);
  const base = useRef(null);
  const done = useRef(null);
  const glyph = useRef(null);
  const state = useRef({
    line: polyline([]),
    stops: [],
    at: null,
    dir: 1,
    frame: 0,
    // The path's two columns: the headings' and, when it steps right for sub-headings, theirs.
    near: 0,
    far: 0,
    // The mark's hop: how far off the path it is, its turn and its squash.
    lift: 0,
    deg: 0,
    sx: 1,
    sy: 1
  });
  const index = items.findIndex((item) => item.id === current);
  const draw = useCallback(() => {
    const s = state.current;
    if (s.at === null || !glyph.current || !done.current) return;
    const p = s.line.at(s.at);
    const deg = shape === "mark" ? s.deg : p.angle * 180 / Math.PI + (s.dir < 0 ? 180 : 0);
    glyph.current.setAttribute("transform", markerTransform(p.x + s.lift, p.y, deg, s.sx, s.sy));
    done.current.setAttribute("d", s.line.slice(0, s.at));
  }, [shape]);
  const layout = useCallback(() => {
    const el = box.current;
    if (!el || !el.offsetParent || !svg.current || !base.current) return;
    const top = el.getBoundingClientRect().top;
    const links = [...el.querySelectorAll(".uipack-docs__toc-list a")];
    if (!links.length) return;
    const pts = links.map((a) => {
      const r = a.getBoundingClientRect();
      return { x: a.parentElement?.dataset.level === "3" ? 20 : 8, y: r.top - top + r.height / 2 };
    });
    const poly = [{ x: pts[0].x, y: Math.max(0, pts[0].y - 14) }];
    const stopAt = [];
    pts.forEach((pt, i) => {
      const prev = pts[i - 1];
      if (prev && prev.x !== pt.x) {
        const d = pt.y - prev.y;
        poly.push({ x: prev.x, y: prev.y + d * 0.3 }, { x: pt.x, y: prev.y + d * 0.7 });
      }
      stopAt.push(poly.length);
      poly.push(pt);
    });
    const last = pts[pts.length - 1];
    poly.push({ x: last.x, y: last.y + 14 });
    const line = polyline(poly);
    const s = state.current;
    s.line = line;
    s.near = Math.min(...pts.map((pt) => pt.x));
    s.far = Math.max(...pts.map((pt) => pt.x));
    s.stops = stopAt.map((i) => line.cum[i]);
    const h = Math.ceil(el.getBoundingClientRect().height);
    svg.current.setAttribute("height", String(h));
    svg.current.setAttribute("viewBox", `0 0 32 ${h}`);
    base.current.setAttribute("d", line.slice(0, line.total));
    if (index >= 0) {
      s.at = s.stops[index];
      draw();
    }
  }, [draw, index]);
  useIsoLayoutEffect(() => {
    layout();
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => layout());
    observer.observe(el);
    return () => observer.disconnect();
  }, [items]);
  useEffect(() => {
    const s = state.current;
    const target = s.stops[index];
    if (target === void 0) return;
    cancelAnimationFrame(s.frame);
    const rest = () => {
      s.at = target;
      s.lift = 0;
      s.deg = 0;
      s.sx = s.sy = 1;
      draw();
    };
    if (s.at === null || prefersReducedMotion()) return rest();
    const from = s.at;
    const delta = target - from;
    if (Math.abs(delta) < 0.5) return rest();
    s.dir = delta > 0 ? 1 : -1;
    const duration = shape === "mark" ? hopDuration(Math.abs(delta), 700) : Math.min(950, 320 + Math.abs(delta) * 1.6);
    const hops = hopCount(Math.abs(delta), duration);
    const plan = hopPlan(Math.random() * 1e9, hops);
    const carried = s.lift;
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      const to = s.stops[index] ?? target;
      if (shape === "mark") {
        const pose = hopPose(t, hops, Math.abs(delta), plan);
        s.at = from + (to - from) * pose.along;
        const across = s.far > s.near ? (s.line.at(s.at).x - s.near) / (s.far - s.near) : 0;
        const lean = pose.lift > 0 ? pose.lift * (1 - (1 + HOP_LIFT_LEFT / HOP_LIFT) * across) : pose.lift;
        const most = HOP_LIFT * Math.max(0, 1 - across / (HOP_LIFT / (HOP_LIFT + HOP_LIFT_LEFT)));
        s.lift = Math.max(-HOP_LIFT_LEFT, Math.min(most, lean + carried * Math.max(0, 1 - (now - t0) / 120)));
        s.deg = pose.deg;
        s.sx = pose.sx;
        s.sy = pose.sy;
      } else s.at = from + (to - from) * easeInOut(t);
      draw();
      if (t < 1) s.frame = requestAnimationFrame(step);
    };
    s.frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(s.frame);
  }, [index, draw, shape]);
  return /* @__PURE__ */ jsxs("div", { className: "uipack-docs__rail", ref: box, "data-marker": shape, children: [
    /* @__PURE__ */ jsxs("svg", { className: "uipack-docs__rail-track", ref: svg, "aria-hidden": "true", focusable: "false", children: [
      /* @__PURE__ */ jsx("path", { className: "uipack-docs__rail-base", ref: base }),
      /* @__PURE__ */ jsx("path", { className: "uipack-docs__rail-done", ref: done }),
      /* @__PURE__ */ jsx(
        "g",
        {
          className: "uipack-docs__marker",
          ref: glyph,
          "data-at": index >= 0 ? items[index].id : void 0,
          visibility: index >= 0 ? void 0 : "hidden",
          children: /* @__PURE__ */ jsx(MarkerGlyph, { shape, live })
        }
      )
    ] }),
    /* @__PURE__ */ jsx("ol", { className: "uipack-docs__toc-list", children: items.map((item) => /* @__PURE__ */ jsx("li", { "data-level": item.level, children: /* @__PURE__ */ jsx(
      "a",
      {
        href: `#${item.id}`,
        "aria-current": item.id === current ? "location" : void 0,
        onClick: (event) => onPick(item.id, event),
        children: item.title
      }
    ) }, item.id)) })
  ] });
}
function readNavMemory(key) {
  if (!key || typeof sessionStorage === "undefined") return null;
  try {
    const value = JSON.parse(sessionStorage.getItem(key) ?? "null");
    return value && typeof value.href === "string" && Array.isArray(value.open) ? value : null;
  } catch {
    return null;
  }
}
function writeNavMemory(key, memory) {
  if (!key || typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(key, JSON.stringify(memory));
  } catch {
  }
}
var NAV_DOCK_X = 16;
var NAV_SUB_DOCK_X = 46;
function navRoute(from, to) {
  const dy = to.y - from.y;
  const dir = Math.sign(dy) || 1;
  if (Math.abs(dy) < 1 || from.x === to.x && Math.abs(dy) <= 120) return [from, to];
  const step = Math.min(28, Math.abs(dy) / 2);
  const pts = [from];
  if (from.x !== NAV_DOCK_X) pts.push({ x: NAV_DOCK_X, y: from.y + dir * step });
  if (to.x !== NAV_DOCK_X) pts.push({ x: NAV_DOCK_X, y: to.y - dir * step });
  else pts.push({ x: NAV_DOCK_X, y: to.y });
  if (to.x !== NAV_DOCK_X) pts.push(to);
  return pts;
}
var NAV_TRIP_INSET = 16;
function visibleRoute(route, top, bottom) {
  const first = route[0];
  if (route.length < 2 || !(top < bottom)) return route;
  const edge = first.y < top ? top : first.y > bottom ? bottom : null;
  if (edge === null) return route;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1];
    const b = route[i];
    if (a.y === b.y || (a.y - edge) * (b.y - edge) > 0) continue;
    const t = (edge - a.y) / (b.y - a.y);
    const rest = route.slice(t >= 1 ? i + 1 : i);
    return rest.length ? [{ x: a.x + (b.x - a.x) * t, y: edge }, ...rest] : route;
  }
  return route;
}
var navTripDuration = (route, shape = "plane", morph = "none") => shape === "mark" ? hopDuration(polyline(route).total) + (morph === "none" ? 0 : MORPH_MS) : Math.min(1150, 420 + polyline(route).total * 1.1);
function navTripChange(route) {
  const length = polyline(route).total;
  const duration = hopDuration(length);
  const hops = hopCount(length, duration);
  return duration * (hops - 1) / hops + MORPH_MS / 2;
}
function flyNavMarker(route, shape, draw, onDone, onFrame, onLastHop, morph = "none") {
  const line = polyline(route);
  const stop = shape === "mark" && morph !== "none" ? MORPH_MS : 0;
  const duration = navTripDuration(route, shape);
  const hops = hopCount(line.total, duration);
  const plan = hopPlan(Math.random() * 1e9, hops);
  const stopAt = duration * (hops - 1) / hops;
  const t0 = performance.now();
  let frame = 0;
  let last = false;
  const change = () => {
    if (last) return;
    last = true;
    onLastHop?.();
  };
  const step = (now) => {
    const elapsed = now - t0;
    let t = Math.min(1, elapsed / duration);
    if (shape === "mark") {
      if (stop && elapsed >= stopAt) {
        if (elapsed < stopAt + stop) {
          const pose2 = morphPose((elapsed - stopAt) / stop);
          if (pose2.swapped) change();
          const l2 = line.total * (hops - 1) / hops;
          const p2 = line.at(l2);
          draw(p2.x, p2.y, pose2.deg, line.slice(l2 - 40, l2), pose2.scale, pose2.scale, true, pose2.ring);
          frame = requestAnimationFrame(step);
          return;
        }
        t = Math.min(1, (elapsed - stop) / duration);
      }
      const pose = hopPose(t, hops, line.total, plan);
      const l = line.total * pose.along;
      const p = line.at(l);
      if (pose.hop === hops - 1) change();
      draw(p.x + pose.lift, p.y, pose.deg, line.slice(l - 40, l), pose.sx, pose.sy);
      onFrame?.(p.y);
    } else {
      const l = line.total * easeInOut(t);
      const p = line.at(l);
      const along = p.angle * 180 / Math.PI;
      const turn = Math.max(0, (t - 0.8) / 0.2);
      draw(p.x, p.y, along * (1 - turn), line.slice(l - 64, l));
      onFrame?.(p.y);
    }
    if (t < 1) frame = requestAnimationFrame(step);
    else onDone();
  };
  const p0 = line.at(0);
  draw(p0.x, p0.y, shape === "mark" ? 0 : p0.angle * 180 / Math.PI, "");
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}
var isMarkerShape = (value) => value === "plane" || value === "mark";
export {
  ContentsRail,
  HOP_LIFT,
  HOP_LIFT_LEFT,
  MORPH_MS,
  MarkerGlyph,
  NAV_DOCK_X,
  NAV_SUB_DOCK_X,
  NAV_TRIP_INSET,
  flyNavMarker,
  hopCount,
  hopDuration,
  hopPlan,
  hopPose,
  isMarkerShape,
  markerTransform,
  morphPose,
  navRoute,
  navTripChange,
  navTripDuration,
  polyline,
  prefersReducedMotion,
  readNavMemory,
  useActivated,
  visibleRoute,
  writeNavMemory
};
