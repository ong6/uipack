// src/presets/skillLifecycle.tsx
import { Bus, busStub } from "../Bus.js";
import { Chip } from "../Chip.js";
import { Connector } from "../Connector.js";
import { Defs } from "../Defs.js";
import { Label } from "../Label.js";
import { Lane } from "../Lane.js";
import { Node } from "../Node.js";
import { Packet } from "../Packet.js";
import { Stack, stackHeight, presetFigure, NARROW_W } from "./shared.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var defaultSkillLifecycle = {
  figure: {
    number: "Figure 01",
    eyebrow: "Skill lifecycle",
    title: "A skill earns its place, then flows back",
    caption: "A candidate skill is scored against a no-skill baseline before it gets a version. Versions install into every consumer; what breaks in use comes back as feedback to the author.",
    alt: "An author writes a skill, an evaluator scores it against a baseline, a version is cut and installed into three consumer repos, and feedback loops from the consumers back to the author."
  },
  author: { label: "Author", sub: "SKILL.md \xB7 examples", icon: "user" },
  evaluate: { label: "Evaluate", sub: "frozen cases \xB7 scored", icon: "chart", baseline: "no-skill run" },
  version: { label: "Version", sub: "immutable revision", icon: "git" },
  consumers: [
    { label: "Store", sub: "subtree", icon: "git" },
    { label: "Site", sub: "plugin", icon: "browser" },
    { label: "Agent box", sub: "plugin", icon: "robot" }
  ],
  feedback: { label: "Feedback", sub: "what broke in use", icon: "warning" }
};
var FWD = "forward";
var BACK = "feedback";
function skillLifecycleParts(spec = defaultSkillLifecycle, id) {
  const y = 96;
  const author = { x: 24, y, w: 176, h: 48 };
  const evaluate = { x: 264, y: y - 4, w: 192, h: 56 };
  const version = { x: 520, y, w: 176, h: 48 };
  const con = { x: 808, w: 176, h: 48, step: 56, y0: 96 };
  const n = spec.consumers.length;
  const conY = (i) => con.y0 + i * con.step + con.h / 2;
  const busX = 760;
  const cy = y + 24;
  const bus = {
    axis: "v",
    at: busX,
    stubs: [
      ...spec.consumers.map((_, i) => ({ at: conY(i), to: con.x, arrow: true, flow: FWD })),
      { at: cy, to: version.x + version.w, flow: FWD }
    ]
  };
  const a2e = [
    [author.x + author.w, cy],
    [evaluate.x, cy]
  ];
  const e2v = [
    [evaluate.x + evaluate.w, cy],
    [version.x, cy]
  ];
  const trunkEnd = Math.max(conY(n - 1), cy);
  const loopY = trunkEnd + 64;
  const back = [
    [busX, trunkEnd],
    [busX, loopY],
    [author.x + author.w / 2, loopY],
    [author.x + author.w / 2, author.y + author.h]
  ];
  const height = loopY + 40;
  const wide = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Defs, { id }),
    /* @__PURE__ */ jsx(Lane, { x: author.x, w: author.w, y: 40, title: "Author" }),
    /* @__PURE__ */ jsx(Lane, { x: evaluate.x, w: evaluate.w, y: 40, title: "Evaluate" }),
    /* @__PURE__ */ jsx(Lane, { x: version.x, w: version.w, y: 40, title: "Version" }),
    /* @__PURE__ */ jsx(Lane, { x: con.x, w: con.w, y: 40, title: "Consumers" }),
    /* @__PURE__ */ jsx(
      Node,
      {
        ...author,
        label: spec.author.label,
        hint: spec.author.hint,
        sub: spec.author.sub,
        icon: spec.author.icon ?? "user",
        flow: [FWD, BACK]
      }
    ),
    /* @__PURE__ */ jsx(Connector, { points: a2e, defs: id, kind: "request", flow: FWD }),
    /* @__PURE__ */ jsx(Packet, { points: a2e, kind: "request", dur: 1.4, flow: FWD, r: 4 }),
    /* @__PURE__ */ jsx(
      Node,
      {
        ...evaluate,
        label: spec.evaluate.label,
        sub: spec.evaluate.sub,
        icon: spec.evaluate.icon ?? "chart",
        flow: FWD,
        hint: spec.evaluate.hint ?? `Scored against: ${spec.evaluate.baseline}`
      }
    ),
    /* @__PURE__ */ jsx(
      Chip,
      {
        x: evaluate.x,
        y: evaluate.y + evaluate.h + 12,
        w: evaluate.w,
        h: 20,
        label: `baseline \xB7 ${spec.evaluate.baseline}`,
        dashed: true
      }
    ),
    /* @__PURE__ */ jsx(Connector, { points: e2v, defs: id, kind: "accent", flow: FWD }),
    /* @__PURE__ */ jsx(Packet, { points: e2v, kind: "accent", dur: 1.4, delay: -0.7, flow: FWD, r: 4 }),
    /* @__PURE__ */ jsx(Label, { x: (e2v[0][0] + e2v[1][0]) / 2, y: cy - 10, text: "passes", anchor: "middle", accent: true }),
    /* @__PURE__ */ jsx(
      Node,
      {
        ...version,
        label: spec.version.label,
        hint: spec.version.hint,
        sub: spec.version.sub,
        icon: spec.version.icon ?? "git",
        flow: FWD
      }
    ),
    /* @__PURE__ */ jsx(Bus, { ...bus, from: Math.min(conY(0), cy), to: trunkEnd, defs: id }),
    /* @__PURE__ */ jsx(Packet, { points: busStub(bus, bus.stubs[n]), kind: "request", dur: 1.2, flow: FWD, r: 4 }),
    spec.consumers.map((c, i) => /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx(Packet, { points: busStub(bus, bus.stubs[i]), kind: "request", dur: 1.2, delay: -i * 0.4, flow: FWD, r: 4 }),
      /* @__PURE__ */ jsx(
        Node,
        {
          x: con.x,
          y: con.y0 + i * con.step,
          w: con.w,
          h: con.h,
          label: c.label,
          hint: c.hint,
          sub: c.sub,
          icon: c.icon,
          flow: [FWD, BACK]
        }
      )
    ] }, c.label)),
    /* @__PURE__ */ jsx(Label, { x: (version.x + version.w + busX) / 2, y: cy - 10, text: "install", anchor: "middle" }),
    /* @__PURE__ */ jsx(Connector, { points: back, defs: id, kind: "change", flow: BACK, dashed: true }),
    /* @__PURE__ */ jsx(Packet, { points: back, kind: "change", dur: 3.2, flow: BACK }),
    /* @__PURE__ */ jsx(Packet, { points: back, kind: "change", dur: 3.2, delay: -1.6, flow: BACK }),
    /* @__PURE__ */ jsx(
      Label,
      {
        x: (busX + author.x) / 2,
        y: loopY - 10,
        text: `${spec.feedback.label} \xB7 ${spec.feedback.sub ?? ""}`.trim(),
        anchor: "middle"
      }
    )
  ] });
  const steps = [
    { ...spec.author, icon: spec.author.icon ?? "user", flow: FWD },
    {
      ...spec.evaluate,
      sub: `${spec.evaluate.sub ?? ""} \xB7 vs ${spec.evaluate.baseline}`.replace(/^ · /, ""),
      icon: spec.evaluate.icon ?? "chart",
      flow: FWD
    },
    { ...spec.version, icon: spec.version.icon ?? "git", kind: "accent", flow: FWD },
    { label: spec.consumers.map((c) => c.label).join(" \xB7 "), sub: "consumers", icon: "git", flow: FWD },
    { ...spec.feedback, icon: spec.feedback.icon ?? "warning", kind: "change", flow: BACK, dashed: true }
  ];
  return {
    wide,
    narrow: /* @__PURE__ */ jsx(Stack, { steps, id: `${id}-n` }),
    viewBox: `0 0 1120 ${height}`,
    narrowViewBox: `0 0 ${NARROW_W} ${stackHeight(steps.length)}`,
    legend: [
      { label: "Candidate", kind: "request" },
      { label: "Passes baseline", kind: "accent" },
      { label: "Feedback", kind: "change" }
    ]
  };
}
var skillLifecycle = (spec = defaultSkillLifecycle, id) => presetFigure(spec, skillLifecycleParts, id);
export {
  defaultSkillLifecycle,
  skillLifecycle,
  skillLifecycleParts
};
