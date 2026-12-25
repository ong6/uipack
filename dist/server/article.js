import { Children } from "react";
var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function formatNoteDate(date) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  if (!m) return date;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])], days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return month < 1 || month > 12 || day < 1 || day > days ? date : `${day} ${MONTHS[month - 1]} ${year}`;
}
function linkDomain(href) {
  if (/^https?:\/\//i.test(href.trim()))
    try {
      return new URL(href.trim()).hostname.replace(/^www\./, "") || void 0;
    } catch {
      return;
    }
}
var layerIndex = (index) => typeof index == "number" ? String(index).padStart(2, "0") : index, cx = (...names) => names.filter(Boolean).join(" "), fail = (part, message) => {
  throw new Error(`${part}: ${message}`);
};
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var ISO = /^\d{4}-\d{2}-\d{2}$/;
function NoteCard({
  href,
  title,
  description,
  date,
  minutes,
  kicker,
  status = "published",
  plannedLabel = "Coming next",
  minutesLabel = "min read",
  id,
  className
}) {
  const name = typeof title == "string" ? title : "a note";
  (title == null || title === "") && fail("NoteCard", "every note needs a `title`"), status !== "published" && status !== "planned" && fail(`NoteCard "${name}"`, `unknown status "${status}"`), minutes != null && !(Number.isFinite(minutes) && minutes > 0) && fail(`NoteCard "${name}"`, "`minutes` must be a positive number");
  const planned = status === "planned";
  !planned && !href && fail(`NoteCard "${name}"`, 'a published note needs an `href` (or set status="planned")');
  const body = /* @__PURE__ */ jsxs(Fragment, { children: [
    kicker != null && kicker !== "" ? /* @__PURE__ */ jsx("span", { className: "uipack-notecard__kicker", children: kicker }) : null,
    " ",
    /* @__PURE__ */ jsx("span", { className: "uipack-notecard__title", children: title }),
    " ",
    description != null && description !== "" ? /* @__PURE__ */ jsx("span", { className: "uipack-notecard__desc", children: description }) : null,
    " ",
    /* @__PURE__ */ jsx("span", { className: "uipack-notecard__meta", children: planned ? /* @__PURE__ */ jsx("span", { className: "uipack-notecard__status", children: plannedLabel }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      date ? /* @__PURE__ */ jsx("time", { className: "uipack-notecard__date", dateTime: ISO.test(date.trim()) ? date.trim() : void 0, children: formatNoteDate(date) }) : null,
      " ",
      minutes != null ? /* @__PURE__ */ jsxs("span", { className: "uipack-notecard__time", children: [
        Math.round(minutes),
        " ",
        minutesLabel
      ] }) : null,
      /* @__PURE__ */ jsx("span", { className: "uipack-notecard__go", "aria-hidden": "true", children: "\u2192" })
    ] }) })
  ] });
  return planned ? /* @__PURE__ */ jsx("div", { id, className: cx("uipack-notecard", "uipack-notecard--planned", className), children: body }) : /* @__PURE__ */ jsx("a", { id, className: cx("uipack-notecard", className), href, children: body });
}
function NoteCluster({ label, note, notes, children, count, wide, id, className }) {
  (label == null || label === "") && fail("NoteCluster", "every cluster needs a `label`");
  const cards = notes ? notes.map((n, i) => /* @__PURE__ */ jsx(NoteCard, { ...n }, n.href ?? n.id ?? i)) : Children.toArray(children);
  cards.length || fail(`NoteCluster "${typeof label == "string" ? label : "cluster"}"`, "give it at least one note");
  const shown = count === !1 ? null : count ?? cards.length;
  return /* @__PURE__ */ jsxs("div", { id, className: cx("uipack-cluster", wide && "uipack-cluster--wide", className), children: [
    /* @__PURE__ */ jsxs("p", { className: "uipack-cluster__head", children: [
      /* @__PURE__ */ jsx("span", { className: "uipack-cluster__label", children: label }),
      shown != null ? /* @__PURE__ */ jsx("span", { className: "uipack-cluster__count", "aria-hidden": "true", children: shown }) : null
    ] }),
    note != null && note !== "" ? /* @__PURE__ */ jsx("p", { className: "uipack-cluster__note", children: note }) : null,
    /* @__PURE__ */ jsx("ul", { className: "uipack-cluster__grid", role: "list", children: cards.map((card, i) => /* @__PURE__ */ jsx("li", { className: "uipack-cluster__item", children: card }, i)) })
  ] });
}
import { Fragment as Fragment2, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var present = (node) => node != null && node !== !1 && node !== "";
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
  return (index == null || index === "") && fail("LayerHead", "`index` is required"), metric && !present(metric.value) && fail(`LayerHead ${layerIndex(index)}`, "`metric.value` is required when `metric` is given"), /* @__PURE__ */ jsx2("div", { id, className: cx("uipack-layerhead", className), children: /* @__PURE__ */ jsxs2("div", { className: "uipack-layerhead__row", children: [
    /* @__PURE__ */ jsxs2("p", { className: "uipack-layerhead__where", children: [
      /* @__PURE__ */ jsxs2("span", { className: "uipack-layerhead__index", children: [
        /* @__PURE__ */ jsxs2("span", { className: "uipack-layerhead__sr", children: [
          indexLabel,
          " "
        ] }),
        layerIndex(index)
      ] }),
      " ",
      present(zone) ? /* @__PURE__ */ jsx2("span", { className: "uipack-layerhead__zone", children: zone }) : null
    ] }),
    metric ? /* @__PURE__ */ jsxs2("p", { className: "uipack-layerhead__metric", children: [
      /* @__PURE__ */ jsx2("span", { className: "uipack-layerhead__value", children: metric.value }),
      present(metric.label) ? /* @__PURE__ */ jsxs2(Fragment2, { children: [
        " ",
        /* @__PURE__ */ jsx2("span", { className: "uipack-layerhead__label", children: metric.label })
      ] }) : null
    ] }) : null,
    mapHref ? /* @__PURE__ */ jsx2("a", { className: "uipack-layerhead__map", href: mapHref, children: mapLabel }) : null
  ] }) });
}
function TermList({ terms, label = "Learn", id, className }) {
  const items = (terms ?? []).filter(present);
  return items.length || fail("TermList", "`terms` must list at least one term"), /* @__PURE__ */ jsxs2("div", { id, className: cx("uipack-terms", className), children: [
    /* @__PURE__ */ jsx2("p", { className: "uipack-terms__label", children: label }),
    /* @__PURE__ */ jsx2("ul", { className: "uipack-terms__list", role: "list", children: items.map((term, i) => /* @__PURE__ */ jsx2("li", { className: "uipack-terms__term", children: term }, typeof term == "string" ? term : i)) })
  ] });
}
function Callout({ kind = "selftest", label, children, id, className }) {
  return kind !== "selftest" && kind !== "note" && fail("Callout", `unknown kind "${kind}"`), present(children) || fail("Callout", "give it some content"), /* @__PURE__ */ jsxs2("div", { id, className: cx("uipack-callout", `uipack-callout--${kind}`, className), children: [
    /* @__PURE__ */ jsx2("p", { className: "uipack-callout__label", children: label ?? (kind === "selftest" ? "Self-test" : "Note") }),
    /* @__PURE__ */ jsx2("div", { className: "uipack-callout__body", children })
  ] });
}
function ChangeNote({ label = "What changed", kicker, children, id, className }) {
  return present(children) || fail("ChangeNote", "give it some content"), /* @__PURE__ */ jsxs2("div", { id, className: cx("uipack-change", className), children: [
    /* @__PURE__ */ jsxs2("p", { className: "uipack-change__label", children: [
      label,
      present(kicker) ? /* @__PURE__ */ jsxs2(Fragment2, { children: [
        " ",
        /* @__PURE__ */ jsx2("span", { className: "uipack-change__kicker", children: kicker })
      ] }) : null
    ] }),
    /* @__PURE__ */ jsx2("div", { className: "uipack-change__body", children })
  ] });
}
function LinkList({ label = "Go deeper", links, children, id, className }) {
  const rows = links ?? [];
  return !rows.length && !present(children) && fail("LinkList", "give it `links` or inline children"), rows.forEach((link, i) => {
    link?.href || fail("LinkList", `link ${i} needs an \`href\``), present(link.title) || fail("LinkList", `link ${i} (${link.href}) needs a \`title\``);
  }), /* @__PURE__ */ jsxs2("div", { id, className: cx("uipack-links", className), children: [
    /* @__PURE__ */ jsx2("p", { className: "uipack-links__label", children: label }),
    rows.length ? /* @__PURE__ */ jsx2("ul", { className: "uipack-links__list", role: "list", children: rows.map((link, i) => {
      const domain = link.domain === !1 ? void 0 : link.domain ?? linkDomain(link.href);
      return /* @__PURE__ */ jsx2("li", { className: "uipack-links__item", children: /* @__PURE__ */ jsxs2("a", { className: "uipack-links__link", href: link.href, children: [
        /* @__PURE__ */ jsx2("span", { className: "uipack-links__title", children: link.title }),
        domain ? /* @__PURE__ */ jsxs2(Fragment2, { children: [
          " ",
          /* @__PURE__ */ jsx2("span", { className: "uipack-links__domain", children: domain })
        ] }) : null
      ] }) }, `${link.href}-${i}`);
    }) }) : null,
    present(children) ? /* @__PURE__ */ jsx2("div", { className: "uipack-links__body", children }) : null
  ] });
}
import { Fragment as Fragment3, jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
var SORTER_LIMITS = { bins: [2, 5], items: [3, 9] }, ID = /^[A-Za-z][\w-]*$/, present2 = (node) => node != null && node !== !1 && node !== "";
function Sorter({ id, label, note, bins, items, defaultItem, headingLevel = "none", wide, className }) {
  (!id || !ID.test(id)) && fail("Sorter", `\`id\` must start with a letter and use only letters, digits, - and _ (got "${id ?? ""}")`);
  const part = `Sorter "${id}"`;
  present2(label) || fail(part, "give it a `label`");
  const [minBins, maxBins] = SORTER_LIMITS.bins, [minItems, maxItems] = SORTER_LIMITS.items;
  (!bins || bins.length < minBins || bins.length > maxBins) && fail(part, `give it ${minBins} to ${maxBins} bins (got ${bins?.length ?? 0})`), (!items || items.length < minItems || items.length > maxItems) && fail(part, `give it ${minItems} to ${maxItems} items (got ${items?.length ?? 0})`);
  const binIndex = /* @__PURE__ */ new Map();
  bins.forEach((bin, i) => {
    (!bin?.id || !ID.test(bin.id)) && fail(part, `bin ${i} needs an \`id\` of letters, digits, - and _`), binIndex.has(bin.id) && fail(part, `two bins share the id "${bin.id}"`), present2(bin.label) || fail(part, `bin "${bin.id}" needs a \`label\``), binIndex.set(bin.id, i + 1);
  });
  const itemIds = /* @__PURE__ */ new Set();
  items.forEach((item, i) => {
    (!item?.id || !ID.test(item.id)) && fail(part, `item ${i} needs an \`id\` of letters, digits, - and _`), itemIds.has(item.id) && fail(part, `two items share the id "${item.id}"`), itemIds.add(item.id), present2(item.label) || fail(part, `item "${item.id}" needs a \`label\``), binIndex.has(item.bin) || fail(part, `item "${item.id}" names bin "${item.bin}", which is not one of: ${bins.map((b) => b.id).join(", ")}`), present2(item.why) || fail(part, `item "${item.id}" needs a \`why\``);
  });
  const chosen = defaultItem ?? items[0].id;
  itemIds.has(chosen) || fail(part, `\`defaultItem\` "${chosen}" is not one of the items`), headingLevel !== "none" && ![2, 3, 4, 5, 6].includes(headingLevel) && fail(part, `\`headingLevel\` must be "none" or 2 to 6 (got ${String(headingLevel)})`);
  const Label = headingLevel === "none" ? "p" : `h${headingLevel}`, labelId = `${id}-label`, answerId = (item) => `${id}-${item.id}-why`;
  return /* @__PURE__ */ jsxs3("div", { id, className: cx("uipack-sorter", wide && "uipack-sorter--wide", className), children: [
    /* @__PURE__ */ jsx3(Label, { className: "uipack-sorter__label", id: labelId, children: label }),
    present2(note) ? /* @__PURE__ */ jsx3("p", { className: "uipack-sorter__note", children: note }) : null,
    /* @__PURE__ */ jsxs3("div", { className: "uipack-sorter__grid", children: [
      /* @__PURE__ */ jsx3("div", { className: "uipack-sorter__items", role: "radiogroup", "aria-labelledby": labelId, children: items.map((item, i) => (
        // The radio sits inside its label, so focusing it never scrolls the page.
        /* @__PURE__ */ jsxs3("label", { className: "uipack-sorter__item", children: [
          /* @__PURE__ */ jsx3(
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
          /* @__PURE__ */ jsx3("span", { className: "uipack-sorter__text", children: item.label })
        ] }, item.id)
      )) }),
      /* @__PURE__ */ jsxs3("div", { className: "uipack-sorter__board", children: [
        /* @__PURE__ */ jsx3("ul", { className: "uipack-sorter__bins", role: "list", "data-bins": bins.length, children: bins.map((bin, i) => /* @__PURE__ */ jsxs3("li", { className: "uipack-sorter__bin", "data-bin": i + 1, children: [
          /* @__PURE__ */ jsx3("span", { className: "uipack-sorter__bin-label", children: bin.label }),
          present2(bin.note) ? /* @__PURE__ */ jsxs3(Fragment3, { children: [
            " ",
            /* @__PURE__ */ jsx3("span", { className: "uipack-sorter__bin-note", children: bin.note })
          ] }) : null
        ] }, bin.id)) }),
        /* @__PURE__ */ jsx3("div", { className: "uipack-sorter__answers", children: items.map((item, i) => {
          const bin = bins[binIndex.get(item.bin) - 1];
          return /* @__PURE__ */ jsxs3("div", { className: "uipack-sorter__answer", id: answerId(item), "data-n": i + 1, children: [
            /* @__PURE__ */ jsxs3("p", { className: "uipack-sorter__answer-head", children: [
              /* @__PURE__ */ jsx3("span", { className: "uipack-sorter__answer-item", children: item.label }),
              " ",
              /* @__PURE__ */ jsx3("span", { className: "uipack-sorter__answer-bin", children: bin.label })
            ] }),
            /* @__PURE__ */ jsx3("div", { className: "uipack-sorter__why", children: item.why })
          ] }, item.id);
        }) })
      ] })
    ] })
  ] });
}
import { Fragment as Fragment4, jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
var STEP_SLIDER_LIMITS = { tracks: [1, 3], steps: [3, 7] }, ID2 = /^[A-Za-z][\w-]*$/, present3 = (node) => node != null && node !== !1 && node !== "";
function StepSlider({
  id,
  label,
  note,
  tracks,
  markLabel = "recommended",
  addsLabel = "Adds",
  costsLabel = "Costs",
  headingLevel = "none",
  wide,
  className
}) {
  (!id || !ID2.test(id)) && fail("StepSlider", `\`id\` must start with a letter and use only letters, digits, - and _ (got "${id ?? ""}")`);
  const part = `StepSlider "${id}"`;
  present3(label) || fail(part, "give it a `label`");
  const [minTracks, maxTracks] = STEP_SLIDER_LIMITS.tracks, [minSteps, maxSteps] = STEP_SLIDER_LIMITS.steps;
  (!tracks || tracks.length < minTracks || tracks.length > maxTracks) && fail(part, `give it ${minTracks} to ${maxTracks} tracks (got ${tracks?.length ?? 0})`), present3(markLabel) || fail(part, "`markLabel` cannot be empty"), (!present3(addsLabel) || !present3(costsLabel)) && fail(part, "`addsLabel` and `costsLabel` cannot be empty"), headingLevel !== "none" && ![2, 3, 4, 5, 6].includes(headingLevel) && fail(part, `\`headingLevel\` must be "none" or 2 to 6 (got ${String(headingLevel)})`);
  const trackIds = /* @__PURE__ */ new Set();
  tracks.forEach((track, t) => {
    (!track?.id || !ID2.test(track.id)) && fail(part, `track ${t} needs an \`id\` of letters, digits, - and _`), trackIds.has(track.id) && fail(part, `two tracks share the id "${track.id}"`), trackIds.add(track.id);
    const where = `${part}, track "${track.id}"`;
    present3(track.label) || fail(where, "give it a `label`"), (!track.steps || track.steps.length < minSteps || track.steps.length > maxSteps) && fail(where, `give it ${minSteps} to ${maxSteps} steps (got ${track.steps?.length ?? 0})`);
    const stepIds = /* @__PURE__ */ new Set();
    track.steps.forEach((step, s) => {
      (!step?.id || !ID2.test(step.id)) && fail(where, `step ${s} needs an \`id\` of letters, digits, - and _`), stepIds.has(step.id) && fail(where, `two steps share the id "${step.id}"`), stepIds.add(step.id), present3(step.label) || fail(where, `step "${step.id}" needs a \`label\``), present3(step.adds) || fail(where, `step "${step.id}" needs \`adds\``), present3(step.costs) || fail(where, `step "${step.id}" needs \`costs\``);
    });
    const ids = track.steps.map((s) => s.id).join(", ");
    track.defaultStep !== void 0 && !stepIds.has(track.defaultStep) && fail(where, `\`defaultStep\` "${track.defaultStep}" is not one of: ${ids}`), track.mark !== void 0 && !stepIds.has(track.mark) && fail(where, `\`mark\` "${track.mark}" is not one of: ${ids}`);
  });
  const Label = headingLevel === "none" ? "p" : `h${headingLevel}`, labelId = `${id}-label`;
  return /* @__PURE__ */ jsxs4(
    "div",
    {
      id,
      className: cx("uipack-stepslider", wide && "uipack-stepslider--wide", className),
      role: "group",
      "aria-labelledby": labelId,
      children: [
        /* @__PURE__ */ jsx4(Label, { className: "uipack-stepslider__label", id: labelId, children: label }),
        present3(note) ? /* @__PURE__ */ jsx4("p", { className: "uipack-stepslider__note", children: note }) : null,
        tracks.map((track) => {
          const trackId = `${id}-${track.id}`, chosen = track.defaultStep ?? track.steps[0].id;
          return /* @__PURE__ */ jsxs4("div", { className: "uipack-stepslider__track", children: [
            /* @__PURE__ */ jsx4("p", { className: "uipack-stepslider__track-label", id: `${trackId}-label`, children: track.label }),
            /* @__PURE__ */ jsx4(
              "div",
              {
                className: "uipack-stepslider__rail",
                role: "radiogroup",
                "aria-labelledby": `${trackId}-label`,
                "data-marked": track.mark !== void 0 ? "" : void 0,
                children: track.steps.map((step, i) => {
                  const stepId = `${trackId}-${step.id}`, marked = step.id === track.mark;
                  return (
                    // The radio sits inside its label, so a tap anywhere in the column picks it and focus never scrolls the page.
                    /* @__PURE__ */ jsxs4("label", { className: "uipack-stepslider__step", children: [
                      /* @__PURE__ */ jsx4(
                        "input",
                        {
                          className: "uipack-stepslider__input",
                          type: "radio",
                          name: trackId,
                          id: stepId,
                          value: step.id,
                          defaultChecked: step.id === chosen,
                          "aria-describedby": marked ? `${stepId}-mark ${stepId}-rows` : `${stepId}-rows`,
                          "data-n": i + 1
                        }
                      ),
                      /* @__PURE__ */ jsx4("span", { className: "uipack-stepslider__notch" }),
                      /* @__PURE__ */ jsx4("span", { className: "uipack-stepslider__text", children: step.label }),
                      marked ? /* @__PURE__ */ jsx4("span", { className: "uipack-stepslider__mark", "aria-hidden": "true", children: markLabel }) : null
                    ] }, step.id)
                  );
                })
              }
            ),
            /* @__PURE__ */ jsx4("div", { className: "uipack-stepslider__panels", children: track.steps.map((step, i) => {
              const stepId = `${trackId}-${step.id}`;
              return /* @__PURE__ */ jsxs4("div", { className: "uipack-stepslider__panel", "data-n": i + 1, children: [
                /* @__PURE__ */ jsxs4("p", { className: "uipack-stepslider__panel-head", children: [
                  /* @__PURE__ */ jsx4("span", { className: "uipack-stepslider__panel-step", children: step.label }),
                  step.id === track.mark ? /* @__PURE__ */ jsxs4(Fragment4, { children: [
                    " ",
                    /* @__PURE__ */ jsx4("span", { className: "uipack-stepslider__panel-mark", id: `${stepId}-mark`, children: markLabel })
                  ] }) : null
                ] }),
                /* @__PURE__ */ jsxs4("dl", { className: "uipack-stepslider__rows", id: `${stepId}-rows`, children: [
                  /* @__PURE__ */ jsxs4("div", { className: "uipack-stepslider__row", children: [
                    /* @__PURE__ */ jsx4("dt", { className: "uipack-stepslider__row-label", children: addsLabel }),
                    /* @__PURE__ */ jsx4("dd", { className: "uipack-stepslider__row-text", children: step.adds })
                  ] }),
                  /* @__PURE__ */ jsxs4("div", { className: "uipack-stepslider__row", children: [
                    /* @__PURE__ */ jsx4("dt", { className: "uipack-stepslider__row-label", children: costsLabel }),
                    /* @__PURE__ */ jsx4("dd", { className: "uipack-stepslider__row-text", children: step.costs })
                  ] })
                ] })
              ] }, step.id);
            }) })
          ] }, track.id);
        })
      ]
    }
  );
}
export {
  Callout,
  ChangeNote,
  LayerHead,
  LinkList,
  NoteCard,
  NoteCluster,
  Sorter,
  StepSlider,
  TermList,
  formatNoteDate,
  layerIndex,
  linkDomain
};
