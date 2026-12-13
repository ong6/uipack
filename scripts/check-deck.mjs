#!/usr/bin/env node
/**
 * Visual slide auditor for `uipack/deck` decks.
 *
 * Mounts every exported slide hydrated in real React at 1920×1080 (so ResizeObserver
 * sizes every consulting chart identically to the live DeckPlayer) and checks:
 *   - Panel / slide / SoWhat overflow
 *   - SVG chart text bounds staying inside their panel
 *   - SVG <text> bounding-box collisions
 *   - Title line count (<= 2)
 *   - Minimum visible font size (>= 18px on 1920×1080 canvas)
 *   - Reference-line labels painted after bars/lines
 *
 * Usage:
 *   node scripts/check-deck.mjs <deck-file.tsx> [--export slides] [--theme light|dark|both] [--out <dir>]
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(pkgRoot, "../..");
const require = createRequire(import.meta.url);

const args = process.argv.slice(2);
const deckArg = args.find((a) => !a.startsWith("-"));
if (!deckArg) {
  console.error("Usage: node scripts/check-deck.mjs <deck.tsx> [--export slides] [--theme light|dark|both] [--out dir]");
  process.exit(2);
}
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const deckPath = path.resolve(process.cwd(), deckArg);
const exportName = flag("--export", "slides");
const themeArg = flag("--theme", "both");
const outDir = flag("--out", "");
const themes = themeArg === "both" ? ["light", "dark"] : [themeArg];

const esbuild = require(require.resolve("esbuild", { paths: [pkgRoot, repoRoot] }));
const { chromium } = require(
  require.resolve("@playwright/test", {
    paths: [pkgRoot, repoRoot, path.join(repoRoot, "apps/homepage/node_modules"), path.join(repoRoot, "apps/notes/node_modules")],
  }),
);

const distDir = path.join(pkgRoot, "dist");
if (!fs.existsSync(path.join(distDir, "deck.js"))) {
  console.error("packages/uipack/dist/deck.js missing. Run `pnpm --filter uipack build` first.");
  process.exit(1);
}

// Bundle a tiny hydrated React harness that mounts the real DeckPlayer at 1920x1080.
const harnessSource = `
import React from "react";
import { createRoot } from "react-dom/client";
import { DeckPlayer } from "uipack/deck";
import * as deckMod from ${JSON.stringify(deckPath)};

const slides = deckMod[${JSON.stringify(exportName)}];
if (!Array.isArray(slides)) throw new Error("Export '" + ${JSON.stringify(exportName)} + "' is not a DeckSlide[] array");

const params = new URLSearchParams(location.search);
const idx = Number(params.get("slide") || "0");
const theme = params.get("theme") === "dark" ? "dark" : "light";
document.documentElement.dataset.theme = theme;

window.__SLIDE_COUNT__ = slides.length;
createRoot(document.getElementById("root")).render(
  React.createElement(DeckPlayer, {
    id: "check-deck",
    title: "Deck check",
    slides,
    theme,
    motion: "none",
    initial: { slide: idx, step: 99 },
  }),
);
`;

const uipackAliasPlugin = {
  name: "uipack-local",
  setup(build) {
    build.onResolve({ filter: /\.css$/ }, () => ({ path: "uipack-css-stub", namespace: "stub" }));
    build.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: "", loader: "js" }));
    build.onResolve({ filter: /^uipack(\/.*)?$/ }, (arg) => {
      const sub = arg.path === "uipack" ? "index.js" : `${arg.path.slice("uipack/".length)}.js`;
      return { path: path.join(distDir, sub) };
    });
  },
};

const result = await esbuild.build({
  stdin: { contents: harnessSource, resolveDir: pkgRoot, loader: "tsx" },
  bundle: true,
  format: "esm",
  jsx: "automatic",
  write: false,
  plugins: [uipackAliasPlugin],
  nodePaths: [path.join(pkgRoot, "node_modules"), path.join(repoRoot, "node_modules")],
  define: { "process.env.NODE_ENV": '"production"' },
});
const bundleJs = result.outputFiles[0].text;
const deckCss = fs.readFileSync(path.join(distDir, "deck.css"), "utf8");
const themeCss = fs.readFileSync(path.join(distDir, "theme.css"), "utf8");

const server = http.createServer((req, res) => {
  const url = (req.url || "/").split("?")[0];
  if (url === "/bundle.js") {
    res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
    return res.end(bundleJs);
  }
  if (url === "/deck.css") {
    res.writeHead(200, { "Content-Type": "text/css; charset=utf-8" });
    return res.end(themeCss + "\n" + deckCss);
  }
  if (url.startsWith("/fonts/")) {
    const fp = path.join(distDir, url.slice(1));
    if (fs.existsSync(fp)) {
      res.writeHead(200, { "Content-Type": fp.endsWith(".woff2") ? "font/woff2" : "text/plain" });
      return res.end(fs.readFileSync(fp));
    }
  }
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(
    `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/deck.css"><style>html,body,#root{margin:0;padding:0;width:1920px;height:1080px;overflow:hidden}.uipack-deck{width:1920px!important;height:1080px!important;border:0!important;border-radius:0!important}.uipack-deck-bar,.uipack-deck-rail{display:none!important}</style></head><body><div id="root"></div><script type="module" src="/bundle.js"></script></body></html>`,
  );
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;
if (outDir) fs.mkdirSync(path.resolve(outDir), { recursive: true });

const browser = await chromium.launch();
let totalFails = 0;

try {
  for (const theme of themes) {
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, colorScheme: theme });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));

    await page.goto(`${baseUrl}/?slide=0&theme=${theme}`, { waitUntil: "networkidle" });
    const count = await page.evaluate(() => window.__SLIDE_COUNT__);

    for (let i = 0; i < count; i++) {
      if (i > 0) await page.goto(`${baseUrl}/?slide=${i}&theme=${theme}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);

      const m = await page.evaluate(() => {
        const fails = [];
        // 1. Container overflow checks
        for (const el of document.querySelectorAll(".uipack-cx-panel__inner, .uipack-cx-sowhat, .uipack-cx-slide")) {
          const dx = Math.round(el.scrollWidth - el.clientWidth);
          const dy = Math.round(el.scrollHeight - el.clientHeight);
          if (dx > 3 || dy > 3) fails.push(`overflow(${el.className.split(" ")[0]}: +${dx}x/+${dy}y)`);
        }
        // 2. Title lines <= 2
        const title = document.querySelector(".uipack-cx-title");
        let titleLines = 0;
        if (title) {
          const lh = parseFloat(getComputedStyle(title).lineHeight) || 60;
          titleLines = Math.round(title.getBoundingClientRect().height / lh);
          if (titleLines > 2) fails.push(`titleLines=${titleLines}>2`);
        }
        // 3. Minimum visible font size on canvas (>= 18px; skip invisible <title>/<desc> nodes)
        let minFont = 999;
        for (const el of document.querySelectorAll(".uipack-cx-slide *")) {
          const tag = el.tagName.toLowerCase();
          if (tag === "title" || tag === "desc" || tag === "style" || tag === "script") continue;
          if (!el.textContent?.trim() || el.children.length > 0) continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          const fs = parseFloat(getComputedStyle(el).fontSize);
          if (fs > 0 && fs < minFont) minFont = fs;
        }
        if (minFont < 18) fails.push(`minFont=${minFont.toFixed(1)}px<18px`);
        // 4. SVG text collisions + bounds inside parent panel
        const overlapPairs = [];
        let svgOutOfPanel = 0;
        for (const svg of document.querySelectorAll("svg.uipack-cx-svg")) {
          const panel = svg.closest(".uipack-cx-panel__inner");
          const pRect = panel?.getBoundingClientRect();
          const boxes = [...svg.querySelectorAll("text")].map((t) => ({
            text: t.textContent?.trim() || "",
            r: t.getBoundingClientRect(),
          })).filter((b) => b.r.width > 0 && b.r.height > 0);
          for (let a = 0; a < boxes.length; a++) {
            const r1 = boxes[a].r;
            if (pRect && (r1.left < pRect.left - 2 || r1.right > pRect.right + 2 || r1.top < pRect.top - 2 || r1.bottom > pRect.bottom + 2)) {
              svgOutOfPanel++;
            }
            for (let b = a + 1; b < boxes.length; b++) {
              const r2 = boxes[b].r;
              // Require >= 4px overlap in both axes so adjacent multi-line label rows don't false-positive on glyph ascent/descent boxes.
              const ox = Math.min(r1.right, r2.right) - Math.max(r1.left, r2.left);
              const oy = Math.min(r1.bottom, r2.bottom) - Math.max(r1.top, r2.top);
              if (ox > 4 && oy > 4) {
                overlapPairs.push(`"${boxes[a].text}" vs "${boxes[b].text}"`);
              }
            }
          }
          // 5. Reference line label z-order check
          const order = [...svg.querySelectorAll("path.uipack-cx-grow, path.uipack-cx-line, .uipack-cx-ref-line text")];
          const refIdx = order.findIndex((el) => el.tagName.toLowerCase() === "text");
          const lastMark = order.map((el) => el.tagName.toLowerCase()).lastIndexOf("path");
          if (refIdx >= 0 && lastMark > refIdx) fails.push("ref-label-behind-bars");
        }
        if (overlapPairs.length > 0) fails.push(`svgTextOverlaps(${overlapPairs.slice(0, 3).join("; ")})`);
        if (svgOutOfPanel > 0) fails.push(`svgTextOutOfPanel=${svgOutOfPanel}`);
        return { titleLines, minFont: Math.round(minFont * 10) / 10, fails };
      });

      if (outDir) {
        await page.screenshot({ path: path.join(outDir, `slide-${String(i + 1).padStart(2, "0")}-${theme}.png`) });
      }
      const status = m.fails.length === 0 ? "PASS" : "FAIL";
      if (m.fails.length > 0) totalFails += m.fails.length;
      console.log(`[${status}] slide ${String(i + 1).padStart(2, "0")}/${count} (${theme}) titleLines=${m.titleLines} minFont=${m.minFont}px${m.fails.length ? " :: " + m.fails.join(", ") : ""}`);
    }
    if (errors.length) {
      totalFails += errors.length;
      console.error(`PAGE ERRORS (${theme}):`, errors);
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (totalFails > 0) {
  console.error(`\ncheck-deck: ${totalFails} visual failure(s).`);
  process.exit(1);
}
console.log("\ncheck-deck: ALL SLIDES PASSED (0 overflows, 0 collisions, 0 clipped labels).");
