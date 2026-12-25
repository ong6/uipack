// src/article/NoteCard.tsx
import { Children } from "react";
import { cx, fail, formatNoteDate } from "./format.js";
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
  const name = typeof title === "string" ? title : "a note";
  if (title == null || title === "") fail("NoteCard", "every note needs a `title`");
  if (status !== "published" && status !== "planned") fail(`NoteCard "${name}"`, `unknown status "${status}"`);
  if (minutes != null && !(Number.isFinite(minutes) && minutes > 0))
    fail(`NoteCard "${name}"`, "`minutes` must be a positive number");
  const planned = status === "planned";
  if (!planned && !href) fail(`NoteCard "${name}"`, 'a published note needs an `href` (or set status="planned")');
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
  if (label == null || label === "") fail("NoteCluster", "every cluster needs a `label`");
  const cards = notes ? notes.map((n, i) => /* @__PURE__ */ jsx(NoteCard, { ...n }, n.href ?? n.id ?? i)) : Children.toArray(children);
  if (!cards.length) fail(`NoteCluster "${typeof label === "string" ? label : "cluster"}"`, "give it at least one note");
  const shown = count === false ? null : count ?? cards.length;
  return /* @__PURE__ */ jsxs("div", { id, className: cx("uipack-cluster", wide && "uipack-cluster--wide", className), children: [
    /* @__PURE__ */ jsxs("p", { className: "uipack-cluster__head", children: [
      /* @__PURE__ */ jsx("span", { className: "uipack-cluster__label", children: label }),
      shown != null ? /* @__PURE__ */ jsx("span", { className: "uipack-cluster__count", "aria-hidden": "true", children: shown }) : null
    ] }),
    note != null && note !== "" ? /* @__PURE__ */ jsx("p", { className: "uipack-cluster__note", children: note }) : null,
    /* @__PURE__ */ jsx("ul", { className: "uipack-cluster__grid", role: "list", children: cards.map((card, i) => /* @__PURE__ */ jsx("li", { className: "uipack-cluster__item", children: card }, i)) })
  ] });
}
export {
  NoteCard,
  NoteCluster
};
