// src/charts/SpanChart.tsx
import {
  buildSpanModel,
  fill,
  inputId,
  spanChartCss
} from "./model.js";
import { CaseSafe } from "./caseSafe.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var vars = (values) => values;
var breakable = (text) => text.split(/(?<=-)/).map((part, i, parts) => i < parts.length - 1 ? [part, /* @__PURE__ */ jsx("wbr", {}, i)] : part);
function Row({ row, labels }) {
  const { item } = row;
  const meta = [
    `${labels.main}: ${row.layerLabels[0]}`,
    row.layerLabels.length > 1 ? `${labels.also}: ${row.layerLabels.slice(1).join(", ")}` : null,
    item.valueLabel || row.tier ? `${labels.size}: ${[item.valueLabel, row.tier?.label].filter(Boolean).join(", ")}` : null,
    row.statusText
  ].filter(Boolean);
  return /* @__PURE__ */ jsx(
    "li",
    {
      className: "uipack-span__item",
      "data-item": item.id,
      "data-layers": row.layerIds.join(" "),
      "data-tier": row.tier?.id,
      "data-deal": row.deal ? "" : void 0,
      "data-featured": item.featured ? "" : void 0,
      children: /* @__PURE__ */ jsxs("details", { children: [
        /* @__PURE__ */ jsxs("summary", { children: [
          /* @__PURE__ */ jsx("span", { className: "uipack-span__sr", children: row.sentence }),
          /* @__PURE__ */ jsxs("span", { className: "uipack-span__line", "aria-hidden": "true", children: [
            /* @__PURE__ */ jsxs("span", { className: "uipack-span__name", children: [
              /* @__PURE__ */ jsx("i", {}),
              item.logo ? /* @__PURE__ */ jsx("span", { className: "uipack-span__logo", children: /* @__PURE__ */ jsx("img", { src: item.logo, alt: "", width: 20, height: 20, loading: "lazy", decoding: "async" }) }) : /* @__PURE__ */ jsx("span", { className: "uipack-span__logo uipack-span__logo--mono", children: row.monogram }),
              /* @__PURE__ */ jsxs("span", { className: "uipack-span__nv", children: [
                /* @__PURE__ */ jsx("b", { title: item.name.length > 18 ? item.name : void 0, children: item.name }),
                item.valueLabel ? /* @__PURE__ */ jsx("em", { title: item.valueLabel.length > 8 ? item.valueLabel : void 0, children: item.valueLabel }) : null
              ] }),
              row.badge || item.tags?.length ? /* @__PURE__ */ jsxs("span", { className: "uipack-span__sub", children: [
                row.badge && item.status ? /* @__PURE__ */ jsx("span", { className: "uipack-span__badge", "data-kind": item.status.kind, children: row.badge }) : null,
                item.tags?.map((tag) => /* @__PURE__ */ jsx("span", { className: "uipack-span__tag", children: tag }, tag))
              ] }) : null
            ] }),
            /* @__PURE__ */ jsx("span", { className: "uipack-span__track", children: row.runs.map((run) => /* @__PURE__ */ jsx("span", { style: vars({ "--a": run.start + 1, "--n": run.end - run.start + 1 }), children: run.main !== null ? /* @__PURE__ */ jsx("span", { style: vars({ "--at": run.main - run.start }) }) : null }, run.start)) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "uipack-span__detail", children: [
          item.note ? /* @__PURE__ */ jsx("p", { children: item.note }) : null,
          /* @__PURE__ */ jsxs("p", { className: "uipack-span__meta", children: [
            meta.map((text) => /* @__PURE__ */ jsx("span", { children: text }, text)),
            item.href ? /* @__PURE__ */ jsx("span", { children: /* @__PURE__ */ jsx("a", { href: item.href, children: labels.website }) }) : null,
            item.source ? /* @__PURE__ */ jsx("span", { children: /* @__PURE__ */ jsx("a", { href: item.source, children: labels.source }) }) : null
          ] })
        ] })
      ] })
    }
  );
}
function withCount(template, n) {
  const [before, after = ""] = template.split("{n}");
  return template.includes("{n}") ? /* @__PURE__ */ jsxs(Fragment, { children: [
    before,
    /* @__PURE__ */ jsx("span", { className: "uipack-span__num", children: n }),
    after
  ] }) : template;
}
function Key({ model }) {
  const { labels, samples } = model;
  const word = (kind) => labels[`legend${kind[0].toUpperCase()}${kind.slice(1)}`];
  return /* @__PURE__ */ jsxs("ul", { className: "uipack-span__key", role: "list", children: [
    /* @__PURE__ */ jsxs("li", { children: [
      /* @__PURE__ */ jsx("span", { className: "uipack-span__key-label", children: labels.keyBars }),
      /* @__PURE__ */ jsxs("span", { className: "uipack-span__key-item", children: [
        /* @__PURE__ */ jsx("span", { className: "uipack-span__swatch uipack-span__swatch--main", "aria-hidden": "true" }),
        labels.keyMain
      ] }),
      /* @__PURE__ */ jsxs("span", { className: "uipack-span__key-item", children: [
        /* @__PURE__ */ jsx("span", { className: "uipack-span__swatch uipack-span__swatch--also", "aria-hidden": "true" }),
        labels.keyAlso
      ] })
    ] }),
    samples.badges.length ? /* @__PURE__ */ jsxs("li", { children: [
      /* @__PURE__ */ jsx("span", { className: "uipack-span__key-label", children: labels.keyDeals }),
      samples.badges.map((kind) => /* @__PURE__ */ jsxs("span", { className: "uipack-span__key-item", children: [
        /* @__PURE__ */ jsx("span", { className: "uipack-span__badge", "data-kind": kind, "aria-hidden": "true", children: kind === "shutdown" ? "shut" : kind === "licensed" ? "\u219D" : "\u2192" }),
        word(kind)
      ] }, kind))
    ] }) : null,
    samples.value ? /* @__PURE__ */ jsxs("li", { children: [
      /* @__PURE__ */ jsx("span", { className: "uipack-span__key-label", children: labels.keySize }),
      /* @__PURE__ */ jsxs("span", { className: "uipack-span__key-item", children: [
        /* @__PURE__ */ jsx("em", { className: "uipack-span__sample", children: samples.value }),
        labels.valueLegend
      ] })
    ] }) : null,
    samples.tag ? /* @__PURE__ */ jsxs("li", { children: [
      /* @__PURE__ */ jsx("span", { className: "uipack-span__key-label", children: labels.keyType }),
      /* @__PURE__ */ jsxs("span", { className: "uipack-span__key-item", children: [
        /* @__PURE__ */ jsx("span", { className: "uipack-span__tag", children: samples.tag }),
        labels.tagLegend
      ] })
    ] }) : null
  ] });
}
function SizeControl({ model }) {
  const { id, labels, tiers } = model;
  if (!tiers.length) return null;
  return /* @__PURE__ */ jsxs("span", { className: "uipack-span__seg", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("span", { className: "uipack-span__seg-label", children: labels.size }),
    /* @__PURE__ */ jsxs("label", { htmlFor: inputId.tierAll(id), className: "uipack-span__chip uipack-span__chip--all", "data-t": "*", children: [
      labels.allSizes,
      /* @__PURE__ */ jsx("span", { className: "uipack-span__num", children: model.total })
    ] }),
    tiers.map((tier, k) => /* @__PURE__ */ jsxs(
      "label",
      {
        htmlFor: inputId.tier(id, tier.id),
        className: "uipack-span__chip",
        "data-t": tier.id,
        title: tier.range,
        children: [
          tier.label,
          /* @__PURE__ */ jsx("span", { className: "uipack-span__num", children: model.tierCounts[k] })
        ]
      },
      tier.id
    ))
  ] });
}
function DealsToggle({ model }) {
  return model.deals ? /* @__PURE__ */ jsxs("label", { htmlFor: inputId.deals(model.id), className: "uipack-span__chip uipack-span__chip--toggle", "data-d": "", "aria-hidden": "true", children: [
    model.labels.deals,
    /* @__PURE__ */ jsx("span", { className: "uipack-span__num", children: model.deals })
  ] }) : null;
}
function LayerChips({ model }) {
  const { id, labels, layers } = model;
  return /* @__PURE__ */ jsxs("span", { className: "uipack-span__wrap", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("span", { className: "uipack-span__seg-label", children: labels.layer }),
    /* @__PURE__ */ jsx("label", { htmlFor: inputId.layerAll(id), className: "uipack-span__chip uipack-span__chip--all", "data-l": "*", children: labels.allLayers }),
    layers.map((layer) => /* @__PURE__ */ jsxs("label", { htmlFor: inputId.layer(id, layer.id), className: "uipack-span__chip", "data-l": layer.id, children: [
      /* @__PURE__ */ jsx("span", { className: "uipack-span__code", children: layer.abbr }),
      layer.short ?? layer.label
    ] }, layer.id))
  ] });
}
function SpanChart(props) {
  const model = buildSpanModel(props);
  const { id, labels, layers, tiers } = model;
  const level = props.headingLevel ?? 3;
  const plain = level === "none" || level === false;
  const Title = plain ? "p" : `h${level}`;
  const GroupHead = plain ? "p" : `h${props.title ? Math.min(level + 1, 6) : level}`;
  const zoneStarts = new Set(model.zones.slice(1).map((z) => z.start));
  const toggle = (where) => model.hasToggle ? /* @__PURE__ */ jsxs("label", { htmlFor: inputId.expand(id), className: `uipack-span__toggle uipack-span__toggle--${where}`, children: [
    /* @__PURE__ */ jsx("span", { className: "uipack-span__more", children: withCount(labels.showAll, model.total) }),
    /* @__PURE__ */ jsx("span", { className: "uipack-span__less", children: withCount(labels.showFeatured, model.featured) })
  ] }) : null;
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: "uipack-span",
      id,
      "aria-labelledby": props.title ? `${id}-title` : void 0,
      "data-group-by": props.groupBy === "none" ? "none" : "primary",
      "data-lean": !tiers.length && !model.deals ? "" : void 0,
      style: vars({ "--sp-cols": layers.length }),
      children: [
        /* @__PURE__ */ jsx("style", { dangerouslySetInnerHTML: { __html: spanChartCss(model) } }),
        /* @__PURE__ */ jsxs("form", { className: "uipack-span__form", method: "dialog", id: `${id}-form`, "data-shown": labels.shown, children: [
          /* @__PURE__ */ jsxs("div", { className: "uipack-span__head", children: [
            props.title ? /* @__PURE__ */ jsx(Title, { className: "uipack-span__title", id: `${id}-title`, children: props.title }) : null,
            props.caption ? /* @__PURE__ */ jsx("p", { className: "uipack-span__caption", children: props.caption }) : null,
            /* @__PURE__ */ jsx("div", { className: "uipack-span__panel", children: /* @__PURE__ */ jsx(Key, { model }) }),
            /* @__PURE__ */ jsxs("details", { className: "uipack-span__drawer", children: [
              /* @__PURE__ */ jsxs("summary", { children: [
                /* @__PURE__ */ jsx("span", { className: "uipack-span__drawer-title", children: labels.filtersAndKey }),
                /* @__PURE__ */ jsx("span", { className: "uipack-span__now-text", "data-l": "*", children: labels.allLayers }),
                layers.map((layer) => /* @__PURE__ */ jsx("span", { className: "uipack-span__now-text", "data-l": layer.id, children: layer.short ?? layer.label }, layer.id)),
                tiers.length ? /* @__PURE__ */ jsx("span", { className: "uipack-span__now-text", "data-t": "*", children: labels.allSizes }) : null,
                tiers.map((tier) => /* @__PURE__ */ jsx("span", { className: "uipack-span__now-text", "data-t": tier.id, children: tier.label }, tier.id)),
                model.deals ? /* @__PURE__ */ jsx("span", { className: "uipack-span__now-text", "data-d": "", children: labels.deals }) : null
              ] }),
              /* @__PURE__ */ jsx(Key, { model }),
              /* @__PURE__ */ jsxs("div", { className: "uipack-span__filters", children: [
                /* @__PURE__ */ jsx(LayerChips, { model }),
                /* @__PURE__ */ jsxs("span", { className: "uipack-span__wrap", children: [
                  /* @__PURE__ */ jsx(SizeControl, { model }),
                  /* @__PURE__ */ jsx(DealsToggle, { model })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("p", { className: "uipack-span__keyline", children: [
              /* @__PURE__ */ jsxs("span", { children: [
                /* @__PURE__ */ jsx("span", { className: "uipack-span__swatch uipack-span__swatch--main", "aria-hidden": "true" }),
                labels.keyMain
              ] }),
              /* @__PURE__ */ jsxs("span", { children: [
                /* @__PURE__ */ jsx("span", { className: "uipack-span__swatch uipack-span__swatch--also", "aria-hidden": "true" }),
                labels.keyAlso
              ] }),
              /* @__PURE__ */ jsx(DealsToggle, { model })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "uipack-span__toolbar", children: [
              tiers.length || model.deals ? /* @__PURE__ */ jsxs("div", { className: "uipack-span__inputs", children: [
                tiers.length ? /* @__PURE__ */ jsxs("div", { role: "radiogroup", "aria-label": labels.size, children: [
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "radio",
                      className: "uipack-span__tier-all",
                      name: `${id}-tier`,
                      id: inputId.tierAll(id),
                      value: "*",
                      defaultChecked: true,
                      "aria-label": labels.allSizes
                    }
                  ),
                  tiers.map((tier) => /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "radio",
                      className: "uipack-span__tier-input",
                      name: `${id}-tier`,
                      id: inputId.tier(id, tier.id),
                      value: tier.id,
                      "aria-label": tier.range ? `${tier.label}, ${tier.range}` : tier.label
                    },
                    tier.id
                  ))
                ] }) : null,
                model.deals ? /* @__PURE__ */ jsx(
                  "input",
                  {
                    type: "checkbox",
                    className: "uipack-span__deals-input",
                    id: inputId.deals(id),
                    "aria-label": `${labels.deals}, ${model.deals}`
                  }
                ) : null
              ] }) : null,
              /* @__PURE__ */ jsx(SizeControl, { model }),
              /* @__PURE__ */ jsx(DealsToggle, { model }),
              /* @__PURE__ */ jsxs("p", { className: "uipack-span__hint uipack-span__hint--toolbar", "aria-hidden": "true", children: [
                /* @__PURE__ */ jsx("span", { children: labels.layerHint }),
                /* @__PURE__ */ jsx("span", { children: labels.layerHintTouch })
              ] }),
              /* @__PURE__ */ jsxs("label", { className: "uipack-span__find", hidden: true, children: [
                /* @__PURE__ */ jsx("span", { className: "uipack-span__sr", children: labels.find }),
                /* @__PURE__ */ jsx("input", { type: "search", placeholder: labels.find, autoComplete: "off", spellCheck: false, "data-span-search": "" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "uipack-span__chart", children: [
            /* @__PURE__ */ jsxs("div", { className: "uipack-span__header", children: [
              /* @__PURE__ */ jsxs("div", { className: "uipack-span__now-row", children: [
                /* @__PURE__ */ jsx("span", { className: "uipack-span__now-label", children: labels.showing }),
                layers.map((layer) => /* @__PURE__ */ jsxs("label", { htmlFor: inputId.layerAll(id), className: "uipack-span__now", "data-l": layer.id, children: [
                  layer.short ?? layer.label,
                  /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\xD7" })
                ] }, layer.id)),
                tiers.map((tier) => /* @__PURE__ */ jsxs("label", { htmlFor: inputId.tierAll(id), className: "uipack-span__now", "data-t": tier.id, children: [
                  tier.label,
                  /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\xD7" })
                ] }, tier.id)),
                model.deals ? /* @__PURE__ */ jsxs("label", { htmlFor: inputId.deals(id), className: "uipack-span__now", "data-d": "", children: [
                  labels.deals,
                  /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\xD7" })
                ] }) : null,
                /* @__PURE__ */ jsx("button", { type: "reset", className: "uipack-span__clear", "aria-label": labels.clearFilters, children: labels.clear })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "uipack-span__inputs", children: [
                /* @__PURE__ */ jsxs("div", { role: "radiogroup", "aria-label": labels.layer, children: [
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "radio",
                      className: "uipack-span__all-input",
                      name: `${id}-layer`,
                      id: inputId.layerAll(id),
                      value: "*",
                      defaultChecked: true,
                      "aria-label": labels.allLayers
                    }
                  ),
                  layers.map((layer) => /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "radio",
                      className: "uipack-span__layer-input",
                      name: `${id}-layer`,
                      id: inputId.layer(id, layer.id),
                      value: layer.id,
                      "aria-label": layer.label
                    },
                    layer.id
                  ))
                ] }),
                model.hasToggle ? (
                  // Outside the form, so "Clear filters" does not collapse the list.
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "checkbox",
                      className: "uipack-span__expand",
                      id: inputId.expand(id),
                      form: `${id}-keep`,
                      defaultChecked: model.initialAll,
                      "aria-label": fill(labels.showAll, { n: model.total })
                    }
                  )
                ) : null
              ] }),
              model.zones.length ? /* @__PURE__ */ jsx("div", { className: "uipack-span__zones", "aria-hidden": "true", children: model.zones.map(({ zone, start, end }) => /* @__PURE__ */ jsx(
                "span",
                {
                  "data-zone-start": zoneStarts.has(start) ? "" : void 0,
                  style: { gridColumn: `${start + 2} / ${end + 3}` },
                  title: zone.label,
                  children: /* @__PURE__ */ jsx("span", { children: /* @__PURE__ */ jsx(CaseSafe, { text: zone.label, keep: "uipack-span__keep" }) })
                },
                zone.id
              )) }) : null,
              /* @__PURE__ */ jsxs("div", { className: "uipack-span__cols", "aria-hidden": "true", children: [
                /* @__PURE__ */ jsxs("span", { className: "uipack-span__corner", children: [
                  /* @__PURE__ */ jsxs("span", { className: "uipack-span__hint", children: [
                    /* @__PURE__ */ jsx("span", { children: labels.layerHint }),
                    /* @__PURE__ */ jsx("span", { children: labels.layerHintTouch })
                  ] }),
                  labels.company
                ] }),
                layers.map((layer, k) => /* @__PURE__ */ jsxs(
                  "label",
                  {
                    htmlFor: inputId.layer(id, layer.id),
                    className: "uipack-span__col",
                    "data-l": layer.id,
                    "data-zone-start": zoneStarts.has(k) ? "" : void 0,
                    style: { gridColumn: String(k + 2) },
                    title: layer.label,
                    children: [
                      /* @__PURE__ */ jsx("span", { className: "uipack-span__abbr", children: layer.abbr }),
                      /* @__PURE__ */ jsx("span", { className: "uipack-span__short", children: breakable(layer.short ?? layer.abbr) }),
                      /* @__PURE__ */ jsx("span", { className: "uipack-span__full", children: layer.label }),
                      /* @__PURE__ */ jsx("span", { className: "uipack-span__ccount", children: model.layerCounts[k] })
                    ]
                  },
                  layer.id
                ))
              ] })
            ] }),
            model.hasToggle ? /* @__PURE__ */ jsxs("p", { className: "uipack-span__top", children: [
              /* @__PURE__ */ jsx("span", { className: "uipack-span__more", children: fill(labels.shown, { n: model.featured, total: model.total }) }),
              /* @__PURE__ */ jsx("span", { className: "uipack-span__less", children: fill(labels.shown, { n: model.total, total: model.total }) }),
              toggle("top")
            ] }) : null,
            /* @__PURE__ */ jsxs("div", { className: "uipack-span__body", children: [
              model.zones.slice(1).map(({ zone, start }) => /* @__PURE__ */ jsx("span", { className: "uipack-span__rule", "aria-hidden": "true", style: vars({ "--k": start }) }, zone.id)),
              model.groups.map((group) => {
                const headId = `${id}-g-${group.layer?.id ?? "all"}`;
                return /* @__PURE__ */ jsxs(
                  "div",
                  {
                    className: "uipack-span__group",
                    "data-layers": group.layerIds.join(" "),
                    "data-tiers": group.tierIds.length ? group.tierIds.join(" ") : void 0,
                    "data-deals": group.hasDeal ? "" : void 0,
                    "data-k": group.keys.length ? group.keys.join(" ") : void 0,
                    "data-featured": group.featured ? "" : void 0,
                    role: plain && group.layer ? "group" : void 0,
                    "aria-labelledby": plain && group.layer ? headId : void 0,
                    children: [
                      group.layer ? /* @__PURE__ */ jsxs(GroupHead, { className: "uipack-span__group-head", id: headId, children: [
                        /* @__PURE__ */ jsx("span", { children: /* @__PURE__ */ jsx(CaseSafe, { text: group.layer.label, keep: "uipack-span__keep" }) }),
                        model.hasToggle ? /* @__PURE__ */ jsxs("span", { className: "uipack-span__count uipack-span__count--featured", children: [
                          group.featured,
                          " of ",
                          group.rows.length
                        ] }) : null,
                        /* @__PURE__ */ jsx("span", { className: "uipack-span__count uipack-span__count--total", children: group.rows.length }),
                        /* @__PURE__ */ jsx("span", { className: "uipack-span__count uipack-span__count--live", "data-span-count": "" }),
                        /* @__PURE__ */ jsx("span", { className: "uipack-span__mark", "aria-hidden": "true", style: vars({ "--k": group.index }) })
                      ] }) : null,
                      /* @__PURE__ */ jsx("ul", { className: "uipack-span__rows", role: "list", children: group.rows.map((row) => /* @__PURE__ */ jsx(Row, { row, labels }, row.item.id)) })
                    ]
                  },
                  group.layer?.id ?? "all"
                );
              }),
              /* @__PURE__ */ jsxs("div", { className: "uipack-span__empty", children: [
                /* @__PURE__ */ jsx("p", { children: labels.empty }),
                /* @__PURE__ */ jsx("button", { type: "reset", className: "uipack-span__clear", children: labels.clearFilters })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "uipack-span__nomatch", hidden: true, "data-span-nomatch": labels.noMatch, children: [
                /* @__PURE__ */ jsx("p", {}),
                /* @__PURE__ */ jsx("button", { type: "button", className: "uipack-span__clear", "data-span-clear-search": "", children: labels.clearSearch })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "uipack-span__foot", children: [
              toggle("foot"),
              /* @__PURE__ */ jsx("span", { className: "uipack-span__status", "data-span-status": "" }),
              props.asOf ? /* @__PURE__ */ jsx("span", { className: "uipack-span__asof", children: fill(labels.asOf, { date: props.asOf }) }) : null
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx("p", { className: "uipack-span__sr", "aria-live": "polite", "data-span-live": "" })
      ]
    }
  );
}
export {
  SpanChart
};
