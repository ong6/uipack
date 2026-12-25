// src/static/signature.tsx
import { markCells } from "../marks/index.js";
import { jsx } from "react/jsx-runtime";
var MARK = 16;
var TEXT = 12;
var GAP = 6;
var LINE = 40;
var BARE = 28;
var round = (n) => Math.round(n * 100) / 100;
var textSize = (u) => Math.ceil(TEXT * u * 100) / 100;
function staticSignature(site, { p, unit, bare, markup, esc }) {
  const u = Math.max(1, unit);
  const height = Math.ceil((bare ? BARE : LINE) * u);
  const advance = p.mono === p.sans ? 0.55 : 0.6;
  const width = (MARK + GAP + site.label.length * TEXT * advance) * u;
  const mark = markup(
    /* @__PURE__ */ jsx("g", { fill: "none", stroke: p.muted, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: markCells(site.cell, site.accent ?? p.accent) })
  );
  return {
    height,
    draw: (y, right) => {
      const x = round(right - width);
      const top = round(bare ? y + height - MARK * u : y + (height - MARK * u) / 2);
      const scale = round(MARK * u / 26);
      return `<a href="${esc(site.href)}" data-uipack-signature=""><rect x="${x}" y="${y}" width="${round(width)}" height="${height}" fill="none" pointer-events="all"/><g transform="translate(${x},${top}) scale(${scale}) translate(-3,-3)" aria-hidden="true">${mark}</g><text x="${round(x + (MARK + GAP) * u)}" y="${round(top + (MARK / 2 + TEXT * 0.35) * u)}" font-family="${p.mono}" font-size="${textSize(u)}" font-weight="500" fill="${p.muted}" textLength="${round(site.label.length * TEXT * advance * u)}" lengthAdjust="spacingAndGlyphs">${esc(site.label)}</text></a>`;
    }
  };
}
export {
  staticSignature
};
