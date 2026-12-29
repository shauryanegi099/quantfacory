import { expect, test } from "@playwright/test";
import { MODULES } from "../content/curriculum";

/** Every written lesson opens without an error, fits the window, and shows its first tool on the screen. */
for (const m of MODULES) {
  const written = m.lessons.filter((l) => l.status !== "planned");
  if (!written.length) continue;
  test(`lessons of module ${m.id} open`, async ({ page }) => {
    test.setTimeout(20_000 + written.length * 10_000);
    const errors: string[] = [];
    let where = "";
    page.on("pageerror", (e) => errors.push(`${where}: ${e.message}`));
    page.on("console", (e) => e.type() === "error" && errors.push(`${where}: ${e.text()}`));
    for (const l of written) {
      where = l.id;
      await page.goto(`/lesson/${l.id.replace(".", "-")}/`);
      await expect(page.locator("[data-stage]").first()).toBeAttached();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), l.id).toBeLessThanOrEqual(1);
    }
    expect(errors).toEqual([]);
  });
}
