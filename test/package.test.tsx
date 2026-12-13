// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { cssBundles, fontFiles } from "../scripts/css-bundles";
import { entries } from "../scripts/entries";

// The package's entry points are declared in three places: scripts/entries.ts (tsup's entries),
// package.json exports and scripts/css-bundles.ts.
const pkg = JSON.parse(readFileSync("package.json", "utf8")) as {
  exports: Record<string, string | { types: string; development?: string; default: string }>;
  files: string[];
};
const subpath = (name: string) => (name === "index" ? "." : `./${name}`);
const dtsPath = (source: string) => `./dist/types/${source.replace(/^src\//, "").replace(/\.tsx?$/, ".d.ts")}`;

describe("package entries", () => {
  it("every tsup entry is exported as an ES module with its types, and every JS export has an entry", () => {
    for (const [name, source] of Object.entries(entries)) {
      expect(existsSync(source), source).toBe(true);
      const target = pkg.exports[subpath(name)];
      expect(target, `package.json exports "${subpath(name)}"`).toEqual({
        types: dtsPath(source),
        development: `./${source}`,
        default: `./dist/${name}.js`,
      });
      expect(Object.keys(target!)[0]).toBe("types");
    }
    const jsExports = Object.entries(pkg.exports)
      .filter(([, v]) => typeof v === "object")
      .map(([k]) => k);
    expect(jsExports.sort()).toEqual(Object.keys(entries).map(subpath).sort());
  });

  it("every CSS bundle is exported, and every CSS export is built from sources that exist", () => {
    const cssExports = Object.entries(pkg.exports).filter(([k]) => k.endsWith(".css"));
    expect(cssExports.map(([k]) => k).sort()).toEqual(cssBundles.map((b) => `./${b.out}`).sort());
    for (const [key, target] of cssExports) expect(target).toBe(`./dist${key.slice(1)}`);
    for (const b of cssBundles) for (const file of b.from) expect(existsSync(file), file).toBe(true);
  });

  it("ships self-hosted fonts and docs/skills metadata", () => {
    expect(pkg.exports["./fonts/*"]).toBe("./dist/fonts/*");
    expect(existsSync(fontFiles.dir)).toBe(true);
    expect(pkg.files).toEqual(expect.arrayContaining(["dist", "docs", "skills"]));
  });
});

it("built entries share one copy of each React context", () => {
  if (!existsSync("dist")) return;
  const created = new Map<string, number>();
  for (const f of readdirSync("dist").filter((f) => f.endsWith(".js"))) {
    for (const m of readFileSync(`dist/${f}`, "utf8").matchAll(
      /\b(\w+Context) = (?:\/\* @__PURE__ \*\/ )?(?:\w+\.)?createContext\d*\b/g,
    ))
      created.set(m[1], (created.get(m[1]) ?? 0) + 1);
  }
  expect(created.get("FigureMotionContext")).toBe(1);
  expect(created.get("FigureScaleContext")).toBe(1);
  for (const [name, n] of created) expect(n, name).toBe(1);
});

it("dist holds no CommonJS files", () => {
  if (!existsSync("dist")) return;
  expect(readdirSync("dist").filter((f) => /\.(cjs|d\.cts)$/.test(f))).toEqual([]);
});
