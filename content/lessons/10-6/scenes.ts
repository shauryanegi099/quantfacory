import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { BASE, bell, corner, last, limit, move, pair, place, plain, type Rule, smooth } from "./maths";

const { S: S0, sigma, T } = BASE;
/** The numbers of steps that the first animation shows. */
const COUNTS = [4, 6, 9, 13, 19, 28, 41, 60, 88, 130, 190, 280, 400];
const count = (t: number) => COUNTS[Math.min(COUNTS.length - 1, Math.floor(t * (COUNTS.length - 0.01)))];
const PATHS = 5;

/** Three rules for the size of a move when the steps get shorter. */
const rightStep = scene<{ rule: string; seed: number }, { u: Float64Array[] }>({
  title: "How large must a short step be?",
  description:
    "On the left, five paths through the tree over one year. The number of steps grows from 4 to 400. On the right, the prices that are possible on the last day and how likely they are, as bars, with a bell curve behind them. If the moves shrink like the square root of the step, the bars fill the bell. If they shrink like the step itself, all paths flatten out and one spike is left. If they do not shrink at all, the prices run out of the picture.",
  initial: { rule: "root", seed: 6 },
  seconds: 11,
  controls: [
    {
      choice: "rule",
      label: "When the steps get shorter, the moves",
      options: [
        { value: "root", label: "shrink like the root" },
        { value: "line", label: "shrink like the step" },
        { value: "fixed", label: "stay the same" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "We cut each step of a tree into four shorter ones. After a year the share should be spread out as widely as before. How large must the new moves be?",
        options: ["A quarter as large", "Half as large", "As large as before"],
        answer: 1,
        reveal: "Variances add up. Four moves of half the size have 4 × ¼ = 1 times the old variance.",
      },
      caption: "From 4 to 400 steps with moves of $\\sigma\\sqrt{\\Delta t}$. The paths look more and more like a share, and the bars fill the bell.",
    },
    { from: 0, to: 1, params: { rule: "line" }, caption: "Now the moves shrink as fast as the steps. Ups and downs cancel, and **all risk disappears**. What is left is the interest rate." },
    { from: 0, to: 1, params: { rule: "fixed" }, caption: "Moves of about 10%, however short the step. With more steps the paths run away, and **the spread has no limit**." },
  ],
  time: { name: "Steps in the year", text: (t) => int(count(t)) },
  world: ({ seed }) => {
    const rng = createRng(seed);
    return { u: Array.from({ length: PATHS }, () => Float64Array.from({ length: 400 }, () => rng.uniform())) };
  },
  panels: ({ u }, { rule }) => [
    chart({
      id: "paths",
      label: "Five paths through the tree",
      height: 330,
      span: 7,
      x: { min: 0, max: T, label: "Years" },
      y: { min: 40, max: 250, log: true, ticks: [50, 70, 100, 140, 200], format: int, label: "Share price" },
      draw: (p, t, ink) => {
        const n = count(t);
        const m = move(rule as Rule, n);
        const { q } = last(n, m);
        if (n <= 28)
          for (let k = 0; k < n; k++)
            for (let j = 0; j <= k; j++)
              for (const e of [1, -1]) p.line([(k * T) / n, ((k + 1) * T) / n], [S0 * Math.exp((2 * j - k) * m), S0 * Math.exp((2 * j - k + e) * m)], { color: ink.ink3, width: 1, alpha: 0.3 });
        const time = range(0, T, n);
        u.forEach((draws, i) => {
          let x = 0;
          const path = Float64Array.from({ length: n + 1 }, (_, k) => S0 * Math.exp(k ? (x += draws[k - 1] < q ? m : -m) : 0));
          p.line(time, path, { color: ink.random, width: i ? 1.4 : 2.6, alpha: i ? 0.55 : 1 });
        });
      },
    }),
    chart({
      id: "last-day",
      label: "Prices on the last day and their chances",
      height: 330,
      span: 5,
      x: { min: -0.75, max: 0.8, ticks: [50, 70, 100, 140, 200].map((s) => Math.log(s / S0)), format: (v) => int(S0 * Math.exp(v)), label: "Share price on the last day" },
      y: { min: 0, max: 3, ticks: [] },
      margin: { left: 14 },
      draw: (p, t, ink) => {
        const n = count(t);
        const { x, w } = last(n, move(rule as Rule, n));
        const gap = x[1] - x[0];
        p.bars(x.map((v) => v - gap / 2), gap, w.map((v) => v / gap), ink.random, { alpha: 0.6, gap: gap > 0.03 ? 1 : 0 });
        p.curve(bell, { color: ink.theory, width: 2.5 });
      },
    }),
  ],
  readouts: (_, { rule }, t) => {
    const n = count(t);
    const m = move(rule as Rule, n);
    const { q } = last(n, m);
    return [
      { label: "Size of one move", value: pct(Math.exp(m) - 1, 1), ink: "random" },
      { label: "Volatility of the tree", value: pct(2 * m * Math.sqrt((n * q * (1 - q)) / T), 1), theory: pct(sigma, 0), ink: "random" },
      { label: "Price of the call, strike 100", value: num(plain(100, n, m, -m), 2), theory: num(limit(100), 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Paths and chances in the tree" },
    { mark: "line", ink: "theory", label: "The lognormal model with 20% volatility" },
  ],
});

const MOST = 80;
const FIRST = 10;
const nAt = (t: number) => Math.round(FIRST + t * (MOST - FIRST));

/** Why the error jumps up and down. */
const cornerScene = scene<{ strike: number; cure: boolean }, { error: Float64Array; cured: Float64Array }>({
  title: "The corner between two nodes",
  description:
    "On the left, the payoff of the call close to its strike, with the last nodes of the tree as dots. The tree knows the payoff only at the dots, so it cannot tell it from the straight lines between them. If the corner lies between two dots, a shaded triangle sticks out above it. On the right, the error of the tree price for each number of steps. It is high when the triangle is large, and low when the corner sits on a dot.",
  initial: { strike: 100, cure: false },
  seconds: 12,
  controls: [
    { slider: "strike", label: "Strike", min: 85, max: 120, step: 1, text: (v) => num(v, 0) },
    { toggle: "cure", label: "Pay the average over each gap" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "With 100 steps the tree price is 2.0 hundredths **below** its limit of 10.45. How many hundredths above or below the limit is it with **101** steps?",
        min: -4,
        max: 4,
        step: 0.1,
        start: -2,
        truth: 1.7,
        format: (v) => (v > 0 ? `+${num(v, 1)}` : num(v, 1)),
        why: "It jumps over the limit. With 100 steps the strike lies on a node of the last day, and with 101 steps halfway between two nodes.",
      },
      caption: "Even numbers of steps have a node at the strike. Odd numbers have none, and the tree counts the shaded triangle as if it were payoff.",
    },
    {
      from: 0,
      to: 1,
      params: { strike: 110 },
      caption: "With the strike at 110 the nodes slide past the corner more slowly. The zigzag turns into **waves**, and a finer tree is often worse than a coarser one.",
    },
    {
      from: 0,
      to: 1,
      params: { strike: 110, cure: true },
      caption: "The cure: each node pays the **average** payoff over the gap around it. The gaps cover the line without holes, so the corner is always counted in full. The waves are gone.",
    },
  ],
  time: { name: "Steps", text: (t) => int(nAt(t)) },
  world: ({ strike }) => {
    const all = (f: (K: number, n: number) => number) => Float64Array.from({ length: MOST - FIRST + 1 }, (_, i) => 100 * (f(strike, FIRST + i) - limit(strike)));
    return { error: all(plain), cured: all(smooth) };
  },
  panels: ({ error, cured }, { strike, cure }) => {
    const [low, high] = [strike * 0.88, strike * 1.13];
    const numbers = range(FIRST, MOST, MOST - FIRST);
    return [
      chart({
        id: "corner",
        label: "The payoff near the strike and the last nodes of the tree",
        height: 330,
        span: 5,
        x: { min: low, max: high, ticks: [0.9, 1, 1.1].map((f) => strike * f), format: (v) => num(v, 0), label: "Share price on the last day" },
        y: { min: -0.02 * strike, max: 0.13 * strike, format: (v) => num(v, 0), label: "Payoff" },
        draw: (p, t, ink) => {
          const n = nAt(t);
          const m = sigma * Math.sqrt(T / n);
          const pay = (S: number) => Math.max(S - strike, 0);
          const nodes = Array.from({ length: n + 1 }, (_, j) => S0 * Math.exp((2 * j - n) * m));
          const i = nodes.findIndex((S) => S > strike * (1 + 1e-9));
          if (i > 0) {
            const xs = [nodes[i - 1], strike, nodes[i]];
            const chord = xs.map((S) => (pay(nodes[i]) * (S - nodes[i - 1])) / (nodes[i] - nodes[i - 1]));
            p.band(xs, [0, 0, pay(nodes[i])], chord, ink.random, 0.45);
          }
          p.line(nodes, nodes.map(pay), { color: ink.random, width: 1.5, dash: [4, 4] });
          p.line([low, strike, high], [0, 0, high - strike], { color: ink.theory, width: 3 });
          for (const S of nodes) if (S > low && S < high) p.dot(S, pay(S), ink.random, 5);
        },
      }),
      chart({
        id: "error",
        label: "Error of the tree price, in hundredths, against the number of steps",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: FIRST, max: MOST, label: "Number of steps" },
        y: { min: -26, max: 26, ticks: [-20, -10, 0, 10, 20], format: (v) => num(v, 0), label: "Error of the price, in hundredths" },
        draw: (p, t, ink) => {
          const shown = nAt(t) - FIRST + 1;
          p.rule("y", 0, { color: ink.theory, width: 1.5 });
          p.line(numbers, error, { color: ink.random, width: 1.2, alpha: cure ? 0.3 : 0.7, count: shown });
          if (!cure) for (let i = 0; i < shown; i++) p.dot(numbers[i], error[i], ink.random, 2.8);
          if (cure) p.line(numbers, cured, { color: ink.drift, width: 3, count: shown });
        },
        over: (p, t, ink) => {
          const i = nAt(t) - FIRST;
          p.dot(numbers[i], cure ? cured[i] : error[i], cure ? ink.drift : ink.random, 6);
        },
      }),
    ];
  },
  readouts: ({ error, cured }, { strike, cure }, t) => {
    const n = nAt(t);
    const [i, exact] = [n - FIRST, limit(strike)];
    const theta = place(strike, n);
    return [
      { label: cure ? "Price with the cure" : "Price of the tree", value: num(exact + (cure ? cured[i] : error[i]) / 100, 3), theory: num(exact, 3), ink: cure ? "drift" : "random" },
      { label: "Place of the strike in its gap", value: theta < 0.01 || theta > 0.99 ? "on a node" : pct(theta, 0) },
      { label: "The triangle adds about", value: num((100 * corner(strike, theta)) / n, 1), ink: "random" },
    ];
  },
  legend: (p) => [
    { mark: "line", ink: "theory", label: "The payoff, and the limit" },
    { mark: "dot", ink: "random", label: "What the tree sees" },
    ...(p.cure ? [{ mark: "line" as const, ink: "drift" as const, label: "With the cure" }] : []),
  ],
});

/** Even numbers of steps, evenly spaced on a log scale. */
const SIZES = [...new Set(Array.from(range(1.3, 3.31, 90), (e) => 2 * Math.round(10 ** e / 2)))];
const PAIRS = SIZES.filter((n) => n <= 400);

/** Errors on a log scale: what a hundred times more work buys. */
const lessWork = scene<{ strike: number }, { odd: number[]; one: number[]; two: number[] }>({
  title: "More steps, or better steps",
  description:
    "The size of the error against the number of steps. Both scales go up in factors of ten. The plain tree needs ten times the steps for a tenth of the error, and for most strikes its line has deep dips where the error changes its sign. The smoothed tree follows the same slope without dips. Two smoothed trees combined fall much faster. At 100 steps they are already more than a hundred times as precise.",
  initial: { strike: 100 },
  seconds: 9,
  controls: [{ slider: "strike", label: "Strike", min: 85, max: 120, step: 1, text: (v) => num(v, 0) }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Share and strike are at 100. To be within 0.001 of the limit, the plain tree needs 2,000 steps. Now smooth the payoff, and combine a tree of $n$ steps with one of half as many. How large must $n$ be?",
        min: 10,
        max: 1000,
        start: 1000,
        truth: 48,
        format: (v) => int(v),
        why: "Smoothing leaves an error of almost exactly $c/n$, with the same $c$ for both trees. So the two errors can be made to cancel, and what remains falls about like $1/n^2$.",
      },
      caption: "The blue line falls twice as steeply. **A better method beats a faster computer.**",
    },
    { from: 0, to: 1, params: { strike: 110 }, caption: "Strike 110. The plain tree dips and rises, because its error changes sign again and again. A dip is luck: you cannot see it unless you already know the answer." },
    { from: 0, to: 1, params: { strike: 90 }, caption: "Strike 90, the same picture. The cure does not need a lucky strike." },
  ],
  time: { name: "Steps", text: (t) => int(SIZES[Math.round(t * (SIZES.length - 1))]) },
  world: ({ strike }) => {
    const exact = limit(strike);
    const size = (f: (K: number, n: number) => number) => (n: number) => Math.max(Math.abs(f(strike, n) - exact), 1.1e-6);
    return { odd: SIZES.map(size((K, n) => plain(K, n + 1))), one: SIZES.map(size(smooth)), two: PAIRS.map(size(pair)) };
  },
  panels: ({ odd, one, two }) => [
    chart({
      id: "sizes",
      label: "Size of the error against the number of steps",
      height: 360,
      span: 12,
      scrub: true,
      x: { min: 20, max: 2000, log: true, ticks: [20, 50, 100, 200, 500, 1000], format: int, label: "Number of steps" },
      y: { min: 1e-6, max: 0.3, log: true, ticks: [1e-5, 1e-4, 1e-3, 1e-2, 1e-1], format: (v) => (v >= 0.001 ? String(+v.toPrecision(1)) : v.toExponential(0)), label: "Size of the error" },
      margin: { left: 60 },
      draw: (p, t, ink) => {
        const shown = Math.round(t * (SIZES.length - 1)) + 1;
        p.rule("y", 0.001, { color: ink.ink3, width: 1.2 });
        p.line(SIZES.map((n) => n + 1), odd, { color: ink.random, width: 2, count: shown });
        p.line(SIZES, one, { color: ink.theory, width: 2, count: shown });
        p.line(PAIRS, two, { color: ink.drift, width: 2.8, count: shown });
      },
    }),
  ],
  readouts: ({ odd, one, two }, _, t) => {
    const i = Math.round(t * (SIZES.length - 1));
    const small = (v: number) => (v < 1.2e-6 ? "under 0.000002" : num(v, 6));
    return [
      { label: "Error, plain tree", value: small(odd[i]), ink: "random" },
      { label: "Error, smoothed", value: small(one[i]), ink: "theory" },
      { label: `Error, two smoothed trees${i >= PAIRS.length ? `, at ${PAIRS.at(-1)} steps` : ""}`, value: small(two[Math.min(i, PAIRS.length - 1)]), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Plain tree, odd numbers of steps" },
    { mark: "line", ink: "theory", label: "Payoff smoothed" },
    { mark: "line", ink: "drift", label: "Two smoothed trees combined" },
  ],
});

export const scenes = { "the-right-step": rightStep, "corner-between-nodes": cornerScene, "better-steps": lessWork };
