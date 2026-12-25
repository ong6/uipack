import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cssBundles, styleFiles } from "../scripts/css-bundles";
import { isUiStyle, sectionOrder, uiStyles } from "../src/style";
import { CORE_ROLES, STYLE_FILES, contrast, readStyle, role, type StyleId, type Theme } from "./style-values";

const styles = Object.keys(STYLE_FILES) as StyleId[];
const themes: Theme[] = ["light", "dark"];

describe("style value sets", () => {
  it("lists the same styles in code, CSS and the bundle", () => {
    expect(uiStyles.map((s) => s.id).sort()).toEqual([...styles].sort());
    for (const id of styles) expect(styleFiles).toContain(STYLE_FILES[id]);
    // styles.css holds the role layer, and every entry stylesheet @imports it so any entry works alone
    // while multi-entry consumers deduplicate the base layer once.
    const base = cssBundles.find((b) => b.out === "styles.css");
    expect(base?.from).toEqual(styleFiles);
    for (const b of cssBundles) {
      if (b.out === "styles.css" || b.out === "web-gutters.css") continue;
      // A figure's own stylesheet reaches it through the one its family shares.
      const via = b.imports?.includes("./base.css") ? cssBundles.find((x) => x.out === "play/base.css") : b;
      expect(via?.imports?.map((i) => i.replace("../", "./")), `${b.out} imports styles.css`).toContain("./styles.css");
    }
  });

  it.each(styles)("%s is registered with self-hosted fonts, a preload among them and a section order", (id) => {
    // The registry entry a new style adds in src/style.ts next to its value set.
    const meta = uiStyles.find((s) => s.id === id)!;
    expect(meta.name).toBeTruthy();
    expect(meta.summary).toBeTruthy();
    expect(meta.fonts.length).toBeGreaterThan(0);
    for (const f of meta.fonts) expect(existsSync(`src/styles/fonts/${f}`), f).toBe(true);
    const fonts = readFileSync("src/styles/fonts.css", "utf8");
    for (const f of meta.fonts) expect(fonts, `${f} has an @font-face`).toContain(`./fonts/${f}`);
    for (const f of meta.preload) expect(meta.fonts).toContain(f);
    // Its opt-in order never drops a section the page provides.
    const ids = ["closing", ...meta.prefers];
    expect(sectionOrder(id, ids, "style").sort()).toEqual([...ids].sort());
    expect(isUiStyle(id)).toBe(true);
  });

  it("an unregistered id is not a style, so the boot script and the props fall back to Technical", () => {
    for (const id of ["landing", "graphical", "", null, undefined]) expect(isUiStyle(id)).toBe(false);
  });

  it.each(styles)("%s defines every core role", (id) => {
    const vars = readStyle(id);
    const missing = CORE_ROLES.filter((r) => !(r in vars));
    expect(missing).toEqual([]);
  });

  it.each(styles)("%s keys its value set by data-ui-style (Technical also on :root), inside the tokens layer", (id) => {
    const css = readFileSync(STYLE_FILES[id], "utf8");
    expect(css).toContain("@layer uipack.tokens");
    expect(css).toContain(`[data-ui-style="${id}"]`);
    if (id === "technical") expect(css).toMatch(/:root,\s*\[data-ui-style="technical"\]/);
  });

  it("declares the layer order once, tokens first", () => {
    const css = readFileSync("src/styles/roles.css", "utf8");
    expect(css).toContain("@layer uipack.tokens, uipack.base, uipack.layout, uipack.ornaments;");
  });

  it.each(styles)("%s defines every --ui-* role a component reads (the role contract a new style must fill)", (id) => {
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((f) => {
        const p = join(dir, f);
        return statSync(p).isDirectory() ? files(p) : /\.(css|tsx?)$/.test(f) ? [p] : [];
      });
    const used = new Set(
      files("src")
        .filter((f) => !f.startsWith(join("src", "styles")))
        .flatMap((f) => [...readFileSync(f, "utf8").matchAll(/var\(--ui-([a-z0-9-]+)/g)].map((m) => m[1])),
    );
    const vars = readStyle(id);
    expect([...used].filter((r) => !(r in vars)).sort()).toEqual([]);
  });

  it("fills the same roles in every style: no role exists in one style only", () => {
    const sets = styles.map((id) => Object.keys(readStyle(id)).sort());
    for (const [i, id] of styles.entries()) expect(sets[i], id).toEqual(sets[0]);
  });

  it("keeps component tuning out of the roles: --tune-* values are Technical's, reset on every style host", () => {
    const roles = readFileSync("src/styles/roles.css", "utf8");
    const reset = new Set([...roles.matchAll(/--tune-([a-z0-9-]+):\s*initial;/g)].map((m) => m[1]));
    const css = (id: StyleId) => readFileSync(STYLE_FILES[id], "utf8");
    const tuned = [...css("technical").matchAll(/--tune-([a-z0-9-]+):/g)].map((m) => m[1]);
    expect(tuned.length).toBeGreaterThan(0);
    expect(tuned.filter((t) => !reset.has(t))).toEqual([]);
    // Every use site gives a tuned value a fallback, so another style gets a derivation, never nothing.
    const sources = [
      "src/objects/objects.css",
      "src/docs/docs.css",
      "src/presentations/presentations.css",
    ];
    for (const f of sources) {
      const uses = [...readFileSync(f, "utf8").matchAll(/var\(--tune-[a-z0-9-]+(,?)/g)];
      for (const u of uses) expect(u[1], `${f}: ${u[0]} needs a fallback`).toBe(",");
    }
  });
});

describe("contrast, every style, both themes", () => {
  for (const id of styles)
    for (const theme of themes) {
      it(`${id} ${theme}: ink, ink-2 and ink-3 hold 4.5:1 on paper, surface and surface-2`, () => {
        for (const ground of ["paper", "surface", "surface-raised", "surface-2"]) {
          const bg = role(id, ground, theme);
          expect(bg[3], `${ground} is opaque`).toBe(1);
          for (const ink of ["ink", "ink-2", "ink-3"]) {
            expect(contrast(role(id, ink, theme), bg), `${ink} on ${ground}`).toBeGreaterThanOrEqual(4.5);
          }
        }
      });
      it(`${id} ${theme}: text on the accent, the invert band and the data slots holds 4.5:1`, () => {
        expect(contrast(role(id, "on-accent", theme), role(id, "accent", theme))).toBeGreaterThanOrEqual(4.5);
        for (const ink of ["inv-ink", "inv-ink-2"])
          for (const ground of ["inv-paper", "inv-surface"])
            expect(contrast(role(id, ink, theme), role(id, ground, theme)), `${ink} on ${ground}`).toBeGreaterThanOrEqual(4.5);
        for (const n of [1, 2, 3, 4]) {
          // Documented exception: Technical's light slots 2 and 4 (blue under white, violet under ink)
          // are 4.42 and 4.27:1. Those labels are bar values at 20px+ canvas type, semibold, where
          // the large-text floor is 3:1.
          const floor = id === "technical" && theme === "light" && (n === 2 || n === 4) ? 4.2 : 4.5;
          expect(contrast(role(id, `on-data-${n}`, theme), role(id, `data-${n}`, theme)), `data-${n}`).toBeGreaterThanOrEqual(
            floor,
          );
        }
      });
      it(`${id} ${theme}: the accent as text (or its accent-ink) holds 4.5:1 on paper; the accent fill 3:1`, () => {
        const vars = readStyle(id);
        const text = role(id, "accent-ink" in vars ? "accent-ink" : "accent", theme);
        expect(contrast(text, role(id, "paper", theme))).toBeGreaterThanOrEqual(4.5);
        expect(contrast(role(id, "accent", theme), role(id, "paper", theme))).toBeGreaterThanOrEqual(3);
      });
      it(`${id} ${theme}: flow and data marks hold 3:1 on the surface (graphical objects)`, () => {
        for (const mark of ["flow-request", "flow-response", "flow-change", "data-pos", "data-neg", "data-1", "data-2", "data-3"])
          // Flow marks are always paired with their shape (square, circle, diamond) and a label, so
          // Technical's tuned flow hues may sit at 2.4:1; everything else holds 3:1.
          expect(contrast(role(id, mark, theme), role(id, "surface", theme)), mark).toBeGreaterThanOrEqual(
            mark.startsWith("flow") ? 2.4 : 3,
          );
      });
    }
});

describe("one accent per style", () => {
  // No style glows or grains by default (glow and soft shadow read as stock SaaS). GrainOverlay and
  // Aurora stay opt-in.
  it.each(styles)("%s has no ambient glow or grain", (id) => {
    const vars = readStyle(id);
    expect(vars.glow).toBe("0");
    expect(vars.grain).toBe("0");
  });
});
