/**
 * Quick looks while writing, without building the site and without waiting for a free slot.
 *   npm run look -- 6.4                   every animation of the lesson
 *   npm run look -- 6.4 bounce-and-scale  one of them
 *   npm run cells -- 6.4                  the Python of the lesson: what every cell prints, and its plots
 * The full check is still `npm run lesson`.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { compile } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import { createServer } from "vite";
import { startCamera } from "./pictures.mjs";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "test-results/lesson");
const python = process.argv.includes("--python");
const [id, ...only] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
if (!/^\d+\.\d+$/.test(id ?? "")) {
  console.log("Name a lesson, for example: npm run look -- 6.4");
  process.exit(1);
}
const slug = id.replace(".", "-");
await mkdir(out, { recursive: true });
spawnSync("node", ["scripts/register.mjs"], { cwd: root, stdio: "inherit" });

const missing = ["lesson.mdx", "meta.ts", "data.ts", "facts.ts", "python.ts"].filter((f) => !existsSync(path.join(root, "content/lessons", slug, f)));
if (missing.length) {
  console.log(`content/lessons/${slug} has no ${missing.join(", ")} yet. A lesson is found only when these files are there, so begin with short ones.`);
  process.exit(1);
}

// One lesson stands in the first of the six test files. Starting only that one spares the machine when several lessons are written at once.
if (python) {
  await rm(path.join(out, `${slug}-output.txt`), { force: true });
  const run = spawnSync("npx", ["vitest", "run", "--project", "python", "--maxWorkers=1", "cells-0"], { cwd: root, encoding: "utf8", env: { ...process.env, LESSON: id, FORCE_COLOR: "0", CI: "1" } });
  console.log(await readFile(path.join(out, `${slug}-output.txt`), "utf8").catch(() => "No output."));
  if (run.status !== 0) console.log(`\nFAIL\n${(run.stdout + run.stderr).split("\n").filter((l) => l.trim() && !/node_modules|^\s*(\d+\||\|)/.test(l)).slice(-40).join("\n")}`);
  else console.log(`\nEvery cell runs and prints what the lesson says. Plots: test-results/lesson/${slug}-*.png`);
  process.exit(run.status ?? 1);
}

const { meta } = await import(pathToFileURL(path.join(root, "content/lessons", slug, "meta.ts")));
const slugs = meta.scenes.map((s) => s.slug).filter((s) => !only.length || only.includes(s));
if (!slugs.length) {
  console.log(`Lesson ${id} has these animations: ${meta.scenes.map((s) => s.slug).join(", ")}`);
  process.exit(1);
}

/** The styles of the site, made from the same source as in the real build. */
async function styles() {
  const css = await compile(await readFile(path.join(root, "app/globals.css"), "utf8"), { base: path.join(root, "app"), onDependency: () => {} });
  const scanner = new Scanner({ sources: ["app", "components"].map((d) => ({ base: path.join(root, d), pattern: "**/*.tsx", negated: false })) });
  return css.build(scanner.scan());
}
const css = await styles();

const PAGE = "\0look-page.js";
const server = await createServer({
  root,
  configFile: false,
  logLevel: "error",
  appType: "custom",
  resolve: { alias: { "@": root } },
  cacheDir: path.join(os.tmpdir(), `random-walk-look-${createHash("md5").update(root).digest("hex").slice(0, 8)}`),
  server: { port: 4900 + Math.floor(Math.random() * 500), hmr: false, watch: null },
  plugins: [
    {
      name: "look",
      resolveId: (name) => (name === "/look-page.js" ? PAGE : undefined),
      load: (name) =>
        name === PAGE
          ? `import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/literata/opsz.css";
import "@fontsource-variable/hanken-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "katex/dist/katex.min.css";
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { SceneView } from "@/components/engine/SceneView";
import { scenes } from "@/content/lessons/${slug}/scenes";
const slug = location.pathname.split("/")[2];
document.fonts.ready.then(() => createRoot(document.getElementById("scene")).render(createElement(SceneView, { spec: scenes[slug] })));`
          : undefined,
      configureServer(vite) {
        vite.middlewares.use(async (req, res, next) => {
          if (req.url === "/look.css") return res.setHeader("content-type", "text/css"), res.end(css);
          if (req.url === "/favicon.ico") return res.end();
          if (!req.url?.startsWith("/scenes/")) return next();
          res.setHeader("content-type", "text/html");
          res.end(
            await vite.transformIndexHtml(
              req.url,
              `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/look.css"><script>document.documentElement.dataset.theme = localStorage.getItem("theme")</script></head><body class="min-h-dvh"><main><div data-pane class="mx-3 mt-3 sm:mx-4 split:h-[calc(100dvh-9.5rem)] split:min-h-[38rem] split:overflow-hidden split:rounded-[20px] split:border split:border-line split:bg-sheet"><div data-holder data-on id="scene"></div></div></main><script type="module" src="/look-page.js"></script></body></html>`,
            ),
          );
        });
      },
    },
  ],
});
await server.listen();
let problems = [];
try {
  const camera = await startCamera(`http://localhost:${server.config.server.port}`, out);
  problems = camera.problems;
  // One page first, so that the packages are prepared once and not three times.
  await (await camera.open(`/scenes/${slugs[0]}/`)).done();
  problems.length = 0;
  for (const s of slugs) await camera.scenePictures({ slug: s });
  await camera.print();
  await camera.close();
} finally {
  await server.close();
}
console.log(problems.length ? `\nProblems:\n${[...new Set(problems)].slice(0, 20).join("\n")}` : "\nNo errors. Look at the pictures.");
process.exit(problems.length ? 1 : 0);
