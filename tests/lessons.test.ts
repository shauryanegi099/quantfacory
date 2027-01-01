/** What every written lesson must satisfy. `npm run lesson -- 0.1` runs these for one lesson. */
import { readFileSync } from "node:fs";
import path from "node:path";
import { compile } from "@mdx-js/mdx";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { describe, expect, it } from "vitest";
import { texHtml } from "@/components/lesson/Rich";
import { LESSONS } from "@/content/curriculum";
import { SCENE_FILES } from "@/content/generated/scene-files";
import { GLOSSARY } from "@/content/glossary";
import { SCENES } from "@/content/scenes";
import type { Ink, Painter } from "@/lib/engine/draw";
import type { AnyScene, Params } from "@/lib/engine/scene";
import { LESSON_PARTS, MODEL_STEPS, type Fact, type LessonMeta } from "@/lib/lesson-types";
import { LESSONS_TO_CHECK } from "./only";
import { ownTime } from "./own-time";

const root = path.resolve(import.meta.dirname, "..");
const mathsIn = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
const unique = (list: string[]) => expect(list).toEqual([...new Set(list)]);
const BELITTLING = /\b(clearly|obviously|trivially|trivial|simply|it is easy to see|of course|just note)\b/i;

/** The five functions the author writes. No lesson may hold Python that gives one away. */
const PROTECTED: [RegExp, string][] = [
  [/\bd_?[12]\b\s*[=,]/, "the closed Black-Scholes or Black-76 formula (d1, d2)"],
  [/def\s+\w*(black|bs_|b76|merton|gap_shift|implied|iv_|newey|hac)\w*/i, "a function the author writes"],
  [/\b(newey|bartlett)\b/i, "the Newey-West calculation"],
  [/(brentq|newton|bisect|root_scalar|fsolve)\([^)]*(vol|sigma)/i, "an implied volatility solver"],
  [/arg_?min\([^\n]*(quote|price|premium|market)|(minimize|minimize_scalar|least_squares|curve_fit)\([^\n]*(vol|sigma|quote|premium)/i, "a search for the volatility that matches an option price"],
];

const COMPONENTS = new Set([...LESSON_PARTS, "Statement", "Derivation", "Step", "Why", "Compare", "Without", "With", "ModelStep", "Assumption", "Problem", "Hint", "Solution", "Aside", "CodeBlock", "DownloadNotebook", "Drills", "EquationCode", "FinishLesson", "HistoryDial", "InYourPapers", "Look", "MissDial", "Notebook", "PriceDial", "Program", "PythonCell", "Quiz", "SaveModel", "SceneBySlug", "Term", "UploadPrices"]);

describe.each(LESSONS_TO_CHECK)("lesson %s", (id, data) => {
  const folder = path.join(root, "content/lessons", id.replace(".", "-"));
  const mdx = readFileSync(path.join(folder, "lesson.mdx"), "utf8");
  const prose = mdx.replace(/<EquationCode[\s\S]*?\/>/g, "");
  const load = async () => ({ facts: ((await import(`../content/lessons/${id.replace(".", "-")}/facts.ts`)) as { facts: Fact[] }).facts, meta: ((await import(`../content/lessons/${id.replace(".", "-")}/meta.ts`)) as { meta: LessonMeta }).meta });

  it("has all twelve parts, in order", () => {
    expect([...mdx.matchAll(/^<([A-Z]\w+)/gm)].map((m) => m[1]).filter((n) => (LESSON_PARTS as readonly string[]).includes(n))).toEqual([...LESSON_PARTS]);
  });
  it("has all eight model steps, in order", () => {
    expect([...mdx.matchAll(/<ModelStep step="(\w+)"/g)].map((m) => m[1])).toEqual([...MODEL_STEPS]);
    expect(mdx, "a formula linked to its code").toContain("<EquationCode");
    expect(mdx.match(/<Assumption /g)?.length ?? 0, "assumptions").toBeGreaterThanOrEqual(3);
    for (const [tag] of mdx.matchAll(/<Assumption\b[^>]*>/g)) expect(tag, "a verdict the site knows").toMatch(/verdict="(reasonable|doubtful|false)"/);
  });
  it("compares the analysis without the idea and with it, and shows a derivation or steps", () => {
    for (const tag of ["<Compare ", "<Without>", "<With>", "<Statement ", "<Derivation>", "<Why>"]) expect(mdx).toContain(tag);
  });
  it("the text compiles, with formulas that render and components that exist", async () => {
    await compile(mdx, { remarkPlugins: [remarkMath, remarkGfm], rehypePlugins: [[rehypeKatex, { strict: true, throwOnError: true }]] });
    for (const [, name] of prose.matchAll(/<([A-Z]\w+)/g)) expect(COMPONENTS, `<${name}>`).toContain(name);
    // A formula linked to its code: every named piece has a label and a line that computes it.
    const link = /<EquationCode[\s\S]*?\n\/>/.exec(mdx)?.[0] ?? "";
    const pieces = [...link.matchAll(/\\htmlData\{term=(\w+)\}/g)].map((m) => m[1]);
    expect(link, "tex of EquationCode is a list of formulas, also for one").toMatch(/tex=\{\s*\[/);
    expect(pieces.length).toBeGreaterThanOrEqual(2);
    for (const piece of pieces) {
      expect(link, `label for ${piece}`).toMatch(new RegExp(`id: ['"]${piece}['"]`));
      expect(link, `line of code for ${piece}`).toMatch(new RegExp(`term: ['"]${piece}['"]`));
    }
    for (const [, raw] of link.matchAll(/String\.raw`([^`]*)`/g)) {
      const plain = raw.replace(/\\htmlData\{term=\w+\}/g, "");
      expect(() => texHtml(plain, true), raw).not.toThrow();
    }
  });
  it("points only to words, lessons and tools that exist", () => {
    const words = new Set(GLOSSARY.map((g) => g.id));
    for (const [, t] of mdx.matchAll(/<Term id="([^"]+)"/g)) expect(words, `<Term id="${t}">`).toContain(t);
    for (const [, slug] of mdx.matchAll(/\(\/lesson\/([\d-]+)\/\)/g)) expect(LESSONS.map((l) => l.id)).toContain(slug.replace("-", "."));
    const scenes = [...mdx.matchAll(/<SceneBySlug slug="([^"]+)"/g)].map((m) => m[1]);
    for (const s of scenes) expect(SCENES.map((x) => x.slug), s).toContain(s);
    const cells = [...mdx.matchAll(/<PythonCell[^>]*cell=\{cells\.(\w+)\}/g)].map((m) => m[1]);
    expect(cells.sort(), "every cell is shown once").toEqual(Object.keys(data.cells).sort());
    const tools = new Set([...scenes, ...Object.values(data.cells).map((c) => c.id), "formula-and-code", "notebook", "history", "miss", "desks"]);
    for (const [, tool] of mdx.matchAll(/<Look at="([^"]+)"/g)) expect(tools, `<Look at="${tool}">`).toContain(tool);
    expect(mdx).toContain(`<FinishLesson id="${id}"`);
    expect(mdx).toContain(`<Quiz lesson="${id}"`);
    expect(mdx).toContain(`<SaveModel id="${id}"`);
    expect(mdx).toContain(`<Notebook lesson="${id}"`);
    expect(mdx).toContain(`<Drills lesson="${id}"`);
    for (const c of Object.values(data.cells)) expect(c.id).toMatch(new RegExp(`^${id.replace(".", "\\.")}/`));
    for (const c of data.cards) expect(c.id).toMatch(new RegExp(`^${id.replace(".", "\\.")}/`));
  });
  it("has 4 to 8 quiz questions, each with one right answer and a reason for every option", () => {
    expect(data.quiz.length).toBeGreaterThanOrEqual(4);
    expect(data.quiz.length).toBeLessThanOrEqual(8);
    const places = new Set<number>();
    for (const q of data.quiz) {
      expect(q.options.filter((o) => o.correct), q.question).toHaveLength(1);
      expect(q.options.length, q.question).toBeGreaterThanOrEqual(3);
      places.add(q.options.findIndex((o) => o.correct));
      for (const o of q.options) expect(o.why.length, `${q.question} / ${o.text}`).toBeGreaterThan(20);
      unique(q.options.map((o) => o.text));
    }
    expect(places.size, "the right answer should not always stand in the same place").toBeGreaterThan(1);
  });
  it("has practice at every level, each with a hint and a solution, and one that needs code", () => {
    const problems = mdx.split("<Problem ").slice(1);
    for (const level of ["Easy", "Medium", "Hard", "Interview"]) expect(mdx).toContain(`<Problem level="${level}"`);
    for (const p of problems) for (const tag of ["<Hint>", "<Solution>"]) expect(p, p.slice(0, 60)).toContain(tag);
    expect(Object.values(data.cells).filter((c) => c.check && c.solution).length).toBeGreaterThanOrEqual(1);
    for (const c of Object.values(data.cells)) expect(c.check ?? "", `${c.id}: close(...) alone tests nothing. Write expect(close(...), "what is wrong")`).not.toMatch(/^\s*(close|np\.allclose|np\.isclose|abs)\(/m);
    for (const c of Object.values(data.cells)) if (c.check) expect(c.code, `${c.id} starts empty`).toContain("raise NotImplementedError");
  });
  it("has no upright bar inside maths in a table, which would end the cell", () => {
    for (const row of mdx.split("\n").filter((l) => l.trimStart().startsWith("|")))
      for (const [maths] of row.matchAll(/\$[^$]+\$/g)) expect(maths.replace(/\\\|/g, ""), `write \\mid or \\lvert in: ${row.trim()}`).not.toContain("|");
  });
  it("has review cards and a model card, and their formulas render", async () => {
    expect(data.cards.length).toBeGreaterThanOrEqual(4);
    for (const c of data.cards) expect(c.id.startsWith(`${id}/`), `${c.id} must begin with ${id}/`).toBe(true);
    const { meta } = await load();
    const text = [...data.quiz.flatMap((q) => [q.question, ...q.options.flatMap((o) => [o.text, o.why])]), ...data.cards.flatMap((c) => [c.front, c.back]), data.model.title, data.model.decision, data.model.assumptions, data.model.check, data.model.matters, data.model.trust, data.model.doubt];
    for (const s of text) expect((s.match(/\$/g) ?? []).length % 2, `an open $ in: ${s}`).toBe(0);
    for (const t of text.flatMap(mathsIn)) expect(() => texHtml(t), t).not.toThrow();
    expect(() => texHtml(data.model.equation, true)).not.toThrow();
    for (const f of meta.formulas) expect(() => texHtml(f.tex, true), f.name).not.toThrow();
    unique(data.cards.map((c) => c.id));
  });
  it("uses no word that belittles the reader", () => {
    const all = [mdx, ...data.quiz.flatMap((q) => q.options.map((o) => o.why)), ...data.cards.map((c) => c.back)];
    for (const t of all) expect(BELITTLING.exec(t)?.[0]).toBeUndefined();
  });
  it("keeps Python short enough for the screen, and calls made-up market data synthetic", () => {
    for (const cell of Object.values(data.cells)) {
      expect(`${cell.code}\n${cell.solution ?? ""}`.split("\n").filter((l) => l.length > 82), `${cell.id}: lines of more than 82 characters`).toEqual([]);
      if (/random|rng/.test(cell.code) && /default_rng\(\s*\)|np\.random\.(seed|normal|rand)\b/.test(cell.code)) throw new Error(`${cell.id}: every random example needs default_rng with a seed`);
    }
    if (/<ModelStep step="fit">/.test(mdx) && !/synthetic/i.test(mdx + JSON.stringify(data.cells))) throw new Error("the data in the fit step must be called synthetic");
  });
  it("gives away none of the five functions the author writes", () => {
    const python = [...Object.values(data.cells).flatMap((c) => [c.code, c.solution ?? ""]), ...[...mdx.matchAll(/code: '([^']*)'/g)].map((m) => m[1]), ...[...mdx.matchAll(/```python([\s\S]*?)```/g)].map((m) => m[1])];
    for (const text of python) for (const [pattern, what] of PROTECTED) expect(pattern.exec(text)?.[0], `This Python looks like ${what}`).toBeUndefined();
  });
  it("every number listed in facts.ts is what the lesson says", async () => {
    const { facts } = await load();
    expect(facts.length).toBeGreaterThanOrEqual(6);
    for (const [what, computed, said, tolerance] of facts) expect(Math.abs(computed - said), `${what}: computed ${computed}, the lesson says ${said}`).toBeLessThanOrEqual(tolerance);
  });

  const mine = SCENES.filter((s) => s.lesson === id && s.slug in SCENE_FILES);
  it.skipIf(!mine.length).each(mine)("animation $slug: every number is finite, at every setting", async ({ slug, title }) => {
    const spec = (await SCENE_FILES[slug]()).scenes[slug];
    expect(spec, `scenes.ts has no "${slug}"`).toBeDefined();
    expect(spec.title).toBe(title);
    expect(spec.steps.length).toBeGreaterThanOrEqual(3);
    expect(spec.steps.length).toBeLessThanOrEqual(5);
    expect(spec.description.length).toBeGreaterThan(80);
    for (const s of spec.steps)
      for (const words of [s.caption, s.guess?.question, s.guess?.why, s.predict?.question, s.predict?.reveal]) {
        if (!words) continue;
        expect((words.match(/\$/g) ?? []).length % 2, `an open $ in: ${words}`).toBe(0);
        for (const t of mathsIn(words)) expect(() => texHtml(t), t).not.toThrow();
      }
    for (const o of spec.steps.flatMap((s) => s.predict?.options ?? [])) expect(o, "options are plain text").not.toMatch(/\$|\*\*/);
    expect(spec.steps.slice(1).filter((s) => s.guess), "only the first step can ask for a guess").toEqual([]);
    const guess = spec.steps[0].guess;
    if (guess) {
      const { facts } = await load();
      expect(guess.truth).toBeGreaterThanOrEqual(guess.min);
      expect(guess.truth).toBeLessThanOrEqual(guess.max);
      const fact = facts.find(([what]) => what === `guess: ${slug}`);
      expect(fact?.[2], `facts.ts needs "guess: ${slug}", computed on its own`).toBe(guess.truth);
    } else expect(spec.steps.some((s) => s.predict), "ask the reader to predict something").toBe(true);

    const settings: Params[] = [spec.initial, ...spec.steps.map((s) => ({ ...spec.initial, ...s.params }) as Params)];
    for (const c of spec.controls) {
      if ("slider" in c) {
        expect(spec.initial[c.slider], c.label).toBeGreaterThanOrEqual(c.min);
        expect(spec.initial[c.slider], c.label).toBeLessThanOrEqual(c.max);
        settings.push({ ...spec.initial, [c.slider]: c.min }, { ...spec.initial, [c.slider]: c.max });
      } else if ("choice" in c) settings.push(...c.options.map((o) => ({ ...spec.initial, [c.choice]: o.value })));
      else if ("toggle" in c) settings.push({ ...spec.initial, [c.toggle]: !spec.initial[c.toggle] });
    }
    for (const p of settings) for (const w of [330, 860]) drawAll(spec, p, w);
  });
});

const INK: Ink = { sheet: "#ffffff", ink: "#111111", ink2: "#444444", ink3: "#777777", line: "#dddddd", wash: "#eeeeee", drift: "#2370cd", random: "#d9541a", theory: "#00907c", font: "sans-serif" };

/** Draws one setting on a pretend canvas and fails on any number that is not finite. */
function drawAll(spec: AnyScene, params: Params, w: number) {
  const where = JSON.stringify(params);
  const timed = () => {
    const start = ownTime();
    return { world: spec.world(params), took: ownTime() - start };
  };
  const { world, took } = timed();
  // The computer may have been busy with something else, so a slow result gets two more tries.
  if (took >= 400) expect(Math.min(timed().took, timed().took), `the calculation is too slow at ${where}`).toBeLessThan(400);
  for (const t of [0, 0.37, 0.5, 1]) {
    for (const r of spec.readouts(world, params, t)) expect(`${r.value} ${r.theory ?? ""}`, `${r.label}, t = ${t}, ${where}`).not.toMatch(/NaN|Infinity|undefined|(^|\s)–/);
    expect(spec.time.text(t, world, params)).not.toMatch(/NaN|Infinity|undefined/);
    for (const panel of spec.panels(world, params)) {
      let marks = 0;
      const ctx = new Proxy({} as Record<string, unknown>, {
        get: (own, name: string) =>
          name in own
            ? own[name]
            : (...args: unknown[]) => {
                if (/^(fill|stroke|fillRect|fillText|strokeText|drawImage)$/.test(name)) marks++;
                for (const a of args) {
                  if (typeof a === "number" && !Number.isFinite(a)) throw new Error(`${panel.id}: ${name}(${args.join(", ")}) at t = ${t}, ${where}`);
                  if (typeof a === "string" && /NaN|Infinity|undefined/.test(a)) throw new Error(`${panel.id} writes "${a}" at t = ${t}, ${where}`);
                }
                if (name === "measureText") return { width: 7 * String(args[0]).length };
                if (/^create\w+Gradient$/.test(name)) return { addColorStop: () => {} };
              },
      }) as unknown as CanvasRenderingContext2D;
      const painter: Painter = { ctx, w, h: panel.height, ink: INK, layer: (_, paint) => paint(ctx) };
      panel.draw(painter, t);
      expect(marks, `${panel.id} is empty`).toBeGreaterThan(3);
    }
  }
}
