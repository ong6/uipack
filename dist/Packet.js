"use client";
// src/Packet.tsx
import { useHydrated } from "./env.js";
import { useFigureMotion } from "./context.js";
import { useFigureHover, hoverAttrs } from "./hover.js";
import { pathFromPoints, pointAlong, trim } from "./geometry.js";
import { Token } from "./tokens.js";
import { jsx, jsxs } from "react/jsx-runtime";
var PACKET_POP = 0.28;
var PACKET_SINK = 0.32;
function packetScaleKeys(dur) {
  const pop = Math.min(PACKET_POP / dur, 0.2);
  const sink = Math.min(PACKET_SINK / dur, 0.2);
  const r = (n) => Math.round(n * 1e3) / 1e3;
  return {
    values: "0;1.2;1;1;0",
    keyTimes: `0;${r(pop * 0.6)};${r(pop)};${r(1 - sink)};1`,
    keySplines: "0.2 0.9 0.3 1;0.4 0 0.6 1;0 0 1 1;0.6 0 0.9 0.4"
  };
}
function Packet({
  points,
  kind = "request",
  shape,
  dur = 3,
  delay = 0,
  at,
  r = 5,
  reverse,
  radius = 6,
  flow,
  trim: t,
  emerge = true,
  id
}) {
  const { reduced, prerender } = useFigureMotion();
  const hover = useFigureHover();
  const [ts, te] = t ?? [r + 2, 12];
  const trimmed = trim(points, ts, te);
  const pts = reverse ? [...trimmed].reverse() : trimmed;
  const staticAt = at ?? ((0.5 + delay / dur) % 1 + 1) % 1;
  const d = pathFromPoints(pts, radius);
  const mounted = useHydrated();
  const attrs = hoverAttrs(flow, kind === "neutral" ? void 0 : kind, hover);
  const pre = prerender || globalThis.__UIPACK_PRERENDER__ === true;
  if (reduced || !mounted && !pre) {
    const [cx, cy] = pointAlong(pts, staticAt);
    return /* @__PURE__ */ jsx("g", { id, "data-uipack": "packet", "data-static": "true", ...attrs, children: /* @__PURE__ */ jsx(Token, { kind, shape, r, cx, cy }) });
  }
  return /* @__PURE__ */ jsxs("g", { id, "data-uipack": "packet", ...attrs, children: [
    emerge ? /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx(Token, { kind, shape, r }),
      /* @__PURE__ */ jsx(
        "animateTransform",
        {
          attributeName: "transform",
          type: "scale",
          dur: `${dur}s`,
          begin: `${delay}s`,
          repeatCount: "indefinite",
          calcMode: "spline",
          ...packetScaleKeys(dur)
        }
      )
    ] }) : /* @__PURE__ */ jsx(Token, { kind, shape, r }),
    /* @__PURE__ */ jsx("animateMotion", { dur: `${dur}s`, begin: `${delay}s`, repeatCount: "indefinite", path: d, calcMode: "linear" })
  ] });
}
export {
  PACKET_POP,
  PACKET_SINK,
  Packet,
  packetScaleKeys
};
