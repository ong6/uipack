// src/charts/LayerStack.tsx
import { CaseSafe } from "./caseSafe.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var LAYER_STACK_LABELS = {
  layer: "Layer",
  layers: "layers",
  layerOne: "layer",
  check: "Check yourself",
  read: "Read the section",
  go: "Go to section",
  rails: "Across the stack"
};
var fail = (chart, message) => {
  throw new Error(`LayerStack "${chart}": ${message}`);
};
var pad = (n) => String(n).padStart(2, "0");
var sentences = (...parts) => parts.filter((p) => Boolean(p)).map((p) => p.trim().replace(/[.!?]$/, "")).join(". ");
function buildLayerStack(props) {
  const { id, layers, zones } = props;
  if (typeof id !== "string" || !/^\S+$/.test(id)) fail(String(id), "`id` must be a non-empty string without spaces");
  if (!Array.isArray(layers) || !layers.length) fail(id, "`layers` must list at least one layer");
  const labels = { ...LAYER_STACK_LABELS, ...props.labels };
  const zoneById = /* @__PURE__ */ new Map();
  for (const zone of zones ?? []) {
    if (!zone?.id) fail(id, "every zone needs an `id`");
    if (zoneById.has(zone.id)) fail(id, `zone id "${zone.id}" is used twice`);
    zoneById.set(zone.id, zone);
  }
  const index = /* @__PURE__ */ new Map();
  layers.forEach((layer, i) => {
    if (!layer?.id) fail(id, `layer ${i} needs an \`id\``);
    if (index.has(layer.id)) fail(id, `layer id "${layer.id}" is used twice`);
    if (!layer.label) fail(id, `layer "${layer.id}" needs a \`label\``);
    if (!zoneById.has(layer.zone)) fail(id, `layer "${layer.id}" names unknown zone "${layer.zone}"`);
    index.set(layer.id, i);
  });
  const runs = [];
  layers.forEach((layer, i) => {
    const last = runs[runs.length - 1];
    if (last?.zone.id === layer.zone) last.end = i;
    else if (runs.some((g) => g.zone.id === layer.zone))
      fail(id, `zone "${layer.zone}" must cover consecutive layers; "${layer.id}" is separated from the rest`);
    else runs.push({ zone: zoneById.get(layer.zone), start: i, end: i });
  });
  const range = (kind, name, from, to) => {
    const a = index.get(from);
    const b = index.get(to);
    if (a === void 0) fail(id, `${kind} "${name}" starts at unknown layer "${from}"`);
    if (b === void 0) fail(id, `${kind} "${name}" ends at unknown layer "${to}"`);
    return [Math.min(a, b), Math.max(a, b)];
  };
  const railIds = /* @__PURE__ */ new Set();
  const rails = (props.rails ?? []).map((rail) => {
    if (!rail?.id) fail(id, "every rail needs an `id`");
    if (railIds.has(rail.id)) fail(id, `rail id "${rail.id}" is used twice`);
    railIds.add(rail.id);
    if (!rail.label) fail(id, `rail "${rail.id}" needs a \`label\``);
    const [lo, hi] = range("rail", rail.id, rail.from, rail.to);
    const span2 = lo === hi ? `${labels.layerOne} ${lo + 1}` : `${labels.layers} ${lo + 1}\u2013${hi + 1}`;
    return { rail, lo, hi, span: span2 };
  });
  const brackets = (props.brackets ?? []).map((bracket) => {
    if (!bracket?.label) fail(id, "every bracket needs a `label`");
    const [lo, hi] = range("bracket", bracket.label, bracket.from, bracket.to);
    return { bracket, lo, hi };
  });
  const rows = (compact2) => {
    const at = /* @__PURE__ */ new Map();
    let r = 1;
    for (const g of [...runs].reverse()) {
      if (compact2) brackets.forEach((b, k) => b.hi === g.end && at.set(`bracket:${k}`, r++));
      at.set(`zone:${g.zone.id}`, r++);
      for (let i = g.end; i >= g.start; i--) {
        if (compact2) brackets.forEach((b, k) => b.hi === i && i !== g.end && at.set(`bracket:${k}`, r++));
        at.set(`layer:${i}`, r++);
      }
      at.set(`end:${g.zone.id}`, r++);
    }
    return at;
  };
  const wide = rows(false);
  const compact = rows(true);
  const one = (key) => ({ wide: [wide.get(key) ?? 0, 1], compact: [compact.get(key), 1] });
  const span = (lo, hi, map) => {
    const top = map.get(`layer:${hi}`);
    return [top, map.get(`layer:${lo}`) - top + 1];
  };
  const box = (zone, map) => {
    const top = map.get(`zone:${zone}`);
    return [top, map.get(`end:${zone}`) - top + 1];
  };
  const zonesTopDown = [...runs].reverse().map((g) => {
    return {
      ...g,
      place: one(`zone:${g.zone.id}`),
      box: { wide: box(g.zone.id, wide), compact: box(g.zone.id, compact) },
      endRow: one(`end:${g.zone.id}`),
      layers: layers.map((layer, i) => ({ layer, i, number: pad(i + 1), place: one(`layer:${i}`) })).filter(({ i }) => i >= g.start && i <= g.end).reverse(),
      brackets: brackets.map((b, k2) => ({
        ...b,
        place: { wide: span(b.lo, b.hi, wide), compact: [compact.get(`bracket:${k2}`), 1] }
      })).filter((b) => b.hi >= g.start && b.hi <= g.end)
    };
  });
  return {
    id,
    labels,
    zones: zonesTopDown,
    rails: rails.map((x) => ({ ...x, place: { wide: span(x.lo, x.hi, wide), compact: span(x.lo, x.hi, compact) } })),
    brackets: brackets.length
  };
}
var place = (p, extra = {}) => ({ "--rw": `${p.wide[0]} / span ${p.wide[1]}`, "--rc": `${p.compact[0]} / span ${p.compact[1]}`, ...extra });
function LayerStack(props) {
  const model = buildLayerStack(props);
  const { id, labels } = model;
  const level = props.headingLevel ?? 3;
  const plain = level === "none" || level === false;
  const Title = plain ? "p" : `h${level}`;
  const Sub = plain ? "p" : `h${props.title ? Math.min(level + 1, 6) : level}`;
  const go = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "uipack-stack__go-text", "aria-hidden": "true", children: labels.go }),
    /* @__PURE__ */ jsx("span", { className: "uipack-stack__go", "aria-hidden": "true" })
  ] });
  const arrow = /* @__PURE__ */ jsx("span", { className: "uipack-stack__arrow", "aria-hidden": "true" });
  const keep = (text) => /* @__PURE__ */ jsx(CaseSafe, { text, keep: "uipack-stack__keep" });
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: "uipack-stack",
      id,
      "aria-labelledby": props.title ? `${id}-title` : void 0,
      "data-rails": model.rails.length,
      "data-brackets": model.brackets ? "" : void 0,
      style: { "--ls-rails": model.rails.length },
      children: [
        props.title || props.caption ? /* @__PURE__ */ jsxs("div", { className: "uipack-stack__head", children: [
          props.title ? /* @__PURE__ */ jsx(Title, { className: "uipack-stack__title", id: `${id}-title`, children: props.title }) : null,
          props.caption ? /* @__PURE__ */ jsx("p", { className: "uipack-stack__caption", children: props.caption }) : null
        ] }) : null,
        /* @__PURE__ */ jsxs("div", { className: "uipack-stack__grid", children: [
          model.zones.map((g) => {
            const headId = `${id}-z-${g.zone.id}`;
            return /* @__PURE__ */ jsxs(
              "div",
              {
                className: "uipack-stack__zone",
                role: plain ? "group" : void 0,
                "aria-labelledby": plain ? headId : void 0,
                children: [
                  /* @__PURE__ */ jsx("span", { className: "uipack-stack__box", "aria-hidden": "true", style: place(g.box) }),
                  g.brackets.map(({ bracket, lo, hi, place: p }) => /* @__PURE__ */ jsxs(
                    "p",
                    {
                      className: "uipack-stack__bracket",
                      "data-inside": hi !== g.end ? "" : void 0,
                      style: place(p),
                      children: [
                        /* @__PURE__ */ jsx("span", { children: bracket.label }),
                        /* @__PURE__ */ jsxs("span", { className: "uipack-stack__sr", children: [
                          ", ",
                          labels.layers,
                          " ",
                          lo + 1,
                          "\u2013",
                          hi + 1
                        ] })
                      ]
                    },
                    `${bracket.label}-${lo}`
                  )),
                  /* @__PURE__ */ jsxs(Sub, { className: "uipack-stack__zone-head", id: headId, style: place(g.place), children: [
                    /* @__PURE__ */ jsx("span", { children: keep(g.zone.label) }),
                    g.zone.note ? /* @__PURE__ */ jsx("span", { className: "uipack-stack__note", children: keep(g.zone.note) }) : null
                  ] }),
                  g.layers.map(({ layer, number, place: p }) => {
                    const face = /* @__PURE__ */ jsxs(Fragment, { children: [
                      /* @__PURE__ */ jsxs("span", { className: "uipack-stack__index", children: [
                        /* @__PURE__ */ jsxs("span", { className: "uipack-stack__sr", children: [
                          labels.layer,
                          " "
                        ] }),
                        number
                      ] }),
                      " ",
                      /* @__PURE__ */ jsxs("span", { className: "uipack-stack__text", children: [
                        /* @__PURE__ */ jsxs("b", { children: [
                          layer.label,
                          /* @__PURE__ */ jsx("span", { className: "uipack-stack__sr", children: "." })
                        ] }),
                        " ",
                        /* @__PURE__ */ jsx("span", { className: "uipack-stack__summary", children: layer.summary })
                      ] }),
                      layer.metric ? /* @__PURE__ */ jsxs("span", { className: "uipack-stack__metric", children: [
                        /* @__PURE__ */ jsx("span", { className: "uipack-stack__sr", children: "." }),
                        " ",
                        /* @__PURE__ */ jsx("strong", { children: layer.metric.value }),
                        " ",
                        /* @__PURE__ */ jsx("span", { children: layer.metric.label })
                      ] }) : null
                    ] });
                    const common = { id: `${id}-${layer.id}`, style: place(p) };
                    const said = sentences(
                      `${labels.layer} ${number} ${layer.label}`,
                      layer.summary,
                      layer.metric && `${layer.metric.value} ${layer.metric.label}`
                    );
                    if (layer.detail) {
                      return /* @__PURE__ */ jsxs("details", { className: "uipack-stack__band", ...common, children: [
                        /* @__PURE__ */ jsxs("summary", { className: "uipack-stack__face", "aria-label": said, children: [
                          face,
                          /* @__PURE__ */ jsx("i", { "aria-hidden": "true" })
                        ] }),
                        /* @__PURE__ */ jsxs("div", { className: "uipack-stack__detail", children: [
                          /* @__PURE__ */ jsxs("p", { children: [
                            /* @__PURE__ */ jsx("span", { className: "uipack-stack__check", children: labels.check }),
                            " ",
                            layer.detail
                          ] }),
                          layer.href ? /* @__PURE__ */ jsxs("a", { className: "uipack-stack__read", href: layer.href, children: [
                            labels.read,
                            " ",
                            /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\u2193" })
                          ] }) : null
                        ] })
                      ] }, layer.id);
                    }
                    return layer.href ? /* @__PURE__ */ jsxs(
                      "a",
                      {
                        className: "uipack-stack__band uipack-stack__face",
                        href: layer.href,
                        "aria-label": sentences(said, labels.go),
                        ...common,
                        children: [
                          face,
                          go
                        ]
                      },
                      layer.id
                    ) : /* @__PURE__ */ jsx("div", { className: "uipack-stack__band uipack-stack__face", ...common, children: face }, layer.id);
                  }),
                  /* @__PURE__ */ jsx("span", { className: "uipack-stack__end", "aria-hidden": "true", style: place(g.endRow) })
                ]
              },
              g.zone.id
            );
          }),
          model.rails.map(({ rail, span, place: p }, k) => {
            const style = place(p, { "--cn": k + 2, "--cw": k + 3 });
            const name = `${rail.label}, ${span}`;
            const label = /* @__PURE__ */ jsxs("span", { className: "uipack-stack__rail-label", children: [
              keep(rail.short ?? rail.label),
              rail.href ? /* @__PURE__ */ jsxs(Fragment, { children: [
                " ",
                arrow
              ] }) : null
            ] });
            return rail.href ? /* @__PURE__ */ jsx("a", { className: "uipack-stack__rail", href: rail.href, style, "aria-label": name, title: rail.summary, children: label }, rail.id) : /* @__PURE__ */ jsx("span", { className: "uipack-stack__rail", style, role: "note", "aria-label": name, title: rail.summary, children: label }, rail.id);
          })
        ] }),
        model.rails.length ? /* @__PURE__ */ jsxs("div", { className: "uipack-stack__across", children: [
          /* @__PURE__ */ jsx(Sub, { className: "uipack-stack__across-head", id: `${id}-across`, children: labels.rails }),
          /* @__PURE__ */ jsx("ul", { role: "list", "aria-labelledby": `${id}-across`, children: model.rails.map(({ rail, span }) => {
            const body = /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("b", { children: rail.label }),
              /* @__PURE__ */ jsx("span", { className: "uipack-stack__span", children: span }),
              rail.summary ? /* @__PURE__ */ jsx("span", { className: "uipack-stack__across-summary", children: rail.summary }) : null,
              rail.href ? arrow : null
            ] });
            return /* @__PURE__ */ jsx("li", { children: rail.href ? /* @__PURE__ */ jsx("a", { className: "uipack-stack__node", href: rail.href, children: body }) : /* @__PURE__ */ jsx("span", { className: "uipack-stack__node", children: body }) }, rail.id);
          }) })
        ] }) : null
      ]
    }
  );
}
export {
  LAYER_STACK_LABELS,
  LayerStack,
  buildLayerStack
};
