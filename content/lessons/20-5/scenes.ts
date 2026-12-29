import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { averageDays, cheapMinusDear, exits, market, YEARS } from "./maths";

const ROWS = 1200;

function correlation(a: Float64Array, b: Float64Array, n: number) {
  let [sa, sb, saa, sbb, sab] = [0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    sa += a[i];
    sb += b[i];
    saa += a[i] * a[i];
    sbb += b[i] * b[i];
    sab += a[i] * b[i];
  }
  const spread = Math.sqrt((saa - (sa * sa) / n) * (sbb - (sb * sb) / n));
  return spread > 0 ? (sab - (sa * sb) / n) / spread : 0;
}

/** Results of pure chance in small groups, against the average of the group with and without the own result. */
const own = scene<{ k: number; without: boolean; seed: number }, { x: Float64Array; y: Float64Array; n: number }>({
  title: "The answer inside the average",
  description:
    "Each dot is one row. Upwards is its result, which is pure chance. To the right is the average result of its group of four rows. The dots form a rising cloud with a correlation of one half, because the row's own result is a quarter of the average. If the own result is left out of the average, the cloud is round and the correlation is zero. With larger groups the cloud with the own result gets rounder too, but even with 25 rows the correlation is 0.2.",
  initial: { k: 4, without: false, seed: 6 },
  seconds: 7,
  controls: [
    { slider: "k", label: "Rows in a group", min: 2, max: 50, step: 1, text: (v) => int(v) },
    { toggle: "without", label: "Leave out the own result" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The results are pure chance. Four rows form a group, and the average result of the group becomes an input. What is the correlation of this input with the result of a row?",
        min: 0,
        max: 1,
        step: 0.01,
        start: 0,
        truth: 0.5,
        format: (v) => num(v, 2),
        why: "The own result is one quarter of the average. For $k$ rows the correlation is $1/\\sqrt k$.",
      },
      caption: "The cloud rises. **The input has read a quarter of the answer.**",
    },
    { from: 0, to: 1, params: { without: true }, caption: "The same rows, with the average of the other three. The cloud is round. There was never anything to forecast." },
    {
      from: 0,
      to: 1,
      params: { k: 25 },
      predict: { question: "Now a group has 25 rows, and the own result is back in the average. How large is the correlation?", options: ["About 0.04, one part in 25", "About 0.2", "Practically zero"], answer: 1, reveal: "It falls with the square root: $1/\\sqrt{25}$. Squared, that is 4% of the variance." },
      caption: "The leak explains 4%. Lesson 20.1 calls half a percent a good set of signals for daily returns. **A small leak beats a good signal.**",
    },
  ],
  time: { name: "Rows", text: (t) => int(t * ROWS) },
  world: ({ k, without, seed }) => {
    const rng = createRng(seed);
    const n = Math.floor(ROWS / k) * k;
    const y = Float64Array.from({ length: n }, () => rng.normal());
    const x = new Float64Array(n);
    for (let g = 0; g < n; g += k) {
      let sum = 0;
      for (let i = g; i < g + k; i++) sum += y[i];
      for (let i = g; i < g + k; i++) x[i] = without ? (sum - y[i]) / (k - 1) : sum / k;
    }
    return { x, y, n };
  },
  panels: ({ x, y, n }, { k, without }) => {
    const side = without ? 3.4 / Math.sqrt(k - 1) : 3.4 / Math.sqrt(k);
    return [
      chart({
        id: "cloud",
        label: "Result of each row against the average of its group",
        height: 340,
        scrub: false,
        x: { min: -side, max: side, label: without ? "Average of the others in the group" : "Average of the group" },
        y: { min: -3.4, max: 3.4, ticks: [-2, 0, 2], label: "Result of the row", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          p.rule("x", 0, { color: ink.ink3, dash: [], width: 1 });
          const count = Math.min(n, Math.round(t * ROWS));
          for (let i = 0; i < count; i++) p.dot(x[i], y[i], without ? ink.drift : ink.random, 2);
        },
      }),
    ];
  },
  readouts: ({ x, y, n }, { k, without }, t) => {
    const count = Math.min(n, Math.round(t * ROWS));
    return [
      { label: "Correlation", value: count < 100 ? "too few rows" : num(correlation(x, y, count), 2), theory: count < 100 ? undefined : num(without ? 0 : 1 / Math.sqrt(k), 2), ink: without ? "drift" : "random" },
      { label: "True skill of the input", value: "none" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Average with the own result" },
    { mark: "dot", ink: "drift", label: "Average without it" },
  ],
});

const WALKS = 400;
const LONG = 120;

/** Fair walks that stop at the first wall or at the time limit. */
const wall = scene<{ wall: number; limit: string; seed: number }, { paths: Int16Array[]; ends: Int16Array; days: Float64Array; theory: Float64Array; cap: number }>({
  title: "The first wall that is reached",
  description:
    "On the left, walks with fair steps of one start in the middle between two walls, five steps above and five below. Each walk stops at the first wall that it touches. Walks that end at the upper wall get the label plus one, the others minus one. On the right, bars count how long the walks took. Most bars lie below 25 days, but the long ones reach beyond 80, and the average is 25 days, five times the distance to the wall. With a time limit of 20 days, about half of the walks touch no wall in time. They get the label zero.",
  initial: { wall: 5, limit: "none", seed: 5 },
  seconds: 10,
  controls: [
    { slider: "wall", label: "Distance of the walls", min: 2, max: 8, step: 1, text: (v) => int(v) },
    {
      choice: "limit",
      label: "Time limit",
      options: [
        { value: "none", label: "none" },
        { value: "20", label: "20 days" },
        { value: "40", label: "40 days" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A price goes one step up or down each day, with equal chance. You sell at 5 steps of gain or 5 steps of loss, whichever comes first. How many days does this take on average?",
        min: 5,
        max: 60,
        start: 5,
        truth: 25,
        format: (v) => `${int(v)} days`,
        why: "The spread of a walk grows with the square root of time. To cover $w$ steps it needs $w^2$ days.",
      },
      caption: "The average is 25 days, but single labels last from 5 days to far more than 50. **Each row has its own last day.**",
    },
    {
      from: 0,
      to: 1,
      params: { limit: "20" },
      predict: { question: "Now every trade ends after 20 days at the latest. How many walks touch no wall in time?", options: ["Hardly any", "About a fifth", "About half"], answer: 2, reveal: "On average 47% are still under way. They get the label 0, or the sign of their small gain." },
      caption: "The third wall is the time limit. No label is longer than 20 days, so **you know in advance how much must be purged at most**.",
    },
    { from: 0, to: 1, params: { wall: 3 }, caption: "Walls at 3 steps are reached after 9 days on average. Overlap falls with narrow walls. So does the size of what you try to forecast." },
  ],
  time: { name: "Days", text: (t) => int(t * LONG) },
  world: ({ wall: w, limit, seed }) => {
    const rng = createRng(seed);
    const cap = limit === "none" ? LONG : Number(limit);
    const paths: Int16Array[] = [];
    const ends = new Int16Array(WALKS);
    const days = new Float64Array(WALKS);
    for (let k = 0; k < WALKS; k++) {
      const path = [0];
      while (Math.abs(path[path.length - 1]) < w && (limit === "none" || path.length <= cap)) path.push(path[path.length - 1] + (rng.uniform() < 0.5 ? 1 : -1));
      days[k] = path.length - 1;
      ends[k] = Math.abs(path[path.length - 1]) === w ? Math.sign(path[path.length - 1]) : 0;
      paths.push(Int16Array.from(path));
    }
    const { day, open } = exits(w, cap);
    day[cap] += open;
    return { paths, ends, days, theory: day, cap };
  },
  panels: ({ paths, ends, days, theory }, { wall: w, limit }) => {
    const SHOWN = 40;
    const WIDE = 5;
    const bins = LONG / WIDE;
    const at = (d: number) => Math.min(bins - 1, Math.floor((d - 1) / WIDE));
    const exact = new Float64Array(bins);
    theory.forEach((p, d) => d > 0 && (exact[at(d)] += p));
    return [
      chart({
        id: "walks",
        label: "Walks that stop at the first wall",
        height: 330,
        span: 7,
        x: { min: 0, max: LONG, label: "Day" },
        y: { min: -w - 1, max: w + 1, ticks: [-w, 0, w], label: "Steps", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          p.rule("y", w, { color: ink.ink2, dash: [], width: 2 });
          p.rule("y", -w, { color: ink.ink2, dash: [], width: 2 });
          if (limit !== "none") p.rule("x", Number(limit), { color: ink.ink2, dash: [], width: 2 });
          for (let k = 0; k < SHOWN; k++) {
            const path = paths[k];
            const count = Math.min(path.length, Math.floor(t * LONG) + 1);
            const done = count === path.length;
            const color = !done ? ink.ink3 : ends[k] > 0 ? ink.drift : ends[k] < 0 ? ink.random : ink.ink3;
            p.line(range(0, path.length - 1, path.length - 1), path, { color, width: 1.25, alpha: 0.6, count });
            if (done && path.length - 1 <= LONG) p.dot(path.length - 1, path[path.length - 1], color, 3);
          }
        },
      }),
      chart({
        id: "lengths",
        label: "How long the labels last",
        height: 330,
        span: 5,
        scrub: false,
        x: { min: 0, max: LONG, label: "Days in the label" },
        y: { min: 0, max: Math.max(...exact) * 1.25, format: (v) => pct(v, 0), label: "Share of the labels" },
        draw: (p, t, ink) => {
          const now = t * LONG;
          const seen = new Float64Array(bins);
          days.forEach((d) => (d <= now || t >= 1) && (seen[at(d)] += 1 / WALKS));
          p.bars(Float64Array.from({ length: bins }, (_, b) => b * WIDE), WIDE, seen, ink.random);
          for (let b = 0; b < bins; b++) if (b * WIDE < now) p.dot((b + 0.5) * WIDE, exact[b], ink.theory, 2.5);
        },
      }),
    ];
  },
  readouts: ({ days, ends }, { wall: w, limit }, t) => {
    const ended = days.filter((d) => d <= t * LONG).length;
    const mean = days.reduce((s, d) => s + d, 0) / WALKS;
    return [
      { label: "Labels that have ended", value: pct(ended / WALKS, 0) },
      { label: "Average length", value: t < 1 ? "still running" : `${num(mean, 1)} days`, theory: t < 1 ? undefined : `${num(limit === "none" ? w * w : averageDays(w, Number(limit)), 1)}`, ink: "random" },
      { label: "Ended by the time limit", value: pct(ends.filter((e, k) => e === 0 && days[k] <= t * LONG).length / WALKS, 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Upper wall first, label +1" },
    { mark: "line", ink: "random", label: "Lower wall first, label −1" },
    { mark: "dot", ink: "theory", label: "Exact share" },
  ],
});

const MARKETS = 14;

/** Old prices in an adjusted file against the prices that were paid. */
const rewritten = scene<{ limit: string; seed: number }, { paid: Float64Array; file: Float64Array; splits: number; byFile: number[]; byPaid: number[] }>({
  title: "A price list that knows the winners",
  description:
    "Five hundred companies move by pure chance for ten years, and the bars are averages over 14 such markets. A company that costs more than 100 splits each share into two. On the left, one company that rose a lot. One line shows the prices that were paid, with a drop by half at each split. The other line is the adjusted file of today, which has no drops but starts far lower. On the right, for each year, the later return of the cheapest fifth minus the dearest fifth. Sorted by the price in the file, the cheap ones win by about eleven percent a year on average, most in the first years and least in the last one. Sorted by the price that was paid, the difference is around zero in all years.",
  initial: { limit: "100", seed: 14 },
  seconds: 10,
  controls: [
    {
      choice: "limit",
      label: "Companies split their shares",
      options: [
        { value: "100", label: "when they cost more than 100" },
        { value: "never", label: "never" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Returns are pure chance. Companies split their shares when they cost more than 100. You take today's price file, adjusted for all splits, and buy the cheapest fifth of the companies each year. By how much do they beat the dearest fifth, per year?",
        min: 0,
        max: 20,
        start: 0,
        truth: 11,
        format: (v) => `${num(v, 0)}%`,
        why: "A company that will rise a lot will be split, and each later split halves its old prices in the file. **A low old price means a good future.**",
      },
      caption: "Orange uses the file, blue the prices that were paid. **The same companies, the same years, and no true signal.**",
    },
    {
      from: 0,
      to: 1,
      params: { limit: "never" },
      predict: { question: "What if no company ever splits its shares?", options: ["The gain stays", "The gain is gone", "The gain doubles"], answer: 1, reveal: "Then the file holds the prices that were paid, and the two lines are one." },
      caption: "Without splits there is nothing to rewrite, and nothing to win.",
    },
    { from: 0, to: 1, params: { limit: "100" }, caption: "Look at the last year on the right. Few splits come after it, so the file is almost right there. **A gain that fades towards the end of the file is a warning sign:** it will not be there tomorrow." },
  ],
  time: { name: "Years", text: (t) => num(t * YEARS, 1) },
  world: ({ limit, seed }) => {
    const rng = createRng(seed);
    const cut = limit === "never" ? Infinity : Number(limit);
    const byFile = new Array<number>(YEARS).fill(0);
    const byPaid = new Array<number>(YEARS).fill(0);
    let shown: { paid: Float64Array; file: Float64Array; splits: number } = { paid: new Float64Array(1), file: new Float64Array(1), splits: -1 };
    for (let k = 0; k < MARKETS; k++) {
      const m = market(rng, cut);
      cheapMinusDear(m, "file").forEach((v, y) => (byFile[y] += v / MARKETS));
      cheapMinusDear(m, "paid").forEach((v, y) => (byPaid[y] += v / MARKETS));
      if (k > 0) continue;
      // A company with two or three splits, or the largest winner if nobody splits.
      const last = (i: number) => m.worth[i][12 * YEARS];
      const found = m.splits.findIndex((s) => s === 3);
      const best = found >= 0 ? found : m.paid.map((_, i) => i).reduce((a, b) => (last(b) > last(a) ? b : a));
      shown = { paid: m.paid[best], file: m.file[best], splits: m.splits[best] };
    }
    return { ...shown, byFile, byPaid };
  },
  panels: ({ paid, file, byFile, byPaid }) => {
    const x = range(0, YEARS, 12 * YEARS);
    const top = Math.max(...paid, ...file) * 1.1;
    return [
      chart({
        id: "company",
        label: "One company: the price paid and the price in the file",
        height: 330,
        span: 6,
        x: { min: 0, max: YEARS, label: "Year" },
        y: { min: 0, max: top, label: "Price of a share", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          const count = Math.floor(t * 12 * YEARS) + 1;
          if (count < 2) return;
          p.line(x, paid, { color: ink.drift, width: 2.5, count });
          p.line(x, file, { color: ink.random, width: 2, count });
        },
      }),
      chart({
        id: "years",
        label: "Later return of the cheapest fifth minus the dearest fifth",
        height: 330,
        span: 6,
        scrub: false,
        x: { min: 0, max: YEARS, ticks: [1, 4, 7, 10].map((v) => v - 0.5), label: "Year", format: (v) => `${Math.round(v + 0.5)}` },
        y: { min: -0.1, max: 0.3, ticks: [-0.1, 0, 0.1, 0.2, 0.3], format: (v) => pct(v, 0), label: "Cheap minus dear, over the year" },
        draw: (p, t, ink) => {
          const done = Math.floor(t * YEARS + 1e-9);
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1.25 });
          for (let y = 0; y < done; y++) {
            p.bars([y + 0.12], 0.36, [byFile[y]], ink.random);
            p.bars([y + 0.52], 0.36, [byPaid[y]], ink.drift);
          }
        },
      }),
    ];
  },
  readouts: ({ byFile, byPaid, splits }, _, t) => {
    const done = Math.floor(t * YEARS + 1e-9);
    const mean = (v: number[]) => v.slice(0, done).reduce((s, x) => s + x, 0) / done;
    return [
      { label: "Cheap minus dear, by the file", value: done ? `${pct(mean(byFile), 1)} a year` : "not yet", ink: "random" },
      { label: "By the price paid", value: done ? `${pct(mean(byPaid), 1)} a year` : "not yet", ink: "drift" },
      { label: "Splits of the company shown", value: int(splits) },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Price that was paid" },
    { mark: "line", ink: "random", label: "Price in today's adjusted file" },
  ],
});

export const scenes = { "answer-in-the-average": own, "first-wall": wall, "rewritten-prices": rewritten };
