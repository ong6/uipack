import { defineConfig } from "tsup";
import { entries } from "./scripts/entries";

// ES modules only: JS emitted by esbuild/tsup (~350ms); .d.ts emitted in parallel by tsc --incremental.
export default defineConfig({
  entry: entries,
  format: ["esm"],
  splitting: true,
  treeshake: true,
  dts: false,
  sourcemap: false,
  clean: false,
  target: "es2020",
});
