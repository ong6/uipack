// src/static/palette.ts
import { technicalFonts, technicalValues } from "../styles/technical-values.js";
import { diagramColors, isDiagramTheme } from "../diagram-theme.js";
var paletteOf = (c) => ({
  fg: c.ink,
  muted: c["ink-2"],
  bg: c.surface,
  surface: c["surface-raised"],
  "surface-raised": c["surface-2"],
  grid: c["line-soft"],
  border: c.line,
  accent: c["accent-stroke"],
  "accent-ink": c.accent,
  "token-request": c["flow-request"],
  "token-response": c["flow-response"],
  "token-change": c["flow-change"],
  "token-error": c["flow-error"],
  mono: technicalFonts.mono,
  sans: technicalFonts.sans
});
var LIGHT = paletteOf(technicalValues.light);
var DARK = paletteOf(technicalValues.dark);
function themePalette(theme, mode = "light") {
  const c = diagramColors(theme, mode);
  const face = (v, fallback) => v && !v.includes("var(") ? v : fallback;
  return {
    fg: c.ink,
    muted: c["ink-2"],
    bg: c.surface,
    surface: c["surface-raised"],
    "surface-raised": c["surface-2"],
    grid: c["line-soft"],
    border: c.line,
    accent: c.accent,
    "accent-ink": c["accent-ink"],
    "token-request": c["flow-request"],
    "token-response": c["flow-response"],
    "token-change": c["flow-change"],
    "token-error": c["flow-error"],
    mono: face(theme.fonts?.label, technicalFonts.mono),
    sans: face(theme.fonts?.text, technicalFonts.sans)
  };
}
var DARK_CHIPS = { "chip-tint": "0.28", "chip-soft": "0.12" };
function resolvePalette(theme, mode = "light") {
  let p;
  if (!theme || theme === "light") p = LIGHT;
  else if (theme === "dark") p = { ...DARK, ...DARK_CHIPS };
  else if (isDiagramTheme(theme)) p = { ...themePalette(theme, mode), ...mode === "dark" ? DARK_CHIPS : {} };
  else {
    const rest = stripBase(theme);
    p = { ...theme.base === "dark" ? { ...DARK, ...DARK_CHIPS } : LIGHT, ...rest };
    if (rest.accent && !rest["accent-ink"]) p["accent-ink"] = rest.accent;
  }
  return { ...p, mono: p.mono.replace(/"/g, "'"), sans: p.sans.replace(/"/g, "'") };
}
function stripBase(t) {
  const { base: _base, ...rest } = t;
  return rest;
}
function inlineVars(markup, p) {
  return markup.replace(/var\(--uipack-([a-z-]+)(?:,\s*((?:[^()]|\([^()]*\))*))?\)/g, (_, k, fallback) => {
    const known = p[k];
    if (known !== void 0) return known;
    const own = fallback?.trim() ? inlineVars(fallback.trim(), p) : "";
    return own && !own.includes("var(") ? own : "currentColor";
  });
}
export {
  DARK,
  LIGHT,
  inlineVars,
  resolvePalette,
  themePalette
};
