// src/presets/agentLoop.tsx
import { Bus, busStub } from "../Bus.js";
import { Connector } from "../Connector.js";
import { Defs } from "../Defs.js";
import { Group } from "../Group.js";
import { Label } from "../Label.js";
import { Lane } from "../Lane.js";
import { Node } from "../Node.js";
import { Packet } from "../Packet.js";
import { Stack, stackHeight, presetFigure, NARROW_W } from "./shared.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var defaultAgentLoop = {
  figure: {
    number: "Figure 01",
    eyebrow: "Agent loop",
    title: "Tools answer, the boundary decides",
    caption: "The agent plans, calls tools, and drafts. Nothing reaches the user until a deterministic check passes the draft against what the tools recorded.",
    alt: "A user sends a request to an agent, the agent calls three tools and gets results back, then its draft passes through a deterministic boundary before becoming the output."
  },
  user: { label: "User", icon: "user" },
  agent: { label: "Agent", sub: "plan \xB7 call \xB7 draft", icon: "agent" },
  tools: [
    { label: "Search", sub: "tool", icon: "browser" },
    { label: "Database", sub: "tool", icon: "db" },
    { label: "Calculator", sub: "tool", icon: "tool" }
  ],
  boundary: { label: "Deterministic boundary", sub: "facts recorded \u2192 fields checked", icon: "lock" },
  output: { label: "Output", sub: "only what the facts support", icon: "doc" }
};
var ASK = "ask";
var TOOLS = "tools";
var CHECK = "check";
function agentLoopParts(spec = defaultAgentLoop, id) {
  const [lu, la, lt] = spec.laneTitles ?? ["User", "Agent", "Tools"];
  const user = { x: 24, y: 96, w: 176, h: 48 };
  const n = spec.tools.length;
  const tool = { x: 832, w: 176, h: 48, step: 56, y0: 96 };
  const toolY = (i) => tool.y0 + i * tool.step + tool.h / 2;
  const agentBox = { x: 328, y: 64, w: 336, h: Math.max(176, tool.y0 - 64 + n * tool.step - 8 + 16) };
  const busX = 776;
  const trunkY = 152;
  const bus = {
    axis: "v",
    at: busX,
    stubs: [
      ...spec.tools.map((_, i) => ({ at: toolY(i), to: tool.x, arrow: true, flow: TOOLS })),
      { at: trunkY, to: agentBox.x + agentBox.w, flow: TOOLS }
    ]
  };
  const fromAgent = busStub(bus, bus.stubs[n]);
  const ask = [
    [user.x + user.w, 120],
    [agentBox.x, 120]
  ];
  const boundary = { x: 328, y: agentBox.y + agentBox.h + 32, w: 336, h: 56 };
  const output = { x: 328, y: boundary.y + boundary.h + 48, w: 336, h: 48 };
  const cx = agentBox.x + agentBox.w / 2;
  const toBoundary = [
    [cx, agentBox.y + agentBox.h],
    [cx, boundary.y]
  ];
  const toOutput = [
    [cx, boundary.y + boundary.h],
    [cx, output.y]
  ];
  const height = output.y + output.h + 24;
  const wide = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Defs, { id }),
    /* @__PURE__ */ jsx(Lane, { x: user.x, w: user.w, y: 40, title: lu }),
    /* @__PURE__ */ jsx(Lane, { x: agentBox.x, w: agentBox.w, y: 40, title: la }),
    /* @__PURE__ */ jsx(Lane, { x: tool.x, w: tool.w, y: 40, title: lt }),
    /* @__PURE__ */ jsx(
      Node,
      {
        ...user,
        label: spec.user.label,
        sub: spec.user.sub,
        icon: spec.user.icon ?? "user",
        flow: ASK,
        hint: spec.user.hint ?? "Sends the request, reads the output"
      }
    ),
    /* @__PURE__ */ jsxs(Group, { ...agentBox, title: spec.agent.label, flow: [ASK, TOOLS, CHECK], children: [
      /* @__PURE__ */ jsx(
        Node,
        {
          x: agentBox.x + 24,
          y: agentBox.y + 40,
          w: agentBox.w - 48,
          h: 56,
          label: spec.agent.sub ?? "plan \xB7 call \xB7 draft",
          sub: "model",
          icon: spec.agent.icon ?? "agent",
          flow: [ASK, TOOLS]
        }
      ),
      /* @__PURE__ */ jsx(
        Node,
        {
          x: agentBox.x + 24,
          y: agentBox.y + 112,
          w: agentBox.w - 48,
          h: 40,
          label: "Draft",
          sub: "structured output",
          icon: "doc",
          flow: CHECK,
          size: 13,
          subSize: 10
        }
      )
    ] }),
    spec.tools.map((t, i) => /* @__PURE__ */ jsx(
      Node,
      {
        x: tool.x,
        y: tool.y0 + i * tool.step,
        w: tool.w,
        h: tool.h,
        label: t.label,
        hint: t.hint,
        sub: t.sub,
        icon: t.icon ?? "tool",
        flow: TOOLS
      },
      t.label
    )),
    /* @__PURE__ */ jsx(Connector, { points: ask, defs: id, kind: "request", flow: ASK }),
    /* @__PURE__ */ jsx(Packet, { points: ask, kind: "request", dur: 2, flow: ASK }),
    /* @__PURE__ */ jsx(Packet, { points: ask, kind: "response", dur: 2, delay: -1, reverse: true, flow: ASK }),
    /* @__PURE__ */ jsx(Bus, { ...bus, from: Math.min(toolY(0), trunkY), to: Math.max(toolY(n - 1), trunkY), defs: id, kind: "change" }),
    /* @__PURE__ */ jsx(Packet, { points: fromAgent, kind: "change", dur: 1.8, flow: TOOLS }),
    /* @__PURE__ */ jsx(Packet, { points: fromAgent, kind: "response", dur: 1.8, delay: -0.9, reverse: true, flow: TOOLS }),
    spec.tools.map((_, i) => /* @__PURE__ */ jsx(
      Packet,
      {
        points: busStub(bus, bus.stubs[i]),
        kind: i % 2 ? "response" : "change",
        dur: 1.4,
        delay: -i * 0.45,
        reverse: i % 2 === 1,
        r: 4,
        flow: TOOLS
      },
      i
    )),
    /* @__PURE__ */ jsx(Label, { x: (agentBox.x + agentBox.w + busX) / 2, y: trunkY - 10, text: "tool calls", anchor: "middle" }),
    /* @__PURE__ */ jsx(Connector, { points: toBoundary, defs: id, kind: "request", flow: CHECK }),
    /* @__PURE__ */ jsx(Packet, { points: toBoundary, kind: "request", dur: 1.6, flow: CHECK }),
    /* @__PURE__ */ jsx(
      Node,
      {
        ...boundary,
        label: spec.boundary.label,
        sub: spec.boundary.sub,
        icon: spec.boundary.icon ?? "lock",
        accent: true,
        dashed: true,
        flow: CHECK,
        hint: spec.boundary.hint ?? "Code, not a model, decides what passes"
      }
    ),
    /* @__PURE__ */ jsx(Connector, { points: toOutput, defs: id, kind: "accent", flow: CHECK }),
    /* @__PURE__ */ jsx(Packet, { points: toOutput, kind: "accent", dur: 1.6, delay: -0.8, flow: CHECK }),
    /* @__PURE__ */ jsx(Label, { x: cx + 12, y: toOutput[0][1] + 28, text: "verdict", accent: true }),
    /* @__PURE__ */ jsx(
      Node,
      {
        ...output,
        label: spec.output.label,
        hint: spec.output.hint,
        sub: spec.output.sub,
        icon: spec.output.icon ?? "doc",
        flow: CHECK
      }
    )
  ] });
  const steps = [
    { ...spec.user, icon: spec.user.icon ?? "user", flow: ASK },
    { ...spec.agent, icon: spec.agent.icon ?? "agent", flow: ASK },
    {
      label: spec.tools.map((t) => t.label).join(" \xB7 "),
      sub: lt.toLowerCase(),
      icon: "tool",
      kind: "change",
      flow: TOOLS
    },
    { label: "Tool results", sub: "back to the agent", icon: "doc", kind: "response", flow: TOOLS },
    { ...spec.boundary, icon: spec.boundary.icon ?? "lock", accent: true, dashed: true, flow: CHECK },
    { ...spec.output, icon: spec.output.icon ?? "doc", kind: "accent", flow: CHECK }
  ];
  return {
    wide,
    narrow: /* @__PURE__ */ jsx(Stack, { steps, id: `${id}-n` }),
    viewBox: `0 0 1120 ${height}`,
    narrowViewBox: `0 0 ${NARROW_W} ${stackHeight(steps.length)}`,
    legend: [
      { label: "Request", kind: "request" },
      { label: "Tool call", kind: "change" },
      { label: "Tool result", kind: "response" },
      { label: "Verdict", kind: "accent" }
    ]
  };
}
var agentLoop = (spec = defaultAgentLoop, id) => presetFigure(spec, agentLoopParts, id);
export {
  agentLoop,
  agentLoopParts,
  defaultAgentLoop
};
