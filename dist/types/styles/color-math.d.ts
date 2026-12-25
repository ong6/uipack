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
/** True for a `#rgb` or `#rrggbb` colour. */
export declare const isHex: (color: string) => boolean;
export declare function hexToOklch(hex: string): Oklch;
/** The nearest `#rrggbb`: a channel outside sRGB is clipped, as browsers do. */
export declare function oklchToHex({ l, c, h }: Oklch): string;
/** WCAG contrast ratio of two hex colours. */
export declare function hexContrast(one: string, two: string): number;
/**
 * The colour, moved only as far as it must be to hold `ratio` on every ground: darker on light
 * grounds, lighter on dark ones, in its own hue.
 */
export declare function readableOn(color: string, grounds: readonly string[], ratio: number, move: "darker" | "lighter"): string;
