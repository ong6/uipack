// src/article/parts.tsx
import { cx, fail, layerIndex, linkDomain } from "./format.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var present = (node) => node != null && node !== false && node !== "";
function LayerHead({
  index,
  zone,
  metric,
  mapHref,
  mapLabel = "Map",
  indexLabel = "Layer",
  id,
  className
}) {
  if (index == null || index === "") fail("LayerHead", "`index` is required");
  if (metric && !present(metric.value))
    fail(`LayerHead ${layerIndex(index)}`, "`metric.value` is required when `metric` is given");
  return /* @__PURE__ */ jsx("div", { id, className: cx("uipack-layerhead", className), children: /* @__PURE__ */ jsxs("div", { className: "uipack-layerhead__row", children: [
    /* @__PURE__ */ jsxs("p", { className: "uipack-layerhead__where", children: [
      /* @__PURE__ */ jsxs("span", { className: "uipack-layerhead__index", children: [
        /* @__PURE__ */ jsxs("span", { className: "uipack-layerhead__sr", children: [
          indexLabel,
          " "
        ] }),
        layerIndex(index)
      ] }),
      " ",
      present(zone) ? /* @__PURE__ */ jsx("span", { className: "uipack-layerhead__zone", children: zone }) : null
    ] }),
    metric ? /* @__PURE__ */ jsxs("p", { className: "uipack-layerhead__metric", children: [
      /* @__PURE__ */ jsx("span", { className: "uipack-layerhead__value", children: metric.value }),
      present(metric.label) ? /* @__PURE__ */ jsxs(Fragment, { children: [
        " ",
        /* @__PURE__ */ jsx("span", { className: "uipack-layerhead__label", children: metric.label })
      ] }) : null
    ] }) : null,
    mapHref ? /* @__PURE__ */ jsx("a", { className: "uipack-layerhead__map", href: mapHref, children: mapLabel }) : null
  ] }) });
}
function TermList({ terms, label = "Learn", id, className }) {
  const items = (terms ?? []).filter(present);
  if (!items.length) fail("TermList", "`terms` must list at least one term");
  return /* @__PURE__ */ jsxs("div", { id, className: cx("uipack-terms", className), children: [
    /* @__PURE__ */ jsx("p", { className: "uipack-terms__label", children: label }),
    /* @__PURE__ */ jsx("ul", { className: "uipack-terms__list", role: "list", children: items.map((term, i) => /* @__PURE__ */ jsx("li", { className: "uipack-terms__term", children: term }, typeof term === "string" ? term : i)) })
  ] });
}
function Callout({ kind = "selftest", label, children, id, className }) {
  if (kind !== "selftest" && kind !== "note") fail("Callout", `unknown kind "${kind}"`);
  if (!present(children)) fail("Callout", "give it some content");
  return /* @__PURE__ */ jsxs("div", { id, className: cx("uipack-callout", `uipack-callout--${kind}`, className), children: [
    /* @__PURE__ */ jsx("p", { className: "uipack-callout__label", children: label ?? (kind === "selftest" ? "Self-test" : "Note") }),
    /* @__PURE__ */ jsx("div", { className: "uipack-callout__body", children })
  ] });
}
function ChangeNote({ label = "What changed", kicker, children, id, className }) {
  if (!present(children)) fail("ChangeNote", "give it some content");
  return /* @__PURE__ */ jsxs("div", { id, className: cx("uipack-change", className), children: [
    /* @__PURE__ */ jsxs("p", { className: "uipack-change__label", children: [
      label,
      present(kicker) ? /* @__PURE__ */ jsxs(Fragment, { children: [
        " ",
        /* @__PURE__ */ jsx("span", { className: "uipack-change__kicker", children: kicker })
      ] }) : null
    ] }),
    /* @__PURE__ */ jsx("div", { className: "uipack-change__body", children })
  ] });
}
function LinkList({ label = "Go deeper", links, children, id, className }) {
  const rows = links ?? [];
  if (!rows.length && !present(children)) fail("LinkList", "give it `links` or inline children");
  rows.forEach((link, i) => {
    if (!link?.href) fail("LinkList", `link ${i} needs an \`href\``);
    if (!present(link.title)) fail("LinkList", `link ${i} (${link.href}) needs a \`title\``);
  });
  return /* @__PURE__ */ jsxs("div", { id, className: cx("uipack-links", className), children: [
    /* @__PURE__ */ jsx("p", { className: "uipack-links__label", children: label }),
    rows.length ? /* @__PURE__ */ jsx("ul", { className: "uipack-links__list", role: "list", children: rows.map((link, i) => {
      const domain = link.domain === false ? void 0 : link.domain ?? linkDomain(link.href);
      return /* @__PURE__ */ jsx("li", { className: "uipack-links__item", children: /* @__PURE__ */ jsxs("a", { className: "uipack-links__link", href: link.href, children: [
        /* @__PURE__ */ jsx("span", { className: "uipack-links__title", children: link.title }),
        domain ? /* @__PURE__ */ jsxs(Fragment, { children: [
          " ",
          /* @__PURE__ */ jsx("span", { className: "uipack-links__domain", children: domain })
        ] }) : null
      ] }) }, `${link.href}-${i}`);
    }) }) : null,
    present(children) ? /* @__PURE__ */ jsx("div", { className: "uipack-links__body", children }) : null
  ] });
}
export {
  Callout,
  ChangeNote,
  LayerHead,
  LinkList,
  TermList
};
