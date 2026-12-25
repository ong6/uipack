// src/docs/search.ts
import { extractDocsHeadings } from "./DocsMarkdown.js";
var strip = (s) => s.replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, " ").replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\[([^\]]+)\]\[[^\]]*\]/g, "$1").replace(/^\s*\[[^\]]+\]:\s*\S+.*$/gm, " ").replace(/^\s{0,3}>\s?/gm, "").replace(/^\s*[-*+]\s+|^\s*\d+\.\s+/gm, "").replace(/^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/gm, " ").replace(/\|/g, " ").replace(/[`*_~]/g, "").replace(/\\([\\`*_{}[\]()#+\-.!|])/g, "$1").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
function docsSearchEntries(markdown, page) {
  const source = markdown.replace(/^---\n[\s\S]*?\n---\n/, "");
  const lines = source.split("\n");
  const cuts = extractDocsHeadings(source).filter((h) => h.level === 2 || h.level === 3);
  const textOf = (from, to) => {
    let fence = null;
    const kept = [];
    for (const line of lines.slice(from, to)) {
      const f = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);
      if (fence) {
        if (f && f[1][0] === fence.char && f[1].length >= fence.length && f[2].trim() === "") fence = null;
        continue;
      }
      if (f && !(f[1][0] === "`" && f[2].includes("`"))) {
        fence = { char: f[1][0], length: f[1].length };
        continue;
      }
      if (!/^#{1,6}\s/.test(line)) kept.push(line);
    }
    return strip(kept.join("\n"));
  };
  const base = { page: page.title, href: page.href, section: page.section };
  const out = [{ ...base, heading: "", anchor: "", text: textOf(0, cuts[0] ? cuts[0].line - 1 : lines.length) }];
  cuts.forEach((h, i) => {
    out.push({ ...base, heading: h.title, anchor: h.id, text: textOf(h.line, cuts[i + 1] ? cuts[i + 1].line - 1 : lines.length) });
  });
  return out;
}
var wordsOf = (s) => s.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}-]*[\p{L}\p{N}]|[\p{L}\p{N}]/gu) ?? [];
function packDocsSearchIndex(entries, { opening = 280 } = {}) {
  const pages = [];
  const at = /* @__PURE__ */ new Map();
  const rows = [];
  for (const e of entries) {
    let i = at.get(e.href);
    if (i === void 0) {
      i = pages.push(e.section ? { t: e.page, h: e.href, s: e.section } : { t: e.page, h: e.href }) - 1;
      at.set(e.href, i);
    }
    const head = e.text.length > opening ? e.text.slice(0, opening).replace(/\s+\S*$/, "") : e.text;
    const known = /* @__PURE__ */ new Set([...wordsOf(head), ...wordsOf(e.heading), ...wordsOf(e.terms ?? "")]);
    const rest = [...new Set(wordsOf(e.text.slice(head.length)))].filter((w) => w.length > 2 && !known.has(w));
    const terms = [e.terms ?? "", rest.join(" ")].filter(Boolean).join(" ");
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
var fold = (s) => s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
var words = (s) => fold(s).match(/[\p{L}\p{N}]+/gu) ?? [];
var prepared = /* @__PURE__ */ new WeakMap();
function prepare(entries) {
  let p = prepared.get(entries);
  if (!p) {
    p = entries.map((entry) => ({
      entry,
      page: fold(entry.page),
      heading: fold(entry.heading),
      text: fold(entry.text),
      terms: fold(entry.terms ?? "")
    }));
    prepared.set(entries, p);
  }
  return p;
}
function hit(field, token) {
  let at = field.indexOf(token);
  if (at < 0) return 0;
  let best = 1;
  while (at >= 0 && best < 3) {
    const before = at === 0 || !/[\p{L}\p{N}]/u.test(field[at - 1]);
    if (before) {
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
    if (i >= 0 && (at < 0 || i < at)) at = i;
  }
  if (at < 0 || at < room / 3) return text.length > room ? `${text.slice(0, room).replace(/\s+\S*$/, "")} \u2026` : text;
  const start = text.lastIndexOf(" ", at - Math.round(room / 3)) + 1;
  const cut = text.slice(start, start + room);
  return `\u2026 ${start + room < text.length ? `${cut.replace(/\s+\S*$/, "")} \u2026` : cut}`;
}
function searchDocs(entries, query, limit = 40) {
  const tokens = [...new Set(words(query))];
  if (!tokens.length) return [];
  const phrase = tokens.join(" ");
  const out = [];
  for (const p of prepare(entries)) {
    let score = 0;
    let ok = true;
    for (const t of tokens) {
      const inside = t.length >= 3;
      const scoreOf = (field) => {
        const h = hit(field, t);
        return h === 1 && !inside ? 0 : h;
      };
      const title = scoreOf(p.page);
      const heading = scoreOf(p.heading);
      const text = Math.max(scoreOf(p.text), scoreOf(p.terms));
      if (!title && !heading && !text) {
        ok = false;
        break;
      }
      score += title * 5 + heading * 3 + Math.min(text, 2) * 1;
    }
    if (!ok) continue;
    if (tokens.length > 1) {
      if (p.page.includes(phrase)) score += 8;
      if (p.heading.includes(phrase)) score += 5;
      if (p.text.includes(phrase)) score += 5;
    }
    if (!p.entry.heading && tokens.every((t) => hit(p.page, t) >= 2)) score += 6;
    if (p.page === phrase) score += 10;
    if (p.heading === phrase) score += 6;
    out.push({ entry: p.entry, score, snippet: snippetOf(p.entry.text, p.text, tokens) });
  }
  out.sort((a, b) => b.score - a.score || a.entry.page.localeCompare(b.entry.page));
  return out.slice(0, limit);
}
function groupDocsResults(results) {
  const groups = /* @__PURE__ */ new Map();
  for (const r of results) {
    const key = r.entry.section ?? "";
    const list = groups.get(key) ?? [];
    list.push(r);
    groups.set(key, list);
  }
  return [...groups].map(([section, items]) => ({ section, items }));
}
export {
  docsSearchEntries,
  groupDocsResults,
  packDocsSearchIndex,
  searchDocs,
  unpackDocsSearchIndex
};
