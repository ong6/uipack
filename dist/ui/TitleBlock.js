// src/ui/TitleBlock.tsx
import { classes, UiAnchor } from "./links.js";
import { CELLS, ongSites, sheetOf } from "./sites.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function TitleBlock({
  sites = ongSites,
  current,
  drawnBy,
  date,
  links = [],
  note,
  linkAs,
  children,
  as: Root = "footer",
  className
}) {
  const sheet = sheetOf(sites, current);
  const many = sites.length > 1;
  return /* @__PURE__ */ jsx(Root, { className: classes("uipack-titleblock", className), children: /* @__PURE__ */ jsxs("div", { className: "uipack-titleblock__frame", children: [
    /* @__PURE__ */ jsxs("div", { className: "uipack-titleblock__plan", children: [
      /* @__PURE__ */ jsx("dl", { className: "uipack-titleblock__title", children: /* @__PURE__ */ jsx(Entry, { name: "Title", children: sheet.site.name }) }),
      /* @__PURE__ */ jsxs("dl", { className: "uipack-titleblock__facts", children: [
        /* @__PURE__ */ jsx(Entry, { name: "Drawn by", children: drawnBy }),
        date ? /* @__PURE__ */ jsx(Entry, { name: "Date", children: date }) : null,
        many ? /* @__PURE__ */ jsxs(Entry, { name: "Sheet", children: [
          sheet.number,
          " of ",
          sites.length
        ] }) : null
      ] }),
      many ? /* @__PURE__ */ jsx(SheetMark, { sites, current }) : null
    ] }),
    children ? /* @__PURE__ */ jsx("div", { className: "uipack-titleblock__body", children }) : null,
    links.length || note ? /* @__PURE__ */ jsxs("div", { className: "uipack-titleblock__foot", children: [
      links.length ? /* @__PURE__ */ jsx("nav", { "aria-label": "Footer", children: /* @__PURE__ */ jsx("ul", { className: "uipack-titleblock__links", role: "list", children: links.map((link) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(UiAnchor, { link, as: linkAs }) }, link.href + link.label)) }) }) : null,
      note ? /* @__PURE__ */ jsx("div", { className: "uipack-titleblock__note", children: note }) : null
    ] }) : null
  ] }) });
}
function Entry({ name, children }) {
  return /* @__PURE__ */ jsxs("div", { className: "uipack-titleblock__cell", children: [
    /* @__PURE__ */ jsx("dt", { children: name }),
    " ",
    /* @__PURE__ */ jsx("dd", { children })
  ] });
}
function SheetMark({ sites, current }) {
  return /* @__PURE__ */ jsx("nav", { className: "uipack-titleblock__set", "aria-label": "Sheets in this set", children: /* @__PURE__ */ jsx("ol", { role: "list", children: CELLS.map((cell) => {
    const site = sites[cell];
    if (!site)
      return /* @__PURE__ */ jsx("li", { "aria-hidden": "true", children: /* @__PURE__ */ jsx("span", { className: "uipack-titleblock__sheet", children: /* @__PURE__ */ jsx("span", { className: "uipack-titleblock__box", "data-empty": "" }) }) }, cell);
    const inside = /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("span", { className: "uipack-titleblock__box", children: [
        /* @__PURE__ */ jsx("span", { className: "uipack-ui-sr", children: "Sheet " }),
        cell + 1
      ] }),
      " ",
      /* @__PURE__ */ jsx("span", { className: "uipack-titleblock__name", children: site.name })
    ] });
    return /* @__PURE__ */ jsx("li", { children: site.id === current ? /* @__PURE__ */ jsx("span", { className: "uipack-titleblock__sheet", "aria-current": "page", children: inside }) : /* @__PURE__ */ jsx("a", { className: "uipack-titleblock__sheet", href: site.href, children: inside }) }, cell);
  }) }) });
}
export {
  TitleBlock
};
