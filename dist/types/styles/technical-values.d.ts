/**
 * Technical's colour roles as literals, for output that cannot read CSS custom properties: static
 * SVG export (`uipack/static`, `renderSlideSvg`) consumed through <img>, a README or a slide.
 * A mirror of src/styles/technical.css; test/technical-values.test.tsx fails when the two drift.
 */
export interface TechnicalColors {
    paper: string;
    surface: string;
    "surface-raised": string;
    "surface-2": string;
    ink: string;
    "ink-2": string;
    /** Ink at 26% (borders) and 13% (grid), as rgba. */
    line: string;
    "line-soft": string;
    /** The accent as text. */
    accent: string;
    /** The accent as a line or a mark. */
    "accent-stroke": string;
    "flow-request": string;
    "flow-response": string;
    "flow-change": string;
    "flow-error": string;
}
export declare const technicalValues: Record<"light" | "dark", TechnicalColors>;
/**
 * Technical's type stacks, quoted for use inside an SVG attribute. A static SVG shown through
 * <img> cannot load web fonts, so it names IBM Plex Sans and IBM Plex Mono (used where installed)
 * before the system stacks.
 */
export declare const technicalFonts: {
    readonly sans: "'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    readonly display: "'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    readonly mono: "'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace";
};
