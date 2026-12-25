import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { cssBundles, fontFiles } from "./css-bundles";

function run(cmd: string, args: string[]) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit" });
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`))));
    child.on("error", reject);
  });
}

function buildCss() {
  mkdirSync("dist", { recursive: true });
  for (const { out, imports = [], from } of cssBundles) {
    const header = imports.map((href) => `@import "${href}";\n`).join("");
    const parts = [
      ...(header ? [Buffer.from(header, "utf8")] : []),
      ...from.map((file) => readFileSync(file)),
    ];
    mkdirSync(dirname(join("dist", out)), { recursive: true });
    writeFileSync(join("dist", out), Buffer.concat(parts));
  }
  mkdirSync(join("dist", fontFiles.out), { recursive: true });
  for (const file of readdirSync(fontFiles.dir).filter((f) => fontFiles.match.test(f))) {
    copyFileSync(join(fontFiles.dir, file), join("dist", fontFiles.out, file));
  }
}

// Clean stale JS bundles (keep dist/types and dist/.tsbuildinfo for incremental tsc).
if (existsSync("dist")) {
  for (const f of readdirSync("dist")) {
    if (f.endsWith(".js") || f.endsWith(".d.ts") || f === "_split") rmSync(join("dist", f), { recursive: true, force: true });
  }
}

buildCss();
await Promise.all([
  run("pnpm", ["exec", "tsup"]),
  run("pnpm", ["exec", "tsc", "-p", "tsconfig.build.json"]),
]);

// esbuild keeps `import "./chunk.js"` lines for chunks whose names an entry does not use. The package has
// no side effects, so they only make a consumer's bundler warn.
for (const file of readdirSync("dist", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".js"))) {
  const at = join("dist", file);
  const code = readFileSync(at, "utf8");
  const lean = code.replace(/^import "\.[^"]+\.js";\n/gm, "");
  if (lean !== code) writeFileSync(at, lean);
}
