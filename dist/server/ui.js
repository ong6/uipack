import {
  markCells
} from "./chunk-773R2PTL.js";
import {
  TrendSparkline
} from "./chunk-IP2FB4K2.js";
var ongSites = [
  { id: "main", name: "Jun Xiong", href: "https://junxiong.dev" },
  { id: "notes", name: "Notes", href: "https://notes.junxiong.dev" },
  { id: "trading", name: "Trading", href: "https://trading.junxiong.dev" },
  { id: "ui", name: "UiPack", href: "https://ui.junxiong.dev", label: "UiPack, ui.junxiong.dev" }
], CELLS = [0, 1, 2, 3];
function indexOfSite(sites, current) {
  const index = sites.findIndex((site) => site.id === current);
  if (index < 0)
    throw new Error(`uipack/ui: no site has the id "${current}" (the ids are ${sites.map((site) => site.id).join(", ")}).`);
  return index;
}
function sheetOf(sites, current) {
  if (sites.length > CELLS.length)
    throw new Error(`uipack/ui: the mark has four cells, so a set holds up to four sites; this one has ${sites.length}.`);
  const index = indexOfSite(sites, current);
  return { site: sites[index], number: index + 1, cell: CELLS[index] };
}
import { jsx, jsxs } from "react/jsx-runtime";
var classes = (...names) => names.filter(Boolean).join(" ");
function UiAnchor({
  link: { label, href, external },
  as: Anchor = "a",
  className,
  current
}) {
  return external ? /* @__PURE__ */ jsxs("a", { className, href, target: "_blank", rel: "noopener noreferrer", children: [
    label,
    /* @__PURE__ */ jsx("span", { className: "uipack-ui-out", "aria-hidden": "true", children: "\u2197" }),
    /* @__PURE__ */ jsx("span", { className: "uipack-ui-sr", children: " (opens in a new tab)" })
  ] }) : /* @__PURE__ */ jsx(Anchor, { className, href, "aria-current": current ? "page" : void 0, children: label });
}
import { jsx as jsx2 } from "react/jsx-runtime";
function SiteMark({ sites = ongSites, current, size = 22, hop = !0, className }) {
  const { cell } = sheetOf(sites, current);
  return /* @__PURE__ */ jsx2(Mark, { cell, dot: "var(--ui-accent-fill)", size, hop, className });
}
function Mark({
  cell,
  dot = "currentColor",
  size,
  hop = !1,
  className
}) {
  return /* @__PURE__ */ jsx2(
    "svg",
    {
      className: classes("uipack-sitemark", className),
      "data-hop": hop ? "" : void 0,
      viewBox: "3 3 26 26",
      width: size,
      height: size,
      "aria-hidden": "true",
      focusable: "false",
      children: /* @__PURE__ */ jsx2("g", { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: markCells(cell, dot) })
    }
  );
}
import { Fragment, jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";
var NUMBERS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
function SiteSet({ sites = ongSites, current, by, href, as: Root = "div", className }) {
  const name = by ? href ? /* @__PURE__ */ jsx3("a", { href, children: by }) : by : null, many = sites.length > 1;
  if (!many && !name) return null;
  const here = many ? indexOfSite(sites, current) : 0;
  return /* @__PURE__ */ jsxs2(Root, { className: classes("uipack-siteset", className), children: [
    /* @__PURE__ */ jsxs2("p", { className: "uipack-siteset__by", children: [
      many ? `One of ${NUMBERS[sites.length] ?? sites.length} sites` : null,
      name ? /* @__PURE__ */ jsxs2(Fragment, { children: [
        many ? " by " : "By ",
        name
      ] }) : null
    ] }),
    many ? /* @__PURE__ */ jsx3("ul", { className: "uipack-siteset__sites", role: "list", children: sites.map((site, index) => {
      const cell = CELLS[index], inside = /* @__PURE__ */ jsxs2(Fragment, { children: [
        cell === void 0 ? null : /* @__PURE__ */ jsx3(Mark, { cell, dot: index === here ? "var(--ui-accent-fill)" : void 0, size: 16 }),
        site.name
      ] });
      return /* @__PURE__ */ jsx3("li", { children: index === here ? /* @__PURE__ */ jsx3("span", { className: "uipack-siteset__site", "aria-current": "page", children: inside }) : /* @__PURE__ */ jsx3("a", { className: "uipack-siteset__site", href: site.href, "aria-label": site.label, children: inside }) }, site.id);
    }) }) : null
  ] });
}
import { Fragment as Fragment2, jsx as jsx4, jsxs as jsxs3 } from "react/jsx-runtime";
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
  const sheet = sheetOf(sites, current), many = sites.length > 1;
  return /* @__PURE__ */ jsx4(Root, { className: classes("uipack-titleblock", className), children: /* @__PURE__ */ jsxs3("div", { className: "uipack-titleblock__frame", children: [
    /* @__PURE__ */ jsxs3("div", { className: "uipack-titleblock__plan", children: [
      /* @__PURE__ */ jsx4("dl", { className: "uipack-titleblock__title", children: /* @__PURE__ */ jsx4(Entry, { name: "Title", children: sheet.site.name }) }),
      /* @__PURE__ */ jsxs3("dl", { className: "uipack-titleblock__facts", children: [
        /* @__PURE__ */ jsx4(Entry, { name: "Drawn by", children: drawnBy }),
        date ? /* @__PURE__ */ jsx4(Entry, { name: "Date", children: date }) : null,
        many ? /* @__PURE__ */ jsxs3(Entry, { name: "Sheet", children: [
          sheet.number,
          " of ",
          sites.length
        ] }) : null
      ] }),
      many ? /* @__PURE__ */ jsx4(SheetMark, { sites, current }) : null
    ] }),
    children ? /* @__PURE__ */ jsx4("div", { className: "uipack-titleblock__body", children }) : null,
    links.length || note ? /* @__PURE__ */ jsxs3("div", { className: "uipack-titleblock__foot", children: [
      links.length ? /* @__PURE__ */ jsx4("nav", { "aria-label": "Footer", children: /* @__PURE__ */ jsx4("ul", { className: "uipack-titleblock__links", role: "list", children: links.map((link) => /* @__PURE__ */ jsx4("li", { children: /* @__PURE__ */ jsx4(UiAnchor, { link, as: linkAs }) }, link.href + link.label)) }) }) : null,
      note ? /* @__PURE__ */ jsx4("div", { className: "uipack-titleblock__note", children: note }) : null
    ] }) : null
  ] }) });
}
function Entry({ name, children }) {
  return /* @__PURE__ */ jsxs3("div", { className: "uipack-titleblock__cell", children: [
    /* @__PURE__ */ jsx4("dt", { children: name }),
    " ",
    /* @__PURE__ */ jsx4("dd", { children })
  ] });
}
function SheetMark({ sites, current }) {
  return /* @__PURE__ */ jsx4("nav", { className: "uipack-titleblock__set", "aria-label": "Sheets in this set", children: /* @__PURE__ */ jsx4("ol", { role: "list", children: CELLS.map((cell) => {
    const site = sites[cell];
    if (!site)
      return /* @__PURE__ */ jsx4("li", { "aria-hidden": "true", children: /* @__PURE__ */ jsx4("span", { className: "uipack-titleblock__sheet", children: /* @__PURE__ */ jsx4("span", { className: "uipack-titleblock__box", "data-empty": "" }) }) }, cell);
    const inside = /* @__PURE__ */ jsxs3(Fragment2, { children: [
      /* @__PURE__ */ jsxs3("span", { className: "uipack-titleblock__box", children: [
        /* @__PURE__ */ jsx4("span", { className: "uipack-ui-sr", children: "Sheet " }),
        cell + 1
      ] }),
      " ",
      /* @__PURE__ */ jsx4("span", { className: "uipack-titleblock__name", children: site.name })
    ] });
    return /* @__PURE__ */ jsx4("li", { children: site.id === current ? /* @__PURE__ */ jsx4("span", { className: "uipack-titleblock__sheet", "aria-current": "page", children: inside }) : /* @__PURE__ */ jsx4("a", { className: "uipack-titleblock__sheet", href: site.href, children: inside }) }, cell);
  }) }) });
}
import { jsx as jsx5 } from "react/jsx-runtime";
function DimensionRule({ label, className }) {
  const labelled = label != null && label !== "";
  return /* @__PURE__ */ jsx5(
    "div",
    {
      className: classes("uipack-dimension", className),
      "data-labelled": labelled ? "" : void 0,
      "aria-hidden": labelled ? void 0 : !0,
      children: labelled ? /* @__PURE__ */ jsx5("span", { className: "uipack-dimension__label", children: label }) : null
    }
  );
}
import { jsx as jsx6, jsxs as jsxs4 } from "react/jsx-runtime";
function SiteHeader({ brand, homeHref, links, actions, linkAs, className }) {
  const Home = linkAs ?? "a";
  return /* @__PURE__ */ jsx6("header", { className: classes("uipack-siteheader", className), children: /* @__PURE__ */ jsxs4("div", { className: "uipack-siteheader__bar", children: [
    /* @__PURE__ */ jsx6(Home, { className: "uipack-siteheader__home", href: homeHref, children: brand }),
    links.length ? /* @__PURE__ */ jsx6("nav", { className: "uipack-siteheader__nav", "aria-label": "Main", children: /* @__PURE__ */ jsx6("ul", { role: "list", children: links.map((link) => /* @__PURE__ */ jsx6("li", { children: /* @__PURE__ */ jsx6(UiAnchor, { link, as: linkAs, current: link.current }) }, link.href + link.label)) }) }) : null,
    actions ? /* @__PURE__ */ jsx6("div", { className: "uipack-siteheader__actions", children: actions }) : null
  ] }) });
}
import { useId } from "react";
import { jsx as jsx7, jsxs as jsxs5 } from "react/jsx-runtime";
function Section({ id, title, eyebrow, note, rule = !1, level = 2, className, children }) {
  const auto = useId(), titleId = `${id ?? auto}-title`, Heading = `h${level}`;
  return /* @__PURE__ */ jsxs5("section", { id, className: classes("uipack-section", className), "data-level": level, "aria-labelledby": titleId, children: [
    rule ? /* @__PURE__ */ jsx7(DimensionRule, {}) : null,
    /* @__PURE__ */ jsx7("div", { className: "uipack-section__head", children: /* @__PURE__ */ jsxs5("div", { className: "uipack-section__row", "data-note": note ? "" : void 0, children: [
      /* @__PURE__ */ jsxs5("div", { children: [
        eyebrow ? /* @__PURE__ */ jsx7("p", { className: "uipack-section__eyebrow", children: eyebrow }) : null,
        /* @__PURE__ */ jsx7(Heading, { id: titleId, className: "uipack-section__title", children: title })
      ] }),
      note ? /* @__PURE__ */ jsx7("div", { className: "uipack-section__note", children: note }) : null
    ] }) }),
    children
  ] });
}
import { jsx as jsx8, jsxs as jsxs6 } from "react/jsx-runtime";
var direction = (delta) => /^\s*\+/.test(delta) ? "up" : /^\s*[-\u2212\u2013]/.test(delta) ? "down" : void 0;
function StatTiles({ items, className }) {
  return /* @__PURE__ */ jsx8("dl", { className: classes("uipack-stats", className), children: items.map(({ label, value, delta, tone = "neutral", trend }) => /* @__PURE__ */ jsxs6("div", { className: "uipack-stats__tile", "data-tone": tone, children: [
    /* @__PURE__ */ jsx8("dt", { children: label }),
    /* @__PURE__ */ jsxs6("dd", { className: "uipack-stats__value", children: [
      /* @__PURE__ */ jsx8("span", { children: value }),
      trend && trend.length > 1 ? /* @__PURE__ */ jsx8(TrendSparkline, { values: trend, tone, width: 72, height: 24 }) : null
    ] }),
    delta ? /* @__PURE__ */ jsx8("dd", { className: "uipack-stats__delta", "data-direction": direction(delta), children: delta }) : null
  ] }, label)) });
}
import { CommandMenu, CopyButton, ThemeToggle, useTheme } from "../ui/client.js";
import { jsx as jsx9, jsxs as jsxs7 } from "react/jsx-runtime";
function CodeBlock({ code, lang, title, html, copy = !0, className }) {
  const name = title ?? lang, text = code.replace(/\n$/, ""), scroller = {
    className: "uipack-code__scroll",
    tabIndex: 0,
    role: "group",
    "aria-label": name ? `Code: ${name}` : "Code"
  };
  return /* @__PURE__ */ jsxs7("div", { className: classes("uipack-code", className), "data-lang": lang, children: [
    name || copy ? /* @__PURE__ */ jsxs7("div", { className: "uipack-code__head", children: [
      /* @__PURE__ */ jsx9("span", { className: "uipack-code__name", children: name }),
      copy ? /* @__PURE__ */ jsx9(CopyButton, { text }) : null
    ] }) : null,
    html?.trimStart().startsWith("<pre") ? /* @__PURE__ */ jsx9("div", { ...scroller, dangerouslySetInnerHTML: { __html: html } }) : /* @__PURE__ */ jsx9("div", { ...scroller, children: /* @__PURE__ */ jsx9("pre", { children: html ? /* @__PURE__ */ jsx9("code", { dangerouslySetInnerHTML: { __html: html } }) : /* @__PURE__ */ jsx9("code", { children: text }) }) })
  ] });
}
var THEME_STORAGE_KEY = "uipack-theme", source = (value) => JSON.stringify(value).replace(/</g, "\\u003c");
function themeScript({ storageKey = THEME_STORAGE_KEY, ground } = {}) {
  const paint = ground ? `var g=${source({ light: ground.light, dark: ground.dark })},m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++)m[i].setAttribute("content",g[t]);` : "";
  return `(function(){var d=document.documentElement,c=d.classList,t;try{t=localStorage.getItem(${source(storageKey)})}catch(e){}if(t!=="light"&&t!=="dark")t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.setAttribute("data-theme",t);if(d.hasAttribute("data-ui-theme"))d.setAttribute("data-ui-theme",t);c.remove("light","dark");c.add(t);${paint}})();`;
}
export {
  CodeBlock,
  CommandMenu,
  DimensionRule,
  Section,
  SiteHeader,
  SiteMark,
  SiteSet,
  StatTiles,
  THEME_STORAGE_KEY,
  ThemeToggle,
  TitleBlock,
  ongSites,
  themeScript,
  useTheme
};
