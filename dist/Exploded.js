"use client";
// src/Exploded.tsx
import { useId } from "react";
import { labelVoice } from "./label-voice.js";
import { useFontFloor } from "./scale.js";
import { jsx, jsxs } from "react/jsx-runtime";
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
  const ex = { x: COS * (w / 2), y: 0.5 * (w / 2) };
  const ey = { x: -COS * (d / 2), y: 0.5 * (d / 2) };
  return layers.map((_, i) => {
    const c = { x, y: y + i * gap };
    const back = { x: c.x - ex.x - ey.x, y: c.y - ex.y - ey.y };
    const right = { x: c.x + ex.x - ey.x, y: c.y + ex.y - ey.y };
    const front = { x: c.x + ex.x + ey.x, y: c.y + ex.y + ey.y };
    const left = { x: c.x - ex.x + ey.x, y: c.y - ex.y + ey.y };
    const side = labelSide === "alternate" ? i % 2 === 0 ? "right" : "left" : labelSide;
    const from = side === "right" ? right : left;
    const to = { x: from.x + (side === "right" ? leader : -leader), y: from.y };
    return { c, top: [back, right, front, left], side, from, to };
  });
}
var TONE_VAR = {
  plain: "var(--uipack-fg)",
  request: "var(--uipack-token-request)",
  response: "var(--uipack-token-response)",
  change: "var(--uipack-token-change)",
  error: "var(--uipack-token-error)",
  accent: "var(--uipack-accent)"
};
function faces(tone) {
  if (tone === "plain") {
    const side = (ink) => `color-mix(in oklab, var(--uipack-fg) ${ink}%, var(--uipack-surface-raised))`;
    return { top: "var(--uipack-surface)", right: side(6), left: side(16) };
  }
  const wash = (hue) => `color-mix(in srgb, ${TONE_VAR[tone]} ${hue}%, var(--uipack-surface))`;
  return { top: wash(tone === "accent" ? 18 : 10), right: wash(22), left: wash(34) };
}
var pts = (p) => p.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" ");
function Exploded({
  x,
  y,
  w,
  d,
  gap,
  thickness = 12,
  layers,
  labelSide: side0 = "alternate",
  groups = [],
  leader = 96,
  size: size0 = 12
}) {
  const raw = useId().replace(/:/g, "");
  const id = `uipack-ex-${raw}`;
  const size = useFontFloor(size0);
  const subSize = useFontFloor(size0 - 1);
  const groupSize = useFontFloor(size0 + 4);
  const labelSide = groups.length && side0 === "alternate" ? "right" : side0;
  const plates = explodedGeometry({ x, y, w, d, gap, layers, labelSide, leader });
  const last = plates[plates.length - 1];
  const guides = plates.length > 1 ? [1, 2, 3] : [];
  return /* @__PURE__ */ jsxs("g", { className: "uipack-exploded", "data-uipack": "exploded", children: [
    /* @__PURE__ */ jsx("defs", { children: ["dots", "hatch", "grid"].map((t) => /* @__PURE__ */ jsxs(
      "pattern",
      {
        id: `${id}-${t}`,
        width: t === "grid" ? 8 : 6,
        height: t === "grid" ? 8 : 6,
        patternUnits: "userSpaceOnUse",
        children: [
          t === "dots" ? /* @__PURE__ */ jsx("circle", { cx: 3, cy: 3, r: 1, fill: "currentColor" }) : null,
          t === "hatch" ? /* @__PURE__ */ jsx("path", { d: "M-1,7 L7,-1 M-1,1 L1,-1 M5,7 L7,5", stroke: "currentColor", strokeWidth: 1 }) : null,
          t === "grid" ? /* @__PURE__ */ jsx("path", { d: "M8,0 L0,0 L0,8", fill: "none", stroke: "currentColor", strokeWidth: 0.75 }) : null
        ]
      },
      t
    )) }),
    guides.map((k) => /* @__PURE__ */ jsx(
      "line",
      {
        className: "uipack-exploded__guide",
        x1: plates[0].top[k].x,
        y1: plates[0].top[k].y + thickness,
        x2: last.top[k].x,
        y2: last.top[k].y,
        stroke: "currentColor",
        strokeOpacity: 0.35,
        strokeDasharray: "3 4"
      },
      k
    )),
    plates.map((p, i) => ({ p, i, layer: layers[i] })).reverse().map(({ p, i, layer }) => {
      const tone = layer.tone ?? "plain";
      const ink = TONE_VAR[tone];
      const accent = tone === "accent";
      const face = faces(tone);
      const [back, right, front, left] = p.top;
      const down = (q) => ({ x: q.x, y: q.y + thickness });
      const style = {
        "--i": i,
        "--collapse": `${-(i * (gap - thickness))}px`,
        color: ink
      };
      const anchorEnd = p.side === "right" ? "start" : "end";
      const tx = p.to.x + (p.side === "right" ? 8 : -8);
      return /* @__PURE__ */ jsxs("g", { className: "uipack-exploded__layer", "data-tone": tone, style, children: [
        /* @__PURE__ */ jsx(
          "polygon",
          {
            points: pts([left, front, down(front), down(left)]),
            fill: face.left,
            stroke: ink,
            strokeWidth: 1,
            strokeLinejoin: "round"
          }
        ),
        /* @__PURE__ */ jsx(
          "polygon",
          {
            points: pts([front, right, down(right), down(front)]),
            fill: face.right,
            stroke: ink,
            strokeWidth: 1,
            strokeLinejoin: "round"
          }
        ),
        /* @__PURE__ */ jsx(
          "polygon",
          {
            points: pts([back, right, front, left]),
            fill: face.top,
            stroke: ink,
            strokeWidth: accent ? 2 : 1.25,
            strokeLinejoin: "round"
          }
        ),
        layer.texture && layer.texture !== "none" ? /* @__PURE__ */ jsx("polygon", { points: pts([back, right, front, left]), fill: `url(#${id}-${layer.texture})`, opacity: 0.5 }) : null,
        /* @__PURE__ */ jsxs("g", { className: "uipack-exploded__callout", children: [
          /* @__PURE__ */ jsx("circle", { cx: p.from.x, cy: p.from.y, r: 3, fill: ink }),
          /* @__PURE__ */ jsx(
            "line",
            {
              className: "uipack-exploded__leader",
              x1: p.from.x,
              y1: p.from.y,
              x2: p.to.x,
              y2: p.to.y,
              stroke: "var(--uipack-fg)",
              strokeOpacity: 0.55,
              pathLength: 1
            }
          ),
          /* @__PURE__ */ jsx(
            "text",
            {
              x: tx,
              y: p.to.y + size * 0.35,
              textAnchor: anchorEnd,
              fontSize: size,
              fill: accent ? "var(--uipack-accent-ink)" : "var(--uipack-fg)",
              ...labelVoice,
              children: layer.label
            }
          ),
          layer.sub ? /* @__PURE__ */ jsx(
            "text",
            {
              x: tx,
              y: p.to.y + size * 0.35 + subSize + 6,
              textAnchor: anchorEnd,
              fontSize: subSize,
              fill: "var(--uipack-fg)",
              fillOpacity: 0.72,
              children: layer.sub
            }
          ) : null
        ] })
      ] }, i);
    }),
    groups.map((g) => {
      if (!plates[g.from] || !plates[g.to] || g.from > g.to) throw new Error(`Exploded: group "${g.label}" spans no layers`);
      const out = labelSide === "left" ? 1 : -1;
      const corner = labelSide === "left" ? 1 : 3;
      const bx = plates[0].top[corner].x + out * 40;
      const top = plates[g.from].top[corner].y - 8;
      const bottom = plates[g.to].top[corner].y + thickness + 8;
      const lines = g.sub ?? [];
      const step = subSize + 6;
      const first = (top + bottom - lines.length * step) / 2 + groupSize * 0.35;
      const text = { x: bx + out * 20, textAnchor: out < 0 ? "end" : "start" };
      return /* @__PURE__ */ jsxs("g", { className: "uipack-exploded__group", children: [
        /* @__PURE__ */ jsx(
          "path",
          {
            d: `M${bx - out * 12},${top} H${bx} V${bottom} H${bx - out * 12}`,
            fill: "none",
            stroke: "var(--uipack-fg)",
            strokeOpacity: 0.45
          }
        ),
        /* @__PURE__ */ jsx("text", { ...text, y: first, fontSize: groupSize, fontWeight: 600, fill: "var(--uipack-fg)", children: g.label }),
        lines.map((line, i) => /* @__PURE__ */ jsx("text", { ...text, y: first + (i + 1) * step, fontSize: subSize, fill: "var(--uipack-fg)", fillOpacity: 0.72, children: line }, line))
      ] }, g.label);
    })
  ] });
}
export {
  Exploded,
  explodedGeometry
};
