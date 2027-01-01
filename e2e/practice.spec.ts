import { expect, test } from "@playwright/test";

test("a question of a lesson is checked, and new numbers ask it again", async ({ page }) => {
  await page.goto("/lesson/2-1/");
  const card = page.locator("[data-drill='2.1/0']");
  await card.scrollIntoViewIfNeeded();
  const box = card.getByRole("textbox");
  await box.fill("77777");
  await card.getByRole("button", { name: "Check" }).click();
  await expect(card).toContainText("Not yet");
  await box.fill("C(");
  await card.getByRole("button", { name: "Check" }).click();
  await expect(card).toContainText("missing");
  await card.getByRole("button", { name: "Solution", exact: true }).click();
  await expect(card.locator("[data-solution] .katex").first()).toBeVisible();
  const before = await card.innerText();
  for (let i = 0; i < 6; i++) await card.getByRole("button", { name: "New numbers" }).click();
  await expect(card.locator("[data-solution]")).toHaveCount(0);
  await expect(box).toHaveValue("");
  expect(await card.innerText()).not.toBe(before);
});

test("ten questions of a module", async ({ page }) => {
  await page.goto("/questions/");
  await page.getByLabel("Module").selectOption("4");
  await page.getByRole("button", { name: "Give me ten questions" }).click();
  await expect(page.locator("[data-drill^='4.']")).toHaveCount(10);
});

test("a whole sheet of answers is pasted, checked and kept", async ({ page }) => {
  await page.goto("/papers/mit-18-05-exam-1/");
  await page.getByText("Paste all your answers at once").click();
  await page.getByLabel("All answers").fill("1a: c\n1b1: 0.7 + 0.3 - 0.25\n1b2: 5/6\n2b) 1/5\n3c = 5/7\n4: 1/8\n5a: 5/4 - x/2\n5c1: 1/2\n6: 1 - Phi(0.5)\nnonsense");
  await page.getByRole("button", { name: "Fill in and check" }).click();
  await expect(page.getByText("9 answers filled in and checked. Not understood: nonsense")).toBeVisible();
  const score = page.locator("[data-score]");
  // 10 for question 1, half of 15, one of five parts of 25, 10, one of seven parts of 25, 10
  await expect(score).toContainText("46.1 of 95 points");
  await expect(page.locator("[data-part-of-paper='5c1']")).toContainText("Not yet");
  // Opening a solution first costs the points of that part, and a right answer afterwards does not bring them back.
  const part = page.locator("[data-part-of-paper='3b']");
  await part.getByRole("button", { name: "Solution", exact: true }).click();
  await part.getByRole("textbox").fill("7/32");
  await part.getByRole("button", { name: "Check" }).click();
  await expect(part).toContainText("earns no points");
  await expect(score).toContainText("46.1 of 95 points");
  await page.reload();
  await expect(page.locator("[data-score]")).toContainText("46.1 of 95 points");
});

test("a proof is marked by the reader", async ({ page }) => {
  await page.goto("/papers/mit-15-070j-midterm/");
  const part = page.locator("[data-part-of-paper='3a']");
  await part.getByRole("textbox").fill("The tower property.");
  await part.getByRole("button", { name: "Solution", exact: true }).click();
  await part.getByRole("button", { name: "All of it" }).click();
  await expect(page.locator("[data-score]")).toContainText("10 of 80 points");
});
