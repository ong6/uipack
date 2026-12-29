// src/mobile/icons.tsx
import { jsx } from "react/jsx-runtime";
var Icon = ({ d }) => /* @__PURE__ */ jsx("svg", { className: "uipack-mobile-icon", viewBox: "0 0 24 24", "aria-hidden": "true", children: /* @__PURE__ */ jsx("path", { d }) });
var BackIcon = () => /* @__PURE__ */ jsx(Icon, { d: "M20 12H4m7-7-7 7 7 7" });
var CloseIcon = () => /* @__PURE__ */ jsx(Icon, { d: "M6 6l12 12M18 6 6 18" });
var MinusIcon = () => /* @__PURE__ */ jsx(Icon, { d: "M5 12h14" });
var PlusIcon = () => /* @__PURE__ */ jsx(Icon, { d: "M5 12h14M12 5v14" });
var CheckIcon = () => /* @__PURE__ */ jsx("svg", { className: "uipack-mobile-icon uipack-check", viewBox: "0 0 24 24", "aria-hidden": "true", children: /* @__PURE__ */ jsx("path", { d: "M5 12.5 10 17.5 19.5 7", pathLength: 1 }) });
export {
  BackIcon,
  CheckIcon,
  CloseIcon,
  MinusIcon,
  PlusIcon
};
