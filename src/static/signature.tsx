// The signature of a static drawing (`renderStatic`'s `signature`): a strip under it that holds the
// mark and the site's address at the right. Kept out of the uipack/static entry; renderStatic uses it.
import type { ReactNode } from "react";
import type { SignatureSite } from "../FigureSignature";
import { markCells } from "../marks";
import type { Palette } from "./index";

/** Sizes in CSS px at the width the file is shown at, as a live figure draws them. */
const MARK = 16;
const TEXT = 12;
const GAP = 6;
/** The strip's height: a line of its own on a ground or in a frame; bare, a gap and then the mark. */
const LINE = 40;
const BARE = 28;

const round = (n: number) => Math.round(n * 100) / 100;
/** Rounded up, so the text is never a hair under its size. */
const textSize = (u: number) => Math.ceil(TEXT * u * 100) / 100;

interface Setting {
  p: Palette;
  /** One CSS px, at the width the file is shown at, in user units. */
  unit: number;
  /** No frame and no painted ground: the mark sits on the file's own bottom edge. */
  bare: boolean;
  /** SVG children as a string. */
  markup: (children: ReactNode) => string;
  esc: (s: string) => string;
}

export interface StaticSignature {
  /** User units the strip adds under the drawing. */
  height: number;
  /** Its markup, for a strip whose top edge is at `y` and whose content ends near `right`. */
  draw: (y: number, right: number) => string;
}

/**
 * Sized from the drawing's width, so the text is 12px where the file is shown, whatever the viewBox.
 * The label is set to its estimated width, so it ends at the drawing's edge in whatever face the page has.
 */
export function staticSignature(site: SignatureSite, { p, unit, bare, markup, esc }: Setting): StaticSignature {
  const u = Math.max(1, unit);
  const height = Math.ceil((bare ? BARE : LINE) * u);
  // The mono face's advance; a theme that sets its labels in the text face gets a sans average.
  const advance = p.mono === p.sans ? 0.55 : 0.6;
  const width = (MARK + GAP + site.label.length * TEXT * advance) * u;
  const mark = markup(
    <g fill="none" stroke={p.muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {markCells(site.cell, site.accent ?? p.accent)}
    </g>,
  );
  return {
    height,
    draw: (y, right) => {
      const x = round(right - width);
      const top = round(bare ? y + height - MARK * u : y + (height - MARK * u) / 2);
      const scale = round((MARK * u) / 26);
      return (
        `<a href="${esc(site.href)}" data-uipack-signature="">` +
        // The strip is the target, not the thin glyphs.
        `<rect x="${x}" y="${y}" width="${round(width)}" height="${height}" fill="none" pointer-events="all"/>` +
        `<g transform="translate(${x},${top}) scale(${scale}) translate(-3,-3)" aria-hidden="true">${mark}</g>` +
        `<text x="${round(x + (MARK + GAP) * u)}" y="${round(top + (MARK / 2 + TEXT * 0.35) * u)}" font-family="${p.mono}" font-size="${textSize(u)}" font-weight="500" fill="${p.muted}" textLength="${round(site.label.length * TEXT * advance * u)}" lengthAdjust="spacingAndGlyphs">${esc(site.label)}</text>` +
        `</a>`
      );
    },
  };
}
