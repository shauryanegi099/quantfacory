/** Runs every project from the first cell to the last, with the reference solutions. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { PROJECTS } from "@/content/projects";
import { startPython } from "./runtime";

const folder = path.resolve(import.meta.dirname, "../../test-results/projects");
/** One project only: PROJECT=delta-hedging-study npm run projects */
const chosen = PROJECTS.filter((p) => !process.env.PROJECT || p.slug === process.env.PROJECT);

let python: Awaited<ReturnType<typeof startPython>>;
beforeAll(async () => {
  python = await startPython();
});

describe.each(chosen.map((p) => [p.slug, p] as const))("project %s", (slug, p) => {
  it("runs with its reference solutions, passes its checks and prints what the text says", async () => {
    mkdirSync(folder, { recursive: true });
    const run = python.fresh();
    const [log, failures]: string[][] = [[], []];
    for (const cell of [p.data.cell, ...p.milestones.map((m) => m.cell)]) {
      const start = performance.now();
      const r = await run(cell.solution ?? cell.code, cell.check);
      const seconds = (performance.now() - start) / 1000;
      log.push(`--- ${cell.id} (${seconds.toFixed(1)} s)\n${r.text}${r.error ? `\nERROR ${JSON.stringify(r.error)}` : ""}${r.check && !r.check.passed ? `\nCHECK FAILED ${r.check.message}` : ""}`);
      r.out.filter((o) => o.kind === "image").forEach((o, i) => writeFileSync(path.join(folder, `${cell.id.replace(/[./]/g, "-")}-${i + 1}.png`), Buffer.from(o.value, "base64")));
      for (const l of `${cell.code}\n${cell.solution ?? ""}`.split("\n")) if (l.length > 82) failures.push(`${cell.id}: ${l.length} characters, at most 82: ${l.trim()}`);
      if (r.error) failures.push(`${cell.id}: ${JSON.stringify(r.error)}`);
      if (!cell.prints?.length) failures.push(`${cell.id} has no "prints" to check`);
      for (const s of cell.prints ?? []) if (!r.text.includes(s)) failures.push(`${cell.id} does not print "${s}"`);
      if (r.borrowed) failures.push(`${cell.id} draws from the generator "${r.borrowed}" of an earlier cell`);
      if (cell.check && !r.check?.passed) failures.push(`${cell.id}: the reference solution fails the check: ${r.check?.message}`);
      if (seconds > 25) failures.push(`${cell.id} takes ${seconds.toFixed(0)} seconds. Nobody waits that long`);
    }
    writeFileSync(path.join(folder, `${slug}.txt`), log.join("\n\n"));
    expect(failures).toEqual([]);
  });
  it("an empty milestone says so", async () => {
    const run = python.fresh();
    await run(p.data.cell.code);
    for (const { cell } of p.milestones) {
      const r = await run(cell.code, cell.check);
      expect(r.check?.passed ?? false, cell.id).toBe(false);
      expect(r.check?.message ?? r.error?.title ?? "", cell.id).toMatch(/still empty|NotImplementedError/);
      await run(cell.solution!);
    }
  });
});
