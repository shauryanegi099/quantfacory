import { chart, range, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { climb, density, edges, N, noiseByDays, promises, seenAt, seenDirection, type Climb, type Row } from "./maths";

const DAYS = Array.from({ length: 25 }, (_, i) => Math.round(125 * 16 ** (i / 24)));
const step = (t: number, n: number) => Math.min(n - 1, Math.round(t * (n - 1)));
const BIN = 0.15;
const lefts = range(0, 6 - BIN, 39);

function bars(values: Float64Array, width: number, count: number): Float64Array {
  const h = new Float64Array(count);
  for (const v of values) {
    const b = Math.floor(v / width);
    if (b < count) h[b] += 1 / values.length / width;
  }
  return h;
}

const shape = scene<{ days: string; seed: number }, Float64Array[]>({
  title: "Noise has a shape",
  description:
    "A hundred assets have no relation to each other, so every true eigenvalue of their correlations is 1. The bars show the measured eigenvalues. After 250 days they spread from 0.14 to 2.58, and they follow a fixed curve. After 2,000 days they still spread from 0.62 to 1.46. If on some days all assets move more, some eigenvalues leave the curve on the right, although there is still no relation.",
  initial: { days: "calm", seed: 3 },
  seconds: 8,
  controls: [{ choice: "days", label: "The days", options: [{ value: "calm", label: "all alike" }, { value: "wild", label: "some wild for all" }] }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.25,
      guess: {
        question: "A hundred assets have nothing to do with each other. Then all eigenvalues of the true correlation matrix are 1. You measure the matrix on 250 days. How large is the largest eigenvalue that you find?",
        min: 0.5,
        max: 5,
        step: 0.01,
        start: 1,
        truth: 2.58,
        format: (v) => num(v, 2),
        why: "250 days times 100 assets are 25,000 numbers, for 4,950 correlations. Each one is a little wrong, and the largest eigenvalue collects the errors that fit together.",
      },
      caption: "All true values are 1, on the dashed line. **What you see is only noise, and it has a shape.** The curve comes from a formula that knows two numbers: assets and days.",
    },
    { from: 0.25, to: 1, caption: "More days make the band narrower, but slowly. After 2,000 days, which is eight years, it still reaches from 0.6 to 1.5." },
    {
      from: 0,
      to: 0.25,
      params: { days: "wild" },
      predict: {
        question: "Still no relation between the assets. But on some days all of them move more, up or down. What happens to the eigenvalues?",
        options: ["Nothing, the correlations are still 0", "Some leave the curve on the right", "All of them become smaller"],
        answer: 1,
        reveal: "A few wild days carry most of the weight. It is as if there were fewer days, and one of these days alone can look like a common movement.",
      },
      caption: "Real markets have such days. **An eigenvalue a little above the edge is not yet a discovery.**",
    },
  ],
  time: { name: "Days", text: (t) => num(DAYS[step(t, DAYS.length)], 0) },
  world: ({ days, seed }) => noiseByDays(DAYS, seed, days === "wild"),
  panels: (all) => {
    const x = range(0, 6, 400);
    return [
      chart({
        id: "bars",
        label: "Eigenvalues of the measured correlations",
        height: 360,
        span: 12,
        x: { min: 0, max: 6, ticks: [0, 1, 2, 3, 4, 5, 6], label: "Eigenvalue" },
        y: { min: 0, max: 1.6, ticks: [0, 0.5, 1, 1.5], label: "Density" },
        draw: (p, t, ink) => {
          const i = step(t, DAYS.length);
          p.bars(lefts, BIN, bars(all[i], BIN, lefts.length), ink.drift, { alpha: 0.6, gap: 1 });
          p.line(x, x.map((v) => density(v, N / DAYS[i])), { color: ink.theory, width: 3 });
          p.rule("x", 1, { color: ink.random, width: 2, dash: [6, 4] });
        },
        over: (p, t, ink) => p.dot(Math.min(all[step(t, DAYS.length)][N - 1], 6), 0, ink.drift, 6),
      }),
    ];
  },
  readouts: (all, _, t) => {
    const i = step(t, DAYS.length);
    return [
      { label: "Largest eigenvalue", value: num(all[i][N - 1], 2), ink: "drift" },
      { label: "Edges of the noise", value: edges(N / DAYS[i]).map((v) => num(v, 2)).join(" to "), ink: "theory" },
      { label: "Truth", value: "1.00", ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Measured" },
    { mark: "line", ink: "theory", label: "Formula for noise" },
    { mark: "dash", ink: "random", label: "Truth" },
  ],
});

const POWER = range(1, 6, 20);
const wide = range(0, 7.75, 31);
const out = scene<{ days: number; seed: number }, Climb[]>({
  title: "A signal climbs out",
  description:
    "Ninety-nine directions are pure noise, and one direction carries a common movement whose true eigenvalue grows from 1 to 6. Until about 1.6 nothing changes: the largest measured eigenvalue stays at the edge of the noise, and its direction has nothing to do with the true one. Then the largest eigenvalue leaves the noise, and its direction turns to the true one. At a true value of 6 about 92 percent of the direction is right. With 1,000 days the limit lies at 1.3.",
  initial: { days: 250, seed: 3 },
  seconds: 8,
  controls: [{ slider: "days", label: "Days of data", min: 125, max: 1000, step: 25, text: (v) => num(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.1,
      predict: {
        question: "One common movement has the true eigenvalue 1.5, and all others have 1. It is 50% stronger than anything else. You have 100 assets and 250 days. Can you see it?",
        options: ["Yes, as the largest eigenvalue", "Yes, but only roughly", "No, nothing gives it away"],
        answer: 2,
        reveal: "The noise alone reaches up to about 2.7. The movement is in the data, and no look at the eigenvalues can tell it from noise.",
      },
      caption: "The true value has grown to 1.5, and the bars have hardly changed. On the right, the share of the true direction in the first measured one is close to 0.",
    },
    { from: 0.1, to: 1, caption: "At about 1.6 the largest value steps out of the noise. **The limit is sharp, at 1 plus the root of N/T.** Above it the measured value is too large, and the direction is only partly right." },
    { from: 0, to: 1, params: { days: 1000 }, caption: "With 1,000 days the limit falls to 1.3. More data do not only make the answer more exact. They let you see things that were not visible at all." },
  ],
  time: { name: "True eigenvalue", text: (t) => num(POWER[step(t, POWER.length)], 1) },
  world: ({ days, seed }) => climb(Array.from(POWER), days, seed),
  panels: (all, { days }) => {
    const q = N / days;
    const x = range(0, 8, 400);
    const l = range(1, 6, 200);
    return [
      chart({
        id: "spectrum",
        label: "Measured eigenvalues, with one real movement",
        height: 330,
        span: 7,
        x: { min: 0, max: 8, ticks: [0, 2, 4, 6, 8], label: "Eigenvalue" },
        y: { min: 0, max: 1.3, ticks: [0, 0.5, 1], label: "Density" },
        draw: (p, t, ink) => {
          const i = step(t, POWER.length);
          p.bars(wide, 0.25, bars(all[i].values, 0.25, wide.length), ink.drift, { alpha: 0.6, gap: 1 });
          p.line(x, x.map((v) => density(v, q)), { color: ink.theory, width: 2.5 });
          p.rule("x", POWER[i], { color: ink.random, width: 2, dash: [6, 4] });
        },
        over: (p, t, ink) => p.dot(all[step(t, POWER.length)].values[N - 1], 0, ink.drift, 6),
      }),
      chart({
        id: "direction",
        label: "How much of the true direction is seen",
        height: 330,
        span: 5,
        x: { min: 1, max: 6, ticks: [1, 2, 3, 4, 5, 6], label: "True eigenvalue" },
        y: { min: 0, max: 1, ticks: [0, 0.5, 1], format: (v) => `${num(100 * v, 0)}%`, label: "Right share of the direction" },
        still: (p, ink) => p.line(l, l.map((v) => seenDirection(v, q)), { color: ink.theory, width: 2, dash: [6, 4] }),
        draw: (p, t, ink) => p.line(POWER, all.map((a) => a.seen), { color: ink.drift, width: 3, count: step(t, POWER.length) + 1 }),
        over: (p, t, ink) => p.dot(POWER[step(t, POWER.length)], all[step(t, POWER.length)].seen, ink.drift),
      }),
    ];
  },
  readouts: (all, { days }, t) => {
    const i = step(t, POWER.length);
    return [
      { label: "Largest one, measured", value: num(all[i].values[N - 1], 2), ink: "drift" },
      { label: "By the formula", value: num(seenAt(POWER[i], N / days), 2), ink: "theory" },
      { label: "Visible from", value: num(1 + Math.sqrt(N / days), 2) },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Measured" },
    { mark: "line", ink: "theory", label: "Formula" },
    { mark: "dash", ink: "random", label: "True value of the movement" },
  ],
});

const LONG = Array.from({ length: 21 }, (_, i) => Math.round(120 * (1500 / 120) ** (i / 20)));
const promise = scene<{ spread: number; seed: number }, { rows: Row[]; best: number; equal: number }>({
  title: "The promise of a matrix",
  description:
    "For each number of days a correlation matrix of 100 assets is measured, and the portfolio with the least risk is built from it. With 120 days the matrix promises a risk of 0.11, and the true risk is 0.80. With 256 days it promises 0.22, and the truth is 0.37. After cleaning the eigenvalues, the true risk is about 0.31 at any number of days. The best possible is 0.28.",
  initial: { spread: 0.3, seed: 1 },
  seconds: 8,
  controls: [{ slider: "spread", label: "How differently the market moves the assets", min: 0, max: 0.4, step: 0.05, text: (v) => (v === 0 ? "all alike" : `0.5 ± ${num(v, 2)}`) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.3,
      predict: {
        question: "From a measured matrix a computer finds the portfolio with the least risk. It says: risk 0.22. What will the risk be?",
        options: ["About 0.22, if nothing changes in the market", "Well above 0.22", "Sometimes above and sometimes below"],
        answer: 1,
        reveal: "Always above. The computer looks for assets that seem to hedge each other well, and most of these are errors.",
      },
      caption: "The promise is on the lowest line, and the truth on the highest. **The fewer days, the better it looks, and the worse it is.** At 256 days the promise is 0.22 and the truth 0.37.",
    },
    { from: 0.3, to: 1, caption: "The cleaned matrix is close to the best possible from the start. But look at the far right: with very many days it is slightly worse than the measured one. Cleaning also throws away small things that are true." },
    { from: 0, to: 1, params: { spread: 0 }, caption: "Now the market moves all assets alike. Then equal parts are the best portfolio, and no matrix can beat them. **Before you optimise, ask whether there is anything to find.**" },
  ],
  time: { name: "Days", text: (t) => num(LONG[step(t, LONG.length)], 0) },
  world: ({ spread, seed }) => promises(LONG, seed, spread),
  panels: ({ rows, best, equal }) => {
    const x = LONG.map((d) => Math.log10(d));
    return [
      chart({
        id: "risk",
        label: "Risk of the portfolio, by days of data",
        height: 360,
        span: 12,
        scrub: true,
        reveal: true,
        x: { min: Math.log10(120), max: Math.log10(1500), ticks: [125, 250, 500, 1000].map(Math.log10), format: (v) => num(10 ** v, 0), label: "Days of data" },
        y: { min: 0, max: Math.max(0.85, 1.05 * rows[0].real), label: "Risk, one asset alone has 1" },
        still: (p, ink) => {
          p.rule("y", best, { color: ink.theory, width: 2, dash: [6, 4] });
          p.rule("y", equal, { color: ink.ink3, width: 1.5, dash: [2, 4] });
          p.line(x, rows.map((r) => r.promised), { color: ink.ink3, width: 2.5 });
          p.line(x, rows.map((r) => r.real), { color: ink.random, width: 3 });
          p.line(x, rows.map((r) => r.cleaned), { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => {
          const i = step(t, LONG.length);
          p.dot(x[i], rows[i].real, ink.random);
          p.dot(x[i], rows[i].cleaned, ink.drift);
          p.dot(x[i], rows[i].promised, ink.ink3);
        },
      }),
    ];
  },
  readouts: ({ rows, best }, _, t) => {
    const r = rows[step(t, LONG.length)];
    return [
      { label: "Promised, then true", value: `${num(r.promised, 2)}, then ${num(r.real, 2)}`, ink: "random" },
      { label: "True risk after cleaning", value: num(r.cleaned, 2), ink: "drift" },
      { label: "Best possible", value: num(best, 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink3", label: "Promised" },
    { mark: "line", ink: "random", label: "True, as measured" },
    { mark: "line", ink: "drift", label: "True, cleaned" },
    { mark: "dash", ink: "theory", label: "Best possible" },
    { mark: "dash", ink: "ink3", label: "Equal parts" },
  ],
});

export const scenes = { "noise-has-a-shape": shape, "a-signal-climbs-out": out, "the-promise-of-a-matrix": promise };
