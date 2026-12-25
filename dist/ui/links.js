// src/ui/links.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var classes = (...names) => names.filter(Boolean).join(" ");
function UiAnchor({
  link: { label, href, external },
  as: Anchor = "a",
  className,
  current
}) {
  if (external)
    return /* @__PURE__ */ jsxs("a", { className, href, target: "_blank", rel: "noopener noreferrer", children: [
      label,
      /* @__PURE__ */ jsx("span", { className: "uipack-ui-out", "aria-hidden": "true", children: "\u2197" }),
      /* @__PURE__ */ jsx("span", { className: "uipack-ui-sr", children: " (opens in a new tab)" })
    ] });
  return /* @__PURE__ */ jsx(Anchor, { className, href, "aria-current": current ? "page" : void 0, children: label });
}
export {
  UiAnchor,
  classes
};
