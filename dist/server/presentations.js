import {
  technicalFonts,
  technicalValues
} from "./chunk-XIUHM3BK.js";
import { SlideStarter } from "../presentations/SlideStarter.js";
import { SpeakerGuide } from "../presentations/SpeakerGuide.js";
var palettes = {
  light: {
    paper: technicalValues.light.paper,
    surface: technicalValues.light["surface-raised"],
    ink: technicalValues.light.ink,
    muted: technicalValues.light["ink-2"],
    accent: technicalValues.light.accent,
    accentInk: technicalValues.light.accent,
    rule: technicalValues.light.line
  },
  dark: {
    paper: technicalValues.dark.paper,
    surface: technicalValues.dark["surface-raised"],
    ink: technicalValues.dark.ink,
    muted: technicalValues.dark["ink-2"],
    accent: technicalValues.dark.accent,
    accentInk: technicalValues.dark.accent,
    rule: technicalValues.dark.line
  }
}, cssColors = {
  paper: "var(--ui-paper)",
  surface: "var(--ui-surface-raised)",
  ink: "var(--ui-ink)",
  muted: "var(--ui-ink-2)",
  accent: "var(--ui-accent)",
  accentInk: "var(--ui-accent-ink)",
  rule: "var(--ui-line)"
}, resolvedFaces = { sans: technicalFonts.sans, mono: technicalFonts.mono }, cssFaces = {
  sans: "var(--ui-slide-font-text, var(--ui-font-text))",
  mono: "var(--ui-slide-font-label, var(--ui-font-label))"
};
function escapeSvgText(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function accessibleTitle(slide) {
  return slide.layout === "opening" ? slide.content.headline.join(" ") : slide.content.headline;
}
var MONO_EM = 0.6, SANS_EM = 0.5, SANS_BOLD_EM = 0.52;
function wrap(value, chars) {
  const lines = [];
  for (const word of value.split(/\s+/).filter(Boolean)) {
    const last = lines.length - 1;
    last >= 0 && lines[last].length + 1 + word.length <= chars ? lines[last] += ` ${word}` : lines.push(word);
  }
  return lines.length ? lines : [value];
}
function renderSlideSvg(slide, options = {}) {
  return renderSlideSvgWithFloor(slide, options, 0);
}
function renderSlideSvgWithFloor(slide, options, floor) {
  const theme = options.theme ?? "light", css = options.paint === "css", colors = css ? cssColors : palettes[theme], faces = css ? cssFaces : resolvedFaces, paint = (p) => css ? ` style="${[p.fill && `fill:${p.fill}`, p.stroke && `stroke:${p.stroke}`, p.font && `font-family:${p.font}`].filter(Boolean).join(";")}"` : `${p.font ? ` font-family="${p.font}"` : ""}${p.fill ? ` fill="${p.fill}"` : ""}${p.stroke ? ` stroke="${p.stroke}"` : ""}`, width = options.width ?? 1200, height = Math.round(width * 9 / 16), sz = (size) => Math.max(size, floor), fit = (value, chars) => floor > 0 ? wrap(value, chars) : [value], text = (x, y, value, size = 26, color = colors.ink, weight = 400, mono = !1, anchor = "start", role, tracking) => `<text x="${x}" y="${y}"${anchor === "end" ? ' text-anchor="end"' : ""}${role ? ` class="uipack-slide-starter__${role}"` : ""} ${css ? "" : paint({ font: mono ? faces.mono : faces.sans })} font-size="${sz(size)}"${paint(css ? { fill: color, font: mono ? faces.mono : faces.sans } : { fill: color })} font-weight="${weight}"${tracking ? ` letter-spacing="${tracking}em"` : ""}>${escapeSvgText(tracking ? value.toUpperCase() : value)}</text>`, lines = (values, step, draw) => values.map((value, i) => draw(value, i * step)).join(""), eyebrow = (value) => value ? text(64, 105, value, 15, colors.accentInk, 600, !0, "start", "label", 0.14) : "", foot = (x, value, anchor) => text(x, 635, value, 13, colors.muted, 500, !0, anchor, "label", 0.06), rule = (x1, y, x2) => `<path d="M${x1} ${y}H${x2}"${paint({ stroke: colors.rule })} stroke-width="2"/>`, footer = slide.footer ? rule(64, 592, 1136) + foot(64, slide.footer.label, "start") + (slide.footer.page ? foot(1136, slide.footer.page, "end") : "") : "";
  let body = "";
  if (slide.layout === "opening") {
    const context = sz(28);
    body = eyebrow(slide.content.eyebrow) + text(64, 277, slide.content.headline[0], 78, colors.ink, 600) + text(64, 371, slide.content.headline[1], 78, colors.ink, 600) + lines(
      fit(slide.content.context, Math.floor(1072 / (SANS_EM * context))),
      Math.round(1.2 * context),
      (line, dy) => text(64, 457 + dy, line, 28, colors.muted, 400, !1, "start", "fine")
    );
  } else if (slide.layout === "explanation") {
    const { foundation, applications } = slide.content, [first, second] = applications, [appTitle, appDetail, detail] = [sz(30), sz(24), sz(30)], columnWidth = Math.max(
      ...applications.flatMap((a) => [a.title.length * SANS_BOLD_EM * appTitle, a.detail.length * SANS_EM * appDetail])
    ), boxWidth = floor > 0 && 568 + columnWidth > 1136 ? 400 : 440, column = boxWidth === 440 ? 568 : 64 + boxWidth + 48, detailLines = fit(foundation.detail, Math.floor((boxWidth - 56) / (SANS_BOLD_EM * detail))), detailStep = Math.round(1.2 * detail), boxHeight = Math.max(256, 399 + (detailLines.length - 1) * detailStep + 40 - 264), gap = Math.max(48, Math.round(1.2 * appDetail)), second0 = 310 + gap + Math.max(84, Math.round(1.8 * appTitle));
    body = eyebrow(slide.content.eyebrow) + text(64, 196, slide.content.headline, 52, colors.ink, 600) + `<rect x="64" y="264" width="${boxWidth}" height="${boxHeight}"${paint({ fill: colors.surface, stroke: colors.rule })}/>` + text(96, 328, foundation.title, 22, colors.accentInk, 700, !0, "start", "label") + lines(detailLines, detailStep, (line, dy) => text(96, 399 + dy, line, 30, colors.ink, 600, !1, "start", "boxed")) + text(column, 310, first.title, 30, colors.ink, 600, !1, "start", "boxed") + text(column, 310 + gap, first.detail, 24, colors.muted, 400, !1, "start", "fine") + text(column, second0, second.title, 30, colors.ink, 600, !1, "start", "boxed") + text(column, second0 + gap, second.detail, 24, colors.muted, 400, !1, "start", "fine");
  } else {
    const { steps } = slide.content, detail = sz(20), chars = (box) => Math.floor((box - 36) / (MONO_EM * detail)), wide = floor === 0 || steps.every((step) => step.detail.length <= chars(288)), [boxWidth, gap] = wide ? [288, 104] : [316, 62], stepLines = steps.map((step) => fit(step.detail, chars(boxWidth))), detailY = 351 + Math.max(43, Math.round(1.15 * detail)), detailStep = Math.round(1.2 * detail), boxBottom = detailY + (Math.max(...stepLines.map((l) => l.length)) - 1) * detailStep + 39, boxHeight = boxBottom - 295, arrowY = 295 + boxHeight / 2;
    body = eyebrow(slide.content.eyebrow) + text(64, 196, slide.content.headline, 52, colors.ink, 600), steps.forEach((step, index) => {
      const x = 64 + index * (boxWidth + gap);
      if (body += `<rect x="${x}" y="295" width="${boxWidth}" height="${boxHeight}"${paint({ fill: colors.surface, stroke: colors.rule })} stroke-width="2"/>` + text(x + 24, 351, step.title, 30, colors.ink, 600, !1, "start", "boxed") + lines(
        stepLines[index],
        detailStep,
        (line, dy) => text(x + 24, detailY + dy, line, 20, colors.muted, 400, !0, "start", "boxed")
      ), index < steps.length - 1) {
        const [start, length] = wide ? [x + 302, 70] : [x + boxWidth + 10, gap - 22];
        body += `<path d="M${start} ${arrowY}h${length}m-10-8 10 8-10 8" fill="none"${paint({ stroke: colors.accent })} stroke-width="3"/>`;
      }
    });
    const caption = Math.max(521, boxBottom + Math.round(0.72 * sz(27)) + 40);
    body += text(64, caption, slide.content.caption, 27, colors.muted, 400, !1, "start", "fine");
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1200 675" role="img"><title>${escapeSvgText(`${slide.title}: ${accessibleTitle(slide)}`)}</title><desc>${escapeSvgText(slide.description)}</desc><rect width="1200" height="675"${paint({ fill: colors.paper })}/>${body}${footer}</svg>`;
}
export {
  SlideStarter,
  SpeakerGuide,
  renderSlideSvg
};
