// src/presets/beforeAfter.tsx
import { Connector } from "../Connector.js";
import { Defs } from "../Defs.js";
import { Group } from "../Group.js";
import { Node } from "../Node.js";
import { Packet } from "../Packet.js";
import { Stack, stackHeight, presetFigure, nodeWidthFor, NARROW_W } from "./shared.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var defaultBeforeAfter = {
  figure: {
    number: "Figure 01",
    eyebrow: "Before and after",
    title: "One check between the model and the reader",
    caption: "Before, the model's draft went straight to the customer. After, a deterministic check reads the recorded facts and raises on the first unsupported claim.",
    alt: "Two stacked panels. Before: tools, model, draft, customer in a line. After: the same line with a deterministic check inserted between the draft and the customer, highlighted."
  },
  before: {
    title: "Before",
    stages: [
      { label: "Tools", sub: "results", icon: "tool" },
      { label: "Model", sub: "drafts prose", icon: "model" },
      { label: "Draft", sub: "trusted as-is", icon: "doc" },
      { label: "Customer", sub: "reads it", icon: "user" }
    ]
  },
  after: {
    title: "After",
    stages: [
      { label: "Tools", sub: "facts recorded", icon: "tool" },
      { label: "Model", sub: "fills fields", icon: "model" },
      { label: "Check", sub: "facts vs fields", icon: "lock" },
      { label: "Customer", sub: "reads what passed", icon: "user" }
    ],
    changed: [2]
  }
};
function beforeAfterParts(spec = defaultBeforeAfter, id) {
  const sw = nodeWidthFor([...spec.before.stages, ...spec.after.stages], { min: 136, size: 13, subSize: 10 });
  const stage = { w: sw, h: 48, step: sw + 40 };
  const panelH = 120;
  const panel = (p, y, flow, pid) => {
    const n = p.stages.length;
    const w = 48 + n * stage.step - (stage.step - stage.w) + 48;
    const x0 = 24;
    const sy = y + 48;
    const cy = sy + stage.h / 2;
    const changed2 = new Set(p.changed ?? []);
    return /* @__PURE__ */ jsx(Group, { x: x0, y, w, h: panelH, title: p.title, variant: "dashed", flow, accent: changed2.size > 0, children: p.stages.map((s, i) => {
      const x = x0 + 24 + i * stage.step;
      const into = [
        [x - stage.step + stage.w, cy],
        [x, cy]
      ];
      const hot = changed2.has(i);
      return /* @__PURE__ */ jsxs("g", { children: [
        i > 0 ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(Connector, { points: into, defs: id, kind: hot ? "accent" : "request", flow }),
          /* @__PURE__ */ jsx(
            Packet,
            {
              points: into,
              kind: hot ? "accent" : "request",
              dur: 1.2,
              delay: -i * 0.4,
              flow,
              r: 4,
              id: `${pid}-p${i}`
            }
          )
        ] }) : null,
        /* @__PURE__ */ jsx(
          Node,
          {
            x,
            y: sy,
            w: stage.w,
            h: stage.h,
            label: s.label,
            hint: s.hint,
            sub: s.sub,
            icon: s.icon,
            accent: hot,
            flow,
            size: 13,
            subSize: 10
          }
        )
      ] }, s.label + i);
    }) });
  };
  const afterY = 24 + panelH + 32;
  const height = afterY + panelH + 24;
  const panelW = (p) => 48 + p.stages.length * stage.step - (stage.step - stage.w) + 48;
  const width = Math.max(panelW(spec.before), panelW(spec.after)) + 48;
  const wide = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Defs, { id }),
    panel(spec.before, 24, "before", `${id}-b`),
    panel(spec.after, afterY, "after", `${id}-a`)
  ] });
  const changed = new Set(spec.after.changed ?? []);
  const steps = [
    ...spec.before.stages.map((s, i) => ({ ...s, sub: i === 0 ? spec.before.title.toLowerCase() : s.sub, flow: "before" })),
    ...spec.after.stages.map((s, i) => ({
      ...s,
      sub: i === 0 ? spec.after.title.toLowerCase() : s.sub,
      flow: "after",
      accent: changed.has(i),
      kind: changed.has(i) ? "accent" : i === 0 ? "neutral" : "request"
    }))
  ];
  return {
    wide,
    narrow: /* @__PURE__ */ jsx(Stack, { steps, id: `${id}-n` }),
    viewBox: `0 0 ${Math.max(width, 640)} ${height}`,
    narrowViewBox: `0 0 ${NARROW_W} ${stackHeight(steps.length)}`,
    legend: [
      { label: "Unchanged", kind: "request" },
      { label: "Changed", kind: "accent" }
    ]
  };
}
var beforeAfter = (spec = defaultBeforeAfter, id) => presetFigure(spec, beforeAfterParts, id);
export {
  beforeAfter,
  beforeAfterParts,
  defaultBeforeAfter
};
