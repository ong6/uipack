// src/charts/caseSafe.tsx
import { Fragment } from "react";
import { Fragment as Fragment2, jsx } from "react/jsx-runtime";
function CaseSafe({ text, keep }) {
  const parts = text.split(/(\s+)/);
  if (!parts.some(mangled)) return /* @__PURE__ */ jsx(Fragment2, { children: text });
  return /* @__PURE__ */ jsx(Fragment2, { children: parts.map(
    (part, i) => mangled(part) ? /* @__PURE__ */ jsx("span", { className: keep, children: part }, i) : /* @__PURE__ */ jsx(Fragment, { children: part }, i)
  ) });
}
var mangled = (word) => /\d/.test(word) && /[a-z]/.test(word) || /[a-z]/.test(word) && /^.+[A-Z]/u.test(word.replace(/^[^A-Za-z]*/, ""));
export {
  CaseSafe,
  mangled
};
