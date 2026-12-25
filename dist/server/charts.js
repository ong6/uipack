import {
  prefersReducedMotion
} from "./chunk-RLRWFPHV.js";
import {
  TrendSparkline
} from "./chunk-IP2FB4K2.js";
var DEFAULT_LABELS = {
  company: "Company",
  showAll: "Show all {n} companies",
  showFeatured: "Show the {n} featured",
  shown: "{n} of {total} shown",
  layer: "Layer",
  allLayers: "All layers",
  size: "Size",
  allSizes: "All sizes",
  deals: "Deals",
  showing: "Showing",
  clear: "Clear",
  clearFilters: "Clear filters",
  filtersAndKey: "Filters and key",
  empty: "Nothing matches these filters.",
  main: "Main layer",
  also: "Also in",
  keyBars: "Bars",
  keyDeals: "Deals",
  keySize: "Size",
  keyType: "Type",
  keyMain: "Main",
  keyAlso: "Also in",
  valueLegend: "largest first",
  tagLegend: "tag",
  legendAcquired: "acquired",
  legendPending: "pending",
  legendLicensed: "licensed",
  legendShutdown: "shut down",
  layerHint: "Click a column to filter",
  layerHintTouch: "Tap a column to filter",
  find: "Find a company",
  noMatch: "No company matches \u201C{q}\u201D",
  clearSearch: "Clear",
  asOf: "As of {date}",
  website: "Website",
  source: "Source",
  acquired: "Acquired by {label}",
  pending: "Sale agreed to {label}",
  licensed: "Technology licensed to {label}",
  shutdown: "Shut down"
}, fill = (template, values) => template.replace(/\{(\w+)\}/g, (match, key) => key in values ? String(values[key]) : match), filterKey = ({ layer, tier, deals }) => `${layer ?? "*"}|${tier ?? "*"}|${deals ? "d" : "*"}`, fail = (chart, message) => {
  throw new Error(`SpanChart "${chart}": ${message}`);
}, NO_SPACE = /^\S+$/, STATUS_KINDS = ["acquired", "pending", "licensed", "shutdown"];
function monogram(name) {
  const words = name.replace(/([a-z])([A-Z])/g, "$1 $2").split(/[\s-]+/).map((w) => w.replace(/^[^\p{L}\p{N}]+/u, "")).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  const word = words[0] ?? "?";
  return word[0].toUpperCase() + (word[1] ?? "");
}
function spanRuns(columns, main) {
  const runs = [];
  for (const c of columns) {
    const last = runs[runs.length - 1];
    last && c === last.end + 1 ? last.end = c : runs.push({ start: c, end: c, main: null });
  }
  for (const run of runs) main >= run.start && main <= run.end && (run.main = main);
  return runs;
}
var statusShort = (label = "") => label.split(",")[0].trim();
function statusBadge(status) {
  if (status.kind === "shutdown") return "shut";
  const who = statusShort(status.label);
  return `${status.kind === "licensed" ? "\u219D" : "\u2192"} ${who}`;
}
function statusSentence(status, labels) {
  return status.kind === "shutdown" ? status.label ? `${labels.shutdown}, ${status.label}` : labels.shutdown : fill(labels[status.kind], { label: status.label ?? "" });
}
var ADVANCE = {
  11: "7r98eai1i1qwk98wb7b7dei18wde8w8wi6dihbhzighriagtifia8w8wi1i1i1etprjfirkakjgygal1l683fpiyg7orl1lqi6lqipi8i0kvjbrfjiiviob78wb7i1fre2fuhkfzhkgbaphfgx7e7efs7lowgsguhghgbheuargsfmmdf9frfeb77qb7i1",
  12: "7l92e4hwhwqqk38qb1b1d8hw8qd88q8qi0dch5htiahli4goi9i48q8qhwhwhwenplj9ilk4kdgsg5kvl07xfjisg1olkvlki0lkiji2hvkpj5r9jcipijb18qb1hwfldwfoheftheg5ajhagr7878fn7forgmgphbhabbeoalgmfgm7f3flf8b17kb1hw"
}, advance = (px) => {
  const table = ADVANCE[px <= 11 ? 11 : 12];
  return (ch) => {
    const i = ch.charCodeAt(0) - 32;
    return i >= 0 && i < 95 ? parseInt(table.slice(i * 2, i * 2 + 2), 36) / 1e3 : 0.6;
  };
};
function textWidth(text, px, tracking = 0) {
  const em = advance(px);
  let w = 0;
  for (const ch of text) w += em(ch) + tracking;
  return w * px;
}
function twoLineWidth(label, px = 12, tracking = 0) {
  const words = label.split(/(?<=-)|\s+/).filter(Boolean), join = (parts) => parts.join(" ").replace(/- /g, "-"), w = (t) => textWidth(t, px, tracking);
  let best = w(label);
  for (let i = 1; i < words.length; i++) best = Math.min(best, Math.max(w(join(words.slice(0, i))), w(join(words.slice(i)))));
  return Math.max(best, ...words.map(w));
}
function fullLabelColumn(labels, px = 12, gap = LABEL_GAP, tracking = 0) {
  const w = labels.map((l) => twoLineWidth(l, px, tracking));
  return Math.max(...w.map((x, i) => Math.max(x + 2, i ? (x + w[i - 1]) / 2 + gap : 0)));
}
var NARROW_BELOW = 640, ROOMY_FROM = 1e3, NAME_WIDTH = [216, 240], SIDE_PADDING = [0, 0], SHORT_MIN = 48, LABEL_GAP = 8, SHORT_TRACKING = -0.01;
function columnWidth(c, layers, wide) {
  const roomy = c >= ROOMY_FROM ? 1 : 0;
  return (c - 2 * SIDE_PADDING[roomy] - (wide ? NAME_WIDTH[roomy] : 0)) / layers;
}
function from(ok, floor = 0) {
  let w = 2400;
  for (let c = 2400; c >= floor && ok(c); c--)
    w = c;
  return w;
}
function spanThresholds(layers) {
  const n = layers.length, shortCol = Math.max(
    SHORT_MIN,
    fullLabelColumn(
      layers.map((l) => (l.short ?? l.abbr).replace(/-/g, "- ")),
      11,
      LABEL_GAP,
      SHORT_TRACKING
    )
  ), wide = from((c) => columnWidth(c, n, !0) >= shortCol, NARROW_BELOW), col = (c) => columnWidth(c, n, c >= wide), full = fullLabelColumn(
    layers.map((l) => l.label),
    11
  ), large = fullLabelColumn(
    layers.map((l) => l.label),
    12
  ), short = from((c) => col(c) >= shortCol, 200), codeCol = Math.max(...layers.map((l) => l.abbr.length)) * 6.6 + LABEL_GAP, stagger = from((c) => col(c) >= codeCol, 200), fullAt = Math.max(
    short,
    from((c) => col(c) >= full, 200)
  );
  return {
    stagger,
    wide,
    short,
    full: fullAt,
    large: Math.max(
      fullAt,
      from((c) => col(c) >= large, 200)
    )
  };
}
var matches = (row, f) => (f.layer === null || row.layerIds.includes(f.layer)) && (f.tier === null || row.tier?.id === f.tier) && (!f.deals || row.deal);
function buildSpanModel(input) {
  const { id, layers, items } = input;
  (typeof id != "string" || !NO_SPACE.test(id)) && fail(String(id), "`id` must be a non-empty string without spaces"), (!Array.isArray(layers) || layers.length === 0) && fail(id, "`layers` must list at least one layer"), Array.isArray(items) || fail(id, "`items` must be an array");
  const labels = { ...DEFAULT_LABELS, ...input.labels }, layerIndex = /* @__PURE__ */ new Map();
  layers.forEach((layer, i) => {
    (!layer || typeof layer.id != "string" || !NO_SPACE.test(layer.id)) && fail(id, `layer ${i} needs an \`id\` without spaces`), layerIndex.has(layer.id) && fail(id, `layer id "${layer.id}" is used twice`), layer.label || fail(id, `layer "${layer.id}" needs a \`label\``), layer.abbr || fail(id, `layer "${layer.id}" needs an \`abbr\` (a short code such as "INF")`), layerIndex.set(layer.id, i);
  });
  const known = () => [...layerIndex.keys()].join(", "), tiers = input.tiers ?? [], tierById = /* @__PURE__ */ new Map();
  tiers.forEach((tier, i) => {
    (!tier || typeof tier.id != "string" || !NO_SPACE.test(tier.id)) && fail(id, `tier ${i} needs an \`id\` without spaces`), tierById.has(tier.id) && fail(id, `tier id "${tier.id}" is used twice`), tier.label || fail(id, `tier "${tier.id}" needs a \`label\``), tierById.set(tier.id, tier);
  });
  const zoneById = /* @__PURE__ */ new Map();
  for (const zone of input.zones ?? [])
    (!zone || !zone.id) && fail(id, "every zone needs an `id`"), zoneById.has(zone.id) && fail(id, `zone id "${zone.id}" is used twice`), zoneById.set(zone.id, zone);
  const zones = [];
  layers.forEach((layer, i) => {
    if (layer.zone === void 0) return;
    const zone = zoneById.get(layer.zone);
    zone || fail(id, `layer "${layer.id}" names unknown zone "${layer.zone}"`);
    const last = zones[zones.length - 1];
    last && last.zone.id === layer.zone && last.end === i - 1 ? last.end = i : zones.some((z) => z.zone.id === layer.zone) ? fail(id, `zone "${layer.zone}" must cover consecutive layers; "${layer.id}" is separated from the rest`) : zones.push({ zone, start: i, end: i });
  });
  const seen = /* @__PURE__ */ new Set(), rows = items.map((item, i) => {
    (!item || typeof item.id != "string" || !item.id) && fail(id, `item ${i} needs an \`id\``), seen.has(item.id) && fail(id, `item id "${item.id}" is used twice`), seen.add(item.id), item.name || fail(id, `item "${item.id}" needs a \`name\``);
    const primaryIndex = layerIndex.get(item.primary);
    primaryIndex === void 0 && fail(id, `item "${item.id}" has unknown primary layer "${item.primary}". Known layers: ${known()}`);
    for (const extra of item.also ?? [])
      layerIndex.has(extra) || fail(id, `item "${item.id}" lists unknown layer "${extra}" in \`also\`. Known layers: ${known()}`);
    item.status && (STATUS_KINDS.includes(item.status.kind) || fail(id, `item "${item.id}" has unknown status kind "${item.status.kind}"`), item.status.kind !== "shutdown" && !item.status.label && fail(id, `item "${item.id}" needs a status \`label\` naming the counterparty`)), item.tier !== void 0 && !tierById.has(item.tier) && fail(
      id,
      tiers.length ? `item "${item.id}" has unknown tier "${item.tier}". Known tiers: ${[...tierById.keys()].join(", ")}` : `item "${item.id}" has a tier but the chart has no \`tiers\``
    ), item.value !== void 0 && !Number.isFinite(item.value) && fail(id, `item "${item.id}" has a non-numeric \`value\``);
    const tier = item.tier !== void 0 ? tierById.get(item.tier) : null, columns = [.../* @__PURE__ */ new Set([primaryIndex, ...(item.also ?? []).map((l) => layerIndex.get(l))])].sort((a, b) => a - b), alsoLabels = columns.filter((c) => c !== primaryIndex).map((c) => layers[c].label), statusText = item.status ? statusSentence(item.status, labels) : null, size = [item.valueLabel, tier?.label].filter(Boolean).join(", "), sentence = [
      `${item.name}.`,
      `${labels.main}: ${layers[primaryIndex].label}.`,
      alsoLabels.length ? `${labels.also}: ${alsoLabels.join(", ")}.` : "",
      size ? `${labels.size}: ${size}.` : "",
      statusText ? `${statusText}.` : "",
      item.tags?.length ? `${item.tags.join(", ")}.` : ""
    ].filter(Boolean).join(" ");
    return {
      item,
      columns,
      runs: spanRuns(columns, primaryIndex),
      layerIds: columns.map((c) => layers[c].id),
      layerLabels: [layers[primaryIndex].label, ...alsoLabels],
      primaryIndex,
      tier,
      deal: !!(item.status && item.status.kind !== "shutdown"),
      monogram: monogram(item.name),
      sentence,
      statusText,
      badge: item.status ? statusBadge(item.status) : null
    };
  }), byName = new Intl.Collator("en", { sensitivity: "base", numeric: !0 }), order = (a, b) => (b.item.value ?? -1 / 0) - (a.item.value ?? -1 / 0) || byName.compare(a.item.name, b.item.name), unique = (values) => [...new Set(values)], groups = (input.groupBy === "none" ? rows.length ? [{ layer: null, index: -1, members: rows }] : [] : layers.map((layer, i) => ({ layer, index: i, members: rows.filter((r) => r.primaryIndex === i) })).filter((g) => g.members.length)).map(({ layer, index, members }) => ({
    layer,
    index,
    rows: [...members].sort(order),
    featured: members.filter((r) => r.item.featured).length,
    layerIds: unique(members.flatMap((r) => r.layerIds)).sort((a, b) => layerIndex.get(a) - layerIndex.get(b)),
    tierIds: tiers.map((t) => t.id).filter((t) => members.some((r) => r.tier?.id === t)),
    hasDeal: members.some((r) => r.deal),
    keys: []
  })), dealOptions = rows.some((r) => r.deal) ? [!1, !0] : [!1], states = [];
  for (const layer of [null, ...layers.map((l) => l.id)])
    for (const tier of [null, ...tiers.map((t) => t.id)])
      for (const deals of dealOptions) (layer !== null || tier !== null || deals) && states.push({ layer, tier, deals });
  const active = (f) => +(f.layer !== null) + +(f.tier !== null) + Number(f.deals), passesEach = (g, f) => (f.layer === null || g.layerIds.includes(f.layer)) && (f.tier === null || g.tierIds.includes(f.tier)) && (!f.deals || g.hasDeal), groupRules = [];
  for (const f of states) {
    if (active(f) < 2 || !groups.filter((g) => passesEach(g, f) && !g.rows.some((r) => matches(r, f))).length) continue;
    const key = filterKey(f);
    groupRules.push({ filter: f, key });
    for (const g of groups) g.rows.some((r) => matches(r, f)) && g.keys.push(key);
  }
  const empty = states.filter((f) => !rows.some((r) => matches(r, f))), within = (a, b) => (a.layer === null || a.layer === b.layer) && (a.tier === null || a.tier === b.tier) && (!a.deals || b.deals) && filterKey(a) !== filterKey(b), emptyStates = empty.filter((f) => !empty.some((g) => within(g, f))), featured = rows.filter((r) => r.item.featured).length, hasToggle = featured > 0 && featured < rows.length;
  return {
    id,
    layers,
    tiers,
    zones,
    groups,
    total: rows.length,
    featured,
    deals: rows.filter((r) => r.deal).length,
    tierCounts: tiers.map((t) => rows.filter((r) => r.tier?.id === t.id).length),
    layerCounts: layers.map((l) => rows.filter((r) => r.layerIds.includes(l.id)).length),
    hasToggle,
    initialAll: !hasToggle || input.initial === "all",
    labels,
    thresholds: spanThresholds(layers),
    groupRules,
    emptyStates,
    samples: {
      value: rows.filter((r) => r.item.valueLabel && r.item.value !== void 0).sort((a, b) => b.item.value - a.item.value)[0]?.item.valueLabel ?? null,
      tag: rows.find((r) => r.item.tags?.length)?.item.tags[0] ?? null,
      badges: STATUS_KINDS.filter((kind) => rows.some((r) => r.item.status?.kind === kind))
    }
  };
}
var cssIdent = (value) => value.replace(/[^a-zA-Z0-9_\u00a0-\uffff-]/g, (c) => `\\${c.codePointAt(0).toString(16)} `).replace(/^(-?)(\d)/, (_, dash, d) => `${dash}\\3${d} `), cssString = (value) => `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/</g, "\\3c ").replace(/\n/g, "\\a ")}"`, inputId = {
  layer: (chart, layer) => `${chart}-layer-${layer}`,
  layerAll: (chart) => `${chart}-layer-all`,
  tier: (chart, tier) => `${chart}-tier-${tier}`,
  tierAll: (chart) => `${chart}-tier-all`,
  deals: (chart) => `${chart}-deals`,
  expand: (chart) => `${chart}-all`
};
function spanChartCss(model) {
  const id = model.id, root = `#${cssIdent(id)}`, on = (input, pseudo = "checked") => `:has(#${cssIdent(input)}:${pseudo})`, state = (f) => `${root}${f.layer !== null ? on(inputId.layer(id, f.layer)) : ""}${f.tier !== null ? on(inputId.tier(id, f.tier)) : ""}${f.deals ? on(inputId.deals(id)) : ""}`, rules = [];
  model.layers.forEach((layer, k) => {
    const input = inputId.layer(id, layer.id), value = cssString(layer.id);
    rules.push(`${root}${on(input)}{--sp-active:${k}}`), rules.push(`${root}${on(input)} [data-l=${value}]{--sp-sel:1;--sp-now:inline-flex;--sp-now-text:inline}`), rules.push(`${root}${on(input, "focus-visible")} [data-l=${value}]{--sp-focus:1}`), rules.push(
      `${root}${on(input)} .uipack-span__item:not([data-layers~=${value}]),${root}${on(input)} .uipack-span__group:not([data-layers~=${value}]){display:none}`
    );
  });
  for (const tier of model.tiers) {
    const input = inputId.tier(id, tier.id), value = cssString(tier.id);
    rules.push(`${root}${on(input)} [data-t=${value}]{--sp-sel:1;--sp-now:inline-flex;--sp-now-text:inline}`), rules.push(`${root}${on(input, "focus-visible")} [data-t=${value}]{--sp-focus:1}`), rules.push(
      `${root}${on(input)} .uipack-span__item:not([data-tier=${value}]),${root}${on(input)} .uipack-span__group:not([data-tiers~=${value}]){display:none}`
    );
  }
  rules.push(
    `@media (hover: hover) and (pointer: fine){${model.layers.map(
      (layer, k) => `${root}:has(.uipack-span__col[data-l=${cssString(layer.id)}]:hover){--sp-hover:${k};--sp-hover-on:block}`
    ).join("")}}`
  );
  for (const { filter, key } of model.groupRules)
    rules.push(`${state(filter)} .uipack-span__group:not([data-k~=${cssString(key)}]){display:none}`);
  for (const f of model.emptyStates) rules.push(`${state(f)} .uipack-span__empty{display:grid}`);
  const t = model.thresholds, container = (w, body) => `@container uipack-span (min-width: ${w}px){${body}}`;
  return rules.push(
    `@container uipack-span (max-width: ${t.stagger - 0.02}px){${root} .uipack-span__col:nth-child(odd){padding-bottom:22px}${root} .uipack-span__col>span{white-space:nowrap}}`,
    container(
      t.wide,
      `${root} .uipack-span__form{--sp-name-col:var(--sp-name);--sp-wide:block;--sp-stacked:none;--sp-line-cols:var(--sp-name) minmax(0,1fr);--sp-label-grow:1;--sp-line-pad:0;--sp-line-min:44px;--sp-name-pad:4px 12px 4px 0;--sp-detail-margin:0 8px 10px 56px;--sp-ccount:block}`
    ),
    // Where headers carry words the key and toolbar sit open; with codes the
    // drawer holds them, its layer chips doubling as the code key.
    container(
      t.short,
      `${root} .uipack-span__form{--sp-label-abbr:none;--sp-label-short:block;--sp-open:flex;--sp-closed:none;--sp-all-ring:2px;--sp-hint-toolbar:block;--sp-find-max:280px}`
    ),
    // No size or deals control: the search field sits on the key's row.
    container(
      t.short,
      `${root}[data-lean] .uipack-span__head{grid-template-columns:minmax(0,1fr) auto}${root}[data-lean] .uipack-span__head>*{grid-column:1/-1}${root}[data-lean] .uipack-span__panel{grid-column:1;align-self:center}${root}[data-lean] .uipack-span__toolbar{grid-column:2}${root}[data-lean] .uipack-span__find:not([hidden]){flex:none;width:260px}`
    ),
    // With the name column the hint sits in the header's corner instead.
    container(t.wide, `${root} .uipack-span__form{--sp-hint-toolbar:none}`),
    container(t.full, `${root} .uipack-span__form{--sp-label-short:none;--sp-label-full:block}`),
    container(t.large, `${root} .uipack-span__form{--sp-label-size:12px}`)
  ), rules.join(`
`);
}
import { Fragment } from "react";
import { Fragment as Fragment2, jsx } from "react/jsx-runtime";
function CaseSafe({ text, keep }) {
  const parts = text.split(/(\s+)/);
  return parts.some(mangled) ? /* @__PURE__ */ jsx(Fragment2, { children: parts.map(
    (part, i) => mangled(part) ? /* @__PURE__ */ jsx("span", { className: keep, children: part }, i) : /* @__PURE__ */ jsx(Fragment, { children: part }, i)
  ) }) : /* @__PURE__ */ jsx(Fragment2, { children: text });
}
var mangled = (word) => /\d/.test(word) && /[a-z]/.test(word) || /[a-z]/.test(word) && /^.+[A-Z]/u.test(word.replace(/^[^A-Za-z]*/, ""));
import { Fragment as Fragment3, jsx as jsx2, jsxs } from "react/jsx-runtime";
var vars = (values) => values, breakable = (text) => text.split(/(?<=-)/).map((part, i, parts) => i < parts.length - 1 ? [part, /* @__PURE__ */ jsx2("wbr", {}, i)] : part);
function Row({ row, labels }) {
  const { item } = row, meta = [
    `${labels.main}: ${row.layerLabels[0]}`,
    row.layerLabels.length > 1 ? `${labels.also}: ${row.layerLabels.slice(1).join(", ")}` : null,
    item.valueLabel || row.tier ? `${labels.size}: ${[item.valueLabel, row.tier?.label].filter(Boolean).join(", ")}` : null,
    row.statusText
  ].filter(Boolean);
  return /* @__PURE__ */ jsx2(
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
          /* @__PURE__ */ jsx2("span", { className: "uipack-span__sr", children: row.sentence }),
          /* @__PURE__ */ jsxs("span", { className: "uipack-span__line", "aria-hidden": "true", children: [
            /* @__PURE__ */ jsxs("span", { className: "uipack-span__name", children: [
              /* @__PURE__ */ jsx2("i", {}),
              item.logo ? /* @__PURE__ */ jsx2("span", { className: "uipack-span__logo", children: /* @__PURE__ */ jsx2("img", { src: item.logo, alt: "", width: 20, height: 20, loading: "lazy", decoding: "async" }) }) : /* @__PURE__ */ jsx2("span", { className: "uipack-span__logo uipack-span__logo--mono", children: row.monogram }),
              /* @__PURE__ */ jsxs("span", { className: "uipack-span__nv", children: [
                /* @__PURE__ */ jsx2("b", { title: item.name.length > 18 ? item.name : void 0, children: item.name }),
                item.valueLabel ? /* @__PURE__ */ jsx2("em", { title: item.valueLabel.length > 8 ? item.valueLabel : void 0, children: item.valueLabel }) : null
              ] }),
              row.badge || item.tags?.length ? /* @__PURE__ */ jsxs("span", { className: "uipack-span__sub", children: [
                row.badge && item.status ? /* @__PURE__ */ jsx2("span", { className: "uipack-span__badge", "data-kind": item.status.kind, children: row.badge }) : null,
                item.tags?.map((tag) => /* @__PURE__ */ jsx2("span", { className: "uipack-span__tag", children: tag }, tag))
              ] }) : null
            ] }),
            /* @__PURE__ */ jsx2("span", { className: "uipack-span__track", children: row.runs.map((run) => /* @__PURE__ */ jsx2("span", { style: vars({ "--a": run.start + 1, "--n": run.end - run.start + 1 }), children: run.main !== null ? /* @__PURE__ */ jsx2("span", { style: vars({ "--at": run.main - run.start }) }) : null }, run.start)) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "uipack-span__detail", children: [
          item.note ? /* @__PURE__ */ jsx2("p", { children: item.note }) : null,
          /* @__PURE__ */ jsxs("p", { className: "uipack-span__meta", children: [
            meta.map((text) => /* @__PURE__ */ jsx2("span", { children: text }, text)),
            item.href ? /* @__PURE__ */ jsx2("span", { children: /* @__PURE__ */ jsx2("a", { href: item.href, children: labels.website }) }) : null,
            item.source ? /* @__PURE__ */ jsx2("span", { children: /* @__PURE__ */ jsx2("a", { href: item.source, children: labels.source }) }) : null
          ] })
        ] })
      ] })
    }
  );
}
function withCount(template, n) {
  const [before, after = ""] = template.split("{n}");
  return template.includes("{n}") ? /* @__PURE__ */ jsxs(Fragment3, { children: [
    before,
    /* @__PURE__ */ jsx2("span", { className: "uipack-span__num", children: n }),
    after
  ] }) : template;
}
function Key({ model }) {
  const { labels, samples } = model, word = (kind) => labels[`legend${kind[0].toUpperCase()}${kind.slice(1)}`];
  return /* @__PURE__ */ jsxs("ul", { className: "uipack-span__key", role: "list", children: [
    /* @__PURE__ */ jsxs("li", { children: [
      /* @__PURE__ */ jsx2("span", { className: "uipack-span__key-label", children: labels.keyBars }),
      /* @__PURE__ */ jsxs("span", { className: "uipack-span__key-item", children: [
        /* @__PURE__ */ jsx2("span", { className: "uipack-span__swatch uipack-span__swatch--main", "aria-hidden": "true" }),
        labels.keyMain
      ] }),
      /* @__PURE__ */ jsxs("span", { className: "uipack-span__key-item", children: [
        /* @__PURE__ */ jsx2("span", { className: "uipack-span__swatch uipack-span__swatch--also", "aria-hidden": "true" }),
        labels.keyAlso
      ] })
    ] }),
    samples.badges.length ? /* @__PURE__ */ jsxs("li", { children: [
      /* @__PURE__ */ jsx2("span", { className: "uipack-span__key-label", children: labels.keyDeals }),
      samples.badges.map((kind) => /* @__PURE__ */ jsxs("span", { className: "uipack-span__key-item", children: [
        /* @__PURE__ */ jsx2("span", { className: "uipack-span__badge", "data-kind": kind, "aria-hidden": "true", children: kind === "shutdown" ? "shut" : kind === "licensed" ? "\u219D" : "\u2192" }),
        word(kind)
      ] }, kind))
    ] }) : null,
    samples.value ? /* @__PURE__ */ jsxs("li", { children: [
      /* @__PURE__ */ jsx2("span", { className: "uipack-span__key-label", children: labels.keySize }),
      /* @__PURE__ */ jsxs("span", { className: "uipack-span__key-item", children: [
        /* @__PURE__ */ jsx2("em", { className: "uipack-span__sample", children: samples.value }),
        labels.valueLegend
      ] })
    ] }) : null,
    samples.tag ? /* @__PURE__ */ jsxs("li", { children: [
      /* @__PURE__ */ jsx2("span", { className: "uipack-span__key-label", children: labels.keyType }),
      /* @__PURE__ */ jsxs("span", { className: "uipack-span__key-item", children: [
        /* @__PURE__ */ jsx2("span", { className: "uipack-span__tag", children: samples.tag }),
        labels.tagLegend
      ] })
    ] }) : null
  ] });
}
function SizeControl({ model }) {
  const { id, labels, tiers } = model;
  return tiers.length ? /* @__PURE__ */ jsxs("span", { className: "uipack-span__seg", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx2("span", { className: "uipack-span__seg-label", children: labels.size }),
    /* @__PURE__ */ jsxs("label", { htmlFor: inputId.tierAll(id), className: "uipack-span__chip uipack-span__chip--all", "data-t": "*", children: [
      labels.allSizes,
      /* @__PURE__ */ jsx2("span", { className: "uipack-span__num", children: model.total })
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
          /* @__PURE__ */ jsx2("span", { className: "uipack-span__num", children: model.tierCounts[k] })
        ]
      },
      tier.id
    ))
  ] }) : null;
}
function DealsToggle({ model }) {
  return model.deals ? /* @__PURE__ */ jsxs("label", { htmlFor: inputId.deals(model.id), className: "uipack-span__chip uipack-span__chip--toggle", "data-d": "", "aria-hidden": "true", children: [
    model.labels.deals,
    /* @__PURE__ */ jsx2("span", { className: "uipack-span__num", children: model.deals })
  ] }) : null;
}
function LayerChips({ model }) {
  const { id, labels, layers } = model;
  return /* @__PURE__ */ jsxs("span", { className: "uipack-span__wrap", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx2("span", { className: "uipack-span__seg-label", children: labels.layer }),
    /* @__PURE__ */ jsx2("label", { htmlFor: inputId.layerAll(id), className: "uipack-span__chip uipack-span__chip--all", "data-l": "*", children: labels.allLayers }),
    layers.map((layer) => /* @__PURE__ */ jsxs("label", { htmlFor: inputId.layer(id, layer.id), className: "uipack-span__chip", "data-l": layer.id, children: [
      /* @__PURE__ */ jsx2("span", { className: "uipack-span__code", children: layer.abbr }),
      layer.short ?? layer.label
    ] }, layer.id))
  ] });
}
function SpanChart(props) {
  const model = buildSpanModel(props), { id, labels, layers, tiers } = model, level = props.headingLevel ?? 3, plain = level === "none" || level === !1, Title = plain ? "p" : `h${level}`, GroupHead = plain ? "p" : `h${props.title ? Math.min(level + 1, 6) : level}`, zoneStarts = new Set(model.zones.slice(1).map((z) => z.start)), toggle = (where) => model.hasToggle ? /* @__PURE__ */ jsxs("label", { htmlFor: inputId.expand(id), className: `uipack-span__toggle uipack-span__toggle--${where}`, children: [
    /* @__PURE__ */ jsx2("span", { className: "uipack-span__more", children: withCount(labels.showAll, model.total) }),
    /* @__PURE__ */ jsx2("span", { className: "uipack-span__less", children: withCount(labels.showFeatured, model.featured) })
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
        /* @__PURE__ */ jsx2("style", { dangerouslySetInnerHTML: { __html: spanChartCss(model) } }),
        /* @__PURE__ */ jsxs("form", { className: "uipack-span__form", method: "dialog", id: `${id}-form`, "data-shown": labels.shown, children: [
          /* @__PURE__ */ jsxs("div", { className: "uipack-span__head", children: [
            props.title ? /* @__PURE__ */ jsx2(Title, { className: "uipack-span__title", id: `${id}-title`, children: props.title }) : null,
            props.caption ? /* @__PURE__ */ jsx2("p", { className: "uipack-span__caption", children: props.caption }) : null,
            /* @__PURE__ */ jsx2("div", { className: "uipack-span__panel", children: /* @__PURE__ */ jsx2(Key, { model }) }),
            /* @__PURE__ */ jsxs("details", { className: "uipack-span__drawer", children: [
              /* @__PURE__ */ jsxs("summary", { children: [
                /* @__PURE__ */ jsx2("span", { className: "uipack-span__drawer-title", children: labels.filtersAndKey }),
                /* @__PURE__ */ jsx2("span", { className: "uipack-span__now-text", "data-l": "*", children: labels.allLayers }),
                layers.map((layer) => /* @__PURE__ */ jsx2("span", { className: "uipack-span__now-text", "data-l": layer.id, children: layer.short ?? layer.label }, layer.id)),
                tiers.length ? /* @__PURE__ */ jsx2("span", { className: "uipack-span__now-text", "data-t": "*", children: labels.allSizes }) : null,
                tiers.map((tier) => /* @__PURE__ */ jsx2("span", { className: "uipack-span__now-text", "data-t": tier.id, children: tier.label }, tier.id)),
                model.deals ? /* @__PURE__ */ jsx2("span", { className: "uipack-span__now-text", "data-d": "", children: labels.deals }) : null
              ] }),
              /* @__PURE__ */ jsx2(Key, { model }),
              /* @__PURE__ */ jsxs("div", { className: "uipack-span__filters", children: [
                /* @__PURE__ */ jsx2(LayerChips, { model }),
                /* @__PURE__ */ jsxs("span", { className: "uipack-span__wrap", children: [
                  /* @__PURE__ */ jsx2(SizeControl, { model }),
                  /* @__PURE__ */ jsx2(DealsToggle, { model })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("p", { className: "uipack-span__keyline", children: [
              /* @__PURE__ */ jsxs("span", { children: [
                /* @__PURE__ */ jsx2("span", { className: "uipack-span__swatch uipack-span__swatch--main", "aria-hidden": "true" }),
                labels.keyMain
              ] }),
              /* @__PURE__ */ jsxs("span", { children: [
                /* @__PURE__ */ jsx2("span", { className: "uipack-span__swatch uipack-span__swatch--also", "aria-hidden": "true" }),
                labels.keyAlso
              ] }),
              /* @__PURE__ */ jsx2(DealsToggle, { model })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "uipack-span__toolbar", children: [
              tiers.length || model.deals ? /* @__PURE__ */ jsxs("div", { className: "uipack-span__inputs", children: [
                tiers.length ? /* @__PURE__ */ jsxs("div", { role: "radiogroup", "aria-label": labels.size, children: [
                  /* @__PURE__ */ jsx2(
                    "input",
                    {
                      type: "radio",
                      className: "uipack-span__tier-all",
                      name: `${id}-tier`,
                      id: inputId.tierAll(id),
                      value: "*",
                      defaultChecked: !0,
                      "aria-label": labels.allSizes
                    }
                  ),
                  tiers.map((tier) => /* @__PURE__ */ jsx2(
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
                model.deals ? /* @__PURE__ */ jsx2(
                  "input",
                  {
                    type: "checkbox",
                    className: "uipack-span__deals-input",
                    id: inputId.deals(id),
                    "aria-label": `${labels.deals}, ${model.deals}`
                  }
                ) : null
              ] }) : null,
              /* @__PURE__ */ jsx2(SizeControl, { model }),
              /* @__PURE__ */ jsx2(DealsToggle, { model }),
              /* @__PURE__ */ jsxs("p", { className: "uipack-span__hint uipack-span__hint--toolbar", "aria-hidden": "true", children: [
                /* @__PURE__ */ jsx2("span", { children: labels.layerHint }),
                /* @__PURE__ */ jsx2("span", { children: labels.layerHintTouch })
              ] }),
              /* @__PURE__ */ jsxs("label", { className: "uipack-span__find", hidden: !0, children: [
                /* @__PURE__ */ jsx2("span", { className: "uipack-span__sr", children: labels.find }),
                /* @__PURE__ */ jsx2("input", { type: "search", placeholder: labels.find, autoComplete: "off", spellCheck: !1, "data-span-search": "" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "uipack-span__chart", children: [
            /* @__PURE__ */ jsxs("div", { className: "uipack-span__header", children: [
              /* @__PURE__ */ jsxs("div", { className: "uipack-span__now-row", children: [
                /* @__PURE__ */ jsx2("span", { className: "uipack-span__now-label", children: labels.showing }),
                layers.map((layer) => /* @__PURE__ */ jsxs("label", { htmlFor: inputId.layerAll(id), className: "uipack-span__now", "data-l": layer.id, children: [
                  layer.short ?? layer.label,
                  /* @__PURE__ */ jsx2("span", { "aria-hidden": "true", children: "\xD7" })
                ] }, layer.id)),
                tiers.map((tier) => /* @__PURE__ */ jsxs("label", { htmlFor: inputId.tierAll(id), className: "uipack-span__now", "data-t": tier.id, children: [
                  tier.label,
                  /* @__PURE__ */ jsx2("span", { "aria-hidden": "true", children: "\xD7" })
                ] }, tier.id)),
                model.deals ? /* @__PURE__ */ jsxs("label", { htmlFor: inputId.deals(id), className: "uipack-span__now", "data-d": "", children: [
                  labels.deals,
                  /* @__PURE__ */ jsx2("span", { "aria-hidden": "true", children: "\xD7" })
                ] }) : null,
                /* @__PURE__ */ jsx2("button", { type: "reset", className: "uipack-span__clear", "aria-label": labels.clearFilters, children: labels.clear })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "uipack-span__inputs", children: [
                /* @__PURE__ */ jsxs("div", { role: "radiogroup", "aria-label": labels.layer, children: [
                  /* @__PURE__ */ jsx2(
                    "input",
                    {
                      type: "radio",
                      className: "uipack-span__all-input",
                      name: `${id}-layer`,
                      id: inputId.layerAll(id),
                      value: "*",
                      defaultChecked: !0,
                      "aria-label": labels.allLayers
                    }
                  ),
                  layers.map((layer) => /* @__PURE__ */ jsx2(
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
                  /* @__PURE__ */ jsx2(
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
              model.zones.length ? /* @__PURE__ */ jsx2("div", { className: "uipack-span__zones", "aria-hidden": "true", children: model.zones.map(({ zone, start, end }) => /* @__PURE__ */ jsx2(
                "span",
                {
                  "data-zone-start": zoneStarts.has(start) ? "" : void 0,
                  style: { gridColumn: `${start + 2} / ${end + 3}` },
                  title: zone.label,
                  children: /* @__PURE__ */ jsx2("span", { children: /* @__PURE__ */ jsx2(CaseSafe, { text: zone.label, keep: "uipack-span__keep" }) })
                },
                zone.id
              )) }) : null,
              /* @__PURE__ */ jsxs("div", { className: "uipack-span__cols", "aria-hidden": "true", children: [
                /* @__PURE__ */ jsxs("span", { className: "uipack-span__corner", children: [
                  /* @__PURE__ */ jsxs("span", { className: "uipack-span__hint", children: [
                    /* @__PURE__ */ jsx2("span", { children: labels.layerHint }),
                    /* @__PURE__ */ jsx2("span", { children: labels.layerHintTouch })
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
                      /* @__PURE__ */ jsx2("span", { className: "uipack-span__abbr", children: layer.abbr }),
                      /* @__PURE__ */ jsx2("span", { className: "uipack-span__short", children: breakable(layer.short ?? layer.abbr) }),
                      /* @__PURE__ */ jsx2("span", { className: "uipack-span__full", children: layer.label }),
                      /* @__PURE__ */ jsx2("span", { className: "uipack-span__ccount", children: model.layerCounts[k] })
                    ]
                  },
                  layer.id
                ))
              ] })
            ] }),
            model.hasToggle ? /* @__PURE__ */ jsxs("p", { className: "uipack-span__top", children: [
              /* @__PURE__ */ jsx2("span", { className: "uipack-span__more", children: fill(labels.shown, { n: model.featured, total: model.total }) }),
              /* @__PURE__ */ jsx2("span", { className: "uipack-span__less", children: fill(labels.shown, { n: model.total, total: model.total }) }),
              toggle("top")
            ] }) : null,
            /* @__PURE__ */ jsxs("div", { className: "uipack-span__body", children: [
              model.zones.slice(1).map(({ zone, start }) => /* @__PURE__ */ jsx2("span", { className: "uipack-span__rule", "aria-hidden": "true", style: vars({ "--k": start }) }, zone.id)),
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
                        /* @__PURE__ */ jsx2("span", { children: /* @__PURE__ */ jsx2(CaseSafe, { text: group.layer.label, keep: "uipack-span__keep" }) }),
                        model.hasToggle ? /* @__PURE__ */ jsxs("span", { className: "uipack-span__count uipack-span__count--featured", children: [
                          group.featured,
                          " of ",
                          group.rows.length
                        ] }) : null,
                        /* @__PURE__ */ jsx2("span", { className: "uipack-span__count uipack-span__count--total", children: group.rows.length }),
                        /* @__PURE__ */ jsx2("span", { className: "uipack-span__count uipack-span__count--live", "data-span-count": "" }),
                        /* @__PURE__ */ jsx2("span", { className: "uipack-span__mark", "aria-hidden": "true", style: vars({ "--k": group.index }) })
                      ] }) : null,
                      /* @__PURE__ */ jsx2("ul", { className: "uipack-span__rows", role: "list", children: group.rows.map((row) => /* @__PURE__ */ jsx2(Row, { row, labels }, row.item.id)) })
                    ]
                  },
                  group.layer?.id ?? "all"
                );
              }),
              /* @__PURE__ */ jsxs("div", { className: "uipack-span__empty", children: [
                /* @__PURE__ */ jsx2("p", { children: labels.empty }),
                /* @__PURE__ */ jsx2("button", { type: "reset", className: "uipack-span__clear", children: labels.clearFilters })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "uipack-span__nomatch", hidden: !0, "data-span-nomatch": labels.noMatch, children: [
                /* @__PURE__ */ jsx2("p", {}),
                /* @__PURE__ */ jsx2("button", { type: "button", className: "uipack-span__clear", "data-span-clear-search": "", children: labels.clearSearch })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "uipack-span__foot", children: [
              toggle("foot"),
              /* @__PURE__ */ jsx2("span", { className: "uipack-span__status", "data-span-status": "" }),
              props.asOf ? /* @__PURE__ */ jsx2("span", { className: "uipack-span__asof", children: fill(labels.asOf, { date: props.asOf }) }) : null
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx2("p", { className: "uipack-span__sr", "aria-live": "polite", "data-span-live": "" })
      ]
    }
  );
}
import { SeriesChart } from "../charts/SeriesChart.js";
import { Fragment as Fragment4, jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";
var LAYER_STACK_LABELS = {
  layer: "Layer",
  layers: "layers",
  layerOne: "layer",
  check: "Check yourself",
  read: "Read the section",
  go: "Go to section",
  rails: "Across the stack"
}, fail2 = (chart, message) => {
  throw new Error(`LayerStack "${chart}": ${message}`);
}, pad = (n) => String(n).padStart(2, "0"), sentences = (...parts) => parts.filter((p) => !!p).map((p) => p.trim().replace(/[.!?]$/, "")).join(". ");
function buildLayerStack(props) {
  const { id, layers, zones } = props;
  (typeof id != "string" || !/^\S+$/.test(id)) && fail2(String(id), "`id` must be a non-empty string without spaces"), (!Array.isArray(layers) || !layers.length) && fail2(id, "`layers` must list at least one layer");
  const labels = { ...LAYER_STACK_LABELS, ...props.labels }, zoneById = /* @__PURE__ */ new Map();
  for (const zone of zones ?? [])
    zone?.id || fail2(id, "every zone needs an `id`"), zoneById.has(zone.id) && fail2(id, `zone id "${zone.id}" is used twice`), zoneById.set(zone.id, zone);
  const index = /* @__PURE__ */ new Map();
  layers.forEach((layer, i) => {
    layer?.id || fail2(id, `layer ${i} needs an \`id\``), index.has(layer.id) && fail2(id, `layer id "${layer.id}" is used twice`), layer.label || fail2(id, `layer "${layer.id}" needs a \`label\``), zoneById.has(layer.zone) || fail2(id, `layer "${layer.id}" names unknown zone "${layer.zone}"`), index.set(layer.id, i);
  });
  const runs = [];
  layers.forEach((layer, i) => {
    const last = runs[runs.length - 1];
    last?.zone.id === layer.zone ? last.end = i : runs.some((g) => g.zone.id === layer.zone) ? fail2(id, `zone "${layer.zone}" must cover consecutive layers; "${layer.id}" is separated from the rest`) : runs.push({ zone: zoneById.get(layer.zone), start: i, end: i });
  });
  const range = (kind, name, from2, to) => {
    const a = index.get(from2), b = index.get(to);
    return a === void 0 && fail2(id, `${kind} "${name}" starts at unknown layer "${from2}"`), b === void 0 && fail2(id, `${kind} "${name}" ends at unknown layer "${to}"`), [Math.min(a, b), Math.max(a, b)];
  }, railIds = /* @__PURE__ */ new Set(), rails = (props.rails ?? []).map((rail) => {
    rail?.id || fail2(id, "every rail needs an `id`"), railIds.has(rail.id) && fail2(id, `rail id "${rail.id}" is used twice`), railIds.add(rail.id), rail.label || fail2(id, `rail "${rail.id}" needs a \`label\``);
    const [lo, hi] = range("rail", rail.id, rail.from, rail.to), span2 = lo === hi ? `${labels.layerOne} ${lo + 1}` : `${labels.layers} ${lo + 1}\u2013${hi + 1}`;
    return { rail, lo, hi, span: span2 };
  }), brackets = (props.brackets ?? []).map((bracket) => {
    bracket?.label || fail2(id, "every bracket needs a `label`");
    const [lo, hi] = range("bracket", bracket.label, bracket.from, bracket.to);
    return { bracket, lo, hi };
  }), rows = (compact2) => {
    const at = /* @__PURE__ */ new Map();
    let r = 1;
    for (const g of [...runs].reverse()) {
      compact2 && brackets.forEach((b, k) => b.hi === g.end && at.set(`bracket:${k}`, r++)), at.set(`zone:${g.zone.id}`, r++);
      for (let i = g.end; i >= g.start; i--)
        compact2 && brackets.forEach((b, k) => b.hi === i && i !== g.end && at.set(`bracket:${k}`, r++)), at.set(`layer:${i}`, r++);
      at.set(`end:${g.zone.id}`, r++);
    }
    return at;
  }, wide = rows(!1), compact = rows(!0), one = (key) => ({ wide: [wide.get(key) ?? 0, 1], compact: [compact.get(key), 1] }), span = (lo, hi, map) => {
    const top = map.get(`layer:${hi}`);
    return [top, map.get(`layer:${lo}`) - top + 1];
  }, box = (zone, map) => {
    const top = map.get(`zone:${zone}`);
    return [top, map.get(`end:${zone}`) - top + 1];
  }, zonesTopDown = [...runs].reverse().map((g) => ({
    ...g,
    place: one(`zone:${g.zone.id}`),
    box: { wide: box(g.zone.id, wide), compact: box(g.zone.id, compact) },
    endRow: one(`end:${g.zone.id}`),
    layers: layers.map((layer, i) => ({ layer, i, number: pad(i + 1), place: one(`layer:${i}`) })).filter(({ i }) => i >= g.start && i <= g.end).reverse(),
    brackets: brackets.map((b, k2) => ({
      ...b,
      place: { wide: span(b.lo, b.hi, wide), compact: [compact.get(`bracket:${k2}`), 1] }
    })).filter((b) => b.hi >= g.start && b.hi <= g.end)
  }));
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
  const model = buildLayerStack(props), { id, labels } = model, level = props.headingLevel ?? 3, plain = level === "none" || level === !1, Title = plain ? "p" : `h${level}`, Sub = plain ? "p" : `h${props.title ? Math.min(level + 1, 6) : level}`, go = /* @__PURE__ */ jsxs2(Fragment4, { children: [
    /* @__PURE__ */ jsx3("span", { className: "uipack-stack__go-text", "aria-hidden": "true", children: labels.go }),
    /* @__PURE__ */ jsx3("span", { className: "uipack-stack__go", "aria-hidden": "true" })
  ] }), arrow = /* @__PURE__ */ jsx3("span", { className: "uipack-stack__arrow", "aria-hidden": "true" }), keep = (text) => /* @__PURE__ */ jsx3(CaseSafe, { text, keep: "uipack-stack__keep" });
  return /* @__PURE__ */ jsxs2(
    "section",
    {
      className: "uipack-stack",
      id,
      "aria-labelledby": props.title ? `${id}-title` : void 0,
      "data-rails": model.rails.length,
      "data-brackets": model.brackets ? "" : void 0,
      style: { "--ls-rails": model.rails.length },
      children: [
        props.title || props.caption ? /* @__PURE__ */ jsxs2("div", { className: "uipack-stack__head", children: [
          props.title ? /* @__PURE__ */ jsx3(Title, { className: "uipack-stack__title", id: `${id}-title`, children: props.title }) : null,
          props.caption ? /* @__PURE__ */ jsx3("p", { className: "uipack-stack__caption", children: props.caption }) : null
        ] }) : null,
        /* @__PURE__ */ jsxs2("div", { className: "uipack-stack__grid", children: [
          model.zones.map((g) => {
            const headId = `${id}-z-${g.zone.id}`;
            return /* @__PURE__ */ jsxs2(
              "div",
              {
                className: "uipack-stack__zone",
                role: plain ? "group" : void 0,
                "aria-labelledby": plain ? headId : void 0,
                children: [
                  /* @__PURE__ */ jsx3("span", { className: "uipack-stack__box", "aria-hidden": "true", style: place(g.box) }),
                  g.brackets.map(({ bracket, lo, hi, place: p }) => /* @__PURE__ */ jsxs2(
                    "p",
                    {
                      className: "uipack-stack__bracket",
                      "data-inside": hi !== g.end ? "" : void 0,
                      style: place(p),
                      children: [
                        /* @__PURE__ */ jsx3("span", { children: bracket.label }),
                        /* @__PURE__ */ jsxs2("span", { className: "uipack-stack__sr", children: [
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
                  /* @__PURE__ */ jsxs2(Sub, { className: "uipack-stack__zone-head", id: headId, style: place(g.place), children: [
                    /* @__PURE__ */ jsx3("span", { children: keep(g.zone.label) }),
                    g.zone.note ? /* @__PURE__ */ jsx3("span", { className: "uipack-stack__note", children: keep(g.zone.note) }) : null
                  ] }),
                  g.layers.map(({ layer, number, place: p }) => {
                    const face = /* @__PURE__ */ jsxs2(Fragment4, { children: [
                      /* @__PURE__ */ jsxs2("span", { className: "uipack-stack__index", children: [
                        /* @__PURE__ */ jsxs2("span", { className: "uipack-stack__sr", children: [
                          labels.layer,
                          " "
                        ] }),
                        number
                      ] }),
                      " ",
                      /* @__PURE__ */ jsxs2("span", { className: "uipack-stack__text", children: [
                        /* @__PURE__ */ jsxs2("b", { children: [
                          layer.label,
                          /* @__PURE__ */ jsx3("span", { className: "uipack-stack__sr", children: "." })
                        ] }),
                        " ",
                        /* @__PURE__ */ jsx3("span", { className: "uipack-stack__summary", children: layer.summary })
                      ] }),
                      layer.metric ? /* @__PURE__ */ jsxs2("span", { className: "uipack-stack__metric", children: [
                        /* @__PURE__ */ jsx3("span", { className: "uipack-stack__sr", children: "." }),
                        " ",
                        /* @__PURE__ */ jsx3("strong", { children: layer.metric.value }),
                        " ",
                        /* @__PURE__ */ jsx3("span", { children: layer.metric.label })
                      ] }) : null
                    ] }), common = { id: `${id}-${layer.id}`, style: place(p) }, said = sentences(
                      `${labels.layer} ${number} ${layer.label}`,
                      layer.summary,
                      layer.metric && `${layer.metric.value} ${layer.metric.label}`
                    );
                    return layer.detail ? /* @__PURE__ */ jsxs2("details", { className: "uipack-stack__band", ...common, children: [
                      /* @__PURE__ */ jsxs2("summary", { className: "uipack-stack__face", "aria-label": said, children: [
                        face,
                        /* @__PURE__ */ jsx3("i", { "aria-hidden": "true" })
                      ] }),
                      /* @__PURE__ */ jsxs2("div", { className: "uipack-stack__detail", children: [
                        /* @__PURE__ */ jsxs2("p", { children: [
                          /* @__PURE__ */ jsx3("span", { className: "uipack-stack__check", children: labels.check }),
                          " ",
                          layer.detail
                        ] }),
                        layer.href ? /* @__PURE__ */ jsxs2("a", { className: "uipack-stack__read", href: layer.href, children: [
                          labels.read,
                          " ",
                          /* @__PURE__ */ jsx3("span", { "aria-hidden": "true", children: "\u2193" })
                        ] }) : null
                      ] })
                    ] }, layer.id) : layer.href ? /* @__PURE__ */ jsxs2(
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
                    ) : /* @__PURE__ */ jsx3("div", { className: "uipack-stack__band uipack-stack__face", ...common, children: face }, layer.id);
                  }),
                  /* @__PURE__ */ jsx3("span", { className: "uipack-stack__end", "aria-hidden": "true", style: place(g.endRow) })
                ]
              },
              g.zone.id
            );
          }),
          model.rails.map(({ rail, span, place: p }, k) => {
            const style = place(p, { "--cn": k + 2, "--cw": k + 3 }), name = `${rail.label}, ${span}`, label = /* @__PURE__ */ jsxs2("span", { className: "uipack-stack__rail-label", children: [
              keep(rail.short ?? rail.label),
              rail.href ? /* @__PURE__ */ jsxs2(Fragment4, { children: [
                " ",
                arrow
              ] }) : null
            ] });
            return rail.href ? /* @__PURE__ */ jsx3("a", { className: "uipack-stack__rail", href: rail.href, style, "aria-label": name, title: rail.summary, children: label }, rail.id) : /* @__PURE__ */ jsx3("span", { className: "uipack-stack__rail", style, role: "note", "aria-label": name, title: rail.summary, children: label }, rail.id);
          })
        ] }),
        model.rails.length ? /* @__PURE__ */ jsxs2("div", { className: "uipack-stack__across", children: [
          /* @__PURE__ */ jsx3(Sub, { className: "uipack-stack__across-head", id: `${id}-across`, children: labels.rails }),
          /* @__PURE__ */ jsx3("ul", { role: "list", "aria-labelledby": `${id}-across`, children: model.rails.map(({ rail, span }) => {
            const body = /* @__PURE__ */ jsxs2(Fragment4, { children: [
              /* @__PURE__ */ jsx3("b", { children: rail.label }),
              /* @__PURE__ */ jsx3("span", { className: "uipack-stack__span", children: span }),
              rail.summary ? /* @__PURE__ */ jsx3("span", { className: "uipack-stack__across-summary", children: rail.summary }) : null,
              rail.href ? arrow : null
            ] });
            return /* @__PURE__ */ jsx3("li", { children: rail.href ? /* @__PURE__ */ jsx3("a", { className: "uipack-stack__node", href: rail.href, children: body }) : /* @__PURE__ */ jsx3("span", { className: "uipack-stack__node", children: body }) }, rail.id);
          }) })
        ] }) : null
      ]
    }
  );
}
function safeDecode(raw) {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
function enhanceSpanChart(root) {
  const form = root.querySelector("form.uipack-span__form"), doc = root.ownerDocument, win = doc.defaultView, find = (sel) => root.querySelector(sel), all = (sel) => [...root.querySelectorAll(sel)], groups = [
    { all: find(".uipack-span__all-input"), cls: "uipack-span__layer-input" },
    { all: find(".uipack-span__tier-all"), cls: "uipack-span__tier-input" }
  ].flatMap(({ all: allInput, cls }) => allInput ? [{ all: allInput, cls, current: null }] : []);
  if (!form || !groups.length) return () => {
  };
  const deals = find(".uipack-span__deals-input"), expand = find(".uipack-span__expand"), live = find("[data-span-live]"), status = find("[data-span-status]"), items = all(".uipack-span__item"), total = items.length, findable = typeof root.onbeforematch < "u", search = find("[data-span-search]"), noMatch = find("[data-span-nomatch]"), fold = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase(), haystacks = items.map(
    (el) => fold(
      [el.querySelector(".uipack-span__nv > b"), ...el.querySelectorAll(".uipack-span__sub > *")].map((n) => n?.textContent ?? "").join(" ")
    )
  );
  let query = "";
  const sync = () => {
    for (const g of groups) g.current = root.querySelector(`.${g.cls}:checked`)?.value ?? null;
  }, filtered = () => groups.some((g) => g.current !== null) || !!deals?.checked || query !== "", visible = (el) => !el.hidden && el.getClientRects().length > 0, markFindable = () => {
    if (!findable) return;
    const collapsed = !!(expand && !expand.checked) && !filtered(), mark = (el, hide) => {
      hide ? (el.setAttribute("hidden", "until-found"), el.setAttribute("aria-hidden", "true")) : (el.removeAttribute("hidden"), el.removeAttribute("aria-hidden"));
    };
    for (const el of items) mark(el, collapsed && !el.hasAttribute("data-featured"));
    for (const el of all(".uipack-span__group")) mark(el, collapsed && !el.hasAttribute("data-featured"));
  }, shownText = (n) => (form.getAttribute("data-shown") ?? "{n} of {total} shown").replace("{n}", String(n)).replace("{total}", String(total)), applySearch = () => {
    query = search ? fold(search.value.trim()) : "", root.toggleAttribute("data-span-searching", query !== ""), items.forEach((el, i) => el.toggleAttribute("data-span-miss", query !== "" && !haystacks[i].includes(query)));
    for (const g of all(".uipack-span__group"))
      g.toggleAttribute("data-span-miss", query !== "" && !g.querySelector(".uipack-span__item:not([data-span-miss])"));
  }, update = (announce) => {
    if (markFindable(), noMatch && (noMatch.hidden = !0), !filtered()) {
      status && (status.textContent = ""), announce && live && (live.textContent = groups.map((g) => g.all.getAttribute("aria-label") ?? "").join(", "));
      return;
    }
    for (const group of all(".uipack-span__group")) {
      const count = group.querySelector("[data-span-count]");
      count && (count.textContent = String([...group.querySelectorAll(".uipack-span__item")].filter(visible).length));
    }
    const shown = items.filter(visible).length, text = shownText(shown);
    if (status && (status.textContent = text), announce && live && (live.textContent = text), noMatch) {
      const emptyShown = !!find(".uipack-span__empty")?.getClientRects().length;
      noMatch.hidden = !(query && shown === 0 && !emptyShown);
      const p = noMatch.querySelector("p");
      p && search && (p.textContent = (noMatch.getAttribute("data-span-nomatch") ?? "").replace("{q}", search.value.trim()));
    }
  }, restore = () => {
    if (!win) return;
    const top = root.getBoundingClientRect().top, offset = parseFloat(win.getComputedStyle(root).getPropertyValue("--uipack-span-sticky-top")) || 0;
    top < offset && win.scrollBy(0, top - offset);
  }, select = (input, checked = !0) => {
    input.checked = checked, input.dispatchEvent(new Event("input", { bubbles: !0 })), input.dispatchEvent(new Event("change", { bubbles: !0 }));
  }, owner = (el) => el instanceof HTMLInputElement ? groups.find((g) => el === g.all || el.classList.contains(g.cls)) : void 0, onClick = (event) => {
    const g = owner(event.target), input = event.target;
    g && input !== g.all && input.value === g.current && select(g.all);
  }, onChange = (event) => {
    const input = event.target;
    if (input === search) return;
    if (input === expand) {
      update(!1), live && (live.textContent = shownText(expand.checked ? total : items.filter((el) => el.hasAttribute("data-featured")).length)), expand.checked || restore();
      return;
    }
    const g = owner(input);
    g && !input.checked || !g && input !== deals || (sync(), update(!0), restore());
  };
  let resetTimer;
  const onReset = () => {
    win && resetTimer !== void 0 && win.clearTimeout(resetTimer), resetTimer = win?.setTimeout(() => {
      resetTimer = void 0, sync(), applySearch(), update(!0), restore(), groups[0].all.focus({ preventScroll: !0 });
    }, 0);
  }, onKeyDown = (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const g = owner(input);
    if (event.key === " " && g && input !== g.all && input.value === g.current) {
      event.preventDefault(), select(g.all);
      return;
    }
    event.key === "Enter" && (g && input !== g.all ? (event.preventDefault(), select(input.value === g.current ? g.all : input)) : (input === deals || input === expand) && (event.preventDefault(), select(input, !input.checked)));
  };
  let engaged = !1;
  const onPointerDown = (event) => {
    engaged = root.contains(event.target);
  }, onDocKeyDown = (event) => {
    if (event.key === "Escape" && search && event.target === search && search.value) {
      event.preventDefault(), clearSearch(!1);
      return;
    }
    if (!(event.key !== "Escape" || !(engaged || root.contains(event.target)) || !filtered())) {
      search?.value && clearSearch(!1);
      for (const g of groups) g.current !== null && select(g.all);
      deals?.checked && select(deals, !1);
    }
  }, clearSearch = (focus) => {
    search && (search.value = "", applySearch(), update(!0), focus && search.focus({ preventScroll: !0 }));
  }, onSearch = () => {
    applySearch(), update(!0);
  }, onSubmit = (event) => event.preventDefault(), onClearClick = (event) => {
    event.target.closest?.("[data-span-clear-search]") && clearSearch(!0);
  }, onBeforeMatch = () => {
    expand && !expand.checked && select(expand);
  }, onHash = () => {
    const hash = win ? safeDecode(win.location.hash.slice(1)) : "", target = hash ? doc.getElementById(hash) : null;
    !(target instanceof HTMLInputElement) || !root.contains(target) || target === expand || (target.type === "radio" ? select(target) : target.checked || select(target), root.scrollIntoView({ block: "start" }));
  }, cols = all(".uipack-span__col"), body = find(".uipack-span__body"), fine = win?.matchMedia?.("(hover: hover) and (pointer: fine)");
  let edges = [], hovered = -1;
  const setHover = (k) => {
    if (k !== hovered) {
      if (cols[hovered]?.removeAttribute("data-span-hover"), hovered = k, k < 0) {
        root.style.removeProperty("--sp-hover"), root.style.removeProperty("--sp-hover-on");
        return;
      }
      cols[k].setAttribute("data-span-hover", ""), root.style.setProperty("--sp-hover", String(k)), root.style.setProperty("--sp-hover-on", "block");
    }
  }, onBodyMove = (event) => {
    event.pointerType !== "mouse" || !fine?.matches || (edges.length || (edges = cols.map((c) => c.getBoundingClientRect())), setHover(edges.findIndex((r) => event.clientX >= r.left && event.clientX < r.right)));
  }, onBodyLeave = () => {
    edges = [], setHover(-1);
  }, header = find(".uipack-span__header"), measure = () => header && root.style.setProperty("--sp-head-h", `${header.offsetHeight}px`), Observer = win && win.ResizeObserver, observer = Observer && header ? new Observer(measure) : null;
  observer?.observe(header), measure(), root.addEventListener("click", onClick), root.addEventListener("click", onClearClick), body?.addEventListener("pointermove", onBodyMove), body?.addEventListener("pointerleave", onBodyLeave), search?.addEventListener("input", onSearch), form.addEventListener("submit", onSubmit);
  const searchLabel = search?.closest("label");
  return searchLabel && (searchLabel.hidden = !1), root.addEventListener("change", onChange), root.addEventListener("keydown", onKeyDown), root.addEventListener("beforematch", onBeforeMatch), form.addEventListener("reset", onReset), doc.addEventListener("pointerdown", onPointerDown, !0), doc.addEventListener("keydown", onDocKeyDown), win?.addEventListener("hashchange", onHash), root.setAttribute("data-span-enhanced", ""), root.setAttribute("data-span-counting", ""), findable && root.setAttribute("data-span-find", ""), sync(), update(!1), onHash(), () => {
    win && resetTimer !== void 0 && win.clearTimeout(resetTimer), root.removeEventListener("click", onClick), root.removeEventListener("click", onClearClick), body?.removeEventListener("pointermove", onBodyMove), body?.removeEventListener("pointerleave", onBodyLeave), setHover(-1), search?.removeEventListener("input", onSearch), searchLabel && (searchLabel.hidden = !0), search && (search.value = ""), applySearch(), noMatch && (noMatch.hidden = !0), form.removeEventListener("submit", onSubmit), root.removeEventListener("change", onChange), root.removeEventListener("keydown", onKeyDown), root.removeEventListener("beforematch", onBeforeMatch), form.removeEventListener("reset", onReset), doc.removeEventListener("pointerdown", onPointerDown, !0), doc.removeEventListener("keydown", onDocKeyDown), win?.removeEventListener("hashchange", onHash), observer?.disconnect(), root.style.removeProperty("--sp-head-h");
    for (const el of [...items, ...all(".uipack-span__group")])
      el.removeAttribute("hidden"), el.removeAttribute("aria-hidden");
    root.removeAttribute("data-span-enhanced"), root.removeAttribute("data-span-counting"), root.removeAttribute("data-span-find");
  };
}
function enhanceLayerStack(root) {
  const doc = root.ownerDocument, win = doc.defaultView, onClick = (event) => {
    if (!win || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const link = event.target.closest?.('a[href^="#"]');
    if (!link || !root.contains(link) || prefersReducedMotion(win)) return;
    const hash = link.getAttribute("href"), target = doc.getElementById(safeDecode(hash.slice(1)));
    target && (event.preventDefault(), win.history.pushState(null, "", hash), target.scrollIntoView({ behavior: "smooth", block: "start" }), target.matches("a[href], button, input, select, textarea, summary, [tabindex]") || target.setAttribute("tabindex", "-1"), target.focus({ preventScroll: !0 }));
  };
  return root.addEventListener("click", onClick), root.setAttribute("data-stack-enhanced", ""), () => {
    root.removeEventListener("click", onClick), root.removeAttribute("data-stack-enhanced");
  };
}
export {
  LayerStack,
  DEFAULT_LABELS as SPAN_CHART_LABELS,
  SeriesChart,
  SpanChart,
  TrendSparkline,
  buildSpanModel,
  enhanceLayerStack,
  enhanceSpanChart,
  spanChartCss,
  spanThresholds
};
