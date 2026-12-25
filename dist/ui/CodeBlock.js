// src/ui/CodeBlock.tsx
import { CopyButton } from "./client.js";
import { classes } from "./links.js";
import { jsx, jsxs } from "react/jsx-runtime";
function CodeBlock({ code, lang, title, html, copy = true, className }) {
  const name = title ?? lang;
  const text = code.replace(/\n$/, "");
  const scroller = {
    className: "uipack-code__scroll",
    tabIndex: 0,
    role: "group",
    "aria-label": name ? `Code: ${name}` : "Code"
  };
  return /* @__PURE__ */ jsxs("div", { className: classes("uipack-code", className), "data-lang": lang, children: [
    name || copy ? /* @__PURE__ */ jsxs("div", { className: "uipack-code__head", children: [
      /* @__PURE__ */ jsx("span", { className: "uipack-code__name", children: name }),
      copy ? /* @__PURE__ */ jsx(CopyButton, { text }) : null
    ] }) : null,
    html?.trimStart().startsWith("<pre") ? /* @__PURE__ */ jsx("div", { ...scroller, dangerouslySetInnerHTML: { __html: html } }) : /* @__PURE__ */ jsx("div", { ...scroller, children: /* @__PURE__ */ jsx("pre", { children: html ? /* @__PURE__ */ jsx("code", { dangerouslySetInnerHTML: { __html: html } }) : /* @__PURE__ */ jsx("code", { children: text }) }) })
  ] });
}
export {
  CodeBlock
};
