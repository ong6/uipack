"use client";
// src/Bus.tsx
import { Connector, connectorStroke } from "./Connector.js";
import { useFigureHover, hoverAttrs } from "./hover.js";
import { jsx, jsxs } from "react/jsx-runtime";
function busStub(props, stub) {
  return props.axis === "h" ? [
    [stub.at, props.at],
    [stub.at, stub.to]
  ] : [
    [props.at, stub.at],
    [stub.to, stub.at]
  ];
}
function busStubs(props) {
  return props.stubs.map((s) => busStub(props, s));
}
function Bus({ axis = "v", at, from, to, stubs, kind, flow, defs, dots = true, id }) {
  const hover = useFigureHover();
  const trunk = axis === "h" ? [
    [from, at],
    [to, at]
  ] : [
    [at, from],
    [at, to]
  ];
  return /* @__PURE__ */ jsxs("g", { id, "data-uipack": "bus", ...hoverAttrs(flow, kind, hover), children: [
    /* @__PURE__ */ jsx(Connector, { points: trunk, arrow: false, kind, flow, inset: 0 }),
    stubs.map((s, i) => /* @__PURE__ */ jsx(
      Connector,
      {
        points: busStub({ axis, at }, s),
        defs,
        arrow: !!s.arrow,
        kind,
        flow: s.flow ?? flow,
        inset: [0, 2]
      },
      i
    )),
    dots ? stubs.map((s, i) => {
      const [cx, cy] = axis === "h" ? [s.at, at] : [at, s.at];
      return /* @__PURE__ */ jsx(
        "circle",
        {
          "data-uipack": "junction",
          cx,
          cy,
          r: 2.5,
          fill: connectorStroke(kind),
          fillOpacity: kind ? 1 : 0.7
        },
        i
      );
    }) : null
  ] });
}
export {
  Bus,
  busStub,
  busStubs
};
