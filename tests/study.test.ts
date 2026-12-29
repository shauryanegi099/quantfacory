import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LESSONS, type Lesson } from "@/content/curriculum";
import { papersFor } from "@/content/research";
import { find } from "@/lib/finder";
import { plan, remaining } from "@/lib/plan";
import { completes, lessonAfter, nextLesson, ROUTES } from "@/lib/route";
import { mixedPaper, modulePaper, professorPaper } from "@/lib/exam";
import { countBefore, failingAverages, honesty, insuranceYear, itoTerms, ITO_FUNCTIONS, stockPaths } from "@/lib/engine/sims";
import { binomialPmf, missChance } from "@/lib/quant/binomial";
import { blackScholes } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";
import { fromSlider, judge, toSlider, type Guess } from "@/lib/guess";
import { addTime, dayKey, lastWeek, streak } from "@/lib/streak";

const now = new Date(2026, 2, 2, 21, 30); // 2 March, so the week crosses a month end
const day = (seconds: number, goal = 20) => ({ seconds, goal });

describe("streaks", () => {
  it("counts days in a row that met their goal", () => {
    const days = { "2026-02-27": day(1200), "2026-02-28": day(1300), "2026-03-01": day(1200) };
    expect(streak(days, now)).toBe(3);
    expect(streak({ ...days, "2026-03-02": day(600) }, now)).toBe(3); // today is not over yet
    expect(streak({ ...days, "2026-03-02": day(1200) }, now)).toBe(4);
    expect(streak({ ...days, "2026-03-01": day(1199) }, now)).toBe(0); // yesterday fell short
    expect(streak({}, now)).toBe(0);
  });
  it("adds time to today and keeps each day's own goal", () => {
    const one = addTime({}, now, 15, 20);
    const two = addTime(one, now, 15, 40);
    expect(two[dayKey(now)]).toEqual({ seconds: 30, goal: 40 });
    expect(one[dayKey(now)].seconds).toBe(15);
  });
  it("shows seven days, today last", () => {
    const week = lastWeek({ "2026-02-24": day(600) }, now);
    expect(week.map((d) => d.key)).toEqual(["2026-02-24", "2026-02-25", "2026-02-26", "2026-02-27", "2026-02-28", "2026-03-01", "2026-03-02"]);
    expect(week[0].share).toBe(0.5);
    expect(week[6].today).toBe(true);
  });
});

describe("guesses", () => {
  it("says how far off a guess was", () => {
    expect(judge(40, 40)).toBe("Exactly right.");
    expect(judge(42, 40)).toMatch(/Almost/);
    expect(judge(55, 40)).toMatch(/little high/);
    expect(judge(20, 40)).toMatch(/right size, but low/);
    expect(judge(500, 40)).toBe("Too high, by a factor of 13.");
    expect(judge(0, 40)).toBe("Too low.");
    expect(judge(5, -5)).toBe("The other direction.");
    expect(judge(-5, 5)).toBe("The other direction.");
    expect(judge(-20, -5)).toBe("Too low, by a factor of 4.");
    expect(judge(3, 0)).toBe("Too high.");
    // The naive answer earns no praise, however close it is.
    expect(judge(512, 704, 512)).toBe("Too low, by 27%.");
    expect(judge(106, 112, 106)).toBe("Too low, by 5%.");
    expect(judge(690, 704, 512)).toMatch(/Almost/);
    expect(judge(111, 112, 106)).toMatch(/Almost/);
    expect(judge(620, 704, 512)).toMatch(/little low/);
    expect(judge(40, 40, 40)).toBe("Exactly right.");
    expect(judge(40, 25, 40)).toBe("Too high, by 60%.");
    expect(judge(14, 25, 60)).toMatch(/right size, but low/);
    // Percentages are compared in points, whether the number behind them is 60 or 0.6.
    expect(judge(60, 87.5, 50, (v) => `${v}%`)).toBe("Too low, by 27.5 percentage points.");
    expect(judge(0.6, 0.875, 0.5, (v) => `${100 * v}%`)).toBe("Too low, by 27.5 percentage points.");
    expect(judge(-4, -3, -4, (v) => `−${Math.abs(v)}%`)).toBe("Too low, by 1 percentage point.");
    expect(judge(512, 704, 512, (v) => `${v} m`)).toBe("Too low, by 27%.");
  });
  it("the slider and the value agree", () => {
    const g: Guess = { question: "", min: 1, max: 5000, log: true, start: 100, truth: 40, format: String, why: "" };
    for (const f of [0, 0.3, 0.77, 1]) expect(Math.abs(toSlider(g, fromSlider(g, f)) - f)).toBeLessThan(0.02);
    expect(fromSlider({ ...g, log: false, min: 0, max: 50, step: 0.5 }, 0.21)).toBe(10.5);
  });
});

describe("the answers to the guesses", () => {
  const near = (got: number, said: number, tolerance: number) => expect(Math.abs(got - said)).toBeLessThanOrEqual(tolerance);
  const distance = (n: number) => binomialPmf(n, 0.5).reduce((s, p, k) => s + p * Math.abs(k - n / 2), 0);
  it("heads away from 5,000 after 10,000 flips", () => near(distance(10_000), 40, 0.5));
  it("steps from the start after 100 flips", () => near(2 * distance(100), 8, 0.1));
  it("years out of 100 with exactly five crashes", () => near(100 * binomialPmf(100, 0.05)[5], 18, 0.1));
  it("insurers of 40 more than 500 away after 100 policies", () => near(40 * missChance(100, 0.05, 40_000, 501), 20, 0.5));
  it("the call, at 20% and 40% volatility", () => {
    const c = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };
    near(blackScholes(c), 10.45, 0.005);
    near(blackScholes({ ...c, sigma: 0.4 }), 18.02, 0.005);
  });
  it("the second-order pieces on the path shown", () => near(itoTerms(ITO_FUNCTIONS[0], 32, 1, 12).second[32], 0.92, 0.005));
});

describe("the new animations against theory", () => {
  it("binomial chances add to one and have the right mean and variance", () => {
    for (const [n, p] of [[10, 0.05], [10_000, 0.05], [100_000, 0.5]]) {
      const pmf = binomialPmf(n, p);
      const mean = pmf.reduce((s, v, k) => s + v * k, 0);
      expect(pmf.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 10);
      expect(mean / (n * p)).toBeCloseTo(1, 8);
      expect(pmf.reduce((s, v, k) => s + v * (k - mean) ** 2, 0) / (n * p * (1 - p))).toBeCloseTo(1, 6);
    }
  });
  it("Chebyshev's cap always holds", () => {
    for (const n of [10, 100, 1000, 100_000]) for (const eps of [100, 500, 2000]) expect(missChance(n, 0.05, 40_000, eps)).toBeLessThanOrEqual(Math.min(1, 76_000_000 / (n * eps ** 2)) + 1e-12);
  });
  it("crashes come at the right rate, evenly through the year", () => {
    const { times, when } = insuranceYear(200_000, 0.05, 1);
    expect(Math.abs(times.length - 10_000)).toBeLessThan(4 * Math.sqrt(9500));
    expect(countBefore(times, 0.5) / times.length).toBeCloseTo(0.5, 1);
    expect(countBefore(times, 1)).toBe(when.filter((t) => t <= 1).length);
  });
  it("stock paths average to the forward, and their payoffs to the exact price", () => {
    const paths = 40_000;
    const steps = 4;
    const s = stockPaths({ S: 100, r: 0.05, sigma: 0.2, T: 1, paths, steps, seed: 3 });
    let [stock, call] = [0, 0];
    for (let p = 0; p < paths; p++) {
      const end = s[p * (steps + 1) + steps];
      stock += end / paths;
      call += (Math.exp(-0.05) * Math.max(end - 100, 0)) / paths;
    }
    expect(Math.abs(stock - 105.127)).toBeLessThan((4 * 21.2) / Math.sqrt(paths));
    expect(Math.abs(call - 10.4506)).toBeLessThan((4 * 14.72) / Math.sqrt(paths));
  });
  it("each failure fails as its caption says", () => {
    const end = (kind: "heavy" | "shared" | "change") => {
      const f = failingAverages(kind, 300, 5000, 9);
      return honesty(f, f.sizes.length - 1);
    };
    expect(end("heavy")).toBeLessThan(0.92); // misses too often
    expect(end("shared")).toBeLessThan(0.2); // almost every line is sure of a wrong value
    expect(end("change")).toBeLessThan(0.01);
    // Before the world changes, the same ranges are honest. 300 runs give 95% ± 5 points at worst.
    const before = failingAverages("change", 300, 5000, 9);
    expect(honesty(before, before.sizes.findIndex((m) => m === 2500))).toBeGreaterThan(0.9);
    const cauchy = failingAverages("none", 300, 5000, 9);
    const m = cauchy.sizes.length;
    const spread = (at: number) => { const v = Array.from({ length: 300 }, (_, r) => cauchy.means[r * m + at]).sort((a, b) => a - b); return v[225] - v[75]; };
    expect(spread(m - 1)).toBeGreaterThan(1.4); // no narrower than one draw, whose middle half is 2 wide
  });
});

describe("exam papers", () => {
  it("mix both kinds, never repeat, and have the length asked for", () => {
    for (let seed = 0; seed < 40; seed++) {
      const paper = mixedPaper(["a", "b", "c", "d", "e"], ["1", "2", "3", "4", "5", "6", "7"], 8, createRng(seed));
      expect(new Set(paper).size).toBe(8);
      expect(paper.filter((q) => /[a-e]/.test(q))).toHaveLength(4);
      expect(mixedPaper(["a"], ["1", "2", "3", "4", "5"], 5, createRng(seed))).toHaveLength(5);
      expect(mixedPaper(["a", "b", "c", "d"], ["1"], 5, createRng(seed))).toHaveLength(5);
    }
  });
  it("the professor asks about this stage first, then earlier ones, and never later ones", () => {
    const stages = [{ questions: ["1a", "1b", "1c"] }, { questions: ["2a", "2b", "2c"] }, { questions: ["3a"] }];
    const paper = professorPaper(stages, 1, createRng(1));
    expect(paper).toHaveLength(5);
    expect(paper.slice(0, 3).toSorted()).toEqual(["2a", "2b", "2c"]);
    expect(paper).not.toContain("3a");
    expect(professorPaper(stages, 0, createRng(1))).toHaveLength(3);
  });
});

describe("colours", () => {
  const css = readFileSync("app/globals.css", "utf8");
  const theme = (head: string) => Object.fromEntries([...css.slice(css.indexOf(head), css.indexOf("}", css.indexOf(head))).matchAll(/--([\w-]+): (#\w{6})/g)].map((m) => [m[1], m[2]]));
  const light = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [light(a), light(b)].toSorted((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  it.each([":root {", '[data-theme="dark"] {'])("text and marks can be read in %s", (head) => {
    const c = theme(head);
    for (const back of ["page", "sheet", "screen", "wash"]) {
      for (const text of ["ink", "ink-2", "link", "good", "bad"]) expect(contrast(c[text], c[back]), `${text} on ${back}`).toBeGreaterThanOrEqual(4.5);
      for (const mark of ["drift", "random", "theory"]) expect(contrast(c[mark], c[back]), `${mark} on ${back}`).toBeGreaterThanOrEqual(3);
    }
    for (const back of ["page", "sheet", "screen"]) expect(contrast(c["ink-3"], c[back]), `ink-3 on ${back}`).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c["link-ink"], c.link)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("the route", () => {
  const none = { done: {}, place: {}, last: undefined };
  it("offers what the papers need first, and skips what is done or not written", () => {
    const first = nextLesson({ ...none, route: "papers" });
    expect(first && papersFor(first.id).length).toBeGreaterThan(0);
    expect(first?.status).not.toBe("planned");
    expect(nextLesson({ ...none, route: "papers", done: { [first!.id]: "x" } })?.id).not.toBe(first?.id);
  });
  it("goes back to a lesson that was started", () => {
    expect(nextLesson({ ...none, route: "course", last: "2.13", place: { "2.13": { part: "maths", title: "x", share: 0.3 } } })?.id).toBe("2.13");
  });
  it("never offers the lesson just finished", () => {
    for (const route of Object.keys(ROUTES) as (keyof typeof ROUTES)[]) for (const l of LESSONS.filter((x) => x.status !== "planned")) expect(lessonAfter({ ...none, route }, l.id)?.id).not.toBe(l.id);
  });
  it("visits every lesson once on every route, and never before what it builds on", () => {
    for (const { lessons } of Object.values(ROUTES)) {
      expect(new Set(lessons.map((l) => l.id)).size).toBe(LESSONS.length);
      lessons.forEach((l, i) => l.prereqs.forEach((p) => expect(lessons.findIndex((x) => x.id === p), `${p} before ${l.id}`).toBeLessThan(i)));
    }
  });
});

describe("the end of a lesson", () => {
  const doors = [{ slug: "a", title: "A", needs: ["2.1", "2.2"] }, { slug: "b", title: "B", needs: ["3.1"] }];
  it("names a project once everything behind it is finished, and only there", () => {
    expect(completes({ "2.1": "x" }, "2.1", doors).projects).toEqual([]);
    expect(completes({ "2.1": "x", "2.2": "x" }, "2.1", doors).projects.map((p) => p.slug)).toEqual(["a"]);
    expect(completes({ "2.1": "x", "2.2": "x", "2.3": "x" }, "2.3", doors).projects).toEqual([]);
  });
  it("offers the module exam after the last lesson of the module", () => {
    const all = Object.fromEntries(LESSONS.filter((l) => l.module === 2).map((l) => [l.id, "x"]));
    expect(completes(all, "2.5", []).module?.id).toBe(2);
    expect(completes({ ...all, "2.7": undefined as unknown as string }, "2.5", []).module).toBeUndefined();
  });
});

describe("the module exam", () => {
  const lessons = Array.from({ length: 7 }, (_, l) => ({ picks: [0, 1, 2, 3].map((i) => `${l}p${i}`), recalls: [0, 1, 2, 3].map((i) => `${l}r${i}`) }));
  it("asks about every lesson before it asks about one twice, with both kinds of question", () => {
    for (let seed = 1; seed < 30; seed++) {
      const paper = modulePaper(lessons, 10, createRng(seed));
      expect(paper).toHaveLength(10);
      expect(new Set(paper).size).toBe(10);
      expect(new Set(paper.map((q) => q[0])).size).toBe(7);
      const picks = paper.filter((q) => q[1] === "p").length;
      expect(picks).toBeGreaterThanOrEqual(4);
      expect(picks).toBeLessThanOrEqual(6);
    }
  });
  it("takes what there is from a small module", () => {
    expect(modulePaper(lessons.slice(0, 1), 10, createRng(1))).toHaveLength(8);
    expect(modulePaper([], 10, createRng(1))).toEqual([]);
  });
});

describe("the dated plan", () => {
  const start = new Date(2026, 2, 28, 22);
  const lessons = [{ minutes: 60 }, { minutes: 20 }, { minutes: 41 }] as Lesson[];
  it("gives each lesson the day on which its minutes are used up", () => {
    const days = (perDay: number, week: number) => plan(lessons, perDay, week, start).map((d) => dayKey(d.on));
    expect(days(20, 7)).toEqual(["2026-03-30", "2026-03-31", "2026-04-03"]); // 60 minutes are three days, today included
    expect(days(200, 7)).toEqual(["2026-03-28", "2026-03-28", "2026-03-28"]);
    expect(days(20, 3.5)).toEqual(["2026-04-02", "2026-04-04", "2026-04-09"]);
  });
  it("starts again from today, so that a missed week moves the dates and nothing else", () => {
    const later = new Date(2026, 3, 4, 9);
    const shift = plan(lessons, 20, 7, later).map((d, i) => d.on.getTime() - plan(lessons, 20, 7, start)[i].on.getTime());
    for (const s of shift) expect(Math.round(s / 86_400_000)).toBe(7);
  });
  it("counts only what is left, and the share of a lesson that is not read yet", () => {
    const left = remaining({ done: { "0.1": "x" }, place: { "0.2": { part: "maths", title: "x", share: 0.5 } }, route: "course", last: undefined });
    expect(left[0].id).toBe("0.2");
    expect(left[0].minutes).toBeCloseTo(LESSONS[1].minutes / 2, 10);
    expect(left).toHaveLength(LESSONS.length - 1);
  });
});

describe("search", () => {
  it("finds lessons by number, by word and without accents, best match first", () => {
    expect(find("2.13")[0].title).toMatch(/^2\.13 /);
    expect(find("ito").some((f) => f.title === "7.4 Itô's lemma")).toBe(true);
    expect(find("put call parity")[0].title).toMatch(/Put-call parity/);
    expect(find("levy")[0].title).toMatch(/Lévy/);
    expect(find("exam")[0]).toMatchObject({ kind: "Page", href: "/exam/" });
    expect(find("")).toEqual([]);
    expect(find("(((")).toEqual([]);
  });
});
