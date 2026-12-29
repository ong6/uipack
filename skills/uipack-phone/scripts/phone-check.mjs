#!/usr/bin/env node
// Looks at a running phone app as a phone would, says what breaks the measurable rules of docs/system/mobile.md, and takes
// the pictures to judge the rest by.
//
//   node node_modules/uipack/skills/uipack-phone/scripts/phone-check.mjs http://localhost:5173 "#/" "#/plants" "#/plants/fern"
//
// The project needs Playwright (npm i -D @playwright/test && npx playwright install chromium). Pictures go to ./phone-check,
// all of them on sheet.png. It exits with 1 when something is wrong.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const [base, ...given] = process.argv.slice(2);
if (!base) {
  console.error('phone-check.mjs <address of the app> ["#/page" …]');
  process.exit(2);
}
const { chromium } = createRequire(join(process.cwd(), "package.json"))("@playwright/test");
const pages = given.length ? given : ["#/"];
const out = resolve("phone-check");
mkdirSync(out, { recursive: true });

const VIEWS = [
  { id: "light", width: 390, height: 844, theme: "light" },
  { id: "dark", width: 390, height: 844, theme: "dark" },
  { id: "small", width: 320, height: 568, theme: "light" },
  { id: "large-text", width: 320, height: 568, theme: "light", large: true },
  { id: "sideways", width: 844, height: 390, theme: "light" },
];

/** Android's text size setting: every font size doubles and nothing else does. A headline grows by 1.35 at most. */
function enlarge() {
  const all = [...document.querySelectorAll("body *")].filter((e) => !e.closest("svg"));
  const sizes = all.map((e) => parseFloat(getComputedStyle(e).fontSize));
  document.querySelector(".uipack-mobile")?.style.setProperty("--uipack-text-scale", "2");
  all.forEach((e, i) => (e.style.fontSize = `${sizes[i] * (sizes[i] >= 26 ? 1.35 : 2)}px`));
}

/** What can be measured on one page. Runs in the browser. */
function measure({ large }) {
  const found = [];
  const name = (e) => (e.getAttribute("aria-label") || e.textContent || e.tagName).trim().slice(0, 40);
  const seen = (e) => e.checkVisibility() && e.getBoundingClientRect().width > 1 && !e.closest("[inert]");
  const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (wide > 0) found.push(`the page is ${wide}px wider than the screen`);

  const targets = [...document.querySelectorAll("a[href], button, select, input, textarea, [role=button]")].filter(seen);
  const box = (e) => (e.matches("input, select") && e.closest("label") ? e.closest("label") : e).getBoundingClientRect();
  for (const e of targets) {
    const { width, height } = box(e);
    if (width < 47.5 || height < 47.5)
      found.push(`"${name(e)}" is ${Math.round(width)} by ${Math.round(height)}px to touch, not 48`);
    if (!e.labels?.length && !name(e).replace(e.tagName, ""))
      found.push(`a ${e.tagName.toLowerCase()} has no name for a screen reader`);
    if (e.parentElement.closest("a[href], button")) found.push(`"${name(e)}" is inside another link or button`);
  }
  // Two things side by side in one row.
  for (const row of document.querySelectorAll("li")) {
    const [a, b] = [...row.querySelectorAll("a[href], button")].filter(seen).map(box);
    if (!a || !b) continue;
    const gap = Math.max(b.left - a.right, a.left - b.right, b.top - a.bottom, a.top - b.bottom);
    if (gap < 7.5) found.push(`"${name(row)}": its two targets are ${Math.round(gap)}px apart, not 8`);
  }
  for (const e of document.querySelectorAll("h1, h2, dt, dd, .uipack-row__title, .uipack-btn"))
    if (seen(e) && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "visible")
      found.push(`"${name(e)}" is cut`);
  if (document.querySelectorAll("h1").length !== 1)
    found.push(`${document.querySelectorAll("h1").length} main headings, not one`);
  const filled = [...document.querySelectorAll(".uipack-btn--primary")].filter(seen);
  if (filled.length > 1) found.push(`${filled.length} filled buttons, not one: ${filled.map(name).join(", ")}`);
  if (!large)
    for (const e of document.querySelectorAll("body *"))
      if (
        e.childNodes[0]?.nodeType === 3 &&
        e.textContent.trim() &&
        seen(e) &&
        !e.closest("svg") &&
        parseFloat(getComputedStyle(e).fontSize) < 12
      )
        found.push(`"${name(e)}" is smaller than 12px`);
  return [...new Set(found)];
}

const browser = await chromium.launch();
const problems = [];
const shots = [];
for (const at of pages)
  await Promise.all(
    VIEWS.map(async ({ id, width, height, theme, large }) => {
      const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
        colorScheme: theme,
      });
      const page = await context.newPage();
      const say = (text) => problems.push(`${at}  ${id}: ${text}`);
      page.on("pageerror", (e) => say(e.message));
      page.on("console", (m) => m.type() === "error" && say(m.text()));
      try {
        await page.goto(new URL(at, base).href);
        await page.locator(".uipack-mobile").waitFor({ timeout: 10_000 });
        await page.evaluate((t) => (document.documentElement.dataset.uiTheme = t), theme);
        await page.waitForTimeout(500);
        if (large) {
          await page.evaluate(enlarge);
          await page.waitForTimeout(200);
        }
        (await page.evaluate(measure, { large })).forEach(say);
        const file = `${at.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "home"}-${id}.png`;
        await page.screenshot({ path: join(out, file) });
        shots.push({ at, id, file, order: pages.indexOf(at) * 10 + VIEWS.findIndex((v) => v.id === id) });
      } catch (e) {
        say(e.message.split("\n")[0]);
      }
      await context.close();
    }),
  );

// One picture of everything: a row for each page.
const cell = ({ at, id, file }) =>
  `<figure><img src="data:image/png;base64,${readFileSync(join(out, file)).toString("base64")}"><figcaption>${at} ${id}</figcaption></figure>`;
const html = `<style>body{margin:16px;background:#777;color:#fff;font:14px system-ui;display:grid;grid-template-columns:repeat(${VIEWS.length},auto);justify-content:start;align-items:start;gap:16px}figure{margin:0}img{display:block;height:560px}figcaption{padding:4px 0}</style>${shots
  .sort((a, b) => a.order - b.order)
  .map(cell)
  .join("")}`;
const sheet = await browser.newPage();
await sheet.setContent(html);
await sheet.locator("body").evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
const size = await sheet.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
await sheet.setViewportSize({ width: size[0] + 16, height: size[1] });
await sheet.screenshot({ path: join(out, "sheet.png"), fullPage: true });
await browser.close();

writeFileSync(join(out, "problems.txt"), problems.join("\n"));
console.log(problems.length ? problems.sort().join("\n") : "Nothing measurable is wrong.");
console.log(
  `\nLook at ${join(out, "sheet.png")}. What no script sees: the two-second look, Back, the keyboard over a form, a real phone.`,
);
process.exit(problems.length ? 1 : 0);
