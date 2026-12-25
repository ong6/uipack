/**
 * The colour arithmetic of uipack/brand.css, for output that needs literals: a diagram theme derived
 * from an accent (src/diagram-theme.tsx), and the tests that check the stylesheet's contrast.
 */

/** Lightness 0 to 1, chroma, hue in degrees. */
export interface Oklch {
  l: number;
  c: number;
  h: number;
}

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** True for a `#rgb` or `#rrggbb` colour. */
export const isHex = (color: string) => HEX.test(color.trim());

function channels(hex: string): [number, number, number] {
  const digits = HEX.exec(hex.trim())?.[1];
  if (!digits) throw new Error(`"${hex}" is not a #rgb or #rrggbb colour`);
  const full = digits.length === 3 ? [...digits].map((d) => d + d).join("") : digits;
  const n = parseInt(full, 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const toLinear = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
const toGamma = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);

export function hexToOklch(hex: string): Oklch {
  const [r, g, b] = channels(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(a, bb),
    h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360,
  };
}

/** The nearest `#rrggbb`: a channel outside sRGB is clipped, as browsers do. */
export function oklchToHex({ l, c, h }: Oklch): string {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
  return `#${rgb
    .map((x) => Math.round(Math.min(1, Math.max(0, toGamma(x))) * 255))
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("")}`;
}

const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast ratio of two hex colours. */
export function hexContrast(one: string, two: string): number {
  const a = luminance(one);
  const b = luminance(two);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/**
 * The colour, moved only as far as it must be to hold `ratio` on every ground: darker on light
 * grounds, lighter on dark ones, in its own hue.
 */
export function readableOn(color: string, grounds: readonly string[], ratio: number, move: "darker" | "lighter"): string {
  const holds = (hex: string) => grounds.every((ground) => hexContrast(hex, ground) >= ratio);
  if (holds(color)) return color;
  const from = hexToOklch(color);
  const step = move === "darker" ? -0.01 : 0.01;
  for (let l = from.l + step; l > 0 && l < 1; l += step) {
    // Darkening scales the chroma with the lightness, which keeps the hue inside sRGB; lightening
    // caps it, because a pale colour cannot be as strong.
    const c = move === "darker" ? Math.min(from.c, (from.c * 1.2 * l) / from.l) : Math.min(from.c, 0.13);
    const hex = oklchToHex({ l, c, h: from.h });
    if (holds(hex)) return hex;
  }
  return move === "darker" ? "#000000" : "#ffffff";
}
