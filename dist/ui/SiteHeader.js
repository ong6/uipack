// src/ui/SiteHeader.tsx
import { classes, UiAnchor } from "./links.js";
import { jsx, jsxs } from "react/jsx-runtime";
function SiteHeader({ brand, homeHref, links, actions, linkAs, className }) {
  const Home = linkAs ?? "a";
  return /* @__PURE__ */ jsx("header", { className: classes("uipack-siteheader", className), children: /* @__PURE__ */ jsxs("div", { className: "uipack-siteheader__bar", children: [
    /* @__PURE__ */ jsx(Home, { className: "uipack-siteheader__home", href: homeHref, children: brand }),
    links.length ? /* @__PURE__ */ jsx("nav", { className: "uipack-siteheader__nav", "aria-label": "Main", children: /* @__PURE__ */ jsx("ul", { role: "list", children: links.map((link) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(UiAnchor, { link, as: linkAs, current: link.current }) }, link.href + link.label)) }) }) : null,
    actions ? /* @__PURE__ */ jsx("div", { className: "uipack-siteheader__actions", children: actions }) : null
  ] }) });
}
export {
  SiteHeader
};
