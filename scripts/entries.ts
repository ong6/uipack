// The package's JavaScript entries: name -> source. tsup builds dist/<name>.{js,d.ts} from each,
// and package.json exports "./<name>" ("." for index). test/package.test.tsx checks the two agree.
export const entries: Record<string, string> = {
  index: "src/index.ts",
  presets: "src/presets/index.ts",
  static: "src/static/index.tsx",
  objects: "src/objects/index.ts",
  docs: "src/docs/index.ts",
  charts: "src/charts/index.ts",
  article: "src/article/index.ts",
  presentations: "src/presentations/index.ts",
  deck: "src/deck/index.ts",
  play: "src/play/index.ts",
};
