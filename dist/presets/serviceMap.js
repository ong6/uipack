// src/presets/serviceMap.tsx
import { Bus, busStub } from "../Bus.js";
import { Connector } from "../Connector.js";
import { Defs } from "../Defs.js";
import { Group } from "../Group.js";
import { Lane } from "../Lane.js";
import { Node } from "../Node.js";
import { Packet } from "../Packet.js";
import { route } from "../geometry.js";
import {
  Stack,
  stackHeightFor,
  presetFigure,
  fit,
  rows as chunk,
  NARROW_W,
  STACK_TEXT_W
} from "./shared.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var defaultServiceMap = {
  figure: {
    number: "Figure 01",
    eyebrow: "Service map",
    title: "One gateway in front of every store",
    caption: "Clients call one platform; the platform owns auth, routing and caching, and is the only thing that talks to storage. Changes stream out to the warehouse.",
    alt: "Four clients on the left call a gateway platform in the middle, which reads and writes three stores on the right; a change stream under the platform feeds a warehouse and search."
  },
  clients: [
    { label: "Web app", icon: "client" },
    { label: "Mobile", icon: "client" },
    { label: "CLI", icon: "service" },
    { label: "Partners", icon: "more" }
  ],
  platform: {
    title: "Gateway",
    cells: [
      { label: "Auth", sub: "Sessions \xB7 keys" },
      { label: "Rate limit", sub: "Per tenant" },
      { label: "Routing", sub: "Schema lookup" },
      { label: "Caching", sub: "Read-through" },
      { label: "Encryption", sub: "At rest \xB7 in flight" },
      { label: "Audit", sub: "Every write" }
    ]
  },
  resources: [
    { label: "Postgres", sub: "Primary", icon: "db" },
    { label: "Redis", sub: "Cache", icon: "cache" },
    { label: "Object store", sub: "Blobs", icon: "blob" }
  ],
  sinks: {
    via: { label: "Change stream", sub: "CDC", icon: "queue" },
    items: [
      { label: "Warehouse", icon: "db" },
      { label: "Search", icon: "service" }
    ]
  }
};
var READ = "read";
var CDC = "cdc";
function serviceMapParts(spec = defaultServiceMap, id) {
  const [lc, lp, lr] = spec.laneTitles ?? ["Clients", "Platform", "Resources"];
  const client = { x: 24, w: 176, h: 48, step: 56, y0: 96 };
  const store = { x: 1024, w: 200, h: 48, step: 64, y0: 96 };
  const rows = Math.ceil(spec.platform.cells.length / 3);
  const platform = { x: 328, y: 64, w: 600, h: 44 + rows * 72 + (spec.platform.footer ? 72 : 0) };
  const busX = 232;
  const storeBusX = 1e3;
  const clientY = (i) => client.y0 + i * client.step + client.h / 2;
  const storeY = (i) => store.y0 + i * store.step + store.h / 2;
  const trunkY = 200;
  const lanesBottom = Math.max(
    platform.y + platform.h,
    client.y0 + spec.clients.length * client.step,
    store.y0 + spec.resources.length * store.step
  );
  const clientBus = {
    axis: "v",
    at: busX,
    stubs: [
      ...spec.clients.map((_, i) => ({ at: clientY(i), to: client.x + client.w, flow: READ })),
      { at: trunkY, to: platform.x, arrow: true, flow: READ }
    ]
  };
  const storeBus = {
    axis: "v",
    at: storeBusX,
    stubs: [
      ...spec.resources.map((_, i) => ({ at: storeY(i), to: store.x, arrow: true, flow: READ })),
      { at: trunkY, to: platform.x + platform.w, flow: READ }
    ]
  };
  const toPlatform = busStub(clientBus, clientBus.stubs[spec.clients.length]);
  const fromPlatform = busStub(storeBus, storeBus.stubs[spec.resources.length]);
  let height = lanesBottom + 24;
  let sinks = null;
  if (spec.sinks) {
    const via = { x: platform.x + platform.w / 2 - 100, y: platform.y + platform.h + 48, w: 200, h: 56 };
    const n = spec.sinks.items.length;
    const sw = 128;
    const gap = 24;
    const rowW = n * sw + (n - 1) * gap;
    const x0 = platform.x + platform.w / 2 - rowW / 2;
    const sinkY = via.y + via.h + 40;
    const viaPath = [
      [platform.x + platform.w / 2, platform.y + platform.h],
      [via.x + via.w / 2, via.y]
    ];
    const elbow = via.y + via.h + 24;
    sinks = /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(Connector, { points: viaPath, defs: id, kind: "change", flow: CDC }),
      /* @__PURE__ */ jsx(Packet, { points: viaPath, kind: "change", dur: 2, flow: CDC }),
      /* @__PURE__ */ jsx(
        Node,
        {
          ...via,
          label: spec.sinks.via.label,
          hint: spec.sinks.via.hint,
          sub: spec.sinks.via.sub,
          icon: spec.sinks.via.icon ?? "queue",
          flow: CDC
        }
      ),
      spec.sinks.items.map((s, i) => {
        const p = route([via.x + via.w / 2, via.y + via.h], [x0 + i * (sw + gap) + sw / 2, sinkY], elbow, "v");
        return /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx(Connector, { points: p, defs: id, kind: "change", flow: CDC }),
          /* @__PURE__ */ jsx(Packet, { points: p, kind: "change", dur: 2.2, delay: -i * 0.55, flow: CDC }),
          /* @__PURE__ */ jsx(
            Node,
            {
              x: x0 + i * (sw + gap),
              y: sinkY,
              w: sw,
              h: 40,
              label: s.label,
              hint: s.hint,
              icon: s.icon,
              flow: CDC,
              size: 13
            }
          )
        ] }, s.label);
      })
    ] });
    height = sinkY + 40 + 24;
  }
  const wide = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Defs, { id }),
    /* @__PURE__ */ jsx(Lane, { x: client.x, w: client.w, y: 40, title: lc, flow: READ }),
    /* @__PURE__ */ jsx(Lane, { x: platform.x, w: platform.w, y: 40, title: lp, flow: spec.sinks ? [READ, CDC] : READ }),
    /* @__PURE__ */ jsx(Lane, { x: store.x, w: store.w, y: 40, title: lr, flow: READ }),
    spec.clients.map((c, i) => /* @__PURE__ */ jsx(
      Node,
      {
        x: client.x,
        y: client.y0 + i * client.step,
        w: client.w,
        h: client.h,
        label: c.label,
        hint: c.hint,
        sub: c.sub,
        icon: c.icon,
        flow: READ
      },
      c.label
    )),
    /* @__PURE__ */ jsxs(Group, { ...platform, title: spec.platform.title, flow: spec.sinks ? [READ, CDC] : READ, children: [
      spec.platform.cells.map((c, i) => /* @__PURE__ */ jsx(
        Node,
        {
          x: platform.x + 24 + i % 3 * 192,
          y: platform.y + 44 + Math.floor(i / 3) * 72,
          w: 168,
          h: 56,
          label: c.label,
          hint: c.hint,
          sub: c.sub,
          align: "left",
          flow: READ
        },
        c.label
      )),
      spec.platform.footer ? /* @__PURE__ */ jsx(
        Node,
        {
          x: platform.x + 24,
          y: platform.y + 44 + rows * 72,
          w: 552,
          h: 56,
          label: spec.platform.footer.label,
          hint: spec.platform.footer.hint,
          sub: spec.platform.footer.sub,
          align: "left",
          flow: READ
        }
      ) : null
    ] }),
    spec.resources.map((r, i) => /* @__PURE__ */ jsx(
      Node,
      {
        x: store.x,
        y: store.y0 + i * store.step,
        w: store.w,
        h: store.h,
        label: r.label,
        hint: r.hint,
        sub: r.sub,
        icon: r.icon,
        flow: READ
      },
      r.label
    )),
    /* @__PURE__ */ jsx(Bus, { ...clientBus, from: Math.min(clientY(0), trunkY), to: Math.max(clientY(spec.clients.length - 1), trunkY), defs: id }),
    /* @__PURE__ */ jsx(Bus, { ...storeBus, from: Math.min(storeY(0), trunkY), to: Math.max(storeY(spec.resources.length - 1), trunkY), defs: id }),
    /* @__PURE__ */ jsx(Packet, { points: toPlatform, kind: "request", dur: 2.4, flow: READ }),
    /* @__PURE__ */ jsx(Packet, { points: toPlatform, kind: "response", dur: 2.4, delay: -1.2, reverse: true, flow: READ }),
    /* @__PURE__ */ jsx(Packet, { points: fromPlatform, kind: "request", dur: 2.4, delay: -0.3, reverse: true, flow: READ }),
    /* @__PURE__ */ jsx(Packet, { points: fromPlatform, kind: "response", dur: 2.4, delay: -1.5, flow: READ }),
    spec.clients.map((_, i) => /* @__PURE__ */ jsx(
      Packet,
      {
        points: busStub(clientBus, clientBus.stubs[i]),
        kind: i % 2 ? "response" : "request",
        dur: 1.6,
        delay: -i * 0.4,
        reverse: i % 2 === 0,
        r: 4,
        flow: READ
      },
      i
    )),
    spec.resources.map((_, i) => /* @__PURE__ */ jsx(
      Packet,
      {
        points: busStub(storeBus, storeBus.stubs[i]),
        kind: i % 2 ? "response" : "request",
        dur: 1.6,
        delay: -i * 0.5,
        reverse: i % 2 === 1,
        r: 4,
        flow: READ
      },
      i
    )),
    sinks
  ] });
  const row = (items, sub, icon, flow, kind) => chunk(items, 3).map((r, i) => {
    const l = fit(r.map((c) => c.label).join(" \xB7 "), STACK_TEXT_W, 13);
    return {
      label: l.text,
      hint: l.hint,
      sub: i === 0 ? sub : void 0,
      icon: i === 0 ? icon : void 0,
      flow,
      kind,
      link: i === 0 ? void 0 : false
    };
  });
  const platformTitle = fit(spec.platform.title, STACK_TEXT_W, 13);
  const steps = [
    ...row(spec.clients, lc, "client", READ),
    { label: platformTitle.text, hint: platformTitle.hint, icon: "service", flow: READ },
    ...row(spec.platform.cells, "", void 0, READ).map((s) => ({ ...s, link: false, icon: void 0, sub: void 0 })),
    ...row(spec.resources, lr, "db", READ),
    ...spec.sinks ? [
      { label: fit(spec.sinks.via.label, STACK_TEXT_W, 13).text, icon: "queue", kind: "change", flow: CDC },
      ...row(spec.sinks.items, "", void 0, CDC, "change").map((s) => ({
        ...s,
        link: false,
        icon: void 0,
        sub: void 0
      }))
    ] : []
  ];
  return {
    wide,
    narrow: /* @__PURE__ */ jsx(Stack, { steps, id: `${id}-n` }),
    viewBox: `0 0 1248 ${height}`,
    narrowViewBox: `0 0 ${NARROW_W} ${stackHeightFor(steps)}`,
    legend: [
      { label: "Request", kind: "request" },
      { label: "Response", kind: "response" },
      ...spec.sinks ? [{ label: "Change", kind: "change" }] : []
    ]
  };
}
var serviceMap = (spec = defaultServiceMap, id) => presetFigure(spec, serviceMapParts, id);
export {
  defaultServiceMap,
  serviceMap,
  serviceMapParts
};
