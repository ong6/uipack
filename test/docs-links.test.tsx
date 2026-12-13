// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const REMOVED_ENTRIES = [
  "uipack/web",
  "uipack/mechanism",
  "uipack/grade",
  "uipack/slides",
  "uipack/drill",
  "uipack/sim",
  "uipack/browser",
  "uipack/widgets",
] as const;

const REMOVED_ENTRY_RE = new RegExp(
  `(?<![a-zA-Z0-9_-])(${REMOVED_ENTRIES.map((e) => e.replace("/", "\\/")).join("|")})(?![a-zA-Z0-9_-])`,
  "g",
);

const INLINE_LINK_RE = /!?\[[^\]]*\]\(([^)]+)\)/g;
const REF_LINK_RE = /^\s*\[[^\]]+\]:\s*(\S+)/;
const FENCE_RE = /^\s*(`{3,}|~{3,})/;

function collectMarkdownFiles(): string[] {
  const files: string[] = [];
  for (const top of ["README.md", "AGENTS.md"]) {
    const abs = path.join(ROOT, top);
    if (existsSync(abs)) files.push(abs);
  }
  const walk = (dir: string) => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(abs);
      else if (entry.isFile() && entry.name.endsWith(".md")) files.push(abs);
    }
  };
  walk(path.join(ROOT, "docs"));
  walk(path.join(ROOT, "skills"));
  return files.sort();
}

function stripFencedCodeBlocks(lines: string[]): { lineNo: number; text: string }[] {
  const out: { lineNo: number; text: string }[] = [];
  let fenceChar: string | null = null;
  let fenceLen = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = line.match(FENCE_RE);
    if (m) {
      const marker = m[1];
      if (!fenceChar) {
        fenceChar = marker[0];
        fenceLen = marker.length;
        continue;
      }
      if (marker[0] === fenceChar && marker.length >= fenceLen && line.trim() === marker) {
        fenceChar = null;
        fenceLen = 0;
        continue;
      }
    }
    if (!fenceChar) out.push({ lineNo: i + 1, text: line });
  }
  return out;
}

function isExternalOrFragment(target: string): boolean {
  return (
    target.startsWith("#") ||
    target.startsWith("http://") ||
    target.startsWith("https://") ||
    target.startsWith("mailto:") ||
    target.startsWith("data:")
  );
}

const markdownFiles = collectMarkdownFiles();

describe("documentation links and package entry references", () => {
  it("finds docs and skill markdown files to scan", () => {
    expect(markdownFiles.length).toBeGreaterThan(0);
  });

  it("has zero broken relative Markdown links outside fenced code blocks", () => {
    const broken: string[] = [];

    for (const file of markdownFiles) {
      const rel = path.relative(ROOT, file);
      const lines = readFileSync(file, "utf8").split(/\r?\n/);
      for (const { lineNo, text } of stripFencedCodeBlocks(lines)) {
        const withoutInlineCode = text.replace(/`[^`]*`/g, "");
        const targets: string[] = [];

        for (const m of withoutInlineCode.matchAll(INLINE_LINK_RE)) {
          targets.push(m[1].trim().split(/\s+/)[0]);
        }
        const refMatch = withoutInlineCode.match(REF_LINK_RE);
        if (refMatch) targets.push(refMatch[1].trim());

        for (const raw of targets) {
          const clean = raw.replace(/^<|>$/g, "");
          if (!clean || isExternalOrFragment(clean)) continue;
          const filePart = clean.split("#")[0];
          if (!filePart) continue;
          const resolved = path.resolve(path.dirname(file), filePart);
          if (!existsSync(resolved)) {
            broken.push(`${rel}:${lineNo} -> ${clean}`);
          }
        }
      }
    }

    expect(broken).toEqual([]);
  });

  it("has zero mentions of removed v2.0.0 package entries", () => {
    const stale: string[] = [];

    for (const file of markdownFiles) {
      const rel = path.relative(ROOT, file);
      const lines = readFileSync(file, "utf8").split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        for (const m of lines[i].matchAll(REMOVED_ENTRY_RE)) {
          stale.push(`${rel}:${i + 1} (${m[0]})`);
        }
      }
    }

    expect(stale).toEqual([]);
  });
});
