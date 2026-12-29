/**
 * Pictures of whole pages while building them, from the development server.
 *   npm run shots -- /lab/paths/ /lab/portfolio/
 * Dark on a desktop, light on a desktop, and dark on a phone. Also reports errors in the console and pages that are too wide.
 */
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { startCamera } from "./pictures.mjs";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "test-results/shots");
await mkdir(out, { recursive: true });
const pages = process.argv.slice(2).filter((a) => a.startsWith("/"));
const port = 4391;
const server = spawn("npx", ["next", "dev", "-p", String(port)], { cwd: root, detached: true, stdio: "ignore" });
const stop = () => { try { process.kill(-server.pid); } catch {} };
process.on("exit", stop);
for (let i = 0; i < 90; i++) {
  if (await fetch(`http://localhost:${port}/`).then((r) => r.ok, () => false)) break;
  await new Promise((r) => setTimeout(r, 1000));
}
const camera = await startCamera(`http://localhost:${port}`, out);
for (const url of pages) {
  for (const [label, options] of [["dark", {}], ["light", { theme: "light" }], ["phone", { w: 390, h: 844, touch: true }]]) {
    const { page, done } = await camera.open(url, options);
    await page.waitForTimeout(700);
    const file = path.join(out, `${url.replaceAll("/", "_").replace(/^_|_$/g, "") || "home"}-${label}.png`);
    await page.screenshot({ path: file, fullPage: true });
    console.log(file);
    await done();
  }
}
console.log(camera.problems.length ? `PROBLEMS\n${camera.problems.join("\n")}` : "No errors on these pages.");
stop();
process.exit(0);
