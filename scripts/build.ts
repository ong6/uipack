import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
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
  for (const { out, from } of cssBundles) {
    writeFileSync(join("dist", out), Buffer.concat(from.map((file) => readFileSync(file))));
  }
  mkdirSync(join("dist", fontFiles.out), { recursive: true });
  for (const file of readdirSync(fontFiles.dir).filter((f) => fontFiles.match.test(f))) {
    copyFileSync(join(fontFiles.dir, file), join("dist", fontFiles.out, file));
  }
}

// Clean stale JS bundles (keep dist/types and dist/.tsbuildinfo for incremental tsc).
if (existsSync("dist")) {
  for (const f of readdirSync("dist")) {
    if (f.endsWith(".js") || f.endsWith(".d.ts")) rmSync(join("dist", f));
  }
}

buildCss();
await Promise.all([
  run("pnpm", ["exec", "tsup"]),
  run("pnpm", ["exec", "tsc", "-p", "tsconfig.build.json"]),
]);
