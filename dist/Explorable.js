"use client";
// src/Explorable.tsx
import { useId, useState } from "react";
import { Figure } from "./Figure.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Explorable({ param, render, renderNarrow, readout, controls = false, ...figure }) {
  const [value, setValue] = useState(param.initial);
  const inputId = `uipack-explore-${useId().replace(/:/g, "")}`;
  const fmt = param.format ?? ((v) => String(v));
  const result = readout?.(value);
  const span = param.max - param.min;
  const at = span > 0 ? (value - param.min) / span * 100 : 0;
  return /* @__PURE__ */ jsx(
    Figure,
    {
      ...figure,
      controls,
      narrow: renderNarrow ? renderNarrow(value) : void 0,
      footer: /* @__PURE__ */ jsxs("div", { className: "uipack-explore", children: [
        /* @__PURE__ */ jsx("label", { className: "uipack-explore__label", htmlFor: inputId, children: param.label }),
        /* @__PURE__ */ jsxs("div", { className: "uipack-explore__track", children: [
          /* @__PURE__ */ jsx("span", { className: "uipack-explore__end", "aria-hidden": "true", children: fmt(param.min) }),
          /* @__PURE__ */ jsx(
            "input",
            {
              id: inputId,
              className: "uipack-explore__input",
              type: "range",
              min: param.min,
              max: param.max,
              step: param.step ?? 1,
              value,
              "aria-valuetext": result ? `${fmt(value)}: ${result}` : fmt(value),
              style: { "--uipack-explore-at": `${at}%` },
              onChange: (e) => setValue(Number(e.currentTarget.value))
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "uipack-explore__end", "aria-hidden": "true", children: fmt(param.max) })
        ] }),
        /* @__PURE__ */ jsxs("output", { className: "uipack-explore__out", htmlFor: inputId, children: [
          /* @__PURE__ */ jsx("span", { className: "uipack-explore__value", children: fmt(value) }),
          result ? /* @__PURE__ */ jsx("span", { className: "uipack-explore__result", children: result }) : null
        ] })
      ] }),
      children: render(value)
    }
  );
}
export {
  Explorable
};
