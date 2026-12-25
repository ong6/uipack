// src/presets/syncLoop.tsx
import { Connector } from "../Connector.js";
import { Defs } from "../Defs.js";
import { Group } from "../Group.js";
import { Label } from "../Label.js";
import { Lane } from "../Lane.js";
import { Node } from "../Node.js";
import { Packet } from "../Packet.js";
import { Stack, stackHeight, presetFigure, NARROW_W } from "./shared.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var defaultSyncLoop = {
  figure: {
    number: "Figure 01",
    eyebrow: "Sync loop",
    title: "Edit where you use it, it flows back",
    caption: "One upstream repo is a subtree inside every consumer. A start hook merges what moved upstream; a stop hook pushes local edits back. A plugin install reads the same repo one way.",
    alt: "An upstream repo on the left holds skills, a catalog and a plugin manifest; three consumer repos on the right each pull at session start and push at session stop, and a plugin marketplace reads the upstream one way."
  },
  upstream: {
    label: "Upstream",
    sub: "acme/handbook",
    items: [
      { label: "skills/", sub: "one folder per skill", icon: "doc" },
      { label: "catalog.yaml", sub: "build fails on drift", icon: "doc" },
      { label: ".claude-plugin/", sub: "marketplace + plugin", icon: "tool" }
    ]
  },
  consumers: [
    { label: "docs-repo", sub: "subtree", icon: "git", hooks: ["SessionStart", "Stop"] },
    { label: "web-app", sub: "subtree", icon: "git", hooks: ["SessionStart", "Stop"] },
    { label: "Plugin marketplace", sub: "read-only", icon: "cloud", plugin: true }
  ],
  pull: "merge at start",
  push: "push at stop"
};
var PULL = "pull";
var PUSH = "push";
function syncLoopParts(spec = defaultSyncLoop, id) {
  const items = spec.upstream.items;
  const n = spec.consumers.length;
  const con = { x: 720, w: 336, h: 64, step: 88, y0: 72 };
  const up = { x: 24, y: 64, w: 320, h: Math.max(48 + items.length * 64 + 8, con.y0 + n * con.step - 64 - 8) };
  const conY = (i) => con.y0 + i * con.step + con.h / 2;
  const height = Math.max(up.y + up.h, con.y0 + n * con.step - 24) + 32;
  const wide = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Defs, { id }),
    /* @__PURE__ */ jsx(Lane, { x: up.x, w: up.w, y: 40, title: "Upstream" }),
    /* @__PURE__ */ jsx(Lane, { x: con.x, w: con.w, y: 40, title: "Consumers" }),
    /* @__PURE__ */ jsx(Group, { ...up, title: spec.upstream.label, flow: [PULL, PUSH], children: items.map((it, i) => /* @__PURE__ */ jsx(
      Node,
      {
        x: up.x + 16,
        y: up.y + 40 + i * 64,
        w: up.w - 32,
        h: 48,
        label: it.label,
        hint: it.hint,
        sub: it.sub,
        icon: it.icon,
        align: "left",
        flow: [PULL, PUSH],
        size: 13,
        subSize: 10
      },
      it.label
    )) }),
    spec.consumers.map((c, i) => {
      const cy = conY(i);
      const pull = [
        [up.x + up.w, cy - 8],
        [con.x, cy - 8]
      ];
      const push = [
        [con.x, cy + 8],
        [up.x + up.w, cy + 8]
      ];
      const single = [
        [up.x + up.w, cy],
        [con.x, cy]
      ];
      return /* @__PURE__ */ jsxs("g", { children: [
        c.plugin ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(Connector, { points: single, defs: id, kind: "request", dashed: true, flow: PULL }),
          /* @__PURE__ */ jsx(Packet, { points: single, kind: "request", dur: 2.6, delay: -i * 0.5, flow: PULL, r: 4 })
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(Connector, { points: pull, defs: id, kind: "request", flow: PULL }),
          /* @__PURE__ */ jsx(Packet, { points: pull, kind: "request", dur: 2.4, delay: -i * 0.6, flow: PULL, r: 4 }),
          /* @__PURE__ */ jsx(Connector, { points: push, defs: id, kind: "change", flow: PUSH }),
          /* @__PURE__ */ jsx(Packet, { points: push, kind: "change", dur: 2.4, delay: -i * 0.6 - 1.2, flow: PUSH, r: 4 })
        ] }),
        /* @__PURE__ */ jsx(
          Node,
          {
            x: con.x,
            y: con.y0 + i * con.step,
            w: con.w,
            h: con.h,
            label: c.label,
            hint: c.hint,
            sub: c.hooks ? `${c.sub ?? ""} \xB7 ${c.hooks[0]} \u2192 ${c.hooks[1]}`.replace(/^ · /, "") : c.sub,
            icon: c.icon,
            align: "left",
            flow: c.plugin ? PULL : [PULL, PUSH]
          }
        )
      ] }, c.label);
    }),
    /* @__PURE__ */ jsx(Label, { x: (up.x + up.w + con.x) / 2, y: conY(0) - 16, text: spec.pull ?? "pull", anchor: "middle" }),
    /* @__PURE__ */ jsx(Label, { x: (up.x + up.w + con.x) / 2, y: conY(0) + 28, text: spec.push ?? "push", anchor: "middle" })
  ] });
  const steps = [
    {
      label: spec.upstream.label,
      sub: spec.upstream.sub ?? items.map((i) => i.label).join(" \xB7 "),
      icon: "git",
      flow: [PULL, PUSH].join(" ")
    },
    ...spec.consumers.map((c) => ({
      label: c.label,
      sub: c.plugin ? "reads one way" : (spec.pull ?? "pull") + " \xB7 " + (spec.push ?? "push"),
      icon: c.icon ?? "git",
      flow: c.plugin ? PULL : [PULL, PUSH].join(" "),
      kind: c.plugin ? "request" : "change",
      dashed: c.plugin
    }))
  ];
  return {
    wide,
    narrow: /* @__PURE__ */ jsx(Stack, { steps, id: `${id}-n` }),
    viewBox: `0 0 1120 ${height}`,
    narrowViewBox: `0 0 ${NARROW_W} ${stackHeight(steps.length)}`,
    legend: [
      { label: spec.pull ?? "Pull", kind: "request" },
      { label: spec.push ?? "Push", kind: "change" }
    ]
  };
}
var syncLoop = (spec = defaultSyncLoop, id) => presetFigure(spec, syncLoopParts, id);
export {
  defaultSyncLoop,
  syncLoop,
  syncLoopParts
};
