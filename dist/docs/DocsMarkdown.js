// src/docs/DocsMarkdown.tsx
import { Children, createElement, isValidElement } from "react";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import { jsx } from "react/jsx-runtime";
function shiftLevel(level, offset = 0) {
  const shift = Number.isFinite(offset) ? Math.trunc(offset) : 0;
  return Math.min(6, Math.max(1, level + shift));
}
function textFromChildren(children) {
  return Children.toArray(children).map((child) => {
    if (typeof child === "string" || typeof child === "number") {
      return String(child);
    }
    if (isValidElement(child)) {
      return textFromChildren(child.props.children);
    }
    return "";
  }).join("");
}
function plainHeadingText(markdown) {
  return markdown.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[`*_~]/g, "").replace(/<[^>]+>/g, "").trim();
}
function slugifyDocsHeading(value) {
  return value.normalize("NFKD").toLocaleLowerCase("en-US").replace(/[’']/g, "").replace(/[^\p{Letter}\p{Number}\s-]/gu, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-");
}
function extractDocsHeadings(source, { headingOffset = 0 } = {}) {
  const headings = [];
  const occurrences = /* @__PURE__ */ new Map();
  let fence = null;
  source.split("\n").forEach((line, index) => {
    const fenceMatch = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (fenceMatch && fenceMatch[1][0] === fence.char && fenceMatch[1].length >= fence.length && fenceMatch[2].trim() === "") {
        fence = null;
      }
      return;
    }
    if (fenceMatch && !(fenceMatch[1][0] === "`" && fenceMatch[2].includes("`"))) {
      fence = { char: fenceMatch[1][0], length: fenceMatch[1].length };
      return;
    }
    const match = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) return;
    const title = plainHeadingText(match[2]);
    const baseId = slugifyDocsHeading(title) || `heading-${index + 1}`;
    const count = occurrences.get(baseId) || 0;
    occurrences.set(baseId, count + 1);
    headings.push({
      id: count === 0 ? baseId : `${baseId}-${count}`,
      level: shiftLevel(match[1].length, headingOffset),
      line: index + 1,
      title
    });
  });
  return headings;
}
function tableColumns(node) {
  const row = (node?.children ?? []).flatMap((part) => part.tagName === "tr" ? [part] : part.children ?? []).find((part) => part.tagName === "tr");
  const cells = (row?.children ?? []).filter((cell) => cell.tagName === "th" || cell.tagName === "td").length;
  return Math.max(1, cells || 2);
}
function isShortToken(text) {
  return /\s/.test(text) ? text.length <= 24 : text.length <= 32;
}
function headingComponent(level, headingIds, lineOffset = 0) {
  return function DocsHeading({ node, children, ...props }) {
    const title = textFromChildren(children);
    const line = node?.position?.start.line;
    const id = line && headingIds.get(line + lineOffset) || slugifyDocsHeading(title);
    return createElement(
      `h${level}`,
      { ...props, id, "aria-label": title },
      children,
      " ",
      /* @__PURE__ */ jsx("a", { className: "uipack-docs__heading-anchor", href: `#${id}`, "aria-label": `Link to ${title}`, children: /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "#" }) })
    );
  };
}
var FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/;
var DEFINITION = /^ {0,3}\[[^\]]+\]:\s*\S/;
function splitSource(source, blocks) {
  if (!blocks || Object.keys(blocks).length === 0) return [{ kind: "prose", source, lineOffset: 0 }];
  const lines = source.split("\n");
  const segments = [];
  const definitions = [];
  let runStart = 0;
  let open = null;
  lines.forEach((line, index) => {
    const fence = FENCE.exec(line);
    if (open) {
      const closes = fence && fence[1][0] === open.char && fence[1].length >= open.length && fence[2].trim() === "";
      if (!closes) return;
      const [lang = "", id = "", ...flags] = open.info.split(/\s+/);
      const render = open.host ? blocks[lang] : void 0;
      if (render) {
        const block = { lang, id, flags, value: lines.slice(open.start + 1, index).join("\n") };
        const node = render(block);
        if (node !== void 0) {
          segments.push({ kind: "prose", source: lines.slice(runStart, open.start).join("\n"), lineOffset: runStart });
          segments.push({ kind: "block", block, node });
          runStart = index + 1;
        }
      }
      open = null;
      return;
    }
    if (fence && !(fence[1][0] === "`" && fence[2].includes("`"))) {
      const info = fence[2].trim();
      const lang = info.split(/\s+/)[0];
      open = {
        char: fence[1][0],
        length: fence[1].length,
        start: index,
        info,
        host: line.startsWith(fence[1]) && lang in blocks
      };
      return;
    }
    if (DEFINITION.test(line)) definitions.push(line);
  });
  if (segments.length === 0) return [{ kind: "prose", source, lineOffset: 0 }];
  segments.push({ kind: "prose", source: lines.slice(runStart).join("\n"), lineOffset: runStart });
  const references = definitions.length ? `

${definitions.join("\n")}
` : "";
  return segments.filter((segment) => segment.kind === "block" || segment.source.trim() !== "").map((segment) => segment.kind === "prose" ? { ...segment, source: segment.source + references } : segment);
}
function DocsMarkdown({ source, headingOffset = 0, blocks, resolveUrl }) {
  const headingIds = new Map(extractDocsHeadings(source).map((heading) => [heading.line, heading.id]));
  const componentsFor = (lineOffset) => {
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
        const text = textFromChildren(children);
        const token = !className && !text.includes("\n") && isShortToken(text);
        return /* @__PURE__ */ jsx("code", { ...props, className: token ? "uipack-docs__token" : className, children });
      },
      table: ({ node, ...props }) => /* @__PURE__ */ jsx("div", { className: "uipack-docs__table", tabIndex: 0, style: { "--docs-table-columns": tableColumns(node) }, children: /* @__PURE__ */ jsx("table", { ...props }) })
    };
  };
  const urlTransform = resolveUrl ? (url, key) => {
    const safe = defaultUrlTransform(url);
    return safe ? resolveUrl(safe, key === "src" ? "image" : "link") : safe;
  } : void 0;
  const prose = (text, lineOffset, key) => /* @__PURE__ */ jsx("div", { className: "uipack-docs__prose", children: /* @__PURE__ */ jsx(ReactMarkdown, { components: componentsFor(lineOffset), remarkPlugins: [remarkGfm], urlTransform, skipHtml: true, children: text }) }, key);
  const segments = splitSource(source, blocks);
  if (segments.length === 1 && segments[0].kind === "prose") return prose(segments[0].source, 0);
  return /* @__PURE__ */ jsx("div", { className: "uipack-docs__flow", children: segments.map(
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
export {
  DocsMarkdown,
  extractDocsHeadings,
  slugifyDocsHeading
};
