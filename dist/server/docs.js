import { DocsLayout } from "../docs/DocsLayout.js";
import { Children, createElement, isValidElement } from "react";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import { jsx } from "react/jsx-runtime";
function shiftLevel(level, offset = 0) {
  const shift = Number.isFinite(offset) ? Math.trunc(offset) : 0;
  return Math.min(6, Math.max(1, level + shift));
}
function textFromChildren(children) {
  return Children.toArray(children).map((child) => typeof child == "string" || typeof child == "number" ? String(child) : isValidElement(child) ? textFromChildren(child.props.children) : "").join("");
}
function plainHeadingText(markdown) {
  return markdown.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[`*_~]/g, "").replace(/<[^>]+>/g, "").trim();
}
function slugifyDocsHeading(value) {
  return value.normalize("NFKD").toLocaleLowerCase("en-US").replace(/[’']/g, "").replace(/[^\p{Letter}\p{Number}\s-]/gu, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-");
}
function extractDocsHeadings(source, { headingOffset = 0 } = {}) {
  const headings = [], occurrences = /* @__PURE__ */ new Map();
  let fence = null;
  return source.split(`
`).forEach((line, index) => {
    const fenceMatch = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      fenceMatch && fenceMatch[1][0] === fence.char && fenceMatch[1].length >= fence.length && fenceMatch[2].trim() === "" && (fence = null);
      return;
    }
    if (fenceMatch && !(fenceMatch[1][0] === "`" && fenceMatch[2].includes("`"))) {
      fence = { char: fenceMatch[1][0], length: fenceMatch[1].length };
      return;
    }
    const match = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) return;
    const title = plainHeadingText(match[2]), baseId = slugifyDocsHeading(title) || `heading-${index + 1}`, count = occurrences.get(baseId) || 0;
    occurrences.set(baseId, count + 1), headings.push({
      id: count === 0 ? baseId : `${baseId}-${count}`,
      level: shiftLevel(match[1].length, headingOffset),
      line: index + 1,
      title
    });
  }), headings;
}
function tableColumns(node) {
  const cells = ((node?.children ?? []).flatMap((part) => part.tagName === "tr" ? [part] : part.children ?? []).find((part) => part.tagName === "tr")?.children ?? []).filter((cell) => cell.tagName === "th" || cell.tagName === "td").length;
  return Math.max(1, cells || 2);
}
function isShortToken(text) {
  return /\s/.test(text) ? text.length <= 24 : text.length <= 32;
}
function headingComponent(level, headingIds, lineOffset = 0) {
  return function({ node, children, ...props }) {
    const title = textFromChildren(children), line = node?.position?.start.line, id = line && headingIds.get(line + lineOffset) || slugifyDocsHeading(title);
    return createElement(
      `h${level}`,
      { ...props, id, "aria-label": title },
      children,
      " ",
      /* @__PURE__ */ jsx("a", { className: "uipack-docs__heading-anchor", href: `#${id}`, "aria-label": `Link to ${title}`, children: /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "#" }) })
    );
  };
}
var FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/, DEFINITION = /^ {0,3}\[[^\]]+\]:\s*\S/;
function splitSource(source, blocks) {
  if (!blocks || Object.keys(blocks).length === 0) return [{ kind: "prose", source, lineOffset: 0 }];
  const lines = source.split(`
`), segments = [], definitions = [];
  let runStart = 0, open = null;
  if (lines.forEach((line, index) => {
    const fence = FENCE.exec(line);
    if (open) {
      if (!(fence && fence[1][0] === open.char && fence[1].length >= open.length && fence[2].trim() === "")) return;
      const [lang = "", id = "", ...flags] = open.info.split(/\s+/), render = open.host ? blocks[lang] : void 0;
      if (render) {
        const block = { lang, id, flags, value: lines.slice(open.start + 1, index).join(`
`) }, node = render(block);
        node !== void 0 && (segments.push({ kind: "prose", source: lines.slice(runStart, open.start).join(`
`), lineOffset: runStart }), segments.push({ kind: "block", block, node }), runStart = index + 1);
      }
      open = null;
      return;
    }
    if (fence && !(fence[1][0] === "`" && fence[2].includes("`"))) {
      const info = fence[2].trim(), lang = info.split(/\s+/)[0];
      open = {
        char: fence[1][0],
        length: fence[1].length,
        start: index,
        info,
        host: line.startsWith(fence[1]) && lang in blocks
      };
      return;
    }
    DEFINITION.test(line) && definitions.push(line);
  }), segments.length === 0) return [{ kind: "prose", source, lineOffset: 0 }];
  segments.push({ kind: "prose", source: lines.slice(runStart).join(`
`), lineOffset: runStart });
  const references = definitions.length ? `

${definitions.join(`
`)}
` : "";
  return segments.filter((segment) => segment.kind === "block" || segment.source.trim() !== "").map((segment) => segment.kind === "prose" ? { ...segment, source: segment.source + references } : segment);
}
function DocsMarkdown({ source, headingOffset = 0, blocks, resolveUrl }) {
  const headingIds = new Map(extractDocsHeadings(source).map((heading) => [heading.line, heading.id])), componentsFor = (lineOffset) => {
    const heading = (level) => headingComponent(shiftLevel(level, headingOffset), headingIds, lineOffset);
    return {
      h1: heading(1),
      h2: heading(2),
      h3: heading(3),
      h4: heading(4),
      h5: heading(5),
      h6: heading(6),
      // A code block scrolls sideways when a line is longer than the column: a Tab stop, so a
      // keyboard can scroll it (WCAG 2.1.1).
      pre: ({ node: _node, ...props }) => /* @__PURE__ */ jsx("pre", { ...props, tabIndex: 0 }),
      // A short inline code token ("--uipack-token-error", "user sessions") never breaks mid-token
      // at a hyphen or space; a longer one still wraps, so it cannot push the column wide.
      code: ({ node: _node, className, children, ...props }) => {
        const text = textFromChildren(children), token = !className && !text.includes(`
`) && isShortToken(text);
        return /* @__PURE__ */ jsx("code", { ...props, className: token ? "uipack-docs__token" : className, children });
      },
      table: ({ node, ...props }) => /* @__PURE__ */ jsx("div", { className: "uipack-docs__table", tabIndex: 0, style: { "--docs-table-columns": tableColumns(node) }, children: /* @__PURE__ */ jsx("table", { ...props }) })
    };
  }, urlTransform = resolveUrl ? (url, key) => {
    const safe = defaultUrlTransform(url);
    return safe && resolveUrl(safe, key === "src" ? "image" : "link");
  } : void 0, prose = (text, lineOffset, key) => /* @__PURE__ */ jsx("div", { className: "uipack-docs__prose", children: /* @__PURE__ */ jsx(ReactMarkdown, { components: componentsFor(lineOffset), remarkPlugins: [remarkGfm], urlTransform, skipHtml: !0, children: text }) }, key), segments = splitSource(source, blocks);
  return segments.length === 1 && segments[0].kind === "prose" ? prose(segments[0].source, 0) : /* @__PURE__ */ jsx("div", { className: "uipack-docs__flow", children: segments.map(
    (segment, index) => segment.kind === "prose" ? prose(segment.source, segment.lineOffset, index) : /* @__PURE__ */ jsx(
      "div",
      {
        className: "uipack-docs__block",
        "data-block": segment.block.lang,
        "data-block-id": segment.block.id || void 0,
        "data-width": segment.block.flags.includes("wide") ? "wide" : void 0,
        children: segment.node
      },
      index
    )
  ) });
}
var strip = (s) => s.replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, " ").replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\[([^\]]+)\]\[[^\]]*\]/g, "$1").replace(/^\s*\[[^\]]+\]:\s*\S+.*$/gm, " ").replace(/^\s{0,3}>\s?/gm, "").replace(/^\s*[-*+]\s+|^\s*\d+\.\s+/gm, "").replace(/^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/gm, " ").replace(/\|/g, " ").replace(/[`*_~]/g, "").replace(/\\([\\`*_{}[\]()#+\-.!|])/g, "$1").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
function docsSearchEntries(markdown, page) {
  const source = markdown.replace(/^---\n[\s\S]*?\n---\n/, ""), lines = source.split(`
`), cuts = extractDocsHeadings(source).filter((h) => h.level === 2 || h.level === 3), textOf = (from, to) => {
    let fence = null;
    const kept = [];
    for (const line of lines.slice(from, to)) {
      const f = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);
      if (fence) {
        f && f[1][0] === fence.char && f[1].length >= fence.length && f[2].trim() === "" && (fence = null);
        continue;
      }
      if (f && !(f[1][0] === "`" && f[2].includes("`"))) {
        fence = { char: f[1][0], length: f[1].length };
        continue;
      }
      /^#{1,6}\s/.test(line) || kept.push(line);
    }
    return strip(kept.join(`
`));
  }, base = { page: page.title, href: page.href, section: page.section }, out = [{ ...base, heading: "", anchor: "", text: textOf(0, cuts[0] ? cuts[0].line - 1 : lines.length) }];
  return cuts.forEach((h, i) => {
    out.push({ ...base, heading: h.title, anchor: h.id, text: textOf(h.line, cuts[i + 1] ? cuts[i + 1].line - 1 : lines.length) });
  }), out;
}
var wordsOf = (s) => s.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}-]*[\p{L}\p{N}]|[\p{L}\p{N}]/gu) ?? [];
function packDocsSearchIndex(entries, { opening = 280 } = {}) {
  const pages = [], at = /* @__PURE__ */ new Map(), rows = [];
  for (const e of entries) {
    let i = at.get(e.href);
    i === void 0 && (i = pages.push(e.section ? { t: e.page, h: e.href, s: e.section } : { t: e.page, h: e.href }) - 1, at.set(e.href, i));
    const head = e.text.length > opening ? e.text.slice(0, opening).replace(/\s+\S*$/, "") : e.text, known = /* @__PURE__ */ new Set([...wordsOf(head), ...wordsOf(e.heading), ...wordsOf(e.terms ?? "")]), rest = [...new Set(wordsOf(e.text.slice(head.length)))].filter((w) => w.length > 2 && !known.has(w)), terms = [e.terms ?? "", rest.join(" ")].filter(Boolean).join(" ");
    rows.push([i, e.heading, e.anchor, head, terms]);
  }
  return { v: 1, pages, entries: rows };
}
function unpackDocsSearchIndex(file) {
  return file.entries.map(([i, heading, anchor, text, terms]) => {
    const p = file.pages[i];
    return { page: p.t, href: p.h, section: p.s, heading, anchor, text, terms };
  });
}
var fold = (s) => s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase(), words = (s) => fold(s).match(/[\p{L}\p{N}]+/gu) ?? [], prepared = /* @__PURE__ */ new WeakMap();
function prepare(entries) {
  let p = prepared.get(entries);
  return p || (p = entries.map((entry) => ({
    entry,
    page: fold(entry.page),
    heading: fold(entry.heading),
    text: fold(entry.text),
    terms: fold(entry.terms ?? "")
  })), prepared.set(entries, p)), p;
}
function hit(field, token) {
  let at = field.indexOf(token);
  if (at < 0) return 0;
  let best = 1;
  for (; at >= 0 && best < 3; ) {
    if (at === 0 || !/[\p{L}\p{N}]/u.test(field[at - 1])) {
      const after = at + token.length >= field.length || !/[\p{L}\p{N}]/u.test(field[at + token.length]);
      best = Math.max(best, after ? 3 : 2);
    }
    at = field.indexOf(token, at + 1);
  }
  return best;
}
function snippetOf(text, folded, tokens, room = 150) {
  let at = -1;
  for (const t of tokens) {
    const i = folded.indexOf(t);
    i >= 0 && (at < 0 || i < at) && (at = i);
  }
  if (at < 0 || at < room / 3) return text.length > room ? `${text.slice(0, room).replace(/\s+\S*$/, "")} \u2026` : text;
  const start = text.lastIndexOf(" ", at - Math.round(room / 3)) + 1, cut = text.slice(start, start + room);
  return `\u2026 ${start + room < text.length ? `${cut.replace(/\s+\S*$/, "")} \u2026` : cut}`;
}
function searchDocs(entries, query, limit = 40) {
  const tokens = [...new Set(words(query))];
  if (!tokens.length) return [];
  const phrase = tokens.join(" "), out = [];
  for (const p of prepare(entries)) {
    let score = 0, ok = !0;
    for (const t of tokens) {
      const inside = t.length >= 3, scoreOf = (field) => {
        const h = hit(field, t);
        return h === 1 && !inside ? 0 : h;
      }, title = scoreOf(p.page), heading = scoreOf(p.heading), text = Math.max(scoreOf(p.text), scoreOf(p.terms));
      if (!title && !heading && !text) {
        ok = !1;
        break;
      }
      score += title * 5 + heading * 3 + Math.min(text, 2) * 1;
    }
    ok && (tokens.length > 1 && (p.page.includes(phrase) && (score += 8), p.heading.includes(phrase) && (score += 5), p.text.includes(phrase) && (score += 5)), !p.entry.heading && tokens.every((t) => hit(p.page, t) >= 2) && (score += 6), p.page === phrase && (score += 10), p.heading === phrase && (score += 6), out.push({ entry: p.entry, score, snippet: snippetOf(p.entry.text, p.text, tokens) }));
  }
  return out.sort((a, b) => b.score - a.score || a.entry.page.localeCompare(b.entry.page)), out.slice(0, limit);
}
export {
  DocsLayout,
  DocsMarkdown,
  docsSearchEntries,
  extractDocsHeadings,
  packDocsSearchIndex,
  searchDocs,
  unpackDocsSearchIndex
};
