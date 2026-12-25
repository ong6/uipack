// src/trace.ts
var REACH = 8;
var JOIN = 4;
var LIFELINE = 12;
var num = (el, name) => Number(el.getAttribute(name) ?? NaN);
var pathPoints = (d) => [...(d ?? "").matchAll(/(-?[\d.]+(?:e-?\d+)?)[ ,]+(-?[\d.]+(?:e-?\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])]);
function boxOf(el, frame) {
  const r = el.querySelector(frame);
  if (!r) return null;
  if (r.tagName === "circle") {
    const [cx, cy, radius] = [num(r, "cx"), num(r, "cy"), num(r, "r")];
    return { el, x: cx - radius, y: cy - radius, w: radius * 2, h: radius * 2 };
  }
  if (r.tagName === "path") {
    const pts = pathPoints(r.getAttribute("d"));
    const [xs, ys] = [pts.map((p) => p[0]), pts.map((p) => p[1])];
    const [x, y] = [Math.min(...xs), Math.min(...ys)];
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
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [dx, dy] = [pts[i][0] - ax, pts[i][1] - ay];
    const len = dx * dx + dy * dy;
    const t = len ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / len)) : 0;
    best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }
  return best;
}
function nearest(p, boxes, distance) {
  let hit;
  let best = REACH;
  for (const b of boxes) {
    const d = distance(p, b);
    if (d <= best) [hit, best] = [b, d];
  }
  return hit?.el;
}
function traceDrawing(drawing) {
  const all = (kind) => [...drawing.querySelectorAll(`[data-uipack="${kind}"]`)];
  const drawn = [...all("node"), ...all("chip")].flatMap((el) => boxOf(el, ":scope > rect") ?? []);
  const named = drawn.filter((b) => b.el.textContent?.trim());
  const boxes = drawn.map((b) => {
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
    const [x, y1, y2] = [num(el, "x1"), num(el, "y1"), num(el, "y2")];
    const head = nearest([x, y1], boxes, toBox);
    if (head) boxes.push({ el: head, x: x - LIFELINE, y: y1, w: LIFELINE * 2, h: y2 - y1 });
  }
  const lines = all("connector").flatMap((el) => {
    const pts = pathPoints(el.getAttribute("d"));
    if (pts.length < 2) return [];
    const end = (at, tip) => ({ at, tip, el: nearest(at, boxes, toBox) ?? nearest(at, frames, toEdge) });
    return [{ el, pts, ends: [end(pts[0], false), end(pts[pts.length - 1], el.hasAttribute("marker-end"))] }];
  });
  const packets = all("packet").flatMap((el) => {
    const pts = pathPoints(el.querySelector("animateMotion")?.getAttribute("path") ?? null);
    return pts.length ? [{ el, first: pts[0], last: pts[pts.length - 1] }] : [];
  });
  const loose = (l) => l.ends.filter((e) => !e.el);
  const joined = (a, b) => loose(a).some((e) => toLine(e.at, b.pts) <= JOIN) || loose(b).some((e) => toLine(e.at, a.pts) <= JOIN);
  return (node) => {
    const lit = /* @__PURE__ */ new Set();
    const used = /* @__PURE__ */ new Set();
    for (const start of lines) {
      const own = start.ends.find((e) => e.el === node);
      if (!own) continue;
      used.add(start);
      for (const e of start.ends) if (e.el) lit.add(e.el);
      const from = /* @__PURE__ */ new Map([[start, void 0]]);
      for (const l of from.keys()) {
        const far = l === start ? [] : l.ends.filter((e) => e.el && e.el !== node && e.tip !== own.tip);
        for (const e of far) lit.add(e.el);
        if (far.length) for (let at = l; at; at = from.get(at)) used.add(at);
        for (const next of lines) if (!from.has(next) && joined(l, next)) from.set(next, l);
      }
    }
    if (!used.size) return lit;
    lit.add(node);
    for (const l of used) lit.add(l.el);
    const on = (p) => [...used].some((l) => toLine(p, l.pts) <= JOIN);
    for (const p of packets) if (on(p.first) && on(p.last)) lit.add(p.el);
    return lit;
  };
}
var MARK_REACH = { label: 40, cross: 16, badge: 16 };
var TIE = 2;
function markBox(el) {
  const rect = boxOf(el, ":scope > rect");
  if (rect) return rect;
  const c = el.querySelector(":scope > circle");
  if (c) return { el, x: num(c, "cx"), y: num(c, "cy"), w: 0, h: 0 };
  const l = el.querySelector(":scope > line");
  return l && { el, x: (num(l, "x1") + num(l, "x2")) / 2, y: (num(l, "y1") + num(l, "y2")) / 2, w: 0, h: 0 };
}
function lineToBox(pts, b) {
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]];
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 4));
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
      const near = lines.map((l) => ({ el: l.el, d: lineToBox(l.pts, b) }));
      const best = Math.min(...near.map((n) => n.d));
      return best <= reach ? [{ el, lines: near.filter((n) => n.d <= best + TIE).map((n) => n.el) }] : [];
    })
  );
}
export {
  marksOf,
  traceDrawing
};
