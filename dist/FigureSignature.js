"use client";
// src/FigureSignature.tsx
import { createContext } from "react";
import { markCells } from "./marks/index.js";
import { jsx, jsxs } from "react/jsx-runtime";
var SignatureContext = /* @__PURE__ */ createContext(null);
function FigureSignature({ site, children }) {
  return /* @__PURE__ */ jsx(SignatureContext.Provider, { value: site, children });
}
function Signature({ cell, href, label, accent }) {
  return /* @__PURE__ */ jsxs("a", { className: "uipack__signature", href, children: [
    /* @__PURE__ */ jsx("svg", { viewBox: "3 3 26 26", width: 16, height: 16, "aria-hidden": "true", focusable: "false", children: /* @__PURE__ */ jsx("g", { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: markCells(cell, accent ?? "var(--uipack-accent)") }) }),
    label
  ] });
}
export {
  FigureSignature,
  Signature,
  SignatureContext
};
