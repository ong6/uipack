"use client";
// src/Sequence.tsx
import { Badge } from "./Badge.js";
import { Connector } from "./Connector.js";
import { Cross } from "./Cross.js";
import { useFigureHover, hoverAttrs } from "./hover.js";
import { Label } from "./Label.js";
import { labelVoice } from "./label-voice.js";
import { Packet } from "./Packet.js";
import { useFontFloor } from "./scale.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Lifeline({ x, y1, y2 }) {
  return /* @__PURE__ */ jsx(
    "line",
    {
      "data-uipack": "lifeline",
      x1: x,
      y1,
      x2: x,
      y2,
      stroke: "currentColor",
      strokeOpacity: 0.3,
      strokeWidth: 1,
      strokeDasharray: "3 5"
    }
  );
}
function Activation({ x, y1, y2, accent, flow }) {
  const hover = useFigureHover();
  const tone = accent ? "var(--uipack-accent)" : "currentColor";
  return /* @__PURE__ */ jsx(
    "rect",
    {
      "data-uipack": "activation",
      ...hoverAttrs(flow, void 0, hover),
      x: x - 6,
      y: y1,
      width: 12,
      height: y2 - y1,
      rx: 2,
      fill: tone,
      fillOpacity: 0.14,
      stroke: tone,
      strokeOpacity: 0.6,
      strokeWidth: 1
    }
  );
}
function Ride({
  points,
  kind,
  packet,
  flow,
  dur
}) {
  if (!packet) return null;
  const t = packet === true ? {} : packet;
  return /* @__PURE__ */ jsx(Packet, { points, kind, dur: t.dur ?? dur, delay: t.delay ?? 0, r: 4, flow });
}
function Message({ id, from, to, y, n, label, kind, dashed, accent, labelSize = 12, labelX, packet, flow }) {
  const dir = to > from ? 1 : -1;
  const points = [
    [from + dir * 14, y],
    [to - dir * 8, y]
  ];
  const tone = kind ?? (accent ? "accent" : void 0);
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "message", children: [
    /* @__PURE__ */ jsx(Connector, { points, defs: id, kind: tone, dashed, flow }),
    tone ? /* @__PURE__ */ jsx(Ride, { points, kind: tone, packet, flow, dur: 1.8 }) : null,
    /* @__PURE__ */ jsx(Label, { x: labelX ?? (from + to) / 2, y: y - 10, text: label, anchor: "middle", size: labelSize, accent: !!accent }),
    n != null ? /* @__PURE__ */ jsx(Badge, { cx: from, cy: y, text: String(n), r: 10, size: 11, accent: !!accent }) : null
  ] });
}
function Lost({ id, from, to, y, n, label, labelSize = 12, labelX, flow }) {
  const dir = to > from ? 1 : -1;
  const end = to - dir * 16;
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "lost", children: [
    /* @__PURE__ */ jsx(
      Connector,
      {
        points: [
          [from + dir * 14, y],
          [end, y]
        ],
        defs: id,
        arrow: false,
        dashed: true,
        flow
      }
    ),
    /* @__PURE__ */ jsx(Cross, { x: end, y }),
    /* @__PURE__ */ jsx(Label, { x: labelX ?? (from + to) / 2, y: y - 10, text: label, anchor: "middle", size: labelSize }),
    n != null ? /* @__PURE__ */ jsx(Badge, { cx: from, cy: y, text: String(n), r: 10, size: 11 }) : null
  ] });
}
function SelfLoop({ id, x, y, h = 36, side = "left", w = 44, n, kind, packet, flow }) {
  const dx = side === "left" ? -w : w;
  const off = side === "left" ? -8 : 8;
  const points = [
    [x + off, y],
    [x + dx, y],
    [x + dx, y + h],
    [x + off, y + h]
  ];
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "self-loop", children: [
    /* @__PURE__ */ jsx(Connector, { points, defs: id, kind, dashed: true, flow }),
    kind ? /* @__PURE__ */ jsx(Ride, { points, kind, packet, flow, dur: 2 }) : null,
    n != null ? /* @__PURE__ */ jsx(Badge, { cx: x, cy: y, text: String(n), r: 10, size: 11 }) : null
  ] });
}
function Note({ x, y, w, h, title, lines = [], accent }) {
  const titleSize = useFontFloor(12);
  const lineSize = useFontFloor(11);
  const stroke = accent ? "var(--uipack-accent)" : "currentColor";
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "note", children: [
    /* @__PURE__ */ jsx(
      "rect",
      {
        x,
        y,
        width: w,
        height: h,
        rx: 4,
        fill: "var(--uipack-surface)",
        stroke,
        strokeOpacity: accent ? 0.9 : 0.6,
        strokeWidth: 1.25,
        strokeDasharray: "4 4"
      }
    ),
    /* @__PURE__ */ jsx(
      "text",
      {
        x: x + 12,
        y: y + 20,
        fontSize: titleSize,
        fill: accent ? "var(--uipack-accent-ink)" : "currentColor",
        ...labelVoice,
        children: title
      }
    ),
    lines.map((t, i) => /* @__PURE__ */ jsx(
      "text",
      {
        x: x + 12,
        y: y + 38 + i * (lineSize + 6),
        fontFamily: "var(--uipack-mono)",
        fontSize: lineSize,
        fill: "currentColor",
        fillOpacity: 0.8,
        children: t
      },
      `${i}-${t}`
    ))
  ] });
}
export {
  Activation,
  Lifeline,
  Lost,
  Message,
  Note,
  SelfLoop
};
