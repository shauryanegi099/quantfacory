import { describe, expect, it } from "vitest";
import { LESSONS } from "@/content/curriculum";
import { PROJECTS } from "@/content/projects";

const known = new Set(LESSONS.map((l) => l.id));
const cellsOf = (p: (typeof PROJECTS)[number]) => [p.data.cell, ...p.milestones.map((m) => m.cell)];

describe("projects", () => {
  it("have their own letters and addresses, in order", () => {
    const letters = PROJECTS.map((p) => p.letter);
    expect(letters).toEqual([...new Set(letters)].sort());
    expect(new Set(PROJECTS.map((p) => p.slug)).size).toBe(PROJECTS.length);
    const ids = PROJECTS.flatMap((p) => cellsOf(p).map((c) => c.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
  describe.each(PROJECTS.map((p) => [p.slug, p] as const))("%s", (_, p) => {
    it("is complete", () => {
      expect(p.question).toMatch(/\?$/);
      expect(p.milestones.length).toBeGreaterThanOrEqual(5);
      expect(p.milestones.length).toBeLessThanOrEqual(9);
      for (const id of p.needs) expect(known.has(id), `lesson ${id}`).toBe(true);
      for (const { cell, task, comment } of p.milestones) {
        expect(cell.code, cell.id).toContain("raise NotImplementedError");
        expect(cell.solution, cell.id).toBeTruthy();
        expect(cell.solution, cell.id).not.toContain("NotImplementedError");
        expect(cell.check, cell.id).toContain("expect(");
        expect(task.length * comment.length, cell.id).toBeGreaterThan(0);
      }
      expect(p.data.cell.code).toMatch(/SYNTHETIC/);
    });
    it("is marked out of 100, and the write-up only asks", () => {
      expect(p.marking.reduce((s, c) => s + c.points, 0)).toBe(100);
      expect(p.report.length).toBeGreaterThanOrEqual(5);
      for (const q of p.report) expect(q, "The write-up asks. It never gives a sentence to copy").toMatch(/\?$/);
    });
    it("leaves the student's five functions alone", () => {
      for (const c of cellsOf(p)) {
        const text = `${c.code}\n${c.solution ?? ""}\n${c.check ?? ""}`;
        expect(text, c.id).not.toMatch(/norm\.cdf|\bcdf\(|ndtr|\berf\(|erfc|\bd1\b|\bd2\b|brentq|bisect|root_scalar|fsolve|newton|HAC|Newey|bartlett|factorial|poisson\.pmf/i);
      }
    });
    it("is written plainly", () => {
      const words = [p.question, ...p.about, ...p.data.intro, ...p.milestones.flatMap((m) => [...m.task, ...m.comment]), ...p.report, ...p.marking.flatMap((m) => [m.full, m.half])].join(" ");
      expect(words).not.toMatch(/\b(clearly|obviously|simply|trivial(ly)?|it is easy to see)\b/i);
      expect(words).not.toMatch(/—|;/);
    });
  });
});
