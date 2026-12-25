// src/Cross.tsx
import { connectorStroke } from "./Connector.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Cross({ x, y, r = 5, kind }) {
  return /* @__PURE__ */ jsxs(
    "g",
    {
      "data-uipack": "cross",
      stroke: connectorStroke(kind),
      strokeOpacity: kind ? 1 : 0.8,
      strokeWidth: 1.75,
      strokeLinecap: "round",
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ jsx("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r }),
        /* @__PURE__ */ jsx("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r })
      ]
    }
  );
}
export {
  Cross
};
