// src/ui/SiteSet.tsx
import { classes } from "./links.js";
import { Mark } from "./SiteMark.js";
import { CELLS, indexOfSite, ongSites } from "./sites.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var NUMBERS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
function SiteSet({ sites = ongSites, current, by, href, as: Root = "div", className }) {
  const name = by ? href ? /* @__PURE__ */ jsx("a", { href, children: by }) : by : null;
  const many = sites.length > 1;
  if (!many && !name) return null;
  const here = many ? indexOfSite(sites, current) : 0;
  return /* @__PURE__ */ jsxs(Root, { className: classes("uipack-siteset", className), children: [
    /* @__PURE__ */ jsxs("p", { className: "uipack-siteset__by", children: [
      many ? `One of ${NUMBERS[sites.length] ?? sites.length} sites` : null,
      name ? /* @__PURE__ */ jsxs(Fragment, { children: [
        many ? " by " : "By ",
        name
      ] }) : null
    ] }),
    many ? /* @__PURE__ */ jsx("ul", { className: "uipack-siteset__sites", role: "list", children: sites.map((site, index) => {
      const cell = CELLS[index];
      const inside = /* @__PURE__ */ jsxs(Fragment, { children: [
        cell === void 0 ? null : /* @__PURE__ */ jsx(Mark, { cell, dot: index === here ? "var(--ui-accent-fill)" : void 0, size: 16 }),
        site.name
      ] });
      return /* @__PURE__ */ jsx("li", { children: index === here ? /* @__PURE__ */ jsx("span", { className: "uipack-siteset__site", "aria-current": "page", children: inside }) : /* @__PURE__ */ jsx("a", { className: "uipack-siteset__site", href: site.href, "aria-label": site.label, children: inside }) }, site.id);
    }) }) : null
  ] });
}
export {
  SiteSet
};
