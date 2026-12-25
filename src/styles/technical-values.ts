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

export const technicalValues: Record<"light" | "dark", TechnicalColors> = {
  light: {
    paper: "#e8eef4",
    surface: "#f5f7fa",
    "surface-raised": "#ffffff",
    "surface-2": "#d8e2ed",
    ink: "#0b2748",
    "ink-2": "#2e4867",
    line: "rgba(11, 39, 72, 0.26)",
    "line-soft": "rgba(11, 39, 72, 0.13)",
    accent: "#8a4f00",
    "accent-stroke": "#b86e00",
    "flow-request": "#0b77a3",
    "flow-response": "#2b7a4b",
    "flow-change": "#7048c0",
    "flow-error": "#c2392b",
  },
  dark: {
    paper: "#061d3a",
    surface: "#0d2a4e",
    "surface-raised": "#163763",
    "surface-2": "#1d406f",
    ink: "#edf3fb",
    "ink-2": "#c1d8f2",
    line: "rgba(237, 243, 251, 0.26)",
    "line-soft": "rgba(237, 243, 251, 0.13)",
    accent: "#f3bb5f",
    "accent-stroke": "#f3bb5f",
    "flow-request": "#8fd6ff",
    "flow-response": "#8be6ae",
    "flow-change": "#d2b4ff",
    "flow-error": "#ff8c7a",
  },
};

/**
 * Technical's type stacks, quoted for use inside an SVG attribute. A static SVG shown through
 * <img> cannot load web fonts, so it names IBM Plex Sans and IBM Plex Mono (used where installed)
 * before the system stacks.
 */
export const technicalFonts = {
  sans: "'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  display: "'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  mono: "'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace",
} as const;
