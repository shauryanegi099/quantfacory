/** The checked practice questions, the exam papers and the marker behind them. */
import { describe, expect, it } from "vitest";
import { texHtml } from "@/components/lesson/Rich";
import { LESSONS } from "@/content/curriculum";
import { DRILL_FILES, loadModule } from "@/content/drills";
import { check, evaluate, readSheet, type Answer } from "@/lib/answer";
import { ALL_PAPERS } from "@/content/papers";
import { PAPERS } from "@/content/papers/list";
import { show, type Values } from "@/lib/drill";

const BELITTLING = /\b(clearly|obviously|trivially|trivial|simply|it is easy to see|of course|just note)\b/i;
/** Every mix of the values a question can take. */
const mixes = (vary: Record<string, readonly number[]>) => Object.entries(vary).reduce<Values[]>((all, [name, list]) => all.flatMap((v) => list.map((x) => ({ ...v, [name]: x }))), [{}]);

function sound(text: string, where: string) {
  expect.soft(text, where).not.toMatch(/NaN|undefined|Infinity|\[object|\bnull\b(?! hypothes)/);
  expect.soft(text, where).not.toMatch(BELITTLING);
  expect(text, `${where}: a tab or form feed is a backslash that got lost`).not.toMatch(/[\t\f\v\b]/);
  expect.soft(text, `${where}: two signs in a row`).not.toMatch(/(\+ ?-|- ?-|− ?-)\d/);
  const pieces = text.split(/\$\$?/);
  expect(pieces.length % 2, `${where}: dollar signs come in pairs: ${text}`).toBe(1);
  pieces.forEach((tex, i) => {
    if (i % 2) expect(texHtml(tex), `${where}: ${tex}`).not.toContain("katex-error");
    else expect(tex, `${where}: a formula outside dollar signs`).not.toMatch(/\\[a-z]|\^|_\{/);
  });
}

describe("the marker", () => {
  it("reads numbers, powers, roots and functions", () => {
    for (const [text, x] of [["1/3", 1 / 3], ["2^3^2", 512], ["-2^2", -4], ["35%", 0.35], ["sqrt(2)/2", Math.SQRT1_2], ["e^-1", Math.exp(-1)], ["C(5,2)", 10], ["5!", 120], ["Phi(0)", 0.5], ["2pi", 2 * Math.PI]] as const) expect(evaluate(text, {}), text).toBeCloseTo(x, 9);
  });
  it("accepts another form of a right formula and turns a wrong one down", () => {
    const is = { kind: "formula", is: "(1-p)^2", in: { p: [0.1, 0.9] } } satisfies Answer;
    expect(check("1 - 2p + p^2", is).verdict).toBe("right");
    expect(check("1 - p^2", is).verdict).toBe("wrong");
    expect(check("1 - * p", is).verdict).toBe("unreadable");
  });
  it("reads a pasted sheet", () => {
    const { found } = readSheet("1a) 0.25\n1b: 3/4\n2. 7\n3b1: -5/47\nb2) 12", ["1a", "1b", "2", "3b1", "3b2"]);
    expect(found).toEqual({ "1a": "0.25", "1b": "3/4", "2": "7", "3b1": "-5/47", "3b2": "12" });
  });
});

describe.each(DRILL_FILES.map((_, i) => i))("practice questions of module %i", (module) => {
  it("every lesson has its own, and every mix of numbers works", async () => {
    const drills = await loadModule(module);
    expect(Object.keys(drills).sort()).toEqual(LESSONS.filter((l) => l.module === module).map((l) => l.id).sort());
    for (const [lesson, list] of Object.entries(drills)) {
      expect(list.length, lesson).toBeGreaterThanOrEqual(3);
      expect(new Set(list.map((q) => q.title)).size).toBe(list.length);
      for (const q of list) {
        const all = mixes(q.vary), asked = new Set<string>();
        for (const v of all) {
          const where = `${lesson} ${q.title} ${JSON.stringify(v)}`, a = q.answer(v);
          expect(Number.isFinite(a), where).toBe(true);
          const shown = show(a, q.digits);
          sound(q.ask(v), where);
          sound(q.why(v, shown), where);
          expect.soft(check(shown, { kind: "value", is: String(a), tol: q.tol ?? 0.01, unit: q.unit }).verdict, `${where}: the rounded answer ${shown} of ${a}`).toBe("right");
          asked.add(q.ask(v));
        }
        expect.soft(asked.size, `${lesson} ${q.title}: new numbers give a new question`).toBe(all.length);
      }
    }
  });
});

/** The points the originals give, without the 5 for a sheet of notes in 18.05. The problem set of 15.450 has none of its own. */
const POINTS: Record<string, number> = { "mit-18-06-quiz-1": 100, "mit-18-06-final": 100, "mit-18-05-exam-1": 95, "mit-18-05-exam-2": 95, "mit-18-05-final": 306, "mit-18-600-midterm-1": 100, "mit-18-600-midterm-2": 100, "mit-18-600-final": 100, "mit-6-041-final": 100, "mit-15-401-midterm": 120, "mit-15-401-final": 250, "mit-15-070j-midterm": 80, "mit-15-450-problems": 160 };

describe.each(ALL_PAPERS.map((p) => [p.slug, p] as const))("the paper %s", (slug, paper) => {
  it("is complete, and its own answers pass", () => {
    expect(PAPERS.filter((p) => p.slug === slug)).toHaveLength(1);
    sound(`${paper.about} ${paper.note ?? ""}`, slug);
    expect(paper.questions.reduce((s, q) => s + q.points, 0)).toBe(POINTS[slug]);
    expect(new Set(paper.questions.map((q) => q.title)).size).toBe(paper.questions.length);
    const ids = paper.questions.flatMap((q, i) => q.parts.map((p) => `${i + 1}${p.id}`));
    expect(new Set(ids).size).toBe(ids.length);
    expect(readSheet(ids.map((id) => `${id}: 7`).join("\n"), ids)).toEqual({ found: Object.fromEntries(ids.map((id) => [id, "7"])), missed: [] });
    for (const q of paper.questions) {
      if (q.given) sound(q.given, `${slug} ${q.title}`);
      expect(q.lessons.length, q.title).toBeGreaterThan(0);
      for (const l of q.lessons) expect(LESSONS.some((x) => x.id === l), `${q.title}: lesson ${l}`).toBe(true);
      for (const p of q.parts) {
        const where = `${slug} ${q.title} (${p.id})`, a = p.answer;
        for (const text of [p.ask, p.solution, p.hint ?? "", ...(a.kind === "choice" ? a.options : a.kind === "own" ? a.marks : [])]) sound(text, where);
        if (a.kind === "choice") {
          expect(a.options[a.is], where).toBeTruthy();
          expect(new Set(a.options).size, where).toBe(a.options.length);
        } else if (a.kind !== "own") expect.soft(check(a.is, a).verdict, where).toBe("right");
        if (a.kind === "value") expect.soft(Number.isFinite(evaluate(a.is)), where).toBe(true);
      }
    }
  });
});
