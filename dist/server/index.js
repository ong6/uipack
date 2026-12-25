import {
  Wordmark,
  marks
} from "./chunk-773R2PTL.js";
import {
  Bus,
  Chip,
  Connector,
  Defs,
  FIGURE_GRID,
  Figure,
  Group,
  Label,
  Lane,
  Node,
  Packet,
  anchor,
  busStub,
  busStubs,
  connectorStroke,
  grid,
  isPointer,
  pathFromPoints,
  pointAlong,
  polylineLength,
  route,
  trim
} from "./chunk-Q6T2BT5X.js";
import "./chunk-P3A5NQRV.js";
import {
  prefersReducedMotion
} from "./chunk-RLRWFPHV.js";
import {
  technicalValues
} from "./chunk-XIUHM3BK.js";
var watched = /* @__PURE__ */ new Map(), observer, seenNow = (w) => w.onScreen === !0 && document.visibilityState !== "hidden", report = (w) => {
  if (w.onScreen !== void 0)
    for (const tell of [...w.tells]) tell(seenNow(w));
}, reportAll = () => [...watched.values()].forEach(report);
function start() {
  return document.addEventListener("visibilitychange", reportAll), new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const w = watched.get(entry.target);
      !w || w.onScreen === entry.isIntersecting || (w.onScreen = entry.isIntersecting, report(w));
    }
  });
}
function watchSeen(el, tell) {
  if (typeof IntersectionObserver > "u") {
    let live = !0;
    return queueMicrotask(() => live && tell(!0)), () => {
      live = !1;
    };
  }
  observer ?? (observer = start());
  let w = watched.get(el);
  w || (w = { onScreen: void 0, tells: /* @__PURE__ */ new Set() }, watched.set(el, w), observer.observe(el));
  const mine = w;
  return mine.tells.add(tell), mine.onScreen !== void 0 && queueMicrotask(() => mine.tells.has(tell) && tell(seenNow(mine))), () => {
    if (!(!mine.tells.delete(tell) || mine.tells.size)) {
      if (watched.delete(el), watched.size) return observer?.unobserve(el);
      observer?.disconnect(), observer = void 0, document.removeEventListener("visibilitychange", reportAll);
    }
  };
}
function entranceOff() {
  const g = globalThis;
  return g.__UIPACK_ENTRANCE__ === !1 || g.document?.documentElement?.dataset.uipackEntrance === "off";
}
var ENTRANCE_SWEEP = 240, ENTRANCE_SETTLE_MS = ENTRANCE_SWEEP + 1200, ENTRANCE_LATE = 0.25, shownDrawing = (frame) => {
  const all = [...frame.querySelectorAll(":scope > svg")];
  return all.find((s) => s.getClientRects().length > 0) ?? all[0];
};
function wash(frame, partsOf2) {
  const view = window.innerHeight, box = frame.getBoundingClientRect();
  if (Math.min(box.bottom, view) - Math.max(box.top, 0) > Math.min(box.height, view) * ENTRANCE_LATE) return () => {
  };
  const svg = shownDrawing(frame);
  if (!svg) return () => {
  };
  const drawn = svg.getBoundingClientRect(), unseen = [...svg.querySelectorAll(partsOf2)].flatMap((part) => {
    const r = part.getBoundingClientRect();
    if (!r.width && !r.height || r.top < view && r.bottom > 0) return [];
    const at = drawn.height > 0 ? Math.min(1, Math.max(0, (r.top - drawn.top) / drawn.height)) : 0;
    return [{ part, delay: Math.round(at * ENTRANCE_SWEEP) }];
  });
  for (const { part, delay } of unseen)
    part.style.setProperty("--uipack-d", `${delay}ms`), part.setAttribute("data-enter", "in");
  const clear = () => {
    for (const { part } of unseen)
      part.style.removeProperty("--uipack-d"), part.removeAttribute("data-enter");
  }, timer = setTimeout(clear, ENTRANCE_SETTLE_MS);
  return () => {
    clearTimeout(timer), clear();
  };
}
function enterOnScroll(frames, partsOf2) {
  if (typeof IntersectionObserver > "u") return () => {
  };
  const inView = (el) => {
    const box = el.getBoundingClientRect();
    return box.top < window.innerHeight && box.bottom > 0;
  };
  if (frames.some(inView)) return () => {
  };
  let undo = () => {
  };
  const stops = frames.map(
    (frame) => watchSeen(frame, (seen) => {
      seen && (stop(), undo = wash(frame, partsOf2));
    })
  ), stop = () => stops.forEach((s) => s());
  return () => {
    stop(), undo();
  };
}
var REACH = 8, JOIN = 4, LIFELINE = 12, num = (el, name) => Number(el.getAttribute(name) ?? NaN), pathPoints = (d) => [...(d ?? "").matchAll(/(-?[\d.]+(?:e-?\d+)?)[ ,]+(-?[\d.]+(?:e-?\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])]);
function boxOf(el, frame) {
  const r = el.querySelector(frame);
  if (!r) return null;
  if (r.tagName === "circle") {
    const [cx, cy, radius] = [num(r, "cx"), num(r, "cy"), num(r, "r")];
    return { el, x: cx - radius, y: cy - radius, w: radius * 2, h: radius * 2 };
  }
  if (r.tagName === "path") {
    const pts = pathPoints(r.getAttribute("d")), [xs, ys] = [pts.map((p) => p[0]), pts.map((p) => p[1])], [x, y] = [Math.min(...xs), Math.min(...ys)];
    return pts.length ? { el, x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y } : null;
  }
  const b = { el, x: num(r, "x"), y: num(r, "y"), w: num(r, "width"), h: num(r, "height") };
  return [b.x, b.y, b.w, b.h].every(Number.isFinite) ? b : null;
}
var toBox = ([x, y], b) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h));
function toEdge(p, b) {
  const out = toBox(p, b);
  return out > 0 ? out : Math.min(p[0] - b.x, b.x + b.w - p[0], p[1] - b.y, b.y + b.h - p[1]);
}
function toLine([x, y], pts) {
  let best = 1 / 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [dx, dy] = [pts[i][0] - ax, pts[i][1] - ay], len = dx * dx + dy * dy, t = len ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / len)) : 0;
    best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }
  return best;
}
function nearest(p, boxes, distance) {
  let hit, best = REACH;
  for (const b of boxes) {
    const d = distance(p, b);
    d <= best && ([hit, best] = [b, d]);
  }
  return hit?.el;
}
function traceDrawing(drawing) {
  const all = (kind) => [...drawing.querySelectorAll(`[data-uipack="${kind}"]`)], drawn = [...all("node"), ...all("chip")].flatMap((el) => boxOf(el, ":scope > rect") ?? []), named = drawn.filter((b) => b.el.textContent?.trim()), boxes = drawn.map((b) => {
    const front = named.includes(b) ? b : named.find((n) => n.x < b.x + b.w && b.x < n.x + n.w && n.y < b.y + b.h && b.y < n.y + n.h);
    return { ...b, el: (front ?? b).el };
  });
  for (const [kind, frame] of [
    ["action", "rect"],
    ["outcome", "rect"],
    ["actor", "circle"],
    ["decision", "path"]
  ])
    boxes.push(...all(kind).flatMap((el) => boxOf(el, `:scope > ${frame}`) ?? []));
  const frames = [
    ...all("group").flatMap((el) => boxOf(el, ":scope > .uipack__group-frame > rect") ?? []),
    ...[...all("sheet"), ...all("screen")].flatMap((el) => boxOf(el, ":scope > rect") ?? [])
  ];
  for (const el of all("lifeline")) {
    const [x, y1, y2] = [num(el, "x1"), num(el, "y1"), num(el, "y2")], head = nearest([x, y1], boxes, toBox);
    head && boxes.push({ el: head, x: x - LIFELINE, y: y1, w: LIFELINE * 2, h: y2 - y1 });
  }
  const lines = all("connector").flatMap((el) => {
    const pts = pathPoints(el.getAttribute("d"));
    if (pts.length < 2) return [];
    const end = (at, tip) => ({ at, tip, el: nearest(at, boxes, toBox) ?? nearest(at, frames, toEdge) });
    return [{ el, pts, ends: [end(pts[0], !1), end(pts[pts.length - 1], el.hasAttribute("marker-end"))] }];
  }), packets = all("packet").flatMap((el) => {
    const pts = pathPoints(el.querySelector("animateMotion")?.getAttribute("path") ?? null);
    return pts.length ? [{ el, first: pts[0], last: pts[pts.length - 1] }] : [];
  }), loose = (l) => l.ends.filter((e) => !e.el), joined = (a, b) => loose(a).some((e) => toLine(e.at, b.pts) <= JOIN) || loose(b).some((e) => toLine(e.at, a.pts) <= JOIN);
  return (node) => {
    const lit = /* @__PURE__ */ new Set(), used = /* @__PURE__ */ new Set();
    for (const start2 of lines) {
      const own = start2.ends.find((e) => e.el === node);
      if (!own) continue;
      used.add(start2);
      for (const e of start2.ends) e.el && lit.add(e.el);
      const from = /* @__PURE__ */ new Map([[start2, void 0]]);
      for (const l of from.keys()) {
        const far = l === start2 ? [] : l.ends.filter((e) => e.el && e.el !== node && e.tip !== own.tip);
        for (const e of far) lit.add(e.el);
        if (far.length) for (let at = l; at; at = from.get(at)) used.add(at);
        for (const next of lines) !from.has(next) && joined(l, next) && from.set(next, l);
      }
    }
    if (!used.size) return lit;
    lit.add(node);
    for (const l of used) lit.add(l.el);
    const on = (p) => [...used].some((l) => toLine(p, l.pts) <= JOIN);
    for (const p of packets) on(p.first) && on(p.last) && lit.add(p.el);
    return lit;
  };
}
var MARK_REACH = { label: 40, cross: 16, badge: 16 }, TIE = 2;
function markBox(el) {
  const rect = boxOf(el, ":scope > rect");
  if (rect) return rect;
  const c = el.querySelector(":scope > circle");
  if (c) return { el, x: num(c, "cx"), y: num(c, "cy"), w: 0, h: 0 };
  const l = el.querySelector(":scope > line");
  return l && { el, x: (num(l, "x1") + num(l, "x2")) / 2, y: (num(l, "y1") + num(l, "y2")) / 2, w: 0, h: 0 };
}
function lineToBox(pts, b) {
  let best = 1 / 0;
  for (let i = 1; i < pts.length; i++) {
    const [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]], steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 4));
    for (let s = 0; s <= steps; s++)
      best = Math.min(best, toBox([ax + (bx - ax) * s / steps, ay + (by - ay) * s / steps], b));
  }
  return best;
}
function marksOf(drawing) {
  const lines = [...drawing.querySelectorAll('[data-uipack="connector"]')].map((el) => ({
    el,
    pts: pathPoints(el.getAttribute("d"))
  }));
  return Object.entries(MARK_REACH).flatMap(
    ([kind, reach]) => [...drawing.querySelectorAll(`[data-uipack="${kind}"]`)].flatMap((el) => {
      const b = markBox(el);
      if (!b) return [];
      const near = lines.map((l) => ({ el: l.el, d: lineToBox(l.pts, b) })), best = Math.min(...near.map((n) => n.d));
      return best <= reach ? [{ el, lines: near.filter((n) => n.d <= best + TIE).map((n) => n.el) }] : [];
    })
  );
}
var BOXES = ["node", "sheet", "screen", "action", "decision", "outcome", "actor"].map((kind) => `[data-uipack="${kind}"]`).join(", "), LINES = '[data-uipack="connector"], [data-uipack="packet"]', PARTS = `[data-flow], [data-kind], [data-uipack="group"], [data-uipack="chip"], ${BOXES}, ${LINES}`, flowsIn = (el) => new Set([...el.querySelectorAll("[data-flow]")].flatMap((p) => (p.getAttribute("data-flow") ?? "").split(" ").filter(Boolean))), readDrawing = (drawing) => ({
  trace: traceDrawing(drawing),
  marks: marksOf(drawing),
  flows: flowsIn(drawing)
}), partsOf = (drawing, marks2) => [...drawing.querySelectorAll(PARTS), ...marks2.map((m) => m.el)];
function highlight(drawing, box, { trace, marks: marks2, flows } = readDrawing(drawing)) {
  const clear = () => {
    for (const p of partsOf(drawing, marks2)) p.removeAttribute("data-state");
  };
  clear();
  const hits = new Set(trace(box)), flowsOf = (p) => p.getAttribute("data-flow")?.split(" ") ?? [], [flow] = flowsOf(box);
  if (flow && flows.size > 1)
    for (const p of drawing.querySelectorAll("[data-flow]")) flowsOf(p).includes(flow) && hits.add(p);
  if (!hits.size) return clear;
  const near = (p) => flows.size === 1 && p !== box && !p.matches(LINES);
  for (const p of hits) p.setAttribute("data-state", near(p) ? "near" : "hit");
  for (const m of marks2)
    m.lines.some((l) => hits.has(l)) && (hits.add(m.el), m.el.setAttribute("data-state", "hit"));
  for (const p of partsOf(drawing, marks2))
    hits.has(p) || [...hits].some((h) => p.contains(h) || h.contains(p)) || p.parentElement?.closest('[data-state="dim"]') || p.setAttribute("data-state", "dim");
  return clear;
}
import { FigureLayoutWidthContext } from "../context.js";
import { FigureSignature } from "../FigureSignature.js";
import { Legend } from "../Legend.js";
import { useFontFloor } from "../scale.js";
var NARROW_SWITCH_MAX = FIGURE_GRID.narrowSwitchMax, uiStyles = [
  {
    id: "technical",
    name: "Technical",
    summary: "Diagram-led blueprint: Prussian-blue ink, one amber, square hairlines, a faint drafting grid.",
    fonts: [
      "ibm-plex-sans-latin-400-normal.woff2",
      "ibm-plex-sans-latin-500-normal.woff2",
      "ibm-plex-sans-latin-600-normal.woff2",
      "ibm-plex-sans-latin-700-normal.woff2",
      "ibm-plex-mono-latin-400-normal.woff2",
      "ibm-plex-mono-latin-500-normal.woff2",
      "ibm-plex-mono-latin-600-normal.woff2"
    ],
    preload: ["ibm-plex-sans-latin-700-normal.woff2"],
    prefers: ["hero", "how", "demo", "proof", "faq", "pricing"],
    layout: { hero: "figure", align: "start", steps: "rows" }
  },
  {
    id: "motion",
    name: "Motion",
    summary: "A talk deck that moves: warm grey paper, heavy tight headlines, one vermilion-orange accent, mono kickers, lifted cards.",
    fonts: [
      "instrument-sans-latin-400-normal.woff2",
      "instrument-sans-latin-500-normal.woff2",
      "instrument-sans-latin-700-normal.woff2",
      "jetbrains-mono-latin-400-normal.woff2",
      "jetbrains-mono-latin-500-normal.woff2",
      "jetbrains-mono-latin-600-normal.woff2"
    ],
    preload: ["instrument-sans-latin-700-normal.woff2"],
    prefers: ["hero", "proof", "how", "demo", "faq", "pricing"],
    layout: { hero: "demo", align: "start", steps: "cards" }
  }
];
function sectionOrder(style, available, layout = "shared") {
  if (layout === "shared") return [...available];
  const wanted = uiStyles.find((s) => s.id === style).prefers.filter((id) => available.includes(id));
  return [...wanted, ...available.filter((id) => !wanted.includes(id))];
}
var styleMap = (aliases = {}) => {
  const map = { ...aliases };
  for (const s of uiStyles) map[s.id] = s.id;
  return map;
};
function styleBootScript({
  param = "style",
  themeParam = "theme",
  storageKey = "uipack-style",
  themeStorageKey = "uipack-theme",
  fallback = "technical",
  aliases = {},
  persist = !1
} = {}) {
  const map = styleMap(aliases), j = JSON.stringify, stored = persist ? `g(L.getItem(${j(storageKey)}))||` : "";
  return `(function(){try{var q=new URLSearchParams(location.search),d=document.documentElement,m=${j(map)},L=localStorage,g=function(k){return k&&Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},s=g(q.get(${j(param)}))||${stored}${j(fallback)};d.setAttribute("data-ui-style",s);var t=q.get(${j(themeParam)});if(t==="system"){L.removeItem(${j(themeStorageKey)});t=null}if(t!=="light"&&t!=="dark")t=L.getItem(${j(themeStorageKey)});if(t==="light"||t==="dark"){d.setAttribute("data-theme",t);d.setAttribute("data-ui-theme",t)}else d.setAttribute("data-ui-theme","system")}catch(e){}})();`;
}
function styleBootPlugin(options = {}) {
  const tag = `<script>${styleBootScript(options)}<\/script>`;
  return {
    name: "uipack-style-boot",
    transformIndexHtml: {
      order: "pre",
      handler: (html) => html.includes("<!--uipack-boot-->") ? html.replace("<!--uipack-boot-->", tag) : html.replace(/<head(\s[^>]*)?>/i, (head) => `${head}
    ${tag}`)
    }
  };
}
function readStyle({ param = "style", fallback = "technical", aliases = {} } = {}) {
  const map = styleMap(aliases), pick = (k) => k && Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null;
  if (typeof document < "u") {
    const set = pick(document.documentElement.getAttribute("data-ui-style"));
    if (set) return set;
  }
  const search = typeof location < "u" ? location.search : "";
  return pick(new URLSearchParams(search).get(param)) ?? fallback;
}
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var icons = {
  db: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("ellipse", { cx: "8", cy: "3.5", rx: "6", ry: "2.5" }),
    /* @__PURE__ */ jsx("path", { d: "M2 3.5v9c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-9" }),
    /* @__PURE__ */ jsx("path", { d: "M2 8c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5" })
  ] }),
  cache: /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx("path", { d: "M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z" }) }),
  queue: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "1.5", y: "4", width: "13", height: "8", rx: "1.5" }),
    /* @__PURE__ */ jsx("path", { d: "M5 4v8M9 4v8" })
  ] }),
  service: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "2", y: "2", width: "12", height: "12", rx: "2" }),
    /* @__PURE__ */ jsx("path", { d: "M5 8h6M8 5v6" })
  ] }),
  client: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "1.5", y: "3", width: "13", height: "8", rx: "1.5" }),
    /* @__PURE__ */ jsx("path", { d: "M5.5 14h5M8 11v3" })
  ] }),
  blob: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("path", { d: "M8 1.5 14 5v6l-6 3.5L2 11V5z" }),
    /* @__PURE__ */ jsx("path", { d: "M8 8l6-3M8 8 2 5M8 8v6.5" })
  ] }),
  agent: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "8", cy: "5", r: "3" }),
    /* @__PURE__ */ jsx("path", { d: "M2.5 14.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5" }),
    /* @__PURE__ */ jsx("path", { d: "M8 1v1" })
  ] }),
  doc: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("path", { d: "M4 1.5h5.5L13 5v9.5H4z" }),
    /* @__PURE__ */ jsx("path", { d: "M9.5 1.5V5H13M6 8h4M6 11h4" })
  ] }),
  model: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "2", y: "4", width: "12", height: "8", rx: "2" }),
    /* @__PURE__ */ jsx("circle", { cx: "5.5", cy: "8", r: "1", fill: "currentColor" }),
    /* @__PURE__ */ jsx("circle", { cx: "8", cy: "8", r: "1", fill: "currentColor" }),
    /* @__PURE__ */ jsx("circle", { cx: "10.5", cy: "8", r: "1", fill: "currentColor" }),
    /* @__PURE__ */ jsx("path", { d: "M8 1.5V4M8 12v2.5" })
  ] }),
  tool: /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx("path", { d: "M10.5 2a3.5 3.5 0 0 0-3.3 4.7L2 11.9l2.1 2.1 5.2-5.2A3.5 3.5 0 0 0 14 5.5L11.8 7.7 9.3 6.2l-1-2.4z" }) }),
  gateway: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("path", { d: "M2 8h12M2 8l3-3M2 8l3 3M14 8l-3-3M14 8l-3 3" }),
    /* @__PURE__ */ jsx("rect", { x: "6", y: "5.5", width: "4", height: "5", rx: "1", fill: "var(--uipack-surface, var(--ui-surface-raised))" })
  ] }),
  lock: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "3", y: "7", width: "10", height: "7.5", rx: "1.5" }),
    /* @__PURE__ */ jsx("path", { d: "M5.5 7V5a2.5 2.5 0 0 1 5 0v2" }),
    /* @__PURE__ */ jsx("circle", { cx: "8", cy: "10.75", r: "1", fill: "currentColor" })
  ] }),
  key: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "5.5", cy: "8", r: "3" }),
    /* @__PURE__ */ jsx("path", { d: "M8.5 8H14M12 8v2.5M10 8v2" })
  ] }),
  clock: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "8", cy: "8", r: "6" }),
    /* @__PURE__ */ jsx("path", { d: "M8 4.5V8l2.5 1.5" })
  ] }),
  cron: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "8", cy: "8.5", r: "5" }),
    /* @__PURE__ */ jsx("path", { d: "M8 5.5v3l2 1M5 2l-2.5 2M11 2l2.5 2" })
  ] }),
  browser: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "1.5", y: "2.5", width: "13", height: "11", rx: "1.5" }),
    /* @__PURE__ */ jsx("path", { d: "M1.5 6h13M4 4.25h.01M6 4.25h.01" })
  ] }),
  terminal: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "1.5", y: "2.5", width: "13", height: "11", rx: "1.5" }),
    /* @__PURE__ */ jsx("path", { d: "M4.5 6l2.5 2-2.5 2M8.5 10.5h3" })
  ] }),
  git: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "4.5", cy: "3.5", r: "1.75" }),
    /* @__PURE__ */ jsx("circle", { cx: "4.5", cy: "12.5", r: "1.75" }),
    /* @__PURE__ */ jsx("circle", { cx: "11.5", cy: "5.5", r: "1.75" }),
    /* @__PURE__ */ jsx("path", { d: "M4.5 5.25v5.5M11.5 7.25c0 2.5-2 3-4 3.25a3 3 0 0 0-3 .5" })
  ] }),
  cloud: /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx("path", { d: "M4.5 13a3 3 0 0 1-.4-6A4 4 0 0 1 12 6.5a3.25 3.25 0 0 1 0 6.5z" }) }),
  region: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("path", { d: "M8 14.5s4.5-4.2 4.5-8A4.5 4.5 0 0 0 3.5 6.5c0 3.8 4.5 8 4.5 8z" }),
    /* @__PURE__ */ jsx("circle", { cx: "8", cy: "6.5", r: "1.5" })
  ] }),
  user: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "8", cy: "5.5", r: "3" }),
    /* @__PURE__ */ jsx("path", { d: "M2.5 14.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5" })
  ] }),
  check: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "8", cy: "8", r: "6.5" }),
    /* @__PURE__ */ jsx("path", { d: "M5.25 8l2 2 3.5-3.5" })
  ] }),
  robot: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "3", y: "5", width: "10", height: "8", rx: "2" }),
    /* @__PURE__ */ jsx("path", { d: "M8 2v3M6 13v1.5M10 13v1.5M1.5 8.5v2M14.5 8.5v2" }),
    /* @__PURE__ */ jsx("circle", { cx: "6", cy: "8.5", r: "1", fill: "currentColor" }),
    /* @__PURE__ */ jsx("circle", { cx: "10", cy: "8.5", r: "1", fill: "currentColor" })
  ] }),
  chart: /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx("path", { d: "M2 14h12M4 11V7M8 11V4M12 11V8.5" }) }),
  warning: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("path", { d: "M8 2 14.5 13.5h-13z" }),
    /* @__PURE__ */ jsx("path", { d: "M8 6.5v3.5M8 12.25h.01" })
  ] }),
  person: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "8", cy: "4.5", r: "2.5" }),
    /* @__PURE__ */ jsx("path", { d: "M3.5 14.5V12a4.5 4.5 0 0 1 9 0v2.5" })
  ] }),
  calendar: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "2", y: "3", width: "12", height: "11", rx: "1.5" }),
    /* @__PURE__ */ jsx("path", { d: "M2 6.5h12M5 1.5v3M11 1.5v3M5 9.5h2M9 9.5h2M5 12h2" })
  ] }),
  file: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("path", { d: "M4 1.5h5.5L13 5v9.5H4z" }),
    /* @__PURE__ */ jsx("path", { d: "M9.5 1.5V5H13M6 8.5h5M6 11h5M8.5 8.5v4" })
  ] }),
  table: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "1.5", y: "2.5", width: "13", height: "11", rx: "1.5" }),
    /* @__PURE__ */ jsx("path", { d: "M1.5 6h13M1.5 9.5h13M6 6v7.5" })
  ] }),
  receipt: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("path", { d: "M3.5 1.5h9v13l-1.5-1-1.5 1-1.5-1-1.5 1-1.5-1-1.5 1z" }),
    /* @__PURE__ */ jsx("path", { d: "M6 5h4M6 8h4M6 11h2" })
  ] }),
  phone: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "4", y: "1.5", width: "8", height: "13", rx: "1.5" }),
    /* @__PURE__ */ jsx("path", { d: "M7 12.25h2" })
  ] }),
  more: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "3", cy: "8", r: "1", fill: "currentColor" }),
    /* @__PURE__ */ jsx("circle", { cx: "8", cy: "8", r: "1", fill: "currentColor" }),
    /* @__PURE__ */ jsx("circle", { cx: "13", cy: "8", r: "1", fill: "currentColor" })
  ] })
};
import { jsx as jsx2 } from "react/jsx-runtime";
var TOKEN_SHAPE = {
  request: "square",
  response: "circle",
  change: "diamond",
  accent: "ring",
  neutral: "circle"
};
function tokenColor(kind) {
  switch (kind) {
    case "request":
      return "var(--uipack-token-request)";
    case "response":
      return "var(--uipack-token-response)";
    case "change":
      return "var(--uipack-token-change)";
    case "accent":
      return "var(--uipack-accent)";
    default:
      return "currentColor";
  }
}
function Token({ shape, kind = "neutral", r = 5, cx = 0, cy = 0, style }) {
  const s = shape ?? TOKEN_SHAPE[kind], fill = tokenColor(kind), common = { fill, stroke: "var(--uipack-bg)", strokeWidth: 1.5, style };
  if (s === "circle") return /* @__PURE__ */ jsx2("circle", { cx, cy, r, ...common });
  if (s === "ring")
    return /* @__PURE__ */ jsx2("circle", { cx, cy, r: r * 0.78, fill: "var(--uipack-bg)", stroke: fill, strokeWidth: r * 0.5, style });
  if (s === "diamond") {
    const d = r * 1.2;
    return /* @__PURE__ */ jsx2("path", { d: `M${cx},${cy - d} L${cx + d},${cy} L${cx},${cy + d} L${cx - d},${cy} Z`, ...common });
  }
  return /* @__PURE__ */ jsx2("rect", { x: cx - r, y: cy - r, width: r * 2, height: r * 2, rx: 1.5, ...common });
}
import { Badge } from "../Badge.js";
import { Wall } from "../Wall.js";
function wallSegments(from, to, holes = [], gap = 9) {
  const segs = [];
  let s = from;
  for (const c of [...holes].sort((a, b) => a - b))
    c - gap > s && segs.push([s, c - gap]), s = Math.max(s, c + gap);
  return to > s && segs.push([s, to]), segs;
}
import { jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";
function Cross({ x, y, r = 5, kind }) {
  return /* @__PURE__ */ jsxs2(
    "g",
    {
      "data-uipack": "cross",
      stroke: connectorStroke(kind),
      strokeOpacity: kind ? 1 : 0.8,
      strokeWidth: 1.75,
      strokeLinecap: "round",
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ jsx3("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r }),
        /* @__PURE__ */ jsx3("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r })
      ]
    }
  );
}
import { FileMark, FolderMark, Sheet, TreeRail } from "../Tree.js";
import { CurvePlot } from "../CurvePlot.js";
function curveSegments(pts) {
  const n = pts.length, d = pts.slice(0, -1).map((p, i) => (pts[i + 1][1] - p[1]) / (pts[i + 1][0] - p[0] || 1)), m = pts.map((_, i) => i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0, m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
    if (h > 9) {
      const t = 3 / Math.sqrt(h);
      m[i] = t * a * d[i], m[i + 1] = t * b * d[i];
    }
  }
  return pts.slice(0, -1).map((p, i) => {
    const q = pts[i + 1], h = (q[0] - p[0]) / 3;
    return [p, [p[0] + h, p[1] + m[i] * h], [q[0] - h, q[1] - m[i + 1] * h], q];
  });
}
var cubic = (a, b, c, d, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d;
function curveAt(pts, x) {
  const segs = curveSegments(pts), seg = segs.find((s) => x <= s[3][0]) ?? segs[segs.length - 1], t = Math.min(1, Math.max(0, (x - seg[0][0]) / (seg[3][0] - seg[0][0] || 1)));
  return cubic(seg[0][1], seg[1][1], seg[2][1], seg[3][1], t);
}
import { Exploded } from "../Exploded.js";
var COS = Math.cos(Math.PI / 6);
function explodedGeometry({
  x,
  y,
  w,
  d,
  gap,
  layers,
  labelSide = "alternate",
  leader = 96
}) {
  const ex = { x: COS * (w / 2), y: 0.5 * (w / 2) }, ey = { x: -COS * (d / 2), y: 0.5 * (d / 2) };
  return layers.map((_, i) => {
    const c = { x, y: y + i * gap }, back = { x: c.x - ex.x - ey.x, y: c.y - ex.y - ey.y }, right = { x: c.x + ex.x - ey.x, y: c.y + ex.y - ey.y }, front = { x: c.x + ex.x + ey.x, y: c.y + ex.y + ey.y }, left = { x: c.x - ex.x + ey.x, y: c.y - ex.y + ey.y }, side = labelSide === "alternate" ? i % 2 === 0 ? "right" : "left" : labelSide, from = side === "right" ? right : left, to = { x: from.x + (side === "right" ? leader : -leader), y: from.y };
    return { c, top: [back, right, front, left], side, from, to };
  });
}
import { Explorable } from "../Explorable.js";
import { Action, Actor, Decision, LaneRule, Outcome, Screen } from "../UserFlow.js";
import { Activation, Lifeline, Lost, Message, Note, SelfLoop } from "../Sequence.js";
var HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i, isHex = (color) => HEX.test(color.trim());
function channels(hex) {
  const digits = HEX.exec(hex.trim())?.[1];
  if (!digits) throw new Error(`"${hex}" is not a #rgb or #rrggbb colour`);
  const full = digits.length === 3 ? [...digits].map((d) => d + d).join("") : digits, n = parseInt(full, 16);
  return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}
var toLinear = (x) => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4, toGamma = (x) => x <= 31308e-7 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
function hexToOklch(hex) {
  const [r, g, b] = channels(hex).map(toLinear), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b), a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(a, bb),
    h: (Math.atan2(bb, a) * 180 / Math.PI + 360) % 360
  };
}
function oklchToHex({ l, c, h }) {
  const a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180), L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3, M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3, S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return `#${[
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S
  ].map((x) => Math.round(Math.min(1, Math.max(0, toGamma(x))) * 255)).map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}
var luminance = (hex) => {
  const [r, g, b] = channels(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
function hexContrast(one, two) {
  const a = luminance(one), b = luminance(two);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
function readableOn(color, grounds, ratio, move) {
  const holds = (hex) => grounds.every((ground) => hexContrast(hex, ground) >= ratio);
  if (holds(color)) return color;
  const from = hexToOklch(color), step = move === "darker" ? -0.01 : 0.01;
  for (let l = from.l + step; l > 0 && l < 1; l += step) {
    const c = move === "darker" ? Math.min(from.c, from.c * 1.2 * l / from.l) : Math.min(from.c, 0.13), hex = oklchToHex({ l, c, h: from.h });
    if (holds(hex)) return hex;
  }
  return move === "darker" ? "#000000" : "#ffffff";
}
import { jsx as jsx4 } from "react/jsx-runtime";
var NAME = /^[a-z][a-z0-9-]*$/, REQUIRED = [
  "ink",
  "ink-2",
  "surface",
  "surface-raised",
  "surface-2",
  "accent",
  "flow-request",
  "flow-response",
  "flow-change",
  "flow-error"
], DIAGRAM_COLOR_ROLES = [
  "ink",
  "ink-2",
  "surface",
  "surface-raised",
  "surface-2",
  "line",
  "line-soft",
  "accent",
  "accent-ink",
  "flow-request",
  "flow-response",
  "flow-change",
  "flow-error"
], diagramCarrier = (role) => `--uipack-diagram-${role}`, DIAGRAM_CARRIERS = [
  ...DIAGRAM_COLOR_ROLES.map((r) => diagramCarrier(r)),
  diagramCarrier("font-text"),
  diagramCarrier("font-label"),
  diagramCarrier("font-heading"),
  diagramCarrier("canvas")
];
function defineDiagramTheme(theme) {
  if (!NAME.test(theme.name)) throw new Error(`diagram theme "${theme.name}": the name must be kebab-case`);
  const input = isBrief(theme) ? fromBrief(theme) : theme;
  for (const mode of ["light", "dark"]) {
    const colors = input[mode];
    if (!colors) throw new Error(`diagram theme "${input.name}": no ${mode} colours`);
    for (const role of REQUIRED)
      if (typeof colors[role] != "string" || !colors[role].trim())
        throw new Error(`diagram theme "${input.name}": ${mode} has no "${role}"`);
  }
  return Object.freeze({ ...input, canvas: input.canvas ?? "grid", __diagramTheme: !0 });
}
var isBrief = (theme) => !("light" in theme) && !("dark" in theme);
function fromBrief({ accent, ink, paper, ...rest }) {
  for (const [key, value] of Object.entries({ accent, ink, paper }))
    if (value !== void 0 ? !isHex(value) : key === "accent")
      throw new Error(`diagram theme "${rest.name}": "${key}" must be a hex colour (#rgb or #rrggbb)`);
  const light = { ...technical("light") }, dark = { ...technical("dark") };
  if (paper) {
    const { l, c, h } = hexToOklch(paper);
    light.surface = paper, light["surface-raised"] = oklchToHex({ l: Math.min(1, l + 0.024), c: c * 0.5, h }), light["surface-2"] = oklchToHex({ l: l - 0.05, c: c * 1.6, h });
  }
  if (ink) {
    const { c, h } = hexToOklch(ink), tint = Math.min(c, 0.07);
    light.ink = ink, light["ink-2"] = oklchToHex({ l: 0.385, c: tint * 0.88, h }), dark.ink = oklchToHex({ l: 0.962, c: tint * 0.19, h }), dark["ink-2"] = oklchToHex({ l: 0.895, c: tint * 0.63, h }), dark.surface = oklchToHex({ l: 0.285, c: tint * 1.07, h }), dark["surface-raised"] = oklchToHex({ l: 0.338, c: tint * 1.22, h }), dark["surface-2"] = oklchToHex({ l: 0.372, c: tint * 1.28, h });
  }
  const grounds = (colors) => [colors.surface, colors["surface-raised"], colors["surface-2"]];
  if (grounds(light).some((ground) => hexContrast(light.ink, ground) < 4.5))
    throw new Error(`diagram theme "${rest.name}": the ink does not read on the paper (paper is the light canvas)`);
  return light["ink-2"] = readableOn(light["ink-2"], grounds(light), 4.5, "darker"), light.accent = readableOn(accent, grounds(light), 3, "darker"), light["accent-ink"] = readableOn(accent, grounds(light), 4.5, "darker"), dark.accent = readableOn(accent, grounds(dark), 3, "lighter"), dark["accent-ink"] = readableOn(accent, grounds(dark), 4.5, "lighter"), { ...rest, light, dark };
}
var technical = (m) => {
  const v = technicalValues[m];
  return {
    ink: v.ink,
    "ink-2": v["ink-2"],
    surface: v.surface,
    "surface-raised": v["surface-raised"],
    "surface-2": v["surface-2"],
    accent: v["accent-stroke"],
    "accent-ink": v.accent,
    "flow-request": v["flow-request"],
    "flow-response": v["flow-response"],
    "flow-change": v["flow-change"],
    "flow-error": v["flow-error"]
  };
}, blueprint = defineDiagramTheme({
  name: "blueprint",
  light: technical("light"),
  dark: technical("dark"),
  canvas: "grid"
}), HEX2 = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
function hexAt(color, alpha) {
  const m = HEX2.exec(color.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1], n = parseInt(h, 16);
  return `rgba(${n >> 16}, ${n >> 8 & 255}, ${n & 255}, ${alpha})`;
}
var mix = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;
function diagramColors(theme, mode) {
  const c = theme[mode];
  return {
    ...c,
    line: c.line ?? hexAt(c.ink, 0.26) ?? mix(c.ink, 26),
    "line-soft": c["line-soft"] ?? hexAt(c.ink, 0.13) ?? mix(c.ink, 13),
    "accent-ink": c["accent-ink"] ?? c.accent
  };
}
var pair = (light, dark) => light === dark ? light : `light-dark(${light}, ${dark})`;
function canvasPattern(canvas, ink, lineSoft) {
  if (canvas === "plain") return "none";
  if (canvas === "dots") return `radial-gradient(${lineSoft} 1px, transparent 1.2px) 0 0 / 12px 12px`;
  const major = mix(ink, 6), minor = mix(ink, 3);
  return [
    `linear-gradient(90deg, ${major} 1px, transparent 1px) -1px -1px / 60px 60px`,
    `linear-gradient(${major} 1px, transparent 1px) -1px -1px / 60px 60px`,
    `linear-gradient(90deg, ${minor} 1px, transparent 1px) -1px -1px / 12px 12px`,
    `linear-gradient(${minor} 1px, transparent 1px) -1px -1px / 12px 12px`
  ].join(", ");
}
function diagramThemeVars(theme) {
  const vars = {}, light = theme.light, dark = theme.dark, ink = pair(light.ink, dark.ink);
  for (const role of DIAGRAM_COLOR_ROLES) {
    const l = light[role], d = dark[role];
    if (role === "line" || role === "line-soft") {
      const pct = role === "line" ? 26 : 13;
      vars[diagramCarrier(role)] = pair(l ?? mix(light.ink, pct), d ?? mix(dark.ink, pct));
    } else role === "accent-ink" ? vars[diagramCarrier(role)] = pair(l ?? light.accent, d ?? dark.accent) : vars[diagramCarrier(role)] = pair(l, d);
  }
  for (const face of ["text", "label", "heading"]) {
    const value = theme.fonts?.[face];
    value && (vars[diagramCarrier(`font-${face}`)] = value);
  }
  return vars[diagramCarrier("canvas")] = canvasPattern(theme.canvas ?? "grid", ink, vars[diagramCarrier("line-soft")]), vars;
}
function diagramThemeCss(theme, opts = {}) {
  const scope = opts.scope ?? `[data-diagram-theme="${theme.name}"]`, vars = Object.entries(diagramThemeVars(theme)).map(([k, v]) => `  ${k}: ${v};`).join(`
`);
  return `/* uipack diagram theme: ${theme.name} */
${scope} {
${vars}
}
`;
}
function DiagramThemeScope({ theme, mode, children, className, style }) {
  return /* @__PURE__ */ jsx4(
    "div",
    {
      className,
      "data-diagram-theme": theme.name,
      "data-diagram-mode": mode,
      "data-ui-theme": mode,
      style: { display: "contents", ...diagramThemeVars(theme), ...style },
      children
    }
  );
}
var STATIC_FIGURE_CLASS = "uipack-static";
function holdUnseen(svg) {
  if (typeof svg.pauseAnimations != "function") return () => {
  };
  let held = !1;
  const release = () => {
    held && !svg.closest('[data-paused="true"]') && svg.unpauseAnimations(), held = !1;
  }, stop = watchSeen(svg, (seen) => {
    if (seen) return release();
    svg.animationsPaused() || (svg.pauseAnimations(), held = !0);
  });
  return () => {
    stop(), release();
  };
}
function enhanceFigure(root, { entrance = !entranceOff() } = {}) {
  const drawings = [...root.querySelectorAll(`.${STATIC_FIGURE_CLASS}`)], boxOf2 = (t) => t instanceof Element ? t.closest(BOXES) : null, readings = /* @__PURE__ */ new Map(), lit = /* @__PURE__ */ new Map(), over = (e) => {
    if (!isPointer(e)) return;
    const drawing = e.currentTarget, box = boxOf2(e.target);
    if (box && box === boxOf2(e.relatedTarget)) return;
    if (!box) return leave(e);
    let reading = readings.get(drawing);
    reading || readings.set(drawing, reading = readDrawing(drawing)), lit.set(drawing, highlight(drawing, box, reading));
  }, leave = (e) => lit.get(e.currentTarget)?.();
  for (const d of drawings)
    d.addEventListener("pointerover", over), d.addEventListener("pointerleave", leave);
  const releases = drawings.flatMap((d) => [...d.querySelectorAll(":scope > svg")]).map(holdUnseen), stopEntrance = entrance && !prefersReducedMotion() ? enterOnScroll(drawings, ":scope > g > *") : () => {
  };
  return () => {
    for (const d of drawings)
      d.removeEventListener("pointerover", over), d.removeEventListener("pointerleave", leave), lit.get(d)?.();
    for (const release of releases) release();
    stopEntrance();
  };
}
export {
  Action,
  Activation,
  Actor,
  Badge,
  Bus,
  Chip,
  Connector,
  Cross,
  CurvePlot,
  Decision,
  Defs,
  DiagramThemeScope,
  Exploded,
  Explorable,
  FIGURE_GRID,
  Figure,
  FigureLayoutWidthContext,
  FigureSignature,
  FileMark,
  FolderMark,
  Group,
  Label,
  Lane,
  LaneRule,
  Legend,
  Lifeline,
  Lost,
  Message,
  NARROW_SWITCH_MAX,
  Node,
  Note,
  Outcome,
  Packet,
  STATIC_FIGURE_CLASS,
  Screen,
  SelfLoop,
  Sheet,
  Token,
  TreeRail,
  Wall,
  Wordmark,
  anchor,
  blueprint,
  busStub,
  busStubs,
  curveAt,
  defineDiagramTheme,
  diagramColors,
  diagramThemeCss,
  diagramThemeVars,
  enhanceFigure,
  explodedGeometry,
  grid,
  icons,
  marks,
  pathFromPoints,
  pointAlong,
  polylineLength,
  readStyle,
  route,
  sectionOrder,
  styleBootPlugin,
  styleBootScript,
  trim,
  uiStyles,
  useFontFloor,
  wallSegments
};
