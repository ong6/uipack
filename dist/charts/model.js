// src/charts/model.ts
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
};
var fill = (template, values) => template.replace(/\{(\w+)\}/g, (match, key) => key in values ? String(values[key]) : match);
var filterKey = ({ layer, tier, deals }) => `${layer ?? "*"}|${tier ?? "*"}|${deals ? "d" : "*"}`;
var fail = (chart, message) => {
  throw new Error(`SpanChart "${chart}": ${message}`);
};
var NO_SPACE = /^\S+$/;
var STATUS_KINDS = ["acquired", "pending", "licensed", "shutdown"];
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
    if (last && c === last.end + 1) last.end = c;
    else runs.push({ start: c, end: c, main: null });
  }
  for (const run of runs) if (main >= run.start && main <= run.end) run.main = main;
  return runs;
}
var statusShort = (label = "") => label.split(",")[0].trim();
function statusBadge(status) {
  if (status.kind === "shutdown") return "shut";
  const who = statusShort(status.label);
  return `${status.kind === "licensed" ? "\u219D" : "\u2192"} ${who}`;
}
function statusSentence(status, labels) {
  if (status.kind === "shutdown") return status.label ? `${labels.shutdown}, ${status.label}` : labels.shutdown;
  return fill(labels[status.kind], { label: status.label ?? "" });
}
var ADVANCE = {
  11: "7r98eai1i1qwk98wb7b7dei18wde8w8wi6dihbhzighriagtifia8w8wi1i1i1etprjfirkakjgygal1l683fpiyg7orl1lqi6lqipi8i0kvjbrfjiiviob78wb7i1fre2fuhkfzhkgbaphfgx7e7efs7lowgsguhghgbheuargsfmmdf9frfeb77qb7i1",
  12: "7l92e4hwhwqqk38qb1b1d8hw8qd88q8qi0dch5htiahli4goi9i48q8qhwhwhwenplj9ilk4kdgsg5kvl07xfjisg1olkvlki0lkiji2hvkpj5r9jcipijb18qb1hwfldwfoheftheg5ajhagr7878fn7forgmgphbhabbeoalgmfgm7f3flf8b17kb1hw"
};
var advance = (px) => {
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
  const words = label.split(/(?<=-)|\s+/).filter(Boolean);
  const join = (parts) => parts.join(" ").replace(/- /g, "-");
  const w = (t) => textWidth(t, px, tracking);
  let best = w(label);
  for (let i = 1; i < words.length; i++) best = Math.min(best, Math.max(w(join(words.slice(0, i))), w(join(words.slice(i)))));
  return Math.max(best, ...words.map(w));
}
function fullLabelColumn(labels, px = 12, gap = LABEL_GAP, tracking = 0) {
  const w = labels.map((l) => twoLineWidth(l, px, tracking));
  return Math.max(...w.map((x, i) => Math.max(x + 2, i ? (x + w[i - 1]) / 2 + gap : 0)));
}
var NARROW_BELOW = 640;
var ROOMY_FROM = 1e3;
var NAME_WIDTH = [216, 240];
var SIDE_PADDING = [0, 0];
var SHORT_MIN = 48;
var LABEL_GAP = 8;
var SHORT_TRACKING = -0.01;
function columnWidth(c, layers, wide) {
  const roomy = c >= ROOMY_FROM ? 1 : 0;
  return (c - 2 * SIDE_PADDING[roomy] - (wide ? NAME_WIDTH[roomy] : 0)) / layers;
}
function from(ok, floor = 0) {
  let w = 2400;
  for (let c = 2400; c >= floor; c--) {
    if (!ok(c)) break;
    w = c;
  }
  return w;
}
function spanThresholds(layers) {
  const n = layers.length;
  const shortCol = Math.max(
    SHORT_MIN,
    fullLabelColumn(
      layers.map((l) => (l.short ?? l.abbr).replace(/-/g, "- ")),
      11,
      LABEL_GAP,
      SHORT_TRACKING
    )
  );
  const wide = from((c) => columnWidth(c, n, true) >= shortCol, NARROW_BELOW);
  const col = (c) => columnWidth(c, n, c >= wide);
  const full = fullLabelColumn(
    layers.map((l) => l.label),
    11
  );
  const large = fullLabelColumn(
    layers.map((l) => l.label),
    12
  );
  const short = from((c) => col(c) >= shortCol, 200);
  const codeCol = Math.max(...layers.map((l) => l.abbr.length)) * 6.6 + LABEL_GAP;
  const stagger = from((c) => col(c) >= codeCol, 200);
  const fullAt = Math.max(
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
  if (typeof id !== "string" || !NO_SPACE.test(id)) fail(String(id), "`id` must be a non-empty string without spaces");
  if (!Array.isArray(layers) || layers.length === 0) fail(id, "`layers` must list at least one layer");
  if (!Array.isArray(items)) fail(id, "`items` must be an array");
  const labels = { ...DEFAULT_LABELS, ...input.labels };
  const layerIndex = /* @__PURE__ */ new Map();
  layers.forEach((layer, i) => {
    if (!layer || typeof layer.id !== "string" || !NO_SPACE.test(layer.id)) fail(id, `layer ${i} needs an \`id\` without spaces`);
    if (layerIndex.has(layer.id)) fail(id, `layer id "${layer.id}" is used twice`);
    if (!layer.label) fail(id, `layer "${layer.id}" needs a \`label\``);
    if (!layer.abbr) fail(id, `layer "${layer.id}" needs an \`abbr\` (a short code such as "INF")`);
    layerIndex.set(layer.id, i);
  });
  const known = () => [...layerIndex.keys()].join(", ");
  const tiers = input.tiers ?? [];
  const tierById = /* @__PURE__ */ new Map();
  tiers.forEach((tier, i) => {
    if (!tier || typeof tier.id !== "string" || !NO_SPACE.test(tier.id)) fail(id, `tier ${i} needs an \`id\` without spaces`);
    if (tierById.has(tier.id)) fail(id, `tier id "${tier.id}" is used twice`);
    if (!tier.label) fail(id, `tier "${tier.id}" needs a \`label\``);
    tierById.set(tier.id, tier);
  });
  const zoneById = /* @__PURE__ */ new Map();
  for (const zone of input.zones ?? []) {
    if (!zone || !zone.id) fail(id, "every zone needs an `id`");
    if (zoneById.has(zone.id)) fail(id, `zone id "${zone.id}" is used twice`);
    zoneById.set(zone.id, zone);
  }
  const zones = [];
  layers.forEach((layer, i) => {
    if (layer.zone === void 0) return;
    const zone = zoneById.get(layer.zone);
    if (!zone) fail(id, `layer "${layer.id}" names unknown zone "${layer.zone}"`);
    const last = zones[zones.length - 1];
    if (last && last.zone.id === layer.zone && last.end === i - 1) last.end = i;
    else if (zones.some((z) => z.zone.id === layer.zone))
      fail(id, `zone "${layer.zone}" must cover consecutive layers; "${layer.id}" is separated from the rest`);
    else zones.push({ zone, start: i, end: i });
  });
  const seen = /* @__PURE__ */ new Set();
  const rows = items.map((item, i) => {
    if (!item || typeof item.id !== "string" || !item.id) fail(id, `item ${i} needs an \`id\``);
    if (seen.has(item.id)) fail(id, `item id "${item.id}" is used twice`);
    seen.add(item.id);
    if (!item.name) fail(id, `item "${item.id}" needs a \`name\``);
    const primaryIndex = layerIndex.get(item.primary);
    if (primaryIndex === void 0)
      fail(id, `item "${item.id}" has unknown primary layer "${item.primary}". Known layers: ${known()}`);
    for (const extra of item.also ?? []) {
      if (!layerIndex.has(extra))
        fail(id, `item "${item.id}" lists unknown layer "${extra}" in \`also\`. Known layers: ${known()}`);
    }
    if (item.status) {
      if (!STATUS_KINDS.includes(item.status.kind)) fail(id, `item "${item.id}" has unknown status kind "${item.status.kind}"`);
      if (item.status.kind !== "shutdown" && !item.status.label)
        fail(id, `item "${item.id}" needs a status \`label\` naming the counterparty`);
    }
    if (item.tier !== void 0 && !tierById.has(item.tier)) {
      fail(
        id,
        tiers.length ? `item "${item.id}" has unknown tier "${item.tier}". Known tiers: ${[...tierById.keys()].join(", ")}` : `item "${item.id}" has a tier but the chart has no \`tiers\``
      );
    }
    if (item.value !== void 0 && !Number.isFinite(item.value)) fail(id, `item "${item.id}" has a non-numeric \`value\``);
    const tier = item.tier !== void 0 ? tierById.get(item.tier) : null;
    const columns = [.../* @__PURE__ */ new Set([primaryIndex, ...(item.also ?? []).map((l) => layerIndex.get(l))])].sort((a, b) => a - b);
    const alsoLabels = columns.filter((c) => c !== primaryIndex).map((c) => layers[c].label);
    const statusText = item.status ? statusSentence(item.status, labels) : null;
    const size = [item.valueLabel, tier?.label].filter(Boolean).join(", ");
    const sentence = [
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
      deal: Boolean(item.status && item.status.kind !== "shutdown"),
      monogram: monogram(item.name),
      sentence,
      statusText,
      badge: item.status ? statusBadge(item.status) : null
    };
  });
  const byName = new Intl.Collator("en", { sensitivity: "base", numeric: true });
  const order = (a, b) => (b.item.value ?? -Infinity) - (a.item.value ?? -Infinity) || byName.compare(a.item.name, b.item.name);
  const unique = (values) => [...new Set(values)];
  const groups = (input.groupBy === "none" ? rows.length ? [{ layer: null, index: -1, members: rows }] : [] : layers.map((layer, i) => ({ layer, index: i, members: rows.filter((r) => r.primaryIndex === i) })).filter((g) => g.members.length)).map(({ layer, index, members }) => ({
    layer,
    index,
    rows: [...members].sort(order),
    featured: members.filter((r) => r.item.featured).length,
    layerIds: unique(members.flatMap((r) => r.layerIds)).sort((a, b) => layerIndex.get(a) - layerIndex.get(b)),
    tierIds: tiers.map((t) => t.id).filter((t) => members.some((r) => r.tier?.id === t)),
    hasDeal: members.some((r) => r.deal),
    keys: []
  }));
  const dealOptions = rows.some((r) => r.deal) ? [false, true] : [false];
  const states = [];
  for (const layer of [null, ...layers.map((l) => l.id)])
    for (const tier of [null, ...tiers.map((t) => t.id)])
      for (const deals of dealOptions) if (layer !== null || tier !== null || deals) states.push({ layer, tier, deals });
  const active = (f) => Number(f.layer !== null) + Number(f.tier !== null) + Number(f.deals);
  const passesEach = (g, f) => (f.layer === null || g.layerIds.includes(f.layer)) && (f.tier === null || g.tierIds.includes(f.tier)) && (!f.deals || g.hasDeal);
  const groupRules = [];
  for (const f of states) {
    if (active(f) < 2) continue;
    const lacking = groups.filter((g) => passesEach(g, f) && !g.rows.some((r) => matches(r, f)));
    if (!lacking.length) continue;
    const key = filterKey(f);
    groupRules.push({ filter: f, key });
    for (const g of groups) if (g.rows.some((r) => matches(r, f))) g.keys.push(key);
  }
  const empty = states.filter((f) => !rows.some((r) => matches(r, f)));
  const within = (a, b) => (a.layer === null || a.layer === b.layer) && (a.tier === null || a.tier === b.tier) && (!a.deals || b.deals) && filterKey(a) !== filterKey(b);
  const emptyStates = empty.filter((f) => !empty.some((g) => within(g, f)));
  const featured = rows.filter((r) => r.item.featured).length;
  const hasToggle = featured > 0 && featured < rows.length;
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
var cssIdent = (value) => value.replace(/[^a-zA-Z0-9_\u00a0-\uffff-]/g, (c) => `\\${c.codePointAt(0).toString(16)} `).replace(/^(-?)(\d)/, (_, dash, d) => `${dash}\\3${d} `);
var cssString = (value) => `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/</g, "\\3c ").replace(/\n/g, "\\a ")}"`;
var inputId = {
  layer: (chart, layer) => `${chart}-layer-${layer}`,
  layerAll: (chart) => `${chart}-layer-all`,
  tier: (chart, tier) => `${chart}-tier-${tier}`,
  tierAll: (chart) => `${chart}-tier-all`,
  deals: (chart) => `${chart}-deals`,
  expand: (chart) => `${chart}-all`
};
function spanChartCss(model) {
  const id = model.id;
  const root = `#${cssIdent(id)}`;
  const on = (input, pseudo = "checked") => `:has(#${cssIdent(input)}:${pseudo})`;
  const state = (f) => `${root}${f.layer !== null ? on(inputId.layer(id, f.layer)) : ""}${f.tier !== null ? on(inputId.tier(id, f.tier)) : ""}${f.deals ? on(inputId.deals(id)) : ""}`;
  const rules = [];
  model.layers.forEach((layer, k) => {
    const input = inputId.layer(id, layer.id);
    const value = cssString(layer.id);
    rules.push(`${root}${on(input)}{--sp-active:${k}}`);
    rules.push(`${root}${on(input)} [data-l=${value}]{--sp-sel:1;--sp-now:inline-flex;--sp-now-text:inline}`);
    rules.push(`${root}${on(input, "focus-visible")} [data-l=${value}]{--sp-focus:1}`);
    rules.push(
      `${root}${on(input)} .uipack-span__item:not([data-layers~=${value}]),${root}${on(input)} .uipack-span__group:not([data-layers~=${value}]){display:none}`
    );
  });
  for (const tier of model.tiers) {
    const input = inputId.tier(id, tier.id);
    const value = cssString(tier.id);
    rules.push(`${root}${on(input)} [data-t=${value}]{--sp-sel:1;--sp-now:inline-flex;--sp-now-text:inline}`);
    rules.push(`${root}${on(input, "focus-visible")} [data-t=${value}]{--sp-focus:1}`);
    rules.push(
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
  const t = model.thresholds;
  const container = (w, body) => `@container uipack-span (min-width: ${w}px){${body}}`;
  rules.push(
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
  );
  return rules.join("\n");
}
export {
  DEFAULT_LABELS,
  LABEL_GAP,
  NAME_WIDTH,
  NARROW_BELOW,
  ROOMY_FROM,
  SIDE_PADDING,
  buildSpanModel,
  columnWidth,
  cssIdent,
  cssString,
  fill,
  filterKey,
  fullLabelColumn,
  inputId,
  monogram,
  spanChartCss,
  spanRuns,
  spanThresholds,
  statusBadge,
  statusSentence,
  textWidth,
  twoLineWidth
};
