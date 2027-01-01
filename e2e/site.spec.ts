import { expect, test, type Page } from "@playwright/test";

const PAGES = ["/", "/map/", "/research/", "/research/build-the-tools/", "/research/write-paper-1/", "/research/workshop/", "/research/labs/smile/", "/research/labs/decay/", "/research/labs/reform-test/", "/scenes/", "/review/", "/questions/", "/papers/", "/papers/mit-18-05-exam-1/", "/papers/mit-18-06-final/", "/exam/", "/lab/", "/lab/option-pricer/", "/lab/paths/", "/lab/volatility-surface/", "/lab/hedging-game/", "/lab/portfolio/", "/lab/notebook/", "/projects/", "/projects/delta-hedging-study/", "/projects/pricing-library/", "/projects/volatility-surface/", "/projects/curve-swaption/", "/projects/pairs-trading/", "/projects/risk-system/", "/models/", "/formulas/", "/glossary/", "/books/", "/lesson/2-13/", "/lesson/6-4/", "/lesson/21-8/"];

function watch(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}

for (const path of PAGES)
  test(`${path} opens without errors and fits the screen`, async ({ page }, info) => {
    const errors = watch(page);
    await page.goto(path);
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    // Every button and field has a name that a screen reader can say.
    const nameless = await page.locator("button, input, select, textarea, a[href]").evaluateAll((all) =>
      all.filter((e) => {
        const el = e as HTMLInputElement;
        return !(el.textContent?.trim() || el.getAttribute("aria-label") || el.labels?.length || el.getAttribute("aria-labelledby"));
      }).map((e) => e.outerHTML.slice(0, 120)),
    );
    expect(nameless).toEqual([]);
    if (process.env.PICTURES) await page.screenshot({ path: `test-results/pages/${path.replaceAll("/", "_")}-${info.project.name}.png`, fullPage: true });
    expect(errors).toEqual([]);
  });

/** Brings a tool onto the screen of a split lesson. On a phone it is in the text already. */
async function show(page: Page, tool: string) {
  const cue = page.locator(`button[data-cue="${tool}"]`);
  if (await cue.isVisible()) {
    await cue.click();
    // Wait for the scroll to end. The tools it passes on the way take the screen for a moment.
    let last = NaN;
    await expect.poll(async () => {
      const now = await page.evaluate(() => scrollY);
      const still = now === last;
      last = now;
      return still;
    }, { intervals: [250] }).toBe(true);
  }
  await expect(page.locator(`[data-holder="${tool}"]`)).toBeVisible();
}

test("a lesson from quiz to review, and progress survives a reload, an export and an import", async ({ page }) => {
  const errors = watch(page);
  await page.goto("/lesson/2-13/");
  const questions = page.locator("[data-quiz] fieldset");
  for (let i = 0; i < (await questions.count()); i++) {
    await questions.nth(i).getByRole("button").first().click();
    await expect(questions.nth(i)).toContainText(/Right|Wrong/);
  }
  await expect(page.locator("[data-quiz] [role=status]")).toContainText("right first time");
  await page.getByRole("button", { name: "Add to my models" }).click();
  await page.getByRole("button", { name: "Finish this lesson" }).click();
  await expect(page.getByRole("button", { name: "Mark as not finished" })).toBeVisible();

  await page.goto("/");
  await expect(page.getByText("1 of 210 lessons done")).toBeVisible();
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Save a copy" }).click()]);
  const saved = await file.path();

  await page.goto("/models/");
  await expect(page.getByRole("main")).toContainText("Monte Carlo");
  await page.goto("/review/");
  await expect(page.getByText(/\d+ due/)).toBeVisible();
  await page.getByRole("button", { name: "Turn the card" }).click();
  await page.getByRole("button", { name: /Good/ }).click();

  await page.evaluate(() => localStorage.clear());
  await page.goto("/");
  await expect(page.getByText("0 of 210 lessons done")).toBeVisible();
  await page.getByLabel("Load a saved copy").setInputFiles(saved);
  await expect(page.getByText("1 of 210 lessons done")).toBeVisible();

  // A file that is not ours changes nothing.
  await page.getByLabel("Load a saved copy").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(page.getByText("Nothing was changed")).toBeVisible();
  await expect(page.getByText("1 of 210 lessons done")).toBeVisible();
  expect(errors).toEqual([]);
});

test("Python runs in the page: earlier cells first, plots, errors, stop, and a marked exercise", async ({ page }) => {
  test.setTimeout(120_000);
  const errors = watch(page);
  await page.goto("/lesson/2-13/");
  const cell = (id: string) => page.locator(`[data-cell="2.13/${id}"]`);
  await show(page, "2.13/sensitivity");
  await cell("sensitivity").getByRole("button", { name: "Run", exact: true }).click();
  await expect(cell("sensitivity").locator("[data-output] img")).toBeVisible({ timeout: 90_000 });
  await expect(cell("sensitivity").locator("table")).toContainText("volatility");
  await expect(cell("sensitivity")).toContainText("Ran the earlier cells first");
  await show(page, "2.13/price");
  await cell("price").getByRole("button", { name: "Run", exact: true }).click();
  await expect(cell("price").locator("[data-output]")).toContainText("Price 10.62 ± 0.29");

  await show(page, "2.13/running");
  await cell("running").getByRole("button", { name: "Run and check" }).click();
  await expect(cell("running").locator("[data-check=failed]")).toContainText("still empty");

  await show(page, "2.13/price");
  const editor = cell("price").locator(".cm-content");
  await editor.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("while True: pass");
  await cell("price").getByRole("button", { name: "Run", exact: true }).click();
  await expect(cell("price")).toContainText("Running");
  await cell("price").getByRole("button", { name: "Stop" }).click();
  await expect(cell("price")).toContainText("Stopped");
  await cell("price").getByRole("button", { name: "Reset" }).click();
  await expect(editor).toContainText("import numpy as np");
  expect(errors).toEqual([]);
});

test("the workshop marks an attempt and remembers a pass", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/research/workshop/");
  const cell = page.locator('[data-cell="workshop/implied_forward"]');
  await cell.getByRole("button", { name: "Run and check" }).click();
  await expect(cell.locator("[data-check=failed]")).toContainText("still empty", { timeout: 90_000 });
  await expect(page.getByText("Save as forwards.py")).toBeHidden();
});

test("the map filters by paper and searches", async ({ page }) => {
  await page.goto("/map/");
  const count = page.getByRole("status");
  await expect(count).toContainText("210 of 210");
  await page.getByLabel("Show", { exact: true }).selectOption("paper-1");
  await expect(count).toContainText("76 of 210");
  await page.getByLabel("Find a lesson").fill("put-call");
  await expect(page.getByRole("link", { name: /9\.7 Put-call parity/ })).toBeVisible();
  await page.getByLabel("Find a lesson").fill("zzz");
  await expect(count).toContainText("No lesson matches");
});

test("research steps can be ticked, and the guide moves on", async ({ page }) => {
  await page.goto("/research/is-it-new/");
  const boxes = page.getByRole("checkbox");
  for (let i = 0; i < (await boxes.count()); i++) await boxes.nth(i).check();
  await page.goto("/research/");
  await expect(page.getByText("8 of 8 steps done")).toBeVisible();
  await expect(page.locator("li", { hasText: "You are here" })).toContainText("Build the tools");
});

test("the lights start off, can be turned on, and stay on", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Lights on" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("the screen follows the text, can be held, and can fill the window", async ({ page, isMobile }) => {
  test.skip(isMobile, "one column on a phone");
  await page.goto("/lesson/2-13/");
  const pane = page.locator("aside[data-pane]");
  const tool = (id: string) => pane.locator(`[data-holder="${id}"]`);
  await show(page, "insurer");
  await expect(tool("coin-luck")).toBeHidden();
  await pane.getByRole("button", { name: /Hold this/ }).click();
  await page.locator("#practice").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await expect(tool("insurer")).toBeVisible();
  await pane.getByRole("button", { name: /follow the text/ }).click();
  await expect(tool("insurer")).toBeHidden();
  // Text moves the story of the four failures.
  await page.locator('[data-cue="failures"][data-value="2"]').evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - innerHeight * 0.45));
  await expect(tool("failures")).toContainText("A shared shock");
  await pane.getByRole("button", { name: "Fill the window" }).click();
  expect((await pane.boundingBox())?.width).toBe(1336);
  await page.keyboard.press("Escape");
  expect((await pane.boundingBox())?.width).toBeLessThan(900);
  // Notes typed on the screen survive the change to one column and back.
  await page.getByRole("button", { name: "Notes", exact: true }).click();
  await page.locator("#notes").fill("the run is drowned");
  await page.setViewportSize({ width: 800, height: 900 });
  await expect(page.locator("article #notes")).toHaveValue("the run is drowned");
  await page.setViewportSize({ width: 1360, height: 900 });
  await expect(pane.locator("#notes")).toHaveValue("the run is drowned");
});

test("the reader can drag the line between text and screen, and the size is kept", async ({ page, isMobile }) => {
  test.skip(isMobile, "one column on a phone");
  await page.goto("/lesson/2-13/");
  const pane = page.locator("aside[data-pane]");
  const line = page.getByRole("separator", { name: /Width of the text/ });
  const width = async () => (await pane.boundingBox())?.width ?? 0;
  await show(page, "insurer");
  const normal = await width();
  async function drag(to: number) {
    const box = await line.boundingBox();
    if (!box) throw new Error("The line is not on the page");
    await page.mouse.move(box.x + box.width / 2, 400);
    await page.mouse.down();
    await page.mouse.move(to, 400, { steps: 6 });
    await page.mouse.up();
  }
  await drag(400);
  expect(await width()).toBeGreaterThan(normal + 100);
  // Far past the end: neither side disappears, and nothing sticks out of the window.
  await drag(1350);
  const small = await width();
  expect(small).toBeGreaterThan(340);
  expect(small).toBeLessThan(420);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await page.reload();
  expect(await width()).toBeCloseTo(small, 0);
  await line.press("ArrowLeft");
  expect(await width()).toBeGreaterThan(small);
  await line.dblclick();
  expect(await width()).toBeCloseTo(normal, 0);
});

test("the screen can be worked from the keyboard without losing the place", async ({ page, isMobile }) => {
  test.skip(isMobile, "one column on a phone");
  await page.goto("/lesson/2-13/");
  await page.locator('button[data-cue="2.13/sensitivity"]').focus();
  await page.keyboard.press("Enter");
  const tool = page.locator('[data-holder="2.13/sensitivity"]');
  await expect(tool).toBeFocused();
  const at = await page.evaluate(() => scrollY);
  await page.keyboard.press("Tab");
  await expect(tool.getByRole("button", { name: "Run", exact: true })).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(at);
  await page.keyboard.press("Shift+Tab");
  await tool.getByRole("button", { name: "Back to the text" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('button[data-cue="2.13/sensitivity"]')).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(at);
});

test("the home screen remembers where the lesson stopped", async ({ page }) => {
  await page.goto("/lesson/2-13/");
  await expect(page.getByRole("link", { name: "Start", exact: true })).toBeVisible();
  await page.locator("#quant-use").evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY));
  await page.waitForTimeout(400);
  await page.goto("/");
  await expect(page.getByText("You stopped at “Pricing an option by simulating it”.")).toBeVisible();
  await page.getByRole("link", { name: "Carry on" }).click();
  await expect(page).toHaveURL(/#quant-use$/);
});

test("study time fills today's goal and starts a streak", async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 5, 10, 18, 0) });
  await page.goto("/");
  await page.getByLabel("Daily goal in minutes").selectOption("10");
  await page.goto("/lesson/2-13/");
  for (let minute = 0; minute < 10; minute++) {
    await page.mouse.wheel(0, 60);
    await page.keyboard.press("Shift");
    await page.clock.runFor(60_000);
  }
  // Nobody touches the page for an hour. That is not studying.
  await page.clock.runFor(3_600_000);
  await page.goto("/");
  await page.clock.runFor(1000);
  await expect(page.getByText("1 day in a row.")).toBeVisible();
  const minutes = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem("quant-course")!).days as Record<string, { seconds: number }>)[0].seconds / 60);
  expect(minutes).toBeGreaterThanOrEqual(10);
  expect(minutes).toBeLessThanOrEqual(13);
});

test("the last lesson of a module leads to its exam and to the project it opens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const done = Object.fromEntries(["12.1", "12.2", "12.3", "12.4", "12.5", "12.6", "12.7", "3.7"].map((id) => [id, "2026-12-29"]));
    localStorage.setItem("quant-course", JSON.stringify({ version: 1, done }));
  });
  await page.goto("/lesson/12-6/");
  await expect(page.getByRole("link", { name: "A delta-hedging study" })).toBeVisible();
  await page.getByRole("link", { name: "Take its exam" }).click();
  await expect(page.locator("section", { has: page.getByRole("heading", { name: "Module" }) }).getByRole("combobox")).toHaveValue("12");
  await expect(page.getByRole("heading", { name: "Module" })).toBeInViewport();
});

test("focus mode hides the menus and counts down", async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 5, 10, 18, 0) });
  await page.goto("/lesson/2-13/");
  await page.getByRole("button", { name: "Focus" }).click();
  await page.getByRole("button", { name: "15 min" }).click();
  await expect(page.locator(".site-header")).toBeHidden();
  await page.clock.runFor(60_000);
  const clock = page.locator("[data-chapters] [data-focus-clock]");
  await expect(clock.getByRole("timer")).toHaveText(/^1[34]:/);
  await clock.getByRole("button", { name: "Pause" }).click();
  await page.clock.runFor(120_000);
  await expect(clock.getByRole("timer")).toHaveText(/^1[34]:/);
  await clock.getByRole("button", { name: "End" }).click();
  await expect(page.locator(".site-header")).toBeVisible();
});

test("an interview gives no feedback until the end, and is kept", async ({ page }) => {
  const errors = watch(page);
  await page.goto("/exam/");
  await page.getByLabel("Questions").selectOption("5");
  await page.getByRole("button", { name: "Start the interview" }).click();
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByText(`Interview, ${i} of 5`)).toBeVisible();
    const option = page.getByRole("radio").first();
    if (await option.isVisible()) await option.check();
    else await page.getByRole("textbox").fill("my answer");
    await expect(page.getByRole("main")).not.toContainText(/Right|Missed|Answer:/);
    await page.getByRole("button", { name: i < 5 ? "Next question" : "Finish" }).click();
  }
  for (const b of await page.getByRole("button", { name: "I had it" }).all()) await b.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/\d of 5/);
  await page.getByRole("button", { name: "Another exam" }).click();
  await expect(page.getByText(/Interview, \d+ \w+/)).toBeVisible();
  expect(errors).toEqual([]);
});

test("the professor's clock runs out and moves on", async ({ page }) => {
  await page.clock.install();
  await page.goto("/exam/");
  await page.getByLabel("Module").selectOption("6");
  await page.getByRole("button", { name: "Take the module exam" }).click();
  await expect(page.getByText("Module 6: Brownian motion, 1 of 10")).toBeVisible();
  await page.getByRole("button", { name: "Stop" }).click();
  await page.getByLabel("Stage").selectOption("0");
  await page.getByRole("button", { name: "Face the professor" }).click();
  await page.getByRole("textbox").fill("half a thought");
  await page.clock.runFor(181_000);
  await expect(page.getByText("Find out whether it is new, 2 of 4")).toBeVisible();
});

test("the part names under the home page picture never overlap", async ({ page, isMobile }) => {
  test.skip(isMobile, "hidden on a phone");
  await page.goto("/");
  for (const width of [768, 900, 1024, 1211, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const clashes = await page.locator("[data-part-names] a").evaluateAll((links, width) => {
      const boxes = links.flatMap((a) => [...a.getClientRects()].map((r) => ({ name: a.textContent, r })));
      return boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => b.name !== a.name && a.r.left < b.r.right && b.r.left < a.r.right && a.r.top + 3 < b.r.bottom && b.r.top + 3 < a.r.bottom).map((b) => `${width}: ${a.name} / ${b.name}`));
    }, width);
    expect(clashes).toEqual([]);
  }
});

test("search finds a lesson from the keyboard, and opens it", async ({ page }) => {
  await page.goto("/");
  const box = page.getByRole("combobox", { name: /Search lessons/ });
  // The page listens for the key only once its script has started.
  await expect(async () => {
    if (!(await box.isVisible())) await page.keyboard.press("/");
    await expect(box).toBeFocused({ timeout: 300 });
  }).toPass();
  await page.keyboard.type("law of large");
  await expect(page.getByRole("option").first()).toContainText("2.13 The law of large numbers");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/lesson\/2-13/);
  await page.getByRole("button", { name: "Search" }).click();
  await page.keyboard.type("zzzz");
  await expect(page.getByText("Nothing has all of those words")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(box).toBeHidden();
});

test("the course map opens the module that a link points to", async ({ page }) => {
  await page.goto("/map/#module-7");
  await expect(page.getByRole("link", { name: /Itô's lemma/ }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Duration, convexity/ })).toBeHidden();
  await page.locator("#module-16 summary").click();
  await expect(page.getByRole("link", { name: /Duration, convexity/ })).toBeVisible();
});

/** The light behind the glass must never be so strong that text on it is hard to read. */
for (const theme of ["light", "dark"] as const)
  test(`text can be read over the backdrop, ${theme}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
    const worst: Record<string, number> = {};
    for (const path of ["/", "/lesson/2-13/", "/map/", "/exam/", "/research/"]) {
      await page.goto(path);
      await page.waitForTimeout(300);
      await page.addStyleTag({ content: "body * { visibility: hidden !important } [data-backdrop], [data-backdrop] * { visibility: visible !important }" });
      const picture = (await page.screenshot()).toString("base64");
      const found = await page.evaluate(async (data) => {
        const img = new Image();
        img.src = `data:image/png;base64,${data}`;
        await img.decode();
        const c = document.createElement("canvas");
        [c.width, c.height] = [img.width, img.height];
        const ctx = c.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        const d = ctx.getImageData(0, 0, c.width, c.height).data;
        const lin = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
        const light = (r: number, g: number, b: number) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
        let [lo, hi] = [1, 0];
        for (let i = 0; i < d.length; i += 40) {
          const l = light(d[i], d[i + 1], d[i + 2]);
          lo = Math.min(lo, l);
          hi = Math.max(hi, l);
        }
        const css = getComputedStyle(document.documentElement);
        return Object.fromEntries(
          ["--ink", "--ink-2", "--ink-3", "--link", "--good", "--bad"].map((name) => {
            const hex = css.getPropertyValue(name).trim();
            const l = light(...([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]));
            const ratio = (b: number) => (Math.max(l, b) + 0.05) / (Math.min(l, b) + 0.05);
            return [name, Math.min(ratio(lo), ratio(hi))];
          }),
        );
      }, picture);
      for (const [name, r] of Object.entries(found)) worst[name] = Math.min(worst[name] ?? 99, r);
    }
    for (const [name, r] of Object.entries(worst)) expect(r, `${name}: ${r.toFixed(2)} to 1. All: ${JSON.stringify(worst)}`).toBeGreaterThanOrEqual(4.5);
  });
