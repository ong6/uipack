// src/static/index.tsx
import { isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FigureScaleProvider, DEFAULT_RENDER_WIDTH, fontFloor } from "../scale.js";
import { FigureMotionContext } from "../context.js";
import { Token, TOKEN_SHAPE } from "../tokens.js";
import { isDiagramTheme } from "../diagram-theme.js";
import { inlineVars, resolvePalette } from "./palette.js";
import { staticSignature } from "./signature.js";
import { wrapText } from "./wrap.js";
import { jsx } from "react/jsx-runtime";
function draftingGrid(id, ink, y) {
  const line = (size, opacity) => `<path d="M ${size - 0.5} 0 V ${size} M 0 ${size - 0.5} H ${size}" fill="none" stroke="${ink}" stroke-opacity="${opacity}" stroke-width="1"/>`;
  return `<pattern id="${id}-minor" width="12" height="12" patternUnits="userSpaceOnUse">${line(12, 0.03)}</pattern><pattern id="${id}" width="60" height="60" patternUnits="userSpaceOnUse" y="${y}"><rect width="60" height="60" fill="url(#${id}-minor)"/>${line(60, 0.06)}</pattern>`;
}
var esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function figureOf(input) {
  if (isValidElement(input)) {
    const toStatic = input.type.toStatic;
    if (typeof toStatic === "function") return toStatic(input.props);
    const pp = input.props;
    if (typeof pp.parts === "function" && pp.spec) {
      const parts = pp.parts(pp.spec, pp.id ?? "static");
      const m = pp.spec.figure;
      return {
        children: parts.wide,
        viewBox: parts.viewBox,
        legend: parts.legend,
        number: m.number,
        eyebrow: m.eyebrow,
        title: m.title,
        caption: m.caption,
        alt: m.alt
      };
    }
    const p = input.props;
    return {
      children: p.children,
      viewBox: p.viewBox,
      legend: p.legend,
      number: p.number,
      eyebrow: p.eyebrow,
      title: p.title,
      caption: p.caption,
      alt: p.alt,
      background: p.background
    };
  }
  return input;
}
function svgMarkup(children) {
  const html = renderToStaticMarkup(/* @__PURE__ */ jsx("svg", { children }));
  return html.slice("<svg>".length, -"</svg>".length);
}
function bakeCase(markup) {
  return markup.replace(
    /(<text\b[^>]*?) style="text-transform:uppercase"([^>]*>)([^<]*)/g,
    (_, open, rest, words) => open + rest + words.replace(/&[^;\s]+;|[^&]+/g, (run) => run.startsWith("&") ? run : run.toUpperCase())
  );
}
function renderStatic(input, opts = {}) {
  const fig = figureOf(input);
  const p = resolvePalette(opts.theme, opts.mode);
  const ground = fig.background === "plain" || fig.background === "ruled" ? fig.background : isDiagramTheme(opts.theme) ? opts.theme.canvas ?? "grid" : "dots";
  const motion = opts.motion ?? true;
  const frame = opts.frame ?? true;
  const paint = opts.background ?? true;
  const [vx, vy, vw, vh] = fig.viewBox.split(/\s+/).map(Number);
  const shownAt = opts.width ?? DEFAULT_RENDER_WIDTH;
  const ctx = {
    playing: motion,
    reduced: !motion,
    cycle: 0,
    toggle: () => {
    },
    replay: () => {
    },
    prerender: motion
  };
  const g = globalThis;
  const prev = g.__UIPACK_PRERENDER__;
  g.__UIPACK_PRERENDER__ = motion;
  let drawing;
  try {
    const floor = fontFloor(vw, shownAt, opts.minFont ?? 11);
    drawing = bakeCase(
      inlineVars(
        svgMarkup(
          /* @__PURE__ */ jsx(FigureMotionContext.Provider, { value: ctx, children: /* @__PURE__ */ jsx(FigureScaleProvider, { floor, children: fig.children }) })
        ),
        p
      )
    );
  } finally {
    g.__UIPACK_PRERENDER__ = prev;
  }
  const pad = 28;
  let hy = 0;
  const head = [];
  if (frame) {
    hy = 24;
    const eyebrow = [fig.number, fig.eyebrow].filter(Boolean).join(" \xB7 ");
    if (eyebrow) {
      hy += 11;
      head.push(
        `<text x="${pad}" y="${hy}" font-family="${p.mono}" font-size="11" font-weight="500" letter-spacing=".06em" fill="${p.fg}">${esc(eyebrow.toUpperCase())}</text>`
      );
      hy += 8;
    }
    if (fig.title) {
      hy += 20;
      head.push(
        `<text x="${pad}" y="${hy}" font-family="${p.sans}" font-size="20" font-weight="700" letter-spacing="-0.01em" fill="${p.fg}">${esc(fig.title)}</text>`
      );
      hy += 6;
    }
    if (fig.caption) {
      const cols = Math.max(40, Math.floor((vw - pad * 2) / 7.2));
      for (const line of wrapText(fig.caption, Math.min(cols, 96))) {
        hy += 19;
        head.push(`<text x="${pad}" y="${hy}" font-family="${p.sans}" font-size="14" fill="${p.muted}">${esc(line)}</text>`);
      }
      hy += 4;
    }
    if (fig.legend?.length) {
      hy += 24;
      let lx = pad;
      for (const it of fig.legend) {
        const kind = it.kind ?? "neutral";
        const tok = inlineVars(
          svgMarkup(/* @__PURE__ */ jsx(Token, { kind, shape: it.shape ?? TOKEN_SHAPE[kind], r: 5.5, cx: lx + 6, cy: hy - 4 })),
          p
        );
        head.push(
          tok,
          `<text x="${lx + 20}" y="${hy}" font-family="${p.sans}" font-size="13" fill="${p.fg}">${esc(it.label)}</text>`
        );
        lx += 20 + it.label.length * 7.4 + 24;
      }
    }
    hy += 20;
  }
  const bare = !frame && !paint;
  const signature = opts.signature && staticSignature(opts.signature, { p, unit: vw / shownAt, bare, markup: svgMarkup, esc });
  const base = signature ? signature.height : 0;
  const H = hy + vh + base;
  const gh = frame ? vh : vh + base;
  const bgId = "uipack-static-dots";
  const fill = `<rect x="0" y="${hy}" width="${vw}" height="${gh}" fill="${p.bg}"/>`;
  const patterned = (pattern) => `<defs>${pattern}</defs>${fill}<rect x="0" y="${hy}" width="${vw}" height="${gh}" fill="url(#${bgId})"/>`;
  const canvas = !paint ? "" : ground === "plain" ? fill : ground === "ruled" ? patterned(
    `<pattern id="${bgId}" width="${vw}" height="24" patternUnits="userSpaceOnUse"><rect width="${vw}" height="1" fill="${p.grid}"/></pattern>`
  ) : ground === "grid" ? patterned(draftingGrid(bgId, p.fg, hy)) : patterned(
    `<pattern id="${bgId}" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${p.grid}"/></pattern>`
  );
  const border = frame ? `<rect x="0.5" y="0.5" width="${vw - 1}" height="${H - 1}" rx="4" fill="${paint ? p.bg : "none"}" stroke="${p.border}"/>` + (hy ? `<line x1="0" y1="${hy}" x2="${vw}" y2="${hy}" stroke="${p.border}"/>` : "") : "";
  const rule = frame ? `<line x1="0" y1="${hy + vh}" x2="${vw}" y2="${hy + vh}" stroke="${p.border}"/>` : "";
  const signed = signature ? rule + signature.draw(hy + vh, bare ? vw : vw - pad) : "";
  const width = opts.width ?? vw;
  const height = Math.round(width / vw * H);
  const label = fig.alt ? ` role="img" aria-label="${esc(fig.alt)}"` : "";
  const [rootLabel, drawingLabel] = signature ? ["", label] : [label, ""];
  const live = `--uipack-accent:${p.accent};--uipack-surface-raised:${p["surface-raised"]}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${H}" width="${width}" height="${height}" color="${p.fg}" font-family="${esc(p.sans)}" style="${esc(live)}"${rootLabel}><style>text{user-select:none}</style>` + border + canvas + head.join("") + `<g transform="translate(${-vx},${hy - vy})"${drawingLabel}>${drawing}</g>` + signed + `</svg>
`;
}
export {
  renderStatic
};
