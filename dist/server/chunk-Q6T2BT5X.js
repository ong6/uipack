import {
  clamp
} from "./chunk-P3A5NQRV.js";
function anchor(box, side, t = 0.5) {
  const { x, y, w, h } = box;
  switch (side) {
    case "top":
      return [x + w * t, y];
    case "bottom":
      return [x + w * t, y + h];
    case "left":
      return [x, y + h * t];
    case "right":
      return [x + w, y + h * t];
  }
}
function route(from, to, via = "h", axis = "h") {
  const [x1, y1] = from, [x2, y2] = to;
  if (x1 === x2 || y1 === y2) return [from, to];
  if (typeof via == "number")
    return axis === "h" ? [from, [via, y1], [via, y2], to] : [from, [x1, via], [x2, via], to];
  if (via === "h") {
    const mx = (x1 + x2) / 2;
    return [from, [mx, y1], [mx, y2], to];
  }
  const my = (y1 + y2) / 2;
  return [from, [x1, my], [x2, my], to];
}
function pathFromPoints(points, radius = 6) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M${points[0][0]},${points[0][1]}`;
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1], [cx, cy] = points[i], [nx, ny] = points[i + 1], inLen = Math.hypot(cx - px, cy - py), outLen = Math.hypot(nx - cx, ny - cy), r = Math.min(radius, inLen / 2, outLen / 2);
    if (r <= 0) {
      d += ` L${cx},${cy}`;
      continue;
    }
    const ax = cx - (cx - px) / inLen * r, ay = cy - (cy - py) / inLen * r, bx = cx + (nx - cx) / outLen * r, by = cy + (ny - cy) / outLen * r;
    d += ` L${ax},${ay} Q${cx},${cy} ${bx},${by}`;
  }
  const [lx, ly] = points[points.length - 1];
  return d += ` L${lx},${ly}`, d;
}
function pointAlong(points, t) {
  if (points.length === 0) return [0, 0];
  if (points.length === 1) return points[0];
  const segs = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const l = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    segs.push(l), total += l;
  }
  let target = clamp(t) * total;
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i] || i === segs.length - 1) {
      const k = segs[i] === 0 ? 0 : target / segs[i], [ax, ay] = points[i], [bx, by] = points[i + 1];
      return [ax + (bx - ax) * k, ay + (by - ay) * k];
    }
    target -= segs[i];
  }
  return points[points.length - 1];
}
function polylineLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  return total;
}
function trim(points, start = 0, end = 0) {
  if (points.length < 2) return points;
  const total = polylineLength(points);
  if (start + end >= total) {
    const m = pointAlong(points, 0.5);
    return [m, m];
  }
  const cut = (pts, by) => {
    let left = by, i = 0;
    for (; i < pts.length - 1; ) {
      const [ax, ay] = pts[i], [bx, by2] = pts[i + 1], l = Math.hypot(bx - ax, by2 - ay);
      if (left < l || left === l && i === pts.length - 2) {
        const k = l === 0 ? 0 : left / l, r3 = (v) => Math.round(v * 1e3) / 1e3;
        return [[r3(ax + (bx - ax) * k), r3(ay + (by2 - ay) * k)], ...pts.slice(i + 1)];
      }
      left -= l, i++;
    }
    return pts.slice(-1);
  };
  let out = start > 0 ? cut(points, start) : points;
  return end > 0 && (out = cut([...out].reverse(), end).reverse()), out;
}
var FIGURE_GRID = {
  step: 8,
  margin: 40,
  flowGap: 40,
  minFlowGap: 32,
  groupGap: 64,
  groupPadding: 24,
  nodeHeight: 56,
  nodeHeightWithSub: 72,
  narrowBelow: 720,
  narrowSwitchMax: 1120
}, grid = (v, step = FIGURE_GRID.step) => Math.round(v / step) * step;
import { Figure } from "../Figure.js";
var isPointer = (e) => e.pointerType !== "touch";
import { Lane } from "../Lane.js";
import { Group } from "../Group.js";
import { Node } from "../Node.js";
import { Chip } from "../Chip.js";
import { Connector } from "../Connector.js";
function connectorStroke(kind) {
  return kind ? kind === "accent" ? "var(--uipack-accent)" : `var(--uipack-token-${kind})` : "currentColor";
}
function busStub(props, stub) {
  return props.axis === "h" ? [
    [stub.at, props.at],
    [stub.at, stub.to]
  ] : [
    [props.at, stub.at],
    [stub.to, stub.at]
  ];
}
function busStubs(props) {
  return props.stubs.map((s) => busStub(props, s));
}
import { Bus } from "../Bus.js";
import { Packet } from "../Packet.js";
import { Label } from "../Label.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Defs({ id }) {
  const head = (suffix, fill) => /* @__PURE__ */ jsx(
    "marker",
    {
      id: `${id}-head${suffix}`,
      markerWidth: "8",
      markerHeight: "8",
      refX: "7",
      refY: "4",
      orient: "auto-start-reverse",
      markerUnits: "userSpaceOnUse",
      children: /* @__PURE__ */ jsx("path", { d: "M0,0 L8,4 L0,8 z", fill })
    }
  );
  return /* @__PURE__ */ jsxs("defs", { children: [
    head("", "currentColor"),
    head("-accent", "var(--uipack-accent)"),
    head("-request", "var(--uipack-token-request)"),
    head("-response", "var(--uipack-token-response)"),
    head("-change", "var(--uipack-token-change)")
  ] });
}
export {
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
};
