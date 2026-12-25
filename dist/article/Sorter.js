// src/article/Sorter.tsx
import { cx, fail } from "./format.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var SORTER_LIMITS = { bins: [2, 5], items: [3, 9] };
var ID = /^[A-Za-z][\w-]*$/;
var present = (node) => node != null && node !== false && node !== "";
function Sorter({ id, label, note, bins, items, defaultItem, headingLevel = "none", wide, className }) {
  if (!id || !ID.test(id))
    fail("Sorter", `\`id\` must start with a letter and use only letters, digits, - and _ (got "${id ?? ""}")`);
  const part = `Sorter "${id}"`;
  if (!present(label)) fail(part, "give it a `label`");
  const [minBins, maxBins] = SORTER_LIMITS.bins;
  const [minItems, maxItems] = SORTER_LIMITS.items;
  if (!bins || bins.length < minBins || bins.length > maxBins)
    fail(part, `give it ${minBins} to ${maxBins} bins (got ${bins?.length ?? 0})`);
  if (!items || items.length < minItems || items.length > maxItems)
    fail(part, `give it ${minItems} to ${maxItems} items (got ${items?.length ?? 0})`);
  const binIndex = /* @__PURE__ */ new Map();
  bins.forEach((bin, i) => {
    if (!bin?.id || !ID.test(bin.id)) fail(part, `bin ${i} needs an \`id\` of letters, digits, - and _`);
    if (binIndex.has(bin.id)) fail(part, `two bins share the id "${bin.id}"`);
    if (!present(bin.label)) fail(part, `bin "${bin.id}" needs a \`label\``);
    binIndex.set(bin.id, i + 1);
  });
  const itemIds = /* @__PURE__ */ new Set();
  items.forEach((item, i) => {
    if (!item?.id || !ID.test(item.id)) fail(part, `item ${i} needs an \`id\` of letters, digits, - and _`);
    if (itemIds.has(item.id)) fail(part, `two items share the id "${item.id}"`);
    itemIds.add(item.id);
    if (!present(item.label)) fail(part, `item "${item.id}" needs a \`label\``);
    if (!binIndex.has(item.bin))
      fail(part, `item "${item.id}" names bin "${item.bin}", which is not one of: ${bins.map((b) => b.id).join(", ")}`);
    if (!present(item.why)) fail(part, `item "${item.id}" needs a \`why\``);
  });
  const chosen = defaultItem ?? items[0].id;
  if (!itemIds.has(chosen)) fail(part, `\`defaultItem\` "${chosen}" is not one of the items`);
  if (headingLevel !== "none" && ![2, 3, 4, 5, 6].includes(headingLevel))
    fail(part, `\`headingLevel\` must be "none" or 2 to 6 (got ${String(headingLevel)})`);
  const Label = headingLevel === "none" ? "p" : `h${headingLevel}`;
  const labelId = `${id}-label`;
  const answerId = (item) => `${id}-${item.id}-why`;
  return /* @__PURE__ */ jsxs("div", { id, className: cx("uipack-sorter", wide && "uipack-sorter--wide", className), children: [
    /* @__PURE__ */ jsx(Label, { className: "uipack-sorter__label", id: labelId, children: label }),
    present(note) ? /* @__PURE__ */ jsx("p", { className: "uipack-sorter__note", children: note }) : null,
    /* @__PURE__ */ jsxs("div", { className: "uipack-sorter__grid", children: [
      /* @__PURE__ */ jsx("div", { className: "uipack-sorter__items", role: "radiogroup", "aria-labelledby": labelId, children: items.map((item, i) => (
        // The radio sits inside its label, so focusing it never scrolls the page.
        /* @__PURE__ */ jsxs("label", { className: "uipack-sorter__item", children: [
          /* @__PURE__ */ jsx(
            "input",
            {
              className: "uipack-sorter__input",
              type: "radio",
              name: id,
              id: `${id}-${item.id}`,
              value: item.id,
              defaultChecked: item.id === chosen,
              "aria-describedby": answerId(item),
              "data-n": i + 1,
              "data-bin": binIndex.get(item.bin)
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "uipack-sorter__text", children: item.label })
        ] }, item.id)
      )) }),
      /* @__PURE__ */ jsxs("div", { className: "uipack-sorter__board", children: [
        /* @__PURE__ */ jsx("ul", { className: "uipack-sorter__bins", role: "list", "data-bins": bins.length, children: bins.map((bin, i) => /* @__PURE__ */ jsxs("li", { className: "uipack-sorter__bin", "data-bin": i + 1, children: [
          /* @__PURE__ */ jsx("span", { className: "uipack-sorter__bin-label", children: bin.label }),
          present(bin.note) ? /* @__PURE__ */ jsxs(Fragment, { children: [
            " ",
            /* @__PURE__ */ jsx("span", { className: "uipack-sorter__bin-note", children: bin.note })
          ] }) : null
        ] }, bin.id)) }),
        /* @__PURE__ */ jsx("div", { className: "uipack-sorter__answers", children: items.map((item, i) => {
          const bin = bins[binIndex.get(item.bin) - 1];
          return /* @__PURE__ */ jsxs("div", { className: "uipack-sorter__answer", id: answerId(item), "data-n": i + 1, children: [
            /* @__PURE__ */ jsxs("p", { className: "uipack-sorter__answer-head", children: [
              /* @__PURE__ */ jsx("span", { className: "uipack-sorter__answer-item", children: item.label }),
              " ",
              /* @__PURE__ */ jsx("span", { className: "uipack-sorter__answer-bin", children: bin.label })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "uipack-sorter__why", children: item.why })
          ] }, item.id);
        }) })
      ] })
    ] })
  ] });
}
export {
  Sorter
};
