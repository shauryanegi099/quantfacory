import { chart, range, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { LEVELS, PAYS, read, repeat, solve, TRUE, X, type Contract, type Start, type Table } from "./maths";

const level = (t: number) => Math.min(LEVELS, Math.round(t * LEVELS));
const SEEN = range(75, 125, 200);
const pct = (v: number) => `${num(100 * v, 0)}%`;

const worst = scene<{ contract: string; width: number }, { any: Table; low: Table; high: Table; best: Table }>({
  title: "The worst volatility",
  description:
    "A seller knows only that the volatility stays between 15 and 25 percent. The value is solved backwards from the payoff. At each share price the worse of the two volatilities is used. For a butterfly this is the low one near 100, where the curve bends down, and the high one outside, where it bends up. The price for safety is 4.2. With a known volatility it would be 3.5 at 15 percent and 2.2 at 25 percent, so it is higher than both. For a call the worst volatility is 25 percent everywhere.",
  initial: { contract: "butterfly", width: 0.05 },
  seconds: 9,
  controls: [
    {
      choice: "contract",
      label: "You sold a",
      options: [
        { value: "butterfly", label: "butterfly 90, 100, 110" },
        { value: "spread", label: "spread 95, 105" },
        { value: "call", label: "call, strike 100" },
      ],
    },
    { slider: "width", label: "Volatility: 20% plus or minus", min: 0.01, max: 0.07, step: 0.01, text: pct },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A butterfly pays 10 if the share ends at 100, and nothing below 90 or above 110. It costs 3.5 if the volatility is 15%, and 2.2 if it is 25%. You know only that the volatility stays between the two. What must you charge to be safe on every path?",
        min: 1,
        max: 8,
        step: 0.1,
        start: 3.5,
        truth: 4.2,
        format: (v) => num(v, 1),
        why: "The volatility may change. Near 100 a calm market is bad for you, and further away a wild one is. The worst path uses both.",
      },
      caption: "At each point we take the worse volatility. **Where the curve bends down it is the low one, and where it bends up the high one.** The dashed curve uses one volatility for all points, the more expensive of the two.",
    },
    {
      from: 0,
      to: 1,
      params: { contract: "call" },
      predict: {
        question: "Now you sold a call. Is the safe price again higher than the price at 15% and the price at 25%?",
        options: ["Yes, higher than both", "No, it is the price at 25%", "No, it is the average"],
        answer: 1,
        reveal: "The value of a call bends up everywhere. So 25% is the worst volatility at each point.",
      },
      caption: "The two curves are one. **If the bend never changes its sign, one volatility is the worst for all points.**",
    },
    { from: 0, to: 1, params: { contract: "spread" }, caption: "A spread bends up on the left and down on the right. The worst volatility jumps once, near 100. The safe price is 5.6, and each single volatility gives about 4.7 to 4.8." },
  ],
  time: { name: "Months before the end", text: (t) => num((6 * level(t)) / LEVELS, 1) },
  world: ({ contract, width }) => {
    const c = contract as Contract;
    const low = solve(c, 0.2 - width, 0.2 - width);
    const high = solve(c, 0.2 + width, 0.2 + width);
    const now = (x: Table) => read(x, x.value[LEVELS], 100);
    return { any: solve(c, 0.2 - width, 0.2 + width), low, high, best: now(low) > now(high) ? low : high };
  },
  panels: ({ any, best }, { contract, width }) => {
    const pays = SEEN.map(PAYS[contract as Contract]);
    const show = (x: Table, t: number) => SEEN.map((S) => read(x, x.value[level(t)], S));
    const used = (t: number) => SEEN.map((S) => 100 * (read(any, any.bend[Math.max(1, level(t))], S) > -1e-6 ? 0.2 + width : 0.2 - width));
    return [
      chart({
        id: "value",
        label: "Value, by share price",
        height: 340,
        span: 7,
        x: { min: 75, max: 125, ticks: [80, 90, 100, 110, 120], label: "Share price" },
        y: { min: 0, max: 1.1 * Math.max(...pays), label: "Value" },
        still: (p, ink) => p.line(SEEN, pays, { color: ink.ink3, width: 1.5, dash: [2, 4] }),
        draw: (p, t, ink) => {
          p.line(SEEN, show(best, t), { color: ink.theory, width: 2.5, dash: [6, 4] });
          p.line(SEEN, show(any, t), { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => p.dot(100, read(any, any.value[level(t)], 100), ink.drift),
      }),
      chart({
        id: "used",
        label: "The worst volatility at that moment",
        height: 340,
        span: 5,
        x: { min: 75, max: 125, ticks: [80, 100, 120], label: "Share price" },
        y: { min: 0, max: 32, ticks: [0, 10, 20, 30], format: (v) => `${num(v, 0)}%`, label: "Volatility" },
        draw: (p, t, ink) => p.line(SEEN, used(t), { color: ink.random, width: 3 }),
      }),
    ];
  },
  readouts: ({ any, low, high }, { width }, t) => {
    const at = (x: Table) => num(read(x, x.value[level(t)], 100), 2);
    return [
      { label: "Safe price at 100", value: at(any), ink: "drift" },
      { label: `If it is ${pct(0.2 - width)} for sure`, value: at(low), ink: "theory" },
      { label: `If it is ${pct(0.2 + width)} for sure`, value: at(high), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Safe for every volatility" },
    { mark: "dash", ink: "theory", label: "One volatility, the more expensive one" },
    { mark: "line", ink: "random", label: "Worst volatility" },
    { mark: "dash", ink: "ink3", label: "Payoff" },
  ],
});

const LINE = range(-1, 1, 200);
const SHAPES: Record<string, (x: number) => number> = {
  peak: (x) => 1 - Math.abs(x),
  valley: (x) => 0.5 - Math.abs(Math.abs(x) - 0.5),
  down: (x) => Math.abs(x) - 1,
};
const slope = (t: number) => -1 + 2 * t;

const touch = scene<{ shape: string }, { f: (x: number) => number; above: boolean }>({
  title: "Touch the kink",
  description:
    "Three functions have slope plus or minus one on every piece and are zero at both ends. A smooth curve touches the kink in the middle, and its slope there swings from minus one to one. At a peak the curve touches from above, and the rule asks for a slope of size at most one. Every curve passes. At a valley the curve touches from below, and the rule asks for a size of at least one. The flat curve fails, so the functions with a valley are thrown out.",
  initial: { shape: "peak" },
  seconds: 8,
  controls: [
    {
      choice: "shape",
      label: "Function",
      options: [
        { value: "peak", label: "One peak" },
        { value: "valley", label: "Two peaks, one valley" },
        { value: "down", label: "Upside down" },
      ],
    },
  ],
  steps: [
    { from: 0, to: 1, caption: "The function has no slope at the peak. So we ask the smooth curves that touch it from above. Their slopes lie between −1 and 1. **From above, the size must be at most 1. All of them pass.**" },
    {
      from: 0,
      to: 0.5,
      params: { shape: "valley" },
      predict: {
        question: "This function also has slope 1 or −1 on every piece. In the middle it has a valley. From below, the size of the slope must be at least 1. Does the valley pass?",
        options: ["Yes, like the peak", "No, a flat curve touches it, too"],
        answer: 1,
        reveal: "The flat curve has slope 0, and 0 is not at least 1. One curve that fails is enough.",
      },
      caption: "A valley can be touched from below by a flat curve. **The rule throws this function out.**",
    },
    { from: 0, to: 0.5, params: { shape: "down" }, caption: "The first function upside down has a valley, too, and it fails. Of all functions with slope 1 or −1, **only the one with a single peak is left.** It is the distance to the nearer end." },
  ],
  time: { name: "Slope of the smooth curve", text: (t) => num(slope(t), 2) },
  world: ({ shape }) => ({ f: SHAPES[shape], above: shape === "peak" }),
  panels: ({ f, above }) => {
    const V = LINE.map(f);
    return [
      chart({
        id: "function",
        label: "The function and a smooth curve that touches it",
        height: 340,
        span: 7,
        x: { min: -1, max: 1, ticks: [-1, -0.5, 0, 0.5, 1], label: "Place" },
        y: { min: Math.min(...V) - 0.5, max: Math.max(...V) + 0.4, label: "V" },
        still: (p, ink) => p.line(LINE, V, { color: ink.drift, width: 3 }),
        draw: (p, t, ink) => {
          const near = LINE.filter((x) => Math.abs(x) <= 0.45);
          p.line(near, near.map((x) => f(0) + slope(t) * x + (above ? 0.7 : -0.7) * x * x), { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => p.dot(0, f(0), ink.random),
      }),
      chart({
        id: "allowed",
        label: above ? "From above: at most 1" : "From below: at least 1",
        height: 340,
        span: 5,
        x: { min: -1, max: 1, ticks: [-1, 0, 1], label: "Slope of the smooth curve" },
        y: { min: 0, max: 1.5, ticks: [0, 0.5, 1, 1.5], label: "Size of the slope" },
        still: (p, ink) => {
          const all = Float64Array.of(-1, 1);
          p.band(all, Float64Array.of(above ? 0 : 1, above ? 0 : 1), Float64Array.of(above ? 1 : 1.5, above ? 1 : 1.5), ink.theory, 0.16);
          p.rule("y", 1, { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(Float64Array.of(-1, 0, 1), Float64Array.of(1, 0, 1), { color: ink.ink3, width: 2 });
        },
        over: (p, t, ink) => p.dot(slope(t), Math.abs(slope(t)), ink.random),
      }),
    ];
  },
  readouts: ({ above }, _, t) => [
    { label: "Size of the slope", value: num(Math.abs(slope(t)), 2), ink: "random" },
    { label: "Needed", value: above ? "at most 1" : "at least 1", ink: "theory" },
    { label: "Passes", value: above || Math.abs(slope(t)) > 0.999 ? "yes" : "no", ink: "drift" },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Function" },
    { mark: "line", ink: "random", label: "Smooth curve" },
    { mark: "band", ink: "theory", label: "Allowed" },
  ],
});

const USES = 60;
const count = (t: number) => Math.min(USES, Math.round(t * USES));

const again = scene<{ start: string; seed: number }, ReturnType<typeof repeat>>({
  title: "One rule finds the right kink",
  description:
    "A corridor with a door at each end, and 101 marks on the floor. The rule says: my distance is one step more than the smaller distance of my two neighbours. It starts from a function with five peaks, from zero, from numbers that are too large, or from random numbers. After 50 uses it is the same each time: the distance to the nearer door, with one peak in the middle.",
  initial: { start: "teeth", seed: 4 },
  seconds: 8,
  controls: [
    {
      choice: "start",
      label: "Start from",
      options: [
        { value: "teeth", label: "five peaks" },
        { value: "zero", label: "zero" },
        { value: "high", label: "too large" },
        { value: "random", label: "random numbers" },
      ],
    },
    { seed: true, when: ({ start }) => start === "random" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "The start has five peaks, and its slope is 1 or −1 on each piece. The rule: one step more than the smaller neighbour. What happens to the four valleys?",
        options: ["They stay", "They are filled up", "They get deeper"],
        answer: 1,
        reveal: "At a valley both neighbours are higher. So the rule raises it, and it goes on until no valley is left.",
      },
      caption: "The valleys fill up from below. **After 50 uses one peak is left, and nothing changes any more.**",
    },
    { from: 0, to: 1, params: { start: "high" }, caption: "Numbers that are too large are corrected from the doors inwards. The end is the same." },
    { from: 0, to: 1, params: { start: "random" }, caption: "Random numbers, the same end. **The rule never asks for a derivative.** It only compares neighbours, and it takes the smaller one." },
  ],
  time: { name: "Uses of the rule", text: (t) => num(count(t), 0) },
  world: ({ start, seed }) => repeat(start as Start, seed, USES),
  panels: ({ values, error }) => [
    chart({
      id: "corridor",
      label: "Distance to the nearer door",
      height: 340,
      span: 7,
      x: { min: -1, max: 1, ticks: [-1, -0.5, 0, 0.5, 1], label: "Place in the corridor" },
      y: { min: 0, max: 1.08 * Math.max(...values.flatMap((V) => Array.from(V))), label: "Distance" },
      still: (p, ink) => p.line(X, TRUE, { color: ink.theory, width: 2, dash: [6, 4] }),
      draw: (p, t, ink) => p.line(X, values[count(t)], { color: ink.drift, width: 3 }),
    }),
    chart({
      id: "error",
      label: "Largest error",
      height: 340,
      span: 5,
      x: { min: 0, max: USES, ticks: [0, 20, 40, 60], label: "Uses of the rule" },
      y: { min: 0, max: 1.1 * Math.max(...error), label: "Largest error" },
      draw: (p, t, ink) => p.line(Float64Array.from(error.keys()), Float64Array.from(error), { color: ink.random, width: 2.5, count: count(t) + 1 }),
      over: (p, t, ink) => p.dot(count(t), error[count(t)], ink.random),
    }),
  ],
  readouts: ({ values, error }, _, t) => [
    { label: "Value in the middle", value: num(values[count(t)][50], 2), ink: "drift" },
    { label: "Largest error", value: num(error[count(t)], 2), ink: "random" },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "After so many uses" },
    { mark: "dash", ink: "theory", label: "Distance to the nearer door" },
    { mark: "line", ink: "random", label: "Largest error" },
  ],
});

export const scenes = { "the-worst-volatility": worst, "touch-the-kink": touch, "one-rule-finds-the-right-kink": again };
