// src/presets/shared.tsx
import { useId } from "react";
import { Connector } from "../Connector.js";
import { Defs } from "../Defs.js";
import { Figure } from "../Figure.js";
import { Node } from "../Node.js";
import { Packet } from "../Packet.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var clean = (s) => s.replace(/:/g, "");
function PresetFigure({ spec, parts, id }) {
  const auto = useId();
  const fid = id ?? `p${clean(auto)}`;
  return toFigure(spec.figure, parts(spec, fid), fid);
}
function presetFigure(spec, parts, id) {
  return /* @__PURE__ */ jsx(PresetFigure, { spec, parts, id });
}
function toFigure(meta, parts, id) {
  return /* @__PURE__ */ jsx(
    Figure,
    {
      id,
      number: meta.number,
      eyebrow: meta.eyebrow,
      title: meta.title,
      caption: meta.caption,
      headingLevel: meta.headingLevel,
      legend: parts.legend,
      viewBox: parts.viewBox,
      narrow: parts.narrow,
      narrowViewBox: parts.narrowViewBox,
      alt: meta.alt,
      static: meta.static,
      chrome: meta.chrome,
      children: parts.wide
    }
  );
}
function fits(px, size, mono = false) {
  return Math.max(3, Math.floor(px / (size * (mono ? 0.62 : 0.55))));
}
var textPx = (text, size, mono = false) => text.length * size * (mono ? 0.62 : 0.55);
function nodeWidthFor(items, { min, size = 14, subSize = 11 }) {
  const need = Math.max(
    0,
    ...items.map((s) => (s.icon ? 26 : 0) + Math.max(textPx(s.label, size), s.sub ? textPx(s.sub, subSize, true) : 0) + 28)
  );
  return Math.max(min, Math.ceil(need / 8) * 8);
}
function fit(text, px, size, mono = false) {
  const n = fits(px, size, mono);
  if (text.length <= n) return { text };
  return { text: text.slice(0, Math.max(1, n - 1)).trimEnd() + "\u2026", hint: text };
}
function rows(items, per = 3) {
  const out = [];
  for (let i = 0; i < items.length; i += per) out.push(items.slice(i, i + per));
  return out;
}
var NARROW_W = 360;
var SX = 16;
var SW = 328;
var SH = 48;
var GAP = 40;
var TIGHT = 8;
var STACK_TEXT_W = SW - 14 - 26 - 12;
function stackHeight(n, y0 = 24) {
  return y0 + n * SH + (n - 1) * GAP + 24;
}
function stackLayout(steps, y0 = 24) {
  const ys = [];
  let y = y0;
  steps.forEach((s, i) => {
    if (i > 0) y += SH + (s.link === false ? TIGHT : GAP);
    ys.push(y);
  });
  return { ys, height: (ys[ys.length - 1] ?? y0) + SH + 24 };
}
function stackHeightFor(steps, y0 = 24) {
  return stackLayout(steps, y0).height;
}
function Stack({ steps, id, y0 = 24 }) {
  const { ys } = stackLayout(steps, y0);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Defs, { id }),
    steps.map((s, i) => {
      const y = ys[i];
      const into = [
        [SX + SW / 2, y - GAP],
        [SX + SW / 2, y]
      ];
      const kind = s.kind ?? "request";
      return /* @__PURE__ */ jsxs("g", { children: [
        i > 0 && s.link !== false ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(
            Connector,
            {
              points: into,
              defs: id,
              kind: kind === "neutral" ? void 0 : kind,
              flow: s.flow
            }
          ),
          /* @__PURE__ */ jsx(Packet, { points: into, kind, dur: 1.4, delay: -i * 0.35, reverse: s.back, flow: s.flow, r: 4 })
        ] }) : null,
        /* @__PURE__ */ jsx(
          Node,
          {
            x: SX,
            y,
            w: SW,
            h: SH,
            label: s.label,
            sub: s.sub,
            icon: s.icon,
            hint: s.hint,
            size: 13,
            subSize: 10,
            flow: s.flow,
            accent: s.accent,
            dashed: s.dashed
          }
        )
      ] }, i);
    })
  ] });
}
var centreY = (y, h) => y + h / 2;
export {
  NARROW_W,
  PresetFigure,
  STACK_TEXT_W,
  Stack,
  centreY,
  fit,
  fits,
  nodeWidthFor,
  presetFigure,
  rows,
  stackHeight,
  stackHeightFor,
  stackLayout,
  textPx,
  toFigure
};
