// src/presets/pipeline.tsx
import { Chip } from "../Chip.js";
import { Connector } from "../Connector.js";
import { Defs } from "../Defs.js";
import { Group } from "../Group.js";
import { Lane } from "../Lane.js";
import { Node } from "../Node.js";
import { Packet } from "../Packet.js";
import { Stack, stackHeight, presetFigure, nodeWidthFor, NARROW_W } from "./shared.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var defaultPipeline = {
  figure: {
    number: "Figure 01",
    eyebrow: "Pipeline",
    title: "Fast in front, slow behind a queue",
    caption: "Validation and enrichment run inline. Embedding is slow and bursty, so it sits behind a queue; the writer drains at its own pace.",
    alt: "Five stages in a line: receive, validate, enrich, then a queue with three slots, then embed and write."
  },
  stages: [
    { label: "Receive", sub: "HTTP \xB7 2 ms", icon: "gateway" },
    { label: "Validate", sub: "schema \xB7 1 ms", icon: "lock" },
    { label: "Enrich", sub: "lookups \xB7 8 ms", icon: "service" },
    { label: "Embed", sub: "model \xB7 120 ms", icon: "model" },
    { label: "Write", sub: "batched", icon: "db" }
  ],
  queue: { label: "Queue", sub: "at-least-once", icon: "queue", after: 2, depth: 3 }
};
var FLOW = "job";
function pipelineParts(spec = defaultPipeline, id) {
  const w = nodeWidthFor([...spec.stages, ...spec.queue ? [spec.queue] : []], { min: 136, size: 13, subSize: 10 });
  const stage = { w, h: 48, step: w + 40, y: 96 };
  const cy = stage.y + stage.h / 2;
  const slots = [];
  spec.stages.forEach((_, i) => {
    slots.push("stage");
    if (spec.queue && spec.queue.after === i) slots.push("queue");
  });
  const x = (slot) => 24 + slot * stage.step;
  const width = 24 + slots.length * stage.step - (stage.step - stage.w) + 24;
  let si = 0;
  const nodes = slots.map((kind, slot) => {
    const into = [
      [x(slot - 1) + stage.w, cy],
      [x(slot), cy]
    ];
    const edge = slot > 0 ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(
        Connector,
        {
          points: into,
          defs: id,
          kind: kind === "queue" || slots[slot - 1] === "queue" ? "change" : "request",
          flow: FLOW
        }
      ),
      /* @__PURE__ */ jsx(
        Packet,
        {
          points: into,
          kind: kind === "queue" || slots[slot - 1] === "queue" ? "change" : "request",
          dur: 1.2,
          delay: -slot * 0.35,
          flow: FLOW,
          r: 4
        }
      )
    ] }) : null;
    if (kind === "queue") {
      const q = spec.queue;
      const depth = q.depth ?? 3;
      const cw = (stage.w - 16 - (depth - 1) * 6) / depth;
      return /* @__PURE__ */ jsxs("g", { children: [
        edge,
        /* @__PURE__ */ jsx(Group, { x: x(slot), y: stage.y - 16, w: stage.w, h: stage.h + 32, title: q.label, flow: FLOW, accent: true, children: Array.from({ length: depth }).map((_, k) => /* @__PURE__ */ jsx(
          Chip,
          {
            x: x(slot) + 8 + k * (cw + 6),
            y: stage.y + 24,
            w: cw,
            h: 18,
            label: k < depth - 1 ? String(k + 1) : "",
            kind: k < depth - 1 ? "change" : void 0,
            dashed: k === depth - 1,
            flow: FLOW
          },
          k
        )) })
      ] }, "queue");
    }
    const s = spec.stages[si++];
    return /* @__PURE__ */ jsxs("g", { children: [
      edge,
      /* @__PURE__ */ jsx(
        Node,
        {
          x: x(slot),
          y: stage.y,
          w: stage.w,
          h: stage.h,
          label: s.label,
          hint: s.hint,
          sub: s.sub,
          icon: s.icon,
          flow: FLOW,
          size: 13,
          subSize: 10
        }
      )
    ] }, s.label);
  });
  const wide = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Defs, { id }),
    /* @__PURE__ */ jsx(Lane, { x: 24, w: width - 48, y: 40, title: spec.laneTitle ?? "Stages, left to right" }),
    nodes
  ] });
  const steps = [
    ...spec.stages.slice(0, (spec.queue?.after ?? spec.stages.length - 1) + 1).map((s) => ({ ...s, flow: FLOW })),
    ...spec.queue ? [
      {
        label: spec.queue.label,
        sub: spec.queue.sub,
        icon: spec.queue.icon ?? "queue",
        kind: "change",
        accent: true,
        flow: FLOW
      }
    ] : [],
    ...spec.stages.slice((spec.queue?.after ?? spec.stages.length - 1) + 1).map((s) => ({ ...s, kind: "change", flow: FLOW }))
  ];
  return {
    wide,
    narrow: /* @__PURE__ */ jsx(Stack, { steps, id: `${id}-n` }),
    viewBox: `0 0 ${Math.max(width, 640)} ${stage.y + stage.h + 48}`,
    narrowViewBox: `0 0 ${NARROW_W} ${stackHeight(steps.length)}`,
    legend: spec.legend === false ? [] : spec.legend ?? (spec.queue ? [
      { label: "Inline", kind: "request" },
      { label: "Queued", kind: "change" }
    ] : [])
  };
}
var pipeline = (spec = defaultPipeline, id) => presetFigure(spec, pipelineParts, id);
export {
  defaultPipeline,
  pipeline,
  pipelineParts
};
