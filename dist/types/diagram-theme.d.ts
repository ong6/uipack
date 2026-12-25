import type { CSSProperties, ReactNode } from "react";
/**
 * The colour roles a diagram reads, named as the `--ui-*` roles they stand in for. Values are CSS
 * colours; hex keeps the static export exact (it derives the line weights from a hex ink).
 */
export interface DiagramColors {
    /** Text, strokes and arrows (`--ui-ink`). */
    ink: string;
    /** Captions and secondary text (`--ui-ink-2`). */
    "ink-2": string;
    /** The canvas ground and label underlays (`--ui-surface`). */
    surface: string;
    /** Node, screen and note fill (`--ui-surface-raised`). */
    "surface-raised": string;
    /** Hovered or raised fill: actors, actions, a hovered node (`--ui-surface-2`). */
    "surface-2": string;
    /** Borders: the frame and canvas edge (`--ui-line`). Default ink at 26%. */
    line?: string;
    /** The canvas pattern and faint rules (`--ui-line-soft`). Default ink at 13%. */
    "line-soft"?: string;
    /** The one accent, as a line or a mark: the claim's path, numbered steps, the outcome (`--ui-accent-stroke`). */
    accent: string;
    /** Accent used as text, when the stroke accent is too light to read (`--ui-accent-ink`). Default the accent. */
    "accent-ink"?: string;
    /** The main flow, square packets (`--ui-flow-request`). */
    "flow-request": string;
    /** The return path, circle packets (`--ui-flow-response`). */
    "flow-response": string;
    /** Async change, diamond packets (`--ui-flow-change`). */
    "flow-change": string;
    /** A failed or declined branch (`--ui-flow-error`). */
    "flow-error": string;
}
/** Faces, as CSS font stacks (`--ui-font-text`, `--ui-font-label`, `--ui-font-heading`). Left out, a face follows the enclosing theme, then the page. */
export interface DiagramFonts {
    text?: string;
    label?: string;
    heading?: string;
}
/** The canvas ground: the drafting-film grid (12px minor, 60px major hairlines), a 12px dot grid, or plain. */
export type DiagramCanvas = "grid" | "dots" | "plain";
export interface DiagramThemeInput {
    /** kebab-case id; the value of `data-diagram-theme` and of a spec's `diagram-themes` entries. */
    name: string;
    light: DiagramColors;
    dark: DiagramColors;
    fonts?: DiagramFonts;
    /** Default "grid". */
    canvas?: DiagramCanvas;
}
/**
 * The short form of a theme: your accent, and optionally your ink and paper. The rest is worked out.
 * Colours are hex, because the static export needs literals.
 */
export interface DiagramThemeBrief {
    /** kebab-case id; the value of `data-diagram-theme`. */
    name: string;
    /** Your brand colour. It is darkened or lightened only where it would be too faint to see or read. */
    accent: string;
    /** Text and strokes on the light canvas; the dark canvas takes its hue. Default Technical's Prussian blue. */
    ink?: string;
    /** The light canvas. Default Technical's. */
    paper?: string;
    fonts?: DiagramFonts;
    /** Default "grid". */
    canvas?: DiagramCanvas;
}
/** A checked theme, from defineDiagramTheme. */
export interface DiagramTheme extends Readonly<DiagramThemeInput> {
    readonly canvas: DiagramCanvas;
    readonly __diagramTheme: true;
}
export type DiagramMode = "light" | "dark";
/** Every colour role, in the order the CSS writes them. */
export declare const DIAGRAM_COLOR_ROLES: readonly (keyof DiagramColors)[];
/** The private custom property a role travels in, from a theme scope to the figures inside it. */
export declare const diagramCarrier: (role: keyof DiagramColors | `font-${keyof DiagramFonts}` | "canvas") => string;
/** Every carrier name: what CanvasView copies into the open-canvas dialog, which sits outside the scope. */
export declare const DIAGRAM_CARRIERS: readonly string[];
/**
 * A theme from your accent alone, `defineDiagramTheme({ name: "mine", accent: "#6d28d9" })`, with an
 * optional `ink` and `paper`; or from every role in both modes, when each one is chosen by hand.
 * Checks what it is given, fills the defaults and throws on a mistake.
 */
export declare function defineDiagramTheme(theme: DiagramThemeInput | DiagramThemeBrief): DiagramTheme;
/** True for a theme object (from defineDiagramTheme or the same shape), false for a legacy static palette. */
export declare function isDiagramTheme(value: unknown): value is DiagramThemeInput;
/**
 * The built-in theme: today's default rendering (Technical's values, the drafting grid). Faces are
 * left to the page, as they were. A figure inside a `blueprint` scope draws exactly what it draws
 * with no scope at all.
 */
export declare const blueprint: DiagramTheme;
/** One mode's colours with every optional role filled: literals, for output that cannot read CSS (static SVG). */
export declare function diagramColors(theme: DiagramThemeInput, mode: DiagramMode): Required<DiagramColors>;
/**
 * The carriers a scope sets, as custom properties: each colour a light-dark() pair, so one set
 * serves both modes. Spread into a style attribute, or written by diagramThemeCss.
 */
export declare function diagramThemeVars(theme: DiagramThemeInput): Record<string, string>;
export interface DiagramThemeCssOptions {
    /** Where the theme applies. Default `[data-diagram-theme="<name>"]`; `:root` makes it the site default. */
    scope?: string;
}
/**
 * The theme as a stylesheet a host injects once (a <style> in the document head, so the first
 * paint is right in both modes). Several themes concatenate; a page scope nested inside the
 * site's wins because the carriers inherit from the nearest scope.
 */
export declare function diagramThemeCss(theme: DiagramThemeInput, opts?: DiagramThemeCssOptions): string;
export interface DiagramThemeScopeProps {
    theme: DiagramThemeInput;
    /** Hold one mode for everything inside (the scope becomes a theme host); omitted, the page's mode applies. */
    mode?: DiagramMode;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
}
/**
 * A theme scope in React: an element that lays out as its children (display: contents) and carries
 * the theme in its style attribute, so server HTML is themed before any script runs. Nest one per
 * page inside a site-wide scope (or inside a host's diagramThemeCss) to override it.
 */
export declare function DiagramThemeScope({ theme, mode, children, className, style }: DiagramThemeScopeProps): import("react").JSX.Element;
