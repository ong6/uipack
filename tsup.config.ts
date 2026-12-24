import { defineConfig } from "tsup";
import { entries } from "./scripts/entries";

// ES modules only: JS emitted by esbuild/tsup (~350ms); .d.ts emitted in parallel by tsc --incremental.
// Internal split points keep heavy optional peers (react-markdown / remark-gfm in DocsMarkdown)
// and lightweight pieces (Wordmark) in separate ESM chunks so consumer bundlers can tree-shake
// and code-split `uipack/docs` and `uipack` cleanly without changing any public import paths.
export default defineConfig({
  entry: {
    ...entries,
    "_split/docs-markdown": "src/docs/DocsMarkdown.tsx",
    "_split/docs-layout": "src/docs/DocsLayout.tsx",
    "_split/docs-search": "src/docs/search.ts",
    "_split/marks": "src/marks/index.tsx",
    // A page that uses one figure of `uipack/play` should not load the others.
    ...Object.fromEntries(
      ["SpokeDial", "TallyMatrix", "RaceChart", "RankTower", "Winnow", "Courier", "GapBoard", "Runway", "Ticker", "PlayButton"].map(
        (name) => [`_split/play-${name}`, `src/play/${name}.tsx`],
      ),
    ),
    ...Object.fromEntries(["clock", "usePlayback", "useGlide", "flip", "swap"].map((name) => [`_split/play-${name}`, `src/play/${name}.ts`])),
  },
  format: ["esm"],
  splitting: true,
  treeshake: true,
  dts: false,
  sourcemap: false,
  clean: false,
  target: "es2020",
});
