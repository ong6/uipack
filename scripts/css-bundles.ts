// The CSS files the package ships: styles.css holds the shared role/style/motion/font layer, and
// every entry stylesheet @imports "./styles.css" before its own rules so importing any entry alone
// works while multi-entry consumers (Next.js, Vite, PostCSS) deduplicate the shared base once.
// One list for the build (scripts/build.ts) and the test that checks package.json exports every
// one of them (test/package.test.tsx).

export const styleFiles = [
  "src/styles/roles.css",
  "src/styles/technical.css",
  "src/styles/motion.css",
  // The self-hosted faces Technical names (IBM Plex Sans and Mono on every entry).
  // A face is fetched only when an element uses it. Its url()s are relative, so every bundle sits beside dist/fonts.
  "src/styles/fonts.css",
];

export interface CssBundle {
  out: string;
  imports?: string[];
  from: string[];
}

const withStyles = (...files: string[]): Omit<CssBundle, "out"> => ({
  imports: ["./styles.css"],
  from: files,
});

/** The figures of `uipack/play`, each with a stylesheet of its own for a page that shows only that one. */
const playFigures = ["spoke-dial", "winnow", "race", "tally", "board"];

export const cssBundles: CssBundle[] = [
  { out: "styles.css", from: styleFiles },
  // The canvas workspace styles ride along with every entry that opens a canvas.
  { out: "theme.css", ...withStyles("src/theme.css", "src/canvas.css") },
  { out: "objects.css", ...withStyles("src/objects/objects.css", "src/canvas.css") },
  { out: "docs.css", ...withStyles("src/docs/docs.css") },
  { out: "charts.css", ...withStyles("src/charts/charts.css") },
  { out: "article.css", ...withStyles("src/article/article.css") },
  { out: "presentations.css", ...withStyles("src/presentations/presentations.css") },
  {
    out: "deck.css",
    ...withStyles("src/deck/deck.css", "src/deck/bento.css", "src/deck/consulting/consulting.css"),
  },
  {
    out: "play.css",
    ...withStyles(
      "src/play/play.css",
      ...playFigures.map((name) => `src/play/${name}.css`),
    ),
  },
  { out: "play/base.css", imports: ["../styles.css"], from: ["src/play/play.css"] },
  ...playFigures.map((name) => ({ out: `play/${name}.css`, imports: ["./base.css"], from: [`src/play/${name}.css`] })),
];

/** Self-hosted font files (and their licences) copied to dist/fonts for `uipack/fonts/*`. */
export const fontFiles = { dir: "src/styles/fonts", out: "fonts", match: /\.(woff2|txt)$/ };
