import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { texHtml } from "@/components/lesson/Rich";
import { LESSONS, MODULES } from "@/content/curriculum";
import { FORMULAS } from "@/content/formulas";
import { NEW_TERMS } from "@/content/generated/lists";
import { GLOSSARY } from "@/content/glossary";
import { WRITTEN_LESSONS } from "@/content/lessons";
import { PAPER_LESSONS, STAGES, TASK_IDS } from "@/content/research";
import { SCENES } from "@/content/scenes";
import { EXERCISES } from "@/content/workshop";
import { grade, GRADES, isDue, newCard } from "@/lib/review";

const root = path.resolve(import.meta.dirname, "..");
const ids = new Set(LESSONS.map((l) => l.id));
const written = LESSONS.filter((l) => l.status !== "planned");
const unique = (list: string[]) => expect(list).toEqual([...new Set(list)]);

describe("curriculum", () => {
  it("has 22 modules, 194 lessons and no repeated number", () => {
    expect(MODULES).toHaveLength(22);
    expect(LESSONS).toHaveLength(194);
    unique(LESSONS.map((l) => l.id));
  });
  it("every prerequisite exists and comes earlier", () => {
    const at = new Map(LESSONS.map((l, i) => [l.id, i]));
    for (const [i, l] of LESSONS.entries()) for (const p of l.prereqs) expect(at.get(p) ?? Infinity, `${l.id} needs ${p}`).toBeLessThan(i);
  });
  it("the lessons marked as written are the ones with content", () => {
    expect(written.map((l) => l.id).sort()).toEqual(Object.keys(WRITTEN_LESSONS).sort());
  });
});

it("PROGRESS.md gives the true status of every lesson", () => {
  const text = readFileSync(path.join(root, "PROGRESS.md"), "utf8");
  for (const l of LESSONS) expect(text).toContain(`\n- ${l.id} ${l.title}: ${l.status}\n`);
});

describe("glossary, formulas and scenes", () => {
  it("lessons and pages use one version of KaTeX, or subscripts come out full size", () => {
    const here = createRequire(import.meta.url);
    const inLessons = createRequire(here.resolve("rehype-katex"));
    expect(inLessons.resolve("katex")).toBe(here.resolve("katex"));
  });
  it("entries are unique and link to real lessons", () => {
    unique(GLOSSARY.map((g) => g.id));
    // Each word is explained by one lesson, the one that teaches it.
    const homes = Map.groupBy(NEW_TERMS, (t) => t.id);
    expect([...homes].filter(([, all]) => all.length > 1).map(([id, all]) => `${id}: ${all.map((t) => t.lesson).join(", ")}`)).toEqual([]);
    for (const g of GLOSSARY) if (g.lesson) expect(ids.has(g.lesson), g.id).toBe(true);
    unique(FORMULAS.map((f) => f.name));
    for (const f of FORMULAS) expect(ids.has(f.lesson), f.name).toBe(true);
    unique(SCENES.map((s) => s.slug));
  });
  it("every formula renders", () => {
    for (const f of FORMULAS) expect(() => texHtml(f.tex, true), f.name).not.toThrow();
  });
});

describe("research guide", () => {
  it("names real lessons only, and no task twice", () => {
    for (const id of [...STAGES.flatMap((s) => s.learn), ...PAPER_LESSONS[1].map((l) => l.id), ...PAPER_LESSONS[2].map((l) => l.id), ...EXERCISES.flatMap((e) => e.lessons)]) expect(ids.has(id), id).toBe(true);
    unique(TASK_IDS);
  });
  it("the five functions the author must write are never solved here", () => {
    expect(EXERCISES).toHaveLength(5);
    for (const e of EXERCISES) {
      expect(e.cell.solution).toBeUndefined();
      expect(e.cell.code).toMatch(/raise NotImplementedError/);
      expect(TASK_IDS).toContain(e.key);
    }
  });
});

describe("review", () => {
  it("a card is due at once, then waits longer after each good answer", () => {
    const start = new Date("2026-01-01T09:00:00Z");
    const good = GRADES.find((g) => g.label === "Good")!.grade;
    let card = newCard(start);
    expect(isDue(card, start)).toBe(true);
    let last = 0;
    let now = start;
    for (let i = 0; i < 5; i++) {
      card = grade(card, good, now);
      const wait = new Date(card.due).getTime() - now.getTime();
      expect(wait).toBeGreaterThan(last);
      last = wait;
      now = new Date(card.due);
    }
    expect(last).toBeGreaterThan(10 * 86_400_000);
  });
});
