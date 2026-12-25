// src/presets/ragPipeline.tsx
import { Bus, busStub } from "../Bus.js";
import { Connector } from "../Connector.js";
import { Defs } from "../Defs.js";
import { Label } from "../Label.js";
import { Lane } from "../Lane.js";
import { Node } from "../Node.js";
import { Packet } from "../Packet.js";
import { Stack, stackHeight, presetFigure, NARROW_W } from "./shared.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var defaultRagPipeline = {
  figure: {
    number: "Figure 01",
    eyebrow: "RAG pipeline",
    title: "Two lanes, one index",
    caption: "Ingest chunks and embeds documents into the index on its own schedule. A query retrieves from the same index, reranks, and generates. The lanes never block each other.",
    alt: "Three document sources feed an ingest lane of chunk, embed and upsert stages into a vector index; below, a user query passes through retrieve, rerank and generate stages, with retrieve reading the index, and ends in an answer."
  },
  sources: [
    { label: "Docs", icon: "doc" },
    { label: "Tickets", icon: "queue" },
    { label: "Wiki", icon: "browser" }
  ],
  ingest: [
    { label: "Chunk", sub: "800 tokens \xB7 overlap" },
    { label: "Embed", sub: "batch \xB7 model", icon: "model" },
    { label: "Upsert", sub: "id \xB7 hash \xB7 version" }
  ],
  index: { label: "Vector index", sub: "HNSW \xB7 metadata", icon: "db" },
  query: { label: "Query", icon: "user" },
  stages: [
    { label: "Retrieve", sub: "top-k \xB7 filters" },
    { label: "Rerank", sub: "cross-encoder", icon: "model" },
    { label: "Generate", sub: "cited answer", icon: "agent" }
  ],
  answer: { label: "Answer", sub: "with citations", icon: "doc" }
};
var INGEST = "ingest";
var QUERY = "query";
function ragPipelineParts(spec = defaultRagPipeline, id) {
  const src = { x: 24, w: 160, h: 48, step: 56, y0: 80 };
  const srcY = (i) => src.y0 + i * src.step + src.h / 2;
  const stage = { w: 136, h: 48, step: 176, x0: 248 };
  const ingestY = 80;
  const iy = ingestY + stage.h / 2;
  const index = { x: 944, y: 136, w: 152, h: 64 };
  const queryY = 272;
  const qy = queryY + stage.h / 2;
  const answer = { x: 944, y: queryY, w: 152, h: 48 };
  const busX = 216;
  const bus = {
    axis: "v",
    at: busX,
    stubs: [
      ...spec.sources.map((_, i) => ({ at: srcY(i), to: src.x + src.w, flow: INGEST })),
      { at: iy, to: stage.x0, arrow: true, flow: INGEST }
    ]
  };
  const sx = (i) => stage.x0 + i * stage.step;
  const ingestLast = sx(spec.ingest.length - 1) + stage.w;
  const toIndex = [
    [ingestLast, iy],
    [index.x + index.w / 2, iy],
    [index.x + index.w / 2, index.y]
  ];
  const retrieveX = sx(0) + stage.w / 2;
  const read = [
    [retrieveX, queryY],
    [retrieveX, index.y + index.h / 2 + 16],
    [index.x, index.y + index.h / 2 + 16]
  ];
  const queryIn = [
    [src.x + src.w, qy],
    [sx(0), qy]
  ];
  const toAnswer = [
    [sx(spec.stages.length - 1) + stage.w, qy],
    [answer.x, qy]
  ];
  const height = queryY + stage.h + 32;
  const chain = (items, y, kind, flow) => items.slice(1).map((_, i) => {
    const p = [
      [sx(i) + stage.w, y],
      [sx(i + 1), y]
    ];
    return /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx(Connector, { points: p, defs: id, kind, flow }),
      /* @__PURE__ */ jsx(Packet, { points: p, kind, dur: 1.2, delay: -i * 0.4, r: 4, flow })
    ] }, i);
  });
  const wide = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Defs, { id }),
    /* @__PURE__ */ jsx(Lane, { x: src.x, w: src.w, y: 40, title: "Sources" }),
    /* @__PURE__ */ jsx(Lane, { x: stage.x0, w: ingestLast - stage.x0, y: 40, title: "Ingest" }),
    /* @__PURE__ */ jsx(Lane, { x: index.x, w: index.w, y: 40, title: "Index" }),
    /* @__PURE__ */ jsx(Lane, { x: stage.x0, w: sx(spec.stages.length - 1) + stage.w - stage.x0, y: 248, title: "Query" }),
    spec.sources.map((s, i) => /* @__PURE__ */ jsx(
      Node,
      {
        x: src.x,
        y: src.y0 + i * src.step,
        w: src.w,
        h: src.h,
        label: s.label,
        hint: s.hint,
        icon: s.icon ?? "doc",
        flow: INGEST,
        size: 13
      },
      s.label
    )),
    /* @__PURE__ */ jsx(Bus, { ...bus, from: Math.min(srcY(0), iy), to: Math.max(srcY(spec.sources.length - 1), iy), defs: id, kind: "change" }),
    spec.sources.map((_, i) => /* @__PURE__ */ jsx(
      Packet,
      {
        points: busStub(bus, bus.stubs[i]),
        kind: "change",
        dur: 1.4,
        delay: -i * 0.5,
        reverse: true,
        r: 4,
        flow: INGEST
      },
      i
    )),
    /* @__PURE__ */ jsx(Packet, { points: busStub(bus, bus.stubs[spec.sources.length]), kind: "change", dur: 1.2, flow: INGEST, r: 4 }),
    spec.ingest.map((s, i) => /* @__PURE__ */ jsx(
      Node,
      {
        x: sx(i),
        y: ingestY,
        w: stage.w,
        h: stage.h,
        label: s.label,
        hint: s.hint,
        sub: s.sub,
        icon: s.icon,
        flow: INGEST,
        size: 13,
        subSize: 10
      },
      s.label
    )),
    chain(spec.ingest, iy, "change", INGEST),
    /* @__PURE__ */ jsx(Connector, { points: toIndex, defs: id, kind: "change", flow: INGEST }),
    /* @__PURE__ */ jsx(Packet, { points: toIndex, kind: "change", dur: 2, flow: INGEST }),
    /* @__PURE__ */ jsx(
      Node,
      {
        ...index,
        label: spec.index.label,
        sub: spec.index.sub,
        icon: spec.index.icon ?? "db",
        flow: [INGEST, QUERY],
        hint: spec.index.hint ?? "Shared by both lanes"
      }
    ),
    /* @__PURE__ */ jsx(
      Node,
      {
        x: src.x,
        y: queryY,
        w: src.w,
        h: stage.h,
        label: spec.query.label,
        hint: spec.query.hint,
        icon: spec.query.icon ?? "user",
        flow: QUERY,
        size: 13
      }
    ),
    /* @__PURE__ */ jsx(Connector, { points: queryIn, defs: id, kind: "request", flow: QUERY }),
    /* @__PURE__ */ jsx(Packet, { points: queryIn, kind: "request", dur: 1.2, flow: QUERY, r: 4 }),
    spec.stages.map((s, i) => /* @__PURE__ */ jsx(
      Node,
      {
        x: sx(i),
        y: queryY,
        w: stage.w,
        h: stage.h,
        label: s.label,
        hint: s.hint,
        sub: s.sub,
        icon: s.icon,
        flow: QUERY,
        size: 13,
        subSize: 10
      },
      s.label
    )),
    chain(spec.stages, qy, "request", QUERY),
    /* @__PURE__ */ jsx(Connector, { points: read, defs: id, kind: "request", flow: QUERY }),
    /* @__PURE__ */ jsx(Packet, { points: read, kind: "request", dur: 1.8, flow: QUERY, r: 4 }),
    /* @__PURE__ */ jsx(Packet, { points: read, kind: "response", dur: 1.8, delay: -0.9, reverse: true, flow: QUERY, r: 4 }),
    /* @__PURE__ */ jsx(Label, { x: (retrieveX + index.x) / 2, y: index.y + index.h / 2 + 6, text: "top-k", anchor: "middle" }),
    /* @__PURE__ */ jsx(Connector, { points: toAnswer, defs: id, kind: "response", flow: QUERY }),
    /* @__PURE__ */ jsx(Packet, { points: toAnswer, kind: "response", dur: 1.4, flow: QUERY, r: 4 }),
    /* @__PURE__ */ jsx(
      Node,
      {
        ...answer,
        label: spec.answer.label,
        hint: spec.answer.hint,
        sub: spec.answer.sub,
        icon: spec.answer.icon ?? "doc",
        flow: QUERY,
        size: 13,
        subSize: 10
      }
    )
  ] });
  const steps = [
    { label: spec.sources.map((s) => s.label).join(" \xB7 "), sub: "sources", icon: "doc", flow: INGEST },
    ...spec.ingest.map((s) => ({ ...s, kind: "change", flow: INGEST })),
    { ...spec.index, icon: spec.index.icon ?? "db", kind: "change", flow: [INGEST, QUERY].join(" ") },
    { ...spec.query, icon: spec.query.icon ?? "user", kind: "request", flow: QUERY },
    ...spec.stages.map((s) => ({ ...s, kind: "request", flow: QUERY })),
    { ...spec.answer, icon: spec.answer.icon ?? "doc", kind: "response", flow: QUERY }
  ];
  return {
    wide,
    narrow: /* @__PURE__ */ jsx(Stack, { steps, id: `${id}-n` }),
    viewBox: `0 0 1120 ${height}`,
    narrowViewBox: `0 0 ${NARROW_W} ${stackHeight(steps.length)}`,
    legend: [
      { label: "Write", kind: "change" },
      { label: "Query", kind: "request" },
      { label: "Result", kind: "response" }
    ]
  };
}
var ragPipeline = (spec = defaultRagPipeline, id) => presetFigure(spec, ragPipelineParts, id);
export {
  defaultRagPipeline,
  ragPipeline,
  ragPipelineParts
};
