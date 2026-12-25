"use client";
// src/hover.tsx
import { createContext, useContext } from "react";
var noop = () => {
};
var FigureHoverContext = /* @__PURE__ */ createContext({
  flow: null,
  kind: null,
  setFlow: noop,
  setKind: noop
});
function useFigureHover() {
  return useContext(FigureHoverContext);
}
var flowList = (flow) => flow == null ? [] : Array.isArray(flow) ? flow : [flow];
function hoverAttrs(flow, kind, hover) {
  const flows = flowList(flow);
  const attrs = {};
  if (flows.length) attrs["data-flow"] = flows.join(" ");
  if (kind) attrs["data-kind"] = kind;
  let state;
  if (hover.flow) state = flows.includes(hover.flow) ? "hit" : "dim";
  else if (hover.kind && kind) state = kind === hover.kind ? "hit" : "dim";
  if (state) attrs["data-state"] = state;
  return attrs;
}
var isPointer = (e) => e.pointerType !== "touch";
export {
  FigureHoverContext,
  flowList,
  hoverAttrs,
  isPointer,
  useFigureHover
};
