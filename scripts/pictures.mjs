/** Pictures of pages and animations, put together on contact sheets. Used by `npm run lesson` and `npm run look`. */
import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

export async function startCamera(base, out) {
  const browser = await chromium.launch({ channel: "chrome" });
  const problems = [];
  const shots = [];

  /** Opens a page in a fresh window and reports anything that went wrong in it. */
  async function open(url, { w = 1360, h = 900, theme = "dark", touch = false } = {}) {
    const context = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", hasTouch: touch });
    await context.addInitScript((t) => localStorage.setItem("theme", t), theme);
    const page = await context.newPage();
    page.on("pageerror", (e) => problems.push(`${url}: ${e.message}`));
    page.on("console", (m) => m.type() === "error" && problems.push(`${url}: ${m.text()}`));
    await page.goto(`${base}${url}`);
    await page.waitForTimeout(400);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (wide > 1) problems.push(`${url} is ${wide} px too wide at ${w} px`);
    return { page, done: () => context.close() };
  }

  async function scenePictures({ slug }) {
    const rows = [];
    for (const [label, options] of [["dark", {}], ["light", { theme: "light" }], ["phone", { w: 390, h: 844, touch: true }]]) {
      const { page, done } = await open(`/scenes/${slug}/`, options);
      const stage = page.locator("[data-stage]");
      await stage.waitFor();
      await page.addStyleTag({ content: "header { position: relative !important; top: 0 !important } .tab-bar { display: none !important }" });
      const take = async (name) => {
        const file = path.join(out, `${slug}-${label}-${name}.png`);
        await page.waitForTimeout(250);
        await stage.screenshot({ path: file });
        return { file, label: `${slug}, ${label}, ${name}` };
      };
      if (label === "dark") {
        for (let step = 1; step < 9; step++) {
          const lock = stage.getByRole("button", { name: "Lock in my guess" });
          if (await lock.isVisible()) {
            rows.push(await take("guess"));
            await lock.click();
          }
          const option = stage.locator('[aria-live="polite"]').first().getByRole("button").first();
          if (await option.isVisible()) {
            rows.push(await take(`question ${step}`));
            await option.click();
          }
          rows.push(await take(`step ${step}`));
          const next = stage.getByRole("button", { name: "Next", exact: true });
          if (!(await next.isVisible())) break;
          await next.click();
        }
      } else {
        await stage.getByRole("button", { name: "Explore", exact: true }).first().click();
        for (const [name, t] of label === "light" ? [["start", "0"], ["middle", "0.5"], ["end", "1"]] : [["middle", "0.5"]]) {
          await stage.locator("[data-time]").fill(t);
          rows.push(await take(name));
        }
      }
      await done();
    }
    shots.push({ name: `scene-${slug}`, rows, columns: 3 });
  }

  /** Contact sheets, so that one look shows everything. */
  async function print() {
    for (const { name, rows, columns } of shots) {
      const context = await browser.newContext({ viewport: { width: 1800, height: 800 } });
      const page = await context.newPage();
      const cells = await Promise.all(rows.map(async (r) => `<figure><figcaption>${r.label}</figcaption><img src="data:image/png;base64,${(await readFile(r.file)).toString("base64")}"></figure>`));
      await page.setContent(`<style>body{margin:12px;background:#888;font:13px sans-serif;display:grid;grid-template-columns:repeat(${columns},1fr);gap:10px;align-items:start}figure{margin:0}img{max-width:100%;max-height:${columns === 3 ? 620 : 2000}px;display:block}figcaption{margin-bottom:3px}</style>${cells.join("")}`);
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: true });
      console.log(`      picture: test-results/lesson/${name}.png`);
      await context.close();
      for (const r of rows) await rm(r.file);
    }
  }

  return { open, shots, problems, scenePictures, print, close: () => browser.close() };
}
