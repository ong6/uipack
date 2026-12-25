import type { Point } from "./geometry";

/**
 * What a box is wired to, read off a drawing's own geometry: which connectors end on it, where they
 * lead, and which packets ride them. The hover highlight (highlight.ts) uses it, so a figure traces
 * without anyone listing its paths.
 */

interface Box {
  el: Element;
  x: number;
  y: number;
  w: number;
  h: number;
}
interface End {
  at: Point;
  /** The box this end sits on; undefined for an end on another line, a Wall or a Cross. */
  el?: Element;
  /** The arrowhead end. */
  tip: boolean;
}
interface Line {
  el: Element;
  pts: Point[];
  ends: [End, End];
}

/** Units an end may stop short of a box (inset plus arrowhead), and of a line it joins. */
const REACH = 8;
const JOIN = 4;
/** Half the width a Lifeline is grabbed at: messages stop short of it to clear their numbered Badge. */
const LIFELINE = 12;

const num = (el: Element, name: string) => Number(el.getAttribute(name) ?? NaN);
const pathPoints = (d: string | null): Point[] =>
  [...(d ?? "").matchAll(/(-?[\d.]+(?:e-?\d+)?)[ ,]+(-?[\d.]+(?:e-?\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])]);

function boxOf(el: Element, frame: string): Box | null {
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

/** Distance from a point to a box, 0 inside it. */
const toBox = ([x, y]: Point, b: Box) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h));

/** Distance from a point to a box's border, for a frame, whose inside is not the thing pointed at. */
function toEdge(p: Point, b: Box) {
  const out = toBox(p, b);
  return out > 0 ? out : Math.min(p[0] - b.x, b.x + b.w - p[0], p[1] - b.y, b.y + b.h - p[1]);
}

function toLine([x, y]: Point, pts: Point[]) {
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

function nearest(p: Point, boxes: Box[], distance: (p: Point, b: Box) => number) {
  let hit: Box | undefined;
  let best = REACH;
  for (const b of boxes) {
    const d = distance(p, b);
    if (d <= best) [hit, best] = [b, d];
  }
  return hit?.el;
}

export type Tracer = (node: Element) => Set<Element>;

/** Read the drawing once; the tracer then answers per box: itself, its lines, their packets and their other ends. */
export function traceDrawing(drawing: Element): Tracer {
  const all = (kind: string) => [...drawing.querySelectorAll(`[data-uipack="${kind}"]`)];
  const drawn = [...all("node"), ...all("chip")].flatMap((el) => boxOf(el, ":scope > rect") ?? []);
  const named = drawn.filter((b) => b.el.textContent?.trim());
  // Blank outlines stacked behind a box (its copies) stand for that box.
  const boxes = drawn.map((b) => {
    const front = named.includes(b)
      ? b
      : named.find((n) => n.x < b.x + b.w && b.x < n.x + n.w && n.y < b.y + b.h && b.y < n.y + n.h);
    return { ...b, el: (front ?? b).el };
  });
  // User-flow parts are boxes too, whatever their outline.
  for (const [kind, frame] of [
    ["action", "rect"],
    ["outcome", "rect"],
    ["actor", "circle"],
    ["decision", "path"],
  ])
    boxes.push(...all(kind).flatMap((el) => boxOf(el, `:scope > ${frame}`) ?? []));
  // Frames that hold other parts: only their border can be pointed at.
  const frames = [
    ...all("group").flatMap((el) => boxOf(el, ":scope > .uipack__group-frame > rect") ?? []),
    ...[...all("sheet"), ...all("screen")].flatMap((el) => boxOf(el, ":scope > rect") ?? []),
  ];
  // A lifeline is its header box carried down the page.
  for (const el of all("lifeline")) {
    const [x, y1, y2] = [num(el, "x1"), num(el, "y1"), num(el, "y2")];
    const head = nearest([x, y1], boxes, toBox);
    if (head) boxes.push({ el: head, x: x - LIFELINE, y: y1, w: LIFELINE * 2, h: y2 - y1 });
  }

  const lines = all("connector").flatMap((el): Line[] => {
    const pts = pathPoints(el.getAttribute("d"));
    if (pts.length < 2) return [];
    const end = (at: Point, tip: boolean): End => ({ at, tip, el: nearest(at, boxes, toBox) ?? nearest(at, frames, toEdge) });
    return [{ el, pts, ends: [end(pts[0], false), end(pts[pts.length - 1], el.hasAttribute("marker-end"))] }];
  });
  const packets = all("packet").flatMap((el) => {
    const pts = pathPoints(el.querySelector("animateMotion")?.getAttribute("path") ?? null);
    return pts.length ? [{ el, first: pts[0], last: pts[pts.length - 1] }] : [];
  });

  const loose = (l: Line) => l.ends.filter((e) => !e.el);
  const joined = (a: Line, b: Line) =>
    loose(a).some((e) => toLine(e.at, b.pts) <= JOIN) || loose(b).some((e) => toLine(e.at, a.pts) <= JOIN);

  return (node) => {
    const lit = new Set<Element>();
    const used = new Set<Line>();
    for (const start of lines) {
      const own = start.ends.find((e) => e.el === node);
      if (!own) continue;
      used.add(start);
      for (const e of start.ends) if (e.el) lit.add(e.el);
      // Past a junction, light only what leads on: a sender's receivers, not the other senders on
      // the same bus. The lines between are lit once the far end turns out to be one of those.
      const from = new Map<Line, Line | undefined>([[start, undefined]]);
      for (const l of from.keys()) {
        const far = l === start ? [] : l.ends.filter((e) => e.el && e.el !== node && e.tip !== own.tip);
        for (const e of far) lit.add(e.el!);
        if (far.length) for (let at: Line | undefined = l; at; at = from.get(at)) used.add(at);
        for (const next of lines) if (!from.has(next) && joined(l, next)) from.set(next, l);
      }
    }
    if (!used.size) return lit;
    lit.add(node);
    for (const l of used) lit.add(l.el);
    const on = (p: Point) => [...used].some((l) => toLine(p, l.pts) <= JOIN);
    for (const p of packets) if (on(p.first) && on(p.last)) lit.add(p.el);
    return lit;
  };
}

/** Furthest a Label sits from the line it names, and a Cross or Badge from the line it ends. */
const MARK_REACH = { label: 40, cross: 16, badge: 16 };
/** Lines this close to equally near all own the mark: a label over a shared stretch belongs to each. */
const TIE = 2;

export interface Mark {
  el: Element;
  /** The connectors it annotates. */
  lines: Element[];
}

function markBox(el: Element): Box | null {
  const rect = boxOf(el, ":scope > rect");
  if (rect) return rect;
  const c = el.querySelector(":scope > circle");
  if (c) return { el, x: num(c, "cx"), y: num(c, "cy"), w: 0, h: 0 };
  const l = el.querySelector(":scope > line");
  return l && { el, x: (num(l, "x1") + num(l, "x2")) / 2, y: (num(l, "y1") + num(l, "y2")) / 2, w: 0, h: 0 };
}

/** Distance from a polyline to a box, walked in steps finer than any gap that matters here. */
function lineToBox(pts: Point[], b: Box) {
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]];
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 4));
    for (let s = 0; s <= steps; s++)
      best = Math.min(best, toBox([ax + ((bx - ax) * s) / steps, ay + ((by - ay) * s) / steps], b));
  }
  return best;
}

/** The labels, crosses and badges that annotate a connector, each with the connector(s) nearest it. */
export function marksOf(drawing: Element): Mark[] {
  const lines = [...drawing.querySelectorAll('[data-uipack="connector"]')].map((el) => ({
    el,
    pts: pathPoints(el.getAttribute("d")),
  }));
  return Object.entries(MARK_REACH).flatMap(([kind, reach]) =>
    [...drawing.querySelectorAll(`[data-uipack="${kind}"]`)].flatMap((el): Mark[] => {
      const b = markBox(el);
      if (!b) return [];
      const near = lines.map((l) => ({ el: l.el, d: lineToBox(l.pts, b) }));
      const best = Math.min(...near.map((n) => n.d));
      return best <= reach ? [{ el, lines: near.filter((n) => n.d <= best + TIE).map((n) => n.el) }] : [];
    }),
  );
}
