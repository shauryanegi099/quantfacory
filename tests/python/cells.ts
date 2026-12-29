/** Runs the Python of the written lessons. Six test files share the work, so that they run side by side. */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { LESSONS_TO_CHECK, SINGLE } from "../only";
import { startPython } from "./runtime";

const PARTS = 6;
const folder = path.resolve(import.meta.dirname, "../../test-results/lesson");

export function checkCells(part: number) {
  const lessons = LESSONS_TO_CHECK.filter((_, i) => i % PARTS === part);
  let python: Awaited<ReturnType<typeof startPython>>;
  beforeAll(async () => {
    if (lessons.length) python = await startPython();
  });
  it.skipIf(lessons.length)("has no lessons in this part", () => {});

  describe.each(lessons)("lesson %s", (id, data) => {
    it("every cell runs in order and prints what the lesson says", async () => {
      const run = python.fresh();
      const log: string[] = [];
      const failures: string[] = [];
      if (SINGLE) mkdirSync(folder, { recursive: true });
      for (const cell of Object.values(data.cells)) {
        // A check that a function returning nothing but 0 can pass is no check.
        if (cell.check && cell.solution && (await run(cell.code.replaceAll("raise NotImplementedError", "return 0.0"), cell.check)).check?.passed) failures.push(`${cell.id}: its check accepts a function that always returns 0`);
        const start = performance.now();
        const r = await run(cell.solution ?? cell.code, cell.check);
        log.push(`--- ${cell.id} (${((performance.now() - start) / 1000).toFixed(1)} s)\n${r.text}${r.error ? `\nERROR ${JSON.stringify(r.error)}` : ""}${r.check && !r.check.passed ? `\nCHECK FAILED ${r.check.message}` : ""}`);
        if (SINGLE) r.out.filter((o) => o.kind === "image").forEach((o, i) => writeFileSync(path.join(folder, `${cell.id.replace(/[./]/g, "-")}-${i + 1}.png`), Buffer.from(o.value, "base64")));
        for (const l of `${cell.code}\n${cell.solution ?? ""}`.split("\n")) if (l.length > 82) failures.push(`${cell.id}: ${l.length} characters, at most 82 fit beside the text: ${l.trim()}`);
        if (r.error) failures.push(`${cell.id}: ${JSON.stringify(r.error)}`);
        for (const s of cell.prints ?? []) if (!r.text.includes(s)) failures.push(`${cell.id} does not print "${s}"`);
        if (!cell.check && !(cell.prints?.length)) failures.push(`${cell.id} has no "prints" to check`);
        if (cell.code.includes("plt.show") && !r.out.some((o) => o.kind === "image")) failures.push(`${cell.id} shows no plot`);
        if (r.borrowed) failures.push(`${cell.id} draws from the generator "${r.borrowed}" of an earlier cell, perhaps inside a function, so a second run prints other numbers. Give the cell a generator of its own, with a seed`);
        if (cell.check && !r.check?.passed) failures.push(`${cell.id}: its own solution fails the check: ${r.check?.message}`);
      }
      if (SINGLE) writeFileSync(path.join(folder, `${id.replace(".", "-")}-output.txt`), log.join("\n\n"));
      expect(failures).toEqual([]);
    });
    it("every cell also works alone, after the earlier cells it names", async () => {
      const mdx = readFileSync(path.resolve(import.meta.dirname, `../../content/lessons/${id.replace(".", "-")}/lesson.mdx`), "utf8");
      const names = Object.keys(data.cells);
      const failures: string[] = [];
      for (const [, name, list = ""] of mdx.matchAll(/<PythonCell\s+cell=\{cells\.(\w+)\}(?:\s+before=\{\[([^\]]*)\]\})?/g)) {
        const before = [...list.matchAll(/cells\.(\w+)/g)].map((m) => m[1]);
        // With every earlier cell in the list, the run in order above has shown it already.
        if (names.slice(0, names.indexOf(name)).every((n) => before.includes(n))) continue;
        const run = python.fresh();
        for (const n of before) {
          const r = await run(data.cells[n].code);
          if (r.error) failures.push(`${name}, in its earlier cell ${n}: ${JSON.stringify(r.error)}`);
        }
        const cell = data.cells[name];
        const r = await run(cell.solution ?? cell.code, cell.check);
        if (r.error) failures.push(`${name} needs more in its "before" list: ${JSON.stringify(r.error)}`);
        else if (cell.check && !r.check?.passed) failures.push(`${name} alone: ${r.check?.message}`);
        else for (const s of cell.prints ?? []) if (!r.text.includes(s)) failures.push(`${name} alone does not print "${s}"`);
      }
      expect(failures).toEqual([]);
    });
    it("an exercise left empty says so, and a wrong answer is told what is wrong", async () => {
      const silent: string[] = [];
      for (const cell of Object.values(data.cells).filter((c) => c.solution)) {
        const r = await python.fresh()(cell.code, cell.check);
        expect(r.check?.passed ?? false).toBe(false);
        expect(r.check?.message ?? r.error?.hint, `${cell.id}, left empty`).toMatch(/still empty/);
        // A forgotten return line is the most common mistake. The check has to speak, and not only Python with an error from some other line.
        const forgot = await python.fresh()(cell.code.replaceAll("raise NotImplementedError", "pass"), cell.check);
        if (!/\S/.test(forgot.check?.message ?? "") && !/return line/.test(forgot.error?.hint ?? "")) silent.push(`${cell.id}: ${JSON.stringify(forgot.check ?? forgot.error)}`);
      }
      expect(silent, "exercises that say nothing helpful when the return line is missing").toEqual([]);
    });
  });
}
