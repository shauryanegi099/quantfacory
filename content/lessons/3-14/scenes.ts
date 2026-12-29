import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { byHand, HAND, hive, kalman, pair, rolling, steadyGain, type Step } from "./maths";

const DAYS = 150;
const kg = (v: number) => `${num(v, 1)} kg`;
const rms = (n: number, f: (t: number) => number, from = 0) => {
  let s = 0;
  for (let t = from; t < n; t++) s += f(t) ** 2;
  return Math.sqrt(s / Math.max(n - from, 1));
};
/** Share of a surprise that a rule believes. Without a number, the filter finds it. */
const RULE: Record<string, number | undefined> = { filter: undefined, all: 1, slow: 0.03 };

const wind = scene<{ rule: string; q: number; r: number; seed: number }, { level: Float64Array; reading: Float64Array; run: Step[]; day: Float64Array }>({
  title: "A beehive on a swinging scale",
  description:
    "The true weight of a beehive wanders over 150 days. Each evening a reading is taken on a scale that swings in the wind, so the points scatter widely around the true line. A belief with a band follows them. If a quarter of each surprise is believed, the belief stays close to the truth. If every reading is believed completely, it jumps with the wind. If almost nothing is believed, it comes far too late.",
  initial: { rule: "filter", q: 1, r: 3.46, seed: 33 },
  seconds: 11,
  controls: [
    { choice: "rule", label: "What to believe of a surprise", options: [{ value: "filter", label: "what the filter says" }, { value: "all", label: "all of it" }, { value: "slow", label: "always 3%" }] },
    { slider: "q", label: "The hive moves, a day", min: 0.2, max: 3, step: 0.1, text: kg },
    { slider: "r", label: "The scale errs by", min: 0.5, max: 6, step: 0.01, text: kg },
    { seed: true, label: "New days" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A beehive gains or loses about 1 kg from day to day. The scale swings in the wind, and a reading is typically off by 3.5 kg. After some weeks you have a good idea of the weight. Then a reading surprises you. How much of the surprise should you believe?",
        min: 0,
        max: 100,
        step: 1,
        start: 50,
        truth: 25,
        format: (v) => `${num(v, 0)}%`,
        why: "Less than half, because the scale errs more than the hive moves. But far more than nothing: if the hive has really changed, you would never find out.",
      },
      caption: "The belief moves a quarter of the way to each reading. **It misses the true weight by about 1.8 kg, half as much as the scale does.**",
    },
    { from: 0, to: 1, params: { rule: "all" }, caption: "Somebody who believes every reading gets the wind for free. The belief is as wrong as the scale, about 3.5 kg." },
    {
      from: 0,
      to: 1,
      params: { rule: "slow" },
      predict: {
        question: "Now somebody is very careful and believes only 3% of each surprise. Is this belief closer to the truth than a single reading of the bad scale?",
        options: ["Yes, much closer", "Yes, a little", "No, it is worse"],
        answer: 2,
        reveal: "The hive moves on, and this belief averages over months that are gone.",
      },
      caption: "The line is smooth, and it is late. Being calm is not the same as being right.",
    },
  ],
  time: { name: "Day", text: (t) => int(1 + Math.round(t * (DAYS - 1))) },
  world: ({ rule, q, r, seed }) => {
    const { level, reading } = hive(DAYS, q, r, seed);
    const first: Step = { before: reading[0], spread2: r * r, weight: 1, after: reading[0], left2: r * r };
    return { level, reading, run: [first, ...kalman(reading.subarray(1), () => 1, q * q, r * r, reading[0], r * r, RULE[rule])], day: range(1, DAYS, DAYS - 1) };
  },
  panels: ({ level, reading, run, day }, { q, r, rule }) => {
    const low = Math.min(...level) - 2.2 * r;
    const high = Math.max(...level) + 2.2 * r;
    const belief = run.map((s) => s.after);
    const at = (t: number) => Math.round(t * (DAYS - 1));
    return [
      chart({
        id: "weight",
        label: "True weight, readings, and the belief with its band",
        height: 340,
        span: 8,
        scrub: true,
        x: { min: 0, max: DAYS, label: "Day" },
        y: { min: low, max: high, label: "Kilograms", format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => {
          p.band(day, run.map((s) => s.after - 1.96 * Math.sqrt(s.left2)), run.map((s) => s.after + 1.96 * Math.sqrt(s.left2)), ink.drift, 0.18);
          for (let i = 0; i < DAYS; i++) p.dot(day[i], reading[i], ink.random, 2.2);
          p.line(day, level, { color: ink.theory, width: 2, dash: [5, 3] });
          p.line(day, belief, { color: ink.drift, width: 2.75 });
        },
        over: (p, t, ink) => p.dot(day[at(t)], belief[at(t)], ink.drift),
      }),
      chart({
        id: "gain",
        label: "Share of the surprise that is believed, day by day",
        height: 340,
        span: 4,
        x: { min: 0, max: DAYS, ticks: [0, 50, 100, 150], label: "Day" },
        y: { min: 0, max: 1.05, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Believed", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          p.rule("y", steadyGain(q * q, r * r), { color: ink.theory, width: 1.5 });
          p.line(day, run.map((s) => s.weight), { color: ink.drift, width: 2.5, count: at(t) + 1 });
        },
        over: (p, t, ink) => p.dot(day[at(t)], rule === "all" ? 1 : run[at(t)].weight, ink.drift),
      }),
    ];
  },
  readouts: ({ level, reading, run }, _, t) => {
    const n = Math.round(t * (DAYS - 1)) + 1;
    const ready = n >= 20;
    return [
      { label: "Typical miss of the scale", value: ready ? kg(rms(n, (i) => reading[i] - level[i])) : "not yet", ink: "random" },
      { label: "Typical miss of the belief", value: ready ? kg(rms(n, (i) => run[i].after - level[i])) : "not yet", ink: "drift" },
      { label: "Believed of a surprise today", value: pct(run[n - 1].weight, 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Readings" },
    { mark: "line", ink: "drift", label: "Belief, with a 95% band" },
    { mark: "line", ink: "theory", label: "True weight, and the gain in the long run" },
  ],
});

const ROUNDS = 3;
/** Which day, and how far into it. */
const clock = (t: number) => {
  const k = Math.min(ROUNDS - 1, Math.floor(t * ROUNDS + 1e-9));
  return { k, f: Math.min(1, t * ROUNDS - k) };
};

const weigh = scene<Record<string, never>, { run: Step[] }>({
  title: "Predict, weigh, update",
  description:
    "Three evenings are shown one after the other. At first the belief about the weight is a bell. During the day it becomes a little wider, because the hive may have changed. Then a reading comes with a wide bell of its own. The new belief lies between the two and is narrower than both. The right side keeps a record of the belief before, the reading and the belief after for each evening.",
  initial: {},
  seconds: 12,
  controls: [],
  steps: [
    { from: 0, to: 0.32, caption: "The second evening. Expected: 40 kg. Since the last evening the bell has become a little wider. The reading says 46, but its bell is wide as well. **The new belief is 43.1, and it is narrower than both.**" },
    {
      from: 1 / 3,
      to: 0.655,
      predict: {
        question: "The next reading is 41, below the 43.1 that is expected. It contradicts the belief. What happens to the width of the belief?",
        options: ["It gets wider, because the two disagree", "It gets narrower anyway", "It stays as it is"],
        answer: 1,
        reveal: "In this model every reading adds knowledge. How much it adds depends on the two noises and not on the number that comes out.",
      },
      caption: "The belief moves down to 42.3, by 38% of the surprise. The day before it was 52%. The more you know, the less you follow one reading.",
    },
    { from: 2 / 3, to: 1, caption: "A reading of 47, and only 31% of the surprise is believed. After many evenings the share settles at 25%. Then what a reading adds in knowledge is exactly what a day of change takes away." },
  ],
  time: { name: "Evening", text: (t) => { const { k, f } = clock(t); return `${k + 2}, ${f < 0.3 ? "before the reading" : f < 0.55 ? "the reading" : "after it"}`; } },
  world: () => ({ run: byHand() }),
  panels: ({ run }) => [
    chart({
      id: "bells",
      label: "The belief before, the reading, and the belief after",
      height: 340,
      span: 7,
      x: { min: 28, max: 58, label: "Weight, kg" },
      y: { min: 0, max: 0.24, ticks: [], label: "How strongly you believe it" },
      draw: (p, t, ink) => {
        const { k, f } = clock(t);
        const s = run[k];
        const old = k ? run[k - 1].left2 : 12;
        const bell = (m: number, v: number) => (x: number) => normPdf((x - m) / Math.sqrt(v)) / Math.sqrt(v);
        const wide = old + (s.spread2 - old) * ease(phase(f, 0, 0.25));
        p.curve(bell(s.before, wide), { color: ink.drift, width: 2.5, alpha: f > 0.55 ? 0.55 : 1 });
        const seen = phase(f, 0.3, 0.45);
        if (seen > 0) p.curve(bell(HAND[k + 1], 12), { color: ink.random, width: 2.5, alpha: seen });
        const moved = ease(phase(f, 0.55, 0.9));
        if (moved > 0) p.curve(bell(s.before + (s.after - s.before) * moved, s.spread2 + (s.left2 - s.spread2) * moved), { color: ink.theory, width: 3 });
      },
      over: (p, t, ink) => {
        const { k, f } = clock(t);
        p.dot(run[k].before, 0, ink.drift);
        if (f > 0.35) p.dot(HAND[k + 1], 0, ink.random);
        if (f > 0.9) p.dot(run[k].after, 0, ink.theory);
      },
    }),
    chart({
      id: "record",
      label: "Record of the evenings",
      height: 340,
      span: 5,
      x: { min: 0.6, max: 4.6, ticks: [1, 2, 3, 4], label: "Evening" },
      y: { min: 32, max: 54, label: "Kilograms", format: (v) => num(v, 0) },
      draw: (p, t, ink) => {
        const { k, f } = clock(t);
        const bar = (x: number, m: number, v: number, color: string) => {
          p.line([x, x], [m - Math.sqrt(v), m + Math.sqrt(v)], { color, width: 3.5 });
          p.dot(x, m, color, 4);
        };
        bar(1.15, 40, 12, ink.theory);
        run.forEach((s, i) => {
          if (i > k) return;
          bar(i + 1.85, s.before, s.spread2, ink.drift);
          if (i < k || f > 0.35) p.dot(i + 2, HAND[i + 1], ink.random, 5);
          if (i < k || f > 0.9) bar(i + 2.15, s.after, s.left2, ink.theory);
        });
      },
    }),
  ],
  readouts: ({ run }, _, t) => {
    const { k, f } = clock(t);
    const s = run[k];
    return [
      { label: "Expected", value: `${num(s.before, 1)} ± ${num(Math.sqrt(s.spread2), 1)}`, ink: "drift" },
      { label: "Reading", value: f > 0.35 ? `${num(HAND[k + 1], 0)} ± 3.5` : "not yet", ink: "random" },
      { label: "Believed of the surprise", value: f > 0.9 ? pct(s.weight, 0) : "not yet" },
      { label: "New belief", value: f > 0.9 ? `${num(s.after, 1)} ± ${num(Math.sqrt(s.left2), 1)}` : "not yet", ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Belief before the reading" },
    { mark: "line", ink: "random", label: "The reading" },
    { mark: "line", ink: "theory", label: "Belief after it" },
  ],
});

const LONG = 500;
const WINDOW = 100;
const NOISE = 0.4;

const ratio = scene<{ path: string; q: number; seed: number }, { beta: Float64Array; market: Float64Array; share: Float64Array; run: Step[]; old: Float64Array; day: Float64Array }>({
  title: "Chasing a hedge ratio",
  description:
    "The number of index units needed to hedge a share changes over 500 days. A Kalman filter with a band follows the true ratio closely, while a regression over the last 100 days comes late. On the right, each day is a point: the larger the move of the index on that day, the larger the share of the surprise that the filter believes. On days when the index hardly moves it learns nothing. After a sudden jump of the ratio the filter needs about a month, and the regression about four.",
  initial: { path: "wander", q: 0.03, seed: 3 },
  seconds: 11,
  controls: [
    { choice: "path", label: "The true ratio", options: [{ value: "wander", label: "wanders" }, { value: "jump", label: "jumps once" }] },
    { slider: "q", label: "The filter thinks it moves, a day", min: 0.001, max: 0.1, step: 0.001, text: (v) => num(v, 3) },
    { seed: true, label: "New days" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "Each day you see the return of a share and of an index, and you want to know their ratio. On which days do you learn most?",
        options: ["On quiet days, when nothing disturbs", "On every day the same", "On days when the index moves a lot"],
        answer: 2,
        reveal: "If the index does not move, the share's return is only its own noise. On a large move of the index, the ratio stands out from the noise.",
      },
      caption: "The filter follows the true ratio with a small delay. **It gives each day the weight it deserves.** The regression gives 100 days the same weight, and is late.",
    },
    { from: 0, to: 1, params: { path: "jump" }, caption: "Here the ratio doubles overnight, from 0.8 to 1.6. The filter was told that it moves by 0.03 a day, so it does not believe its eyes at first. It passes 1.5 after 22 days, the regression after 85." },
    { from: 0, to: 1, params: { q: 0.002 }, caption: "The wandering ratio again, but this filter believes that it hardly moves. Its band becomes narrow, and the truth walks out of it. **The band is only as honest as the noises you put in.**" },
  ],
  time: { name: "Day", text: (t) => int(1 + Math.round(t * (LONG - 1))) },
  world: ({ path, q, seed }) => {
    const p = pair(LONG, path === "jump", seed);
    return { ...p, run: kalman(p.share, (t) => p.market[t], q * q, NOISE * NOISE, 1, 0.04), old: rolling(p.market, p.share, WINDOW), day: range(1, LONG, LONG - 1) };
  },
  panels: ({ beta, market, run, old, day }) => {
    const low = Math.min(...beta) - 0.35;
    const high = Math.max(...beta) + 0.35;
    const at = (t: number) => Math.round(t * (LONG - 1));
    const belief = run.map((s) => s.after);
    return [
      chart({
        id: "ratio",
        label: "The true hedge ratio, the filter and the regression",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: LONG, label: "Day" },
        y: { min: low, max: high, label: "Hedge ratio", format: (v) => num(v, 1) },
        reveal: true,
        still: (p, ink) => {
          p.band(day, run.map((s) => s.after - 1.96 * Math.sqrt(s.left2)), run.map((s) => s.after + 1.96 * Math.sqrt(s.left2)), ink.drift, 0.2);
          p.line(day.subarray(WINDOW), old.subarray(WINDOW), { color: ink.random, width: 2 });
          p.line(day, beta, { color: ink.theory, width: 2, dash: [5, 3] });
          p.line(day, belief, { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => p.dot(day[at(t)], belief[at(t)], ink.drift),
      }),
      chart({
        id: "learn",
        label: "Share of the surprise believed, against the size of the index move",
        height: 340,
        span: 5,
        x: { min: 0, max: 3.6, ticks: [0, 1, 2, 3], label: "Size of the index move that day, percent" },
        y: { min: 0, max: 1, label: "Believed", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          for (let i = 0; i <= at(t); i++) p.dot(Math.min(Math.abs(market[i]), 3.6), run[i].weight, ink.drift, 2);
        },
      }),
    ];
  },
  readouts: ({ beta, market, share, run, old }, _, t) => {
    const n = Math.round(t * (LONG - 1)) + 1;
    const ready = n >= WINDOW + 40;
    const left = (b: (i: number) => number) => (ready ? int(100_000 * rms(n, (i) => share[i] - b(i) * market[i], WINDOW)) : "not yet");
    return [
      { label: "Daily risk left on 10 million, filter", value: left((i) => run[i].before), ink: "drift" },
      { label: "With the regression", value: left((i) => old[i]), ink: "random" },
      { label: "With the true ratio", value: left((i) => beta[i]), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Kalman filter, with a 95% band" },
    { mark: "line", ink: "random", label: "Regression over the last 100 days" },
    { mark: "line", ink: "theory", label: "True ratio" },
  ],
});

export const scenes = { "hive-on-a-scale": wind, "predict-weigh-update": weigh, "chasing-a-ratio": ratio };
