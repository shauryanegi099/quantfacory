import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { covariances, ownDirections } from "../3-8/maths";
import { average, block, MOST, parts, promiseFactor, realFactor, returns, safest, SHARES, shrink, truth, volatility } from "./maths";

const TRUE = truth(MOST);
const COUNTS = Array.from({ length: MOST - 1 }, (_, i) => i + 2);
const EQUAL = COUNTS.map((p) => volatility(new Float64Array(p).fill(1 / p), block(TRUE, p)));
const LOWEST = COUNTS.map((p) => volatility(safest(block(TRUE, p)), block(TRUE, p)));
const FROM = COUNTS[0];
const countAt = (t: number) => Math.round(FROM + t * (MOST - FROM));
const timeOf = (p: number) => (p - FROM) / (MOST - FROM);
const percent = (v: number) => `${num(v, 1)}%`;

/** More shares, the same days: the promise falls and the real risk rises. */
const paper = scene<{ days: number; seed: number }, { promise: number[]; real: number[]; weights: Float64Array[] }>({
  title: "The safest mix on paper",
  description:
    "A computer looks for the mix with the lowest risk, from the same sixty days of returns, for two shares, then three, up to fifty-five. On the left, the risk it promises falls steadily towards zero. The real risk of the same mix first falls a little and then rises steeply, far above the risk of equal weights. On the right, the weights it chooses grow wilder with every share, long and short. With 250 days the promise and the real risk lie much closer together.",
  initial: { days: 60, seed: 5 },
  seconds: 10,
  controls: [{ slider: "days", label: "Days of data", min: 60, max: 500, step: 10, text: (v) => int(v) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: timeOf(SHARES),
      guess: {
        question: "From 60 days of returns, a computer finds the mix of 50 shares with the lowest risk. It promises a volatility of about 4.6% a year. Equal weights have 15.6%. What volatility does the computer's mix really have, on average?",
        min: 2,
        max: 40,
        step: 0.5,
        start: 4.5,
        truth: 28.5,
        format: percent,
        why: "The computer searches for mixes that look calm in these 60 days, and with 50 shares it finds one that looks calm by luck. It is far more dangerous than equal weights.",
      },
      caption: "The dashed orange line is the promise, the full one is the real risk. With few shares they are close. From about 30 shares on the promise still gets better, and the portfolio gets worse.",
    },
    {
      from: timeOf(SHARES),
      to: 1,
      predict: {
        question: "Five more shares, and still 60 days. What happens?",
        options: ["Both lines fall, there is more to choose from", "The promise falls and the real risk rises", "Both lines rise"],
        answer: 1,
        reveal: "With 60 shares the promise would reach zero, and it would mean nothing. Look at the weights on the right as well.",
      },
      caption: "As the number of shares comes close to the number of days, the weights swing out. The computer is long and short huge amounts to cancel movements that were luck.",
    },
    {
      from: 0,
      to: 1,
      params: { days: 250 },
      caption: "The same shares with 250 days, about a year. For 50 shares the real risk is still about a quarter above the promise. **What counts is the number of shares against the number of days.**",
    },
  ],
  time: { name: "Number of shares", text: (t) => int(countAt(t)) },
  world: ({ days, seed }) => {
    const [table] = covariances(returns(days, seed), [days]);
    const weights = COUNTS.map((p) => safest(block(table, p)));
    return { weights, promise: weights.map((w, i) => volatility(w, block(table, COUNTS[i]))), real: weights.map((w, i) => volatility(w, block(TRUE, COUNTS[i]))) };
  },
  panels: ({ promise, real, weights }) => [
    chart({
      id: "risk",
      label: "Volatility of the safest mix, promised and real, by the number of shares",
      height: 340,
      span: 7,
      scrub: true,
      x: { min: FROM, max: MOST, label: "Number of shares", ticks: [2, 10, 20, 30, 40, 50] },
      y: { min: 0, max: 45, label: "Volatility a year", format: (v) => `${num(v, 0)}%` },
      reveal: true,
      still: (p, ink) => {
        p.line(COUNTS, EQUAL, { color: ink.drift, width: 2, dash: [2, 4] });
        p.line(COUNTS, LOWEST, { color: ink.theory, width: 2 });
        p.line(COUNTS, promise, { color: ink.random, width: 2.25, dash: [7, 4] });
        p.line(COUNTS, real, { color: ink.random, width: 3 });
      },
      over: (p, t, ink) => {
        const i = countAt(t) - FROM;
        p.dot(COUNTS[i], promise[i], ink.random, 3.5);
        p.dot(COUNTS[i], real[i], ink.random);
      },
    }),
    chart({
      id: "weights",
      label: "Weights of the safest mix",
      height: 340,
      span: 5,
      x: { min: 0, max: MOST, label: "Shares", ticks: [] },
      y: { min: -0.7, max: 1, label: "Weight", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const w = weights[countAt(t) - FROM];
        p.bars(range(0, w.length - 1, w.length - 1), 1, w, ink.random, { alpha: 0.8, gap: 0.5 });
        p.rule("y", 0, { color: ink.ink3, dash: [] });
      },
    }),
  ],
  readouts: ({ promise, real }, { days }, t) => {
    const i = countAt(t) - FROM;
    return [
      { label: "Promised", value: percent(promise[i]), theory: percent(LOWEST[i] * promiseFactor(COUNTS[i], days)), ink: "random" },
      { label: "Real", value: percent(real[i]), theory: percent(LOWEST[i] * realFactor(COUNTS[i], days)), ink: "random" },
      { label: "Equal weights", value: percent(EQUAL[i]), ink: "drift" },
    ];
  },
  legend: [
    { mark: "dash", ink: "random", label: "Safest mix, promised" },
    { mark: "line", ink: "random", label: "Safest mix, real" },
    { mark: "line", ink: "theory", label: "Lowest possible, table known" },
    { mark: "dash", ink: "drift", label: "Equal weights" },
  ],
});

const TABLE = truth(SHARES);
const OWN = ownDirections(TABLE).values;
const PLACES = range(1, SHARES, SHARES - 1);
const DELTAS = range(0, 1, 100);
const log = (v: number) => Math.log10(Math.max(v, 1));

/** Eigenvalues pulled towards their average, and the error of the whole table. */
const pulled = scene<{ days: number; seed: number }, { own: number[]; m: number; luck: number; difference: number; best: number }>({
  title: "Pulled towards the average",
  description:
    "On the left, fifty eigenvalues of an estimated table are drawn as orange dots, sorted by size on a scale where each step is a factor of ten. The true ones form a teal line. The estimated line falls far too steeply, and the smallest values are about forty times too small. As more of the table is replaced, all dots move towards their average. On the right, the error of the table is the sum of two parts: the luck falls and the error of the target rises. The sum is lowest when 30% is replaced.",
  initial: { days: 60, seed: 5 },
  seconds: 9,
  controls: [{ slider: "days", label: "Days of data", min: 60, max: 1000, step: 10, text: (v) => int(v) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The table of 50 shares comes from 60 days, and every entry is right on average. You may replace a part of it by a plain table: the same variance for all shares, and no covariances. That table is wrong. Which part should you replace to get the smallest error?",
        min: 0,
        max: 100,
        start: 0,
        truth: 30,
        format: (v) => `${num(v, 0)}%`,
        why: "The plain table is wrong, but it has no luck in it. The estimate is right on average and full of luck. The best mix takes 30% of the wrong one.",
      },
      caption: "The orange part of the error is luck, the blue one comes from the wrong target. Their sum, the teal curve, falls first: a little of the target removes much luck and costs little.",
    },
    {
      from: 0,
      to: 0.3,
      caption: "Stop at 30% and look at the lower end. The smallest eigenvalue was 9 and is now 350, and the true one is 418. No direction looks almost free of risk any more, so there is much less for the computer to fall for.",
    },
    {
      from: 0,
      to: 0.3,
      params: { days: 250 },
      predict: {
        question: "Now 250 days in place of 60. Which part should you replace?",
        options: ["About 30% again", "About 9%", "Nothing, 250 days are enough"],
        answer: 1,
        reveal: "There is about a quarter of the luck, and the target is as wrong as before. So less of it helps, but some still does.",
      },
      caption: "The orange dots start much closer to the teal line, and the lowest point of the error has moved to the left. With more data the target fades out, like a prior in lesson 3.4.",
    },
  ],
  time: { name: "Replaced by the target", text: (t) => pct(t, 0) },
  world: ({ days, seed }) => {
    const table = block(covariances(returns(days, seed), [days])[0], SHARES);
    return { own: ownDirections(table, false).values, m: average(table), ...parts(SHARES, days) };
  },
  panels: ({ own, m, luck, difference }) => {
    const top = 1.05 * Math.max(1, difference / luck);
    const lucky = DELTAS.map((d) => (1 - d) ** 2);
    const wrong = DELTAS.map((d) => (d * d * difference) / luck);
    return [
      chart({
        id: "own",
        label: "Fifty eigenvalues of the table, sorted by size, on a scale of factors of ten",
        height: 340,
        span: 6,
        x: { min: 0, max: SHARES + 1, label: "Eigenvalues, the largest first", ticks: [1, 10, 20, 30, 40, 50] },
        y: { min: 0, max: 4.4, label: "Eigenvalue", ticks: [0, 1, 2, 3, 4], format: (v) => int(10 ** v) },
        still: (p, ink) => p.line(PLACES, OWN.map(log), { color: ink.theory, width: 2.5 }),
        draw: (p, t, ink) => own.forEach((v, i) => p.dot(i + 1, log((1 - t) * v + t * m), ink.random, 3)),
      }),
      chart({
        id: "error",
        label: "Squared error of the table, by the share that is replaced",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: 1, label: "Replaced by the target", format: (v) => pct(v, 0) },
        y: { min: 0, max: Math.min(top, 2.5), label: "Error, 100% = raw table", format: (v) => pct(v, 0) },
        reveal: true,
        still: (p, ink) => {
          p.line(DELTAS, lucky, { color: ink.random, width: 2 });
          p.line(DELTAS, wrong, { color: ink.drift, width: 2 });
          p.line(DELTAS, lucky.map((v, i) => v + wrong[i]), { color: ink.theory, width: 3 });
        },
        over: (p, t, ink) => {
          const now = (1 - t) ** 2 + (t * t * difference) / luck;
          if (now <= 2.5) p.dot(t, now, ink.theory);
        },
      }),
    ];
  },
  readouts: ({ own, m, luck, difference }, _, t) => [
    { label: "Smallest eigenvalue", value: int((1 - t) * own[SHARES - 1] + t * m), theory: int(OWN[SHARES - 1]), ink: "random" },
    { label: "Largest eigenvalue", value: int((1 - t) * own[0] + t * m), theory: int(OWN[0]), ink: "random" },
    { label: "Error of the table", value: `${pct((1 - t) ** 2 + (t * t * difference) / luck, 0)} of the raw one`, ink: "theory" },
  ],
  legend: [
    { mark: "dot", ink: "random", label: "Eigenvalues of the table" },
    { mark: "line", ink: "theory", label: "True eigenvalues, total error" },
    { mark: "line", ink: "random", label: "Error from luck" },
    { mark: "line", ink: "drift", label: "Error of the target" },
  ],
});

const STEPS = range(0, 1, 50);
const EVEN = volatility(new Float64Array(SHARES).fill(1 / SHARES), TABLE);
const FLOOR = volatility(safest(TABLE), TABLE);

/** The weights of the safest mix, as more of the table is replaced. */
const weights = scene<{ days: number; seed: number }, { all: Float64Array[]; real: number[]; paper: number[] }>({
  title: "The weights calm down",
  description:
    "On the left, fifty bars show the weights of the safest mix. From the raw table they swing between about minus 35 and plus 31 percent. As more of the table is replaced by the plain target, the bars shrink towards small positive weights, and at the end all are equal. On the right, the real risk of the mix falls steeply at first, from about 30% to 16% when only 5% of the table is replaced, reaches its lowest point in the middle and ends at the risk of equal weights. The risk on the sixty days used rises all the way.",
  initial: { days: 60, seed: 5 },
  seconds: 9,
  controls: [{ slider: "days", label: "Days of data", min: 60, max: 500, step: 10, text: (v) => int(v) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.3,
      guess: {
        question: "The safest mix from the raw table has a real volatility of 28.5% on average, and equal weights have 15.6%. Now replace 30% of the table by the plain target and search again. What is the real volatility of the new mix, on average?",
        min: 5,
        max: 30,
        step: 0.1,
        start: 24,
        truth: 13.4,
        format: percent,
        why: "The search no longer finds directions that look almost free of risk, and the mix now beats equal weights. The lowest possible value is 11.2%.",
      },
      caption: "The largest weights shrink first. Most of the gain comes from the first few percent: **a small correction removes the worst errors.**",
    },
    {
      from: 0.3,
      to: 1,
      predict: {
        question: "Keep going until the whole table is replaced. Which mix does the computer choose at the end?",
        options: ["The one with the lowest real risk", "All in the calmest share", "Equal weights"],
        answer: 2,
        reveal: "In the plain table all shares are alike and unrelated, so there is no reason to prefer one. Equal weights are shrinkage taken to the end.",
      },
      caption: "The bars level out at 2% each. The real risk climbs a little again, because the data that you threw away did contain something.",
    },
    {
      from: 0,
      to: 1,
      params: { days: 250 },
      caption: "With 250 days the raw table does no great harm, and shrinking adds little. The method matters most when data are short, and that is when people trust it least.",
    },
  ],
  time: { name: "Replaced by the target", text: (t) => pct(t, 0) },
  world: ({ days, seed }) => {
    const table = block(covariances(returns(days, seed), [days])[0], SHARES);
    const all = Array.from(STEPS, (d) => safest(shrink(table, d)));
    return { all, real: all.map((w) => volatility(w, TABLE)), paper: all.map((w) => volatility(w, table)) };
  },
  panels: ({ all, real, paper }) => [
    chart({
      id: "bars",
      label: "Weights of the fifty shares in the safest mix",
      height: 330,
      span: 6,
      x: { min: 0, max: SHARES, label: "Shares", ticks: [] },
      y: { min: -0.4, max: 0.4, label: "Weight", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        p.bars(range(0, SHARES - 1, SHARES - 1), 1, all[Math.round(t * (STEPS.length - 1))], ink.random, { alpha: 0.8, gap: 1 });
        p.rule("y", 0, { color: ink.ink3, dash: [] });
      },
    }),
    chart({
      id: "risk",
      label: "Volatility of the mix, by the share of the table that is replaced",
      height: 330,
      span: 6,
      scrub: true,
      x: { min: 0, max: 1, label: "Replaced by the target", format: (v) => pct(v, 0) },
      y: { min: 0, max: 42, label: "Volatility a year", format: (v) => `${num(v, 0)}%` },
      reveal: true,
      still: (p, ink) => {
        p.line(STEPS, paper, { color: ink.random, width: 2.25, dash: [7, 4] });
        p.line(STEPS, real, { color: ink.random, width: 3 });
      },
      over: (p, t, ink) => {
        p.rule("y", EVEN, { color: ink.drift, dash: [2, 4] });
        p.rule("y", FLOOR, { color: ink.theory, dash: [] });
        p.dot(t, real[Math.round(t * (STEPS.length - 1))], ink.random);
      },
    }),
  ],
  readouts: ({ all, real, paper }, _, t) => {
    const i = Math.round(t * (STEPS.length - 1));
    return [
      { label: "Real volatility", value: percent(real[i]), ink: "random" },
      { label: "On the days used", value: percent(paper[i]), ink: "random" },
      { label: "Largest and smallest weight", value: `${pct(Math.max(...all[i]), 0)} and ${pct(Math.min(...all[i]), 0)}` },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Real volatility" },
    { mark: "dash", ink: "random", label: "On the days used" },
    { mark: "dash", ink: "drift", label: "Equal weights" },
    { mark: "line", ink: "theory", label: "Lowest possible" },
  ],
});

export const scenes = { "the-safest-mix-on-paper": paper, "pulled-towards-the-average": pulled, "the-weights-calm-down": weights };
