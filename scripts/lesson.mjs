/**
 * `npm run lesson -- 0.1` checks one lesson (or several: 0.1 0.2) and takes pictures of it.
 *   --quick   text, numbers, animations and Python, without building the site or taking pictures
 * Pictures and the printed output of the Python land in test-results/lesson/.
 */
import { spawn } from "node:child_process";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { startCamera } from "./pictures.mjs";
import { clearBuild, takeSlot } from "./slot.mjs";

const args = process.argv.slice(2);
const quick = args.includes("--quick");
const ids = args.filter((a) => /^\d+\.\d+$/.test(a));
if (!ids.length) {
  console.log("Name a lesson, for example: npm run lesson -- 0.1");
  process.exit(1);
}
const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "test-results/lesson");
const slugs = ids.map((id) => id.replace(".", "-"));

const run = (name, command, ...rest) =>
  new Promise((resolve) => {
    const start = Date.now();
    const child = spawn(command, rest, { cwd: root, env: { ...process.env, FORCE_COLOR: "0", CI: "1", LESSON: ids.join(",") } });
    let text = "";
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (d) => (text += d));
    child.on("close", (code) => {
      console.log(`${code === 0 ? "pass" : "FAIL"}  ${name}  (${((Date.now() - start) / 1000).toFixed(0)} s)`);
      if (code !== 0) {
        const lines = text.split("\n").filter((l) => l.trim() && !/^\s*(❯ node_modules|at .*node_modules|\d+\||\|)/.test(l));
        console.log(lines.slice(-70).map((l) => l.slice(0, 400)).join("\n"));
      }
      resolve(code === 0);
    });
  });

/** Every other lesson that the text names, beside its real title, to be compared by eye. */
async function mentions() {
  const titles = Object.fromEntries([...(await readFile(path.join(root, "PROGRESS.md"), "utf8")).matchAll(/^- (\d+\.\d+) (.*): \w+$/gm)].map((m) => [m[1], m[2]]));
  for (const [i, slug] of slugs.entries()) {
    console.log(`      lessons that ${ids[i]} names:`);
    for (const file of ["lesson.mdx", "data.ts", "scenes.ts", "python.ts"]) {
      const text = (await readFile(path.join(root, "content/lessons", slug, file), "utf8").catch(() => "")).replace(/\s+/g, " ");
      for (const m of text.matchAll(/\blessons? (\d+\.\d+(?:(?:, | and | to )\d+\.\d+)*)/gi))
        for (const id of m[1].match(/\d+\.\d+/g))
          if (id !== ids[i]) console.log(`        ${titles[id] ? `${id} ${titles[id]}` : `${id} DOES NOT EXIST`}  <-  …${text.slice(Math.max(m.index - 70, 0), m.index + m[0].length + 50)}…`);
    }
  }
}

await takeSlot();
await mkdir(out, { recursive: true });
if (!(await run("list of lessons", "node", "scripts/register.mjs"))) process.exit(1);
const first = await Promise.all([
  run("types", "npx", "tsc", "--noEmit"),
  run("lint", "npx", "eslint", ...slugs.map((s) => `content/lessons/${s}`), "--ext", ".ts", "--max-warnings", "0"),
  run("text, numbers and animations", "npx", "vitest", "run", "--project", "maths", "--maxWorkers=4"),
  run("Python", "npx", "vitest", "run", "--project", "python", "--maxWorkers=2", ...ids.slice(0, 6).map((_, i) => `cells-${i}`), "programs"),
]);
for (const s of slugs) console.log(`      output of the cells: test-results/lesson/${s}-output.txt`);
await mentions();
if (quick) process.exit(first.every(Boolean) ? 0 : 1);
if (!first.every(Boolean)) {
  console.log("\nFix these first. Then the site is built and pictures are taken.");
  process.exit(1);
}
if (!(await run("production build", "npx", "next", "build"))) {
  await clearBuild(root);
  process.exit(1);
}
const links = await run("links and formulas in the built site", "node", "scripts/check-site.mjs");

// Pictures
const port = 4300 + Math.floor(Math.random() * 500);
const server = spawn("node", ["scripts/serve.mjs"], { cwd: root, env: { ...process.env, PORT: String(port) }, stdio: "ignore" });
let problems = [];
try {
  await new Promise((r) => setTimeout(r, 700));
  const camera = await startCamera(`http://localhost:${port}`, out);
  const { open, shots, scenePictures } = camera;
  problems = camera.problems;
  const { SCENES } = await import(path.join(root, "content/generated/lists.ts")).then((m) => ({ SCENES: m.NEW_SCENES }));

  async function lessonPictures(slug) {
    const rows = [];
    for (const [label, options] of [["light", { theme: "light", w: 820, h: 1500 }], ["phone", { w: 390, h: 844, touch: true }]]) {
      const { page, done } = await open(`/lesson/${slug}/`, options);
      // The text column is narrowest on a small laptop, where the lesson has a picture beside it.
      for (const w of label === "light" ? [1280, options.w] : [options.w]) {
        await page.setViewportSize({ width: w, height: options.h });
        await page.waitForTimeout(150);
        const long = await page.evaluate(() =>
          [...document.querySelectorAll(".katex-display, .table-box")].filter((e) => e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 2).map((e) => `${e.className}: ${(e.querySelector("annotation") ?? e).textContent.slice(0, 80)} (${e.scrollWidth} px in ${e.clientWidth})`),
        );
        if (long.length) console.log(`note  /lesson/${slug}/ at ${w} px, these scroll sideways:\n      ${long.join("\n      ")}`);
      }
      if (label === "light") {
        await page.addStyleTag({ content: "header, [data-chapters], .bar-fade { display: none !important }" });
        const total = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 700, i = 1; y < total - 300; y += 1500, i++) {
          await page.evaluate((top) => scrollTo(0, top), y);
          const file = path.join(out, `${slug}-page-${String(i).padStart(2, "0")}.png`);
          await page.waitForTimeout(120);
          await page.screenshot({ path: file });
          rows.push({ file, label: `${slug}, part ${i}` });
        }
      }
      await done();
    }
    shots.push({ name: `lesson-${slug}`, rows, columns: 6 });
    const { page, done } = await open(`/lesson/${slug}/`);
    await page.locator("[data-stage]").first().waitFor();
    await done();
  }

  const mine = SCENES.filter((s) => ids.includes(s.lesson));
  await Promise.all([...mine.map(scenePictures), ...slugs.map(lessonPictures)]);

  await camera.print();
  await camera.close();
} finally {
  server.kill();
  await clearBuild(root);
}
if (problems.length) console.log(`FAIL  pages in a real browser\n${[...new Set(problems)].slice(0, 20).join("\n")}`);
else console.log("pass  pages in a real browser");
console.log(links && !problems.length ? `\n${ids.join(", ")}: everything passes. Now look at the pictures.` : "\nNot ready.");
process.exit(links && !problems.length ? 0 : 1);
