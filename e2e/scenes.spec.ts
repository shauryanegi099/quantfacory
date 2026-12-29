import { expect, test } from "@playwright/test";
import { NEW_SCENES } from "../content/generated/lists";
import { SCENES as ALL } from "../content/scenes";

/** The animations with a component of their own, and the first and last of those written as data. The rest are drawn by tests/lessons.test.ts and photographed by `npm run lesson`. */
const sample = new Set([NEW_SCENES[0]?.slug, NEW_SCENES.at(-1)?.slug]);
const SCENES = ALL.filter((s) => sample.has(s.slug) || !NEW_SCENES.some((n) => n.slug === s.slug));

/** Keeps the site header out of the pictures. */
const plain = "header { position: relative !important; top: 0 !important } .tab-bar { display: none !important }";

/** Pictures of every animation, for a person to look at: start, middle and end, both themes, both sizes. */
for (const { slug } of SCENES)
  for (const theme of ["light", "dark"] as const)
    test(`${slug}, ${theme}`, async ({ page }, info) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.goto(`/scenes/${slug}/`);
      await page.addStyleTag({ content: plain });
      const stage = page.locator("[data-stage]");
      await stage.scrollIntoViewIfNeeded();
      await stage.getByRole("button", { name: "Explore", exact: true }).first().click();
      const slider = stage.locator("[data-time]");
      for (const [name, t] of [["start", "0"], ["middle", "0.5"], ["end", "1"]]) {
        await slider.fill(t);
        await page.waitForTimeout(350);
        // A canvas with one flat colour has drawn nothing.
        const colours = await stage.locator("canvas").evaluateAll((all) =>
          all.map((c) => {
            const canvas = c as HTMLCanvasElement;
            const d = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
            const seen = new Set<number>();
            for (let i = 0; i < d.length; i += 28) seen.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
            return seen.size;
          }),
        );
        for (const n of colours) expect(n).toBeGreaterThan(3);
        await stage.screenshot({ path: `test-results/shots/${slug}-${theme}-${info.project.name}-${name}.png` });
      }
      expect(errors).toEqual([]);
    });

for (const { slug } of SCENES)
  test(`${slug}: the story can be followed from first step to last`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/scenes/${slug}/`);
    await page.addStyleTag({ content: plain });
    const stage = page.locator("[data-stage]");
    await stage.scrollIntoViewIfNeeded();
    for (let step = 1; ; step++) {
      const group = stage.locator('[aria-live="polite"]').first();
      const lock = stage.getByRole("button", { name: "Lock in my guess" });
      if (await lock.isVisible()) {
        await stage.screenshot({ path: `test-results/shots/guess-${slug}-${info.project.name}.png` });
        await lock.click();
        await expect(stage.locator("[data-guess-result]")).toContainText("You said");
      }
      const option = group.getByRole("button").first();
      if (await option.isVisible()) {
        await option.click();
        await expect(group).toContainText(/Yes\.|Not this time/);
      }
      await page.waitForTimeout(250);
      await stage.screenshot({ path: `test-results/shots/story-${slug}-${info.project.name}-${step}.png` });
      const next = stage.getByRole("button", { name: "Next", exact: true });
      if (!(await next.isVisible())) break;
      await expect(next).toBeEnabled();
      await next.click();
      expect(step).toBeLessThan(12);
    }
    await expect(stage.getByRole("button", { name: "Explore", exact: true }).last()).toBeEnabled();
  });

test("an animation waits for a guess, then plays by itself and pauses", async ({ page }) => {
  await page.goto("/scenes/coin-flips/");
  const stage = page.locator("[data-stage]");
  await stage.scrollIntoViewIfNeeded();
  const slider = stage.locator("[data-time]");
  await page.waitForTimeout(500);
  expect(await slider.inputValue()).toBe("0");
  await stage.getByRole("button", { name: "Skip" }).click();
  await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(0.05);
  await stage.getByRole("button", { name: "Pause" }).click();
  const at = await slider.inputValue();
  await page.waitForTimeout(400);
  expect(await slider.inputValue()).toBe(at);
});
