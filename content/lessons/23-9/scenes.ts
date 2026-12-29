import { chart, range, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { carry, join, LATER, SOON, uncross, USUAL, type Contract, type Shape } from "./maths";

const pairs = scene<{ count: number; seed: number }, ReturnType<typeof uncross>>({
  title: "Uncross the pairs",
  description:
    "Twelve points above and twelve below, joined in pairs by chance. The lines cross many times. In each step two neighbours whose lines cross change partners. The average distance of the partners never rises. When no lines cross any more, the points are paired in sorted order, and no other pairing is shorter.",
  initial: { count: 12, seed: 3 },
  seconds: 9,
  controls: [{ slider: "count", label: "Pairs", min: 4, max: 20, step: 1, text: (v) => num(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "Each point above must get one partner below. You want the average distance to be as short as possible. What do you do?",
        options: ["Give each point its nearest partner, one after the other", "Sort both rows and pair them in this order", "Try all pairings, there is no rule"],
        answer: 1,
        reveal: "If two lines cross, changing the partners never makes the sum longer. Without crossings the order is the same above and below.",
      },
      caption: "Each step removes one crossing. The sum of the distances falls or stays the same. **At the end both rows are in the same order.**",
    },
    { from: 0, to: 1, params: { count: 4, seed: 51 }, caption: "With four pairs you can follow each change of partners. Five changes remove all crossings, and the average distance falls from 2.7 to 0.8." },
    { from: 0, to: 1, params: { count: 20 }, caption: "With 20 pairs there are more than two billion billion pairings. **Sorting finds the best one at once.**" },
  ],
  time: { name: "Part of the crossings removed", text: (t) => `${num(100 * t, 0)}%` },
  world: ({ count, seed }) => uncross(count, seed),
  panels: ({ top, bottom, states, cost }) => {
    const at = (t: number) => Math.min(states.length - 1, Math.round(t * (states.length - 1)));
    const wide = Math.max(3, ...[...top, ...bottom].map(Math.abs)) * 1.08;
    return [
      chart({
        id: "pairs",
        label: "Partners",
        height: 340,
        span: 7,
        x: { min: -wide, max: wide, label: "Place" },
        y: { min: -0.15, max: 1.15, ticks: [], label: "" },
        draw: (p, t, ink) => {
          states[at(t)].forEach((j, i) => p.line(Float64Array.of(top[i], bottom[j]), Float64Array.of(1, 0), { color: ink.ink3, width: 1.75 }));
          top.forEach((x) => p.dot(x, 1, ink.drift, 5));
          bottom.forEach((x) => p.dot(x, 0, ink.random, 5));
        },
      }),
      chart({
        id: "sum",
        label: "Average distance of the partners",
        height: 340,
        span: 5,
        x: { min: 0, max: Math.max(1, states.length - 1), label: "Changes of partners" },
        y: { min: 0, max: 1.1 * cost[0], label: "Average distance" },
        still: (p, ink) => p.rule("y", cost[cost.length - 1], { color: ink.theory, width: 2, dash: [6, 4] }),
        draw: (p, t, ink) => p.line(Float64Array.from(cost.keys()), Float64Array.from(cost), { color: ink.random, width: 2.5, count: at(t) + 1 }),
        over: (p, t, ink) => p.dot(at(t), cost[at(t)], ink.random),
      }),
    ];
  },
  readouts: ({ states, cost }, _, t) => {
    const i = Math.min(states.length - 1, Math.round(t * (states.length - 1)));
    return [
      { label: "Average distance", value: num(cost[i], 2), ink: "random" },
      { label: "Shortest possible", value: num(cost[cost.length - 1], 2), ink: "theory" },
      { label: "Crossings left", value: num(states.length - 1 - i, 0) },
    ];
  },
  legend: [
    { mark: "dot", ink: "drift", label: "Above" },
    { mark: "dot", ink: "random", label: "Below" },
    { mark: "dash", ink: "theory", label: "Sorted order" },
  ],
});

const BINS = 44;
const EDGES = range(-6.5, 6.5, BINS);
const WIDE = EDGES[1] - EDGES[0];
const heights = (values: Float64Array) => {
  const out = new Float64Array(BINS);
  values.forEach((v) => out[Math.max(0, Math.min(BINS - 1, Math.floor((v - EDGES[0]) / WIDE)))]++);
  return out.map((c) => (100 * c) / values.length);
};
const SHAPES = [
  { value: "crash", label: "Rare crashes" },
  { value: "wider", label: "Twice as wide" },
  { value: "shift", label: "One percent higher" },
];

const earth = scene<{ shape: string }, ReturnType<typeof carry>>({
  title: "Carry one distribution to the other",
  description:
    "Six hundred daily returns from a normal distribution are carried to another one. Each return moves in a straight line to its partner in sorted order. The average length of the way is the distance of the two distributions. If the whole distribution shifts by one percent, the distance is 1. If it becomes twice as wide, it is 0.8. If one day in ten becomes a crash, and the other days a little better, it is 0.46, although the average hardly changes.",
  initial: { shape: "crash" },
  seconds: 7,
  controls: [{ choice: "shape", label: "New distribution", options: SHAPES }],
  steps: [
    { from: 0, to: 1, caption: "The worst tenth of the days is carried far to the left. All others move a little to the right. **The average way is 0.46%, although the mean return changes by only 0.04%.**" },
    {
      from: 0,
      to: 1,
      params: { shape: "shift" },
      predict: {
        question: "Now every return is one percent higher. How far apart are the two distributions?",
        options: ["1.0, each part moves by one", "0.8", "It depends on the width"],
        answer: 0,
        reveal: "All parts take the same way. A shift by 1 is a distance of 1, for any shape.",
      },
      caption: "On the right the line runs beside the diagonal, always one above it.",
    },
    { from: 0, to: 1, params: { shape: "wider" }, caption: "Twice as wide: the middle stays, and the ends move far. The average way is 0.80. **On the right the line is steeper than the diagonal.**" },
  ],
  time: { name: "Part of the way", text: (t) => `${num(100 * t, 0)}%` },
  world: ({ shape }) => carry(shape as Shape),
  panels: ({ from, to }) => {
    const middle = EDGES.slice(0, BINS).map((e) => e + WIDE / 2);
    const goal = heights(to);
    const start = heights(from);
    return [
      chart({
        id: "heap",
        label: "Distribution of the returns",
        height: 340,
        span: 7,
        x: { min: -6.5, max: 6.5, ticks: [-6, -3, 0, 3, 6], label: "Return, %" },
        y: { min: 0, max: 1.15 * Math.max(...goal, ...start), format: (v) => `${num(v, 0)}%`, label: "Days" },
        still: (p, ink) => {
          p.line(middle, start, { color: ink.ink3, width: 1.5, dash: [2, 4] });
          p.line(middle, goal, { color: ink.theory, width: 2, dash: [6, 4] });
        },
        draw: (p, t, ink) => p.bars(EDGES.slice(0, BINS), WIDE, heights(from.map((v, i) => v + t * (to[i] - v))), ink.drift, { alpha: 0.55, gap: 1 }),
      }),
      chart({
        id: "way",
        label: "Where each return goes",
        height: 340,
        span: 5,
        x: { min: -3.2, max: 3.2, ticks: [-3, 0, 3], label: "Old return, %" },
        y: { min: -6.5, max: 6.5, ticks: [-6, -3, 0, 3, 6], label: "New return, %" },
        still: (p, ink) => {
          p.line(Float64Array.of(-3.2, 3.2), Float64Array.of(-3.2, 3.2), { color: ink.ink3, width: 1.5, dash: [2, 4] });
          p.line(from, to, { color: ink.theory, width: 2, dash: [6, 4] });
        },
        draw: (p, t, ink) => p.line(from, from.map((v, i) => v + t * (to[i] - v)), { color: ink.drift, width: 3 }),
      }),
    ];
  },
  readouts: ({ from, to, distance }, _, t) => [
    { label: "Average way so far", value: num(t * distance, 2), ink: "drift" },
    { label: "Distance", value: num(distance, 2), ink: "theory" },
    { label: "Worst day in 600 goes to", value: num(from[0] + t * (to[0] - from[0]), 1) },
  ],
  legend: [
    { mark: "bar", ink: "drift", label: "On the way" },
    { mark: "dash", ink: "ink3", label: "Old" },
    { mark: "dash", ink: "theory", label: "New" },
  ],
});

const CONTRACTS = [
  { value: "move", label: "size of the move" },
  { value: "square", label: "square of the move" },
  { value: "both", label: "100 if both above 105" },
  { value: "average", label: "call on the average" },
];
const limits = scene<{ contract: string; fair: string }, ReturnType<typeof join>>({
  title: "All prices that fit",
  description:
    "Option prices fix the distribution of a share after three and after six months. They do not fix how the two belong together. Each picture on the left is a way to join them, with a dot for each pair of prices. All of these ways fit all options, and on average the share does not move in between. The price of the size of the move from month three to month six can be anything from 3.6 to 9.8. The usual model says 8.0. The square of the move has only one possible price.",
  initial: { contract: "move", fair: "yes" },
  seconds: 9,
  controls: [
    { choice: "contract", label: "Contract pays the", options: CONTRACTS },
    {
      choice: "fair",
      label: "Ways to join",
      options: [
        { value: "yes", label: "no free money" },
        { value: "no", label: "any" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A contract pays the size of the move of a share from month 3 to month 6. The usual model says 8.0. All options for both dates are quoted, and the model fits them all. What is the lowest price that still fits all these options, without free money for anybody?",
        min: 0,
        max: 15,
        step: 0.1,
        start: 8,
        truth: 3.6,
        format: (v) => num(v, 1),
        why: "Options say where the share is after 3 months and where it is after 6. They do not say how it gets from one to the other.",
      },
      caption: "We go from the most expensive way to the cheapest. At first the share always moves up or down. **At the end it mostly stays where it is, and rarely jumps far.** Both fit every option.",
    },
    {
      from: 0,
      to: 1,
      params: { contract: "square" },
      predict: {
        question: "Now the contract pays the square of the move. How wide is the range of prices?",
        options: ["Wider than before", "About the same", "There is only one price"],
        answer: 2,
        reveal: "The average square is the average of the later price squared minus that of the earlier one. Both are fixed by the options.",
      },
      caption: "Different ways, the same price, 101.5. **This contract can be copied with options, whatever the share does.**",
    },
    { from: 0, to: 1, params: { contract: "both" }, caption: "100 if the share is above 105 on both dates: from 22.0 down to 9.2. The usual model says 20.5, close to the upper end." },
  ],
  time: { name: "From the highest to the lowest price", text: (t) => `${num(100 * t, 0)}%` },
  world: ({ contract, fair }) => join(contract as Contract, fair === "yes"),
  panels: (j, { contract }) => {
    const usual = USUAL[contract as Contract];
    const wide = Math.max(j.highest, usual);
    return [
      chart({
        id: "ways",
        label: "How the two dates are joined",
        height: 360,
        span: 7,
        x: { min: 66, max: 134, ticks: [70, 85, 100, 115, 130], label: "Price after 3 months" },
        y: { min: 55, max: 155, ticks: [60, 80, 100, 120, 140], label: "Price after 6 months" },
        still: (p, ink) => p.line(Float64Array.of(66, 134), Float64Array.of(66, 134), { color: ink.ink3, width: 1.5, dash: [2, 4] }),
        draw: (p, t, ink) =>
          SOON.forEach((x, a) =>
            LATER.forEach((y, b) => {
              const k = a * LATER.length + b;
              const chance = (1 - t) * j.high[k] + t * j.low[k];
              if (chance > 1e-4) p.dot(x, y, ink.drift, 1 + 30 * Math.sqrt(chance));
            }),
          ),
      }),
      chart({
        id: "price",
        label: "Price of the contract",
        height: 360,
        span: 5,
        x: { min: 0, max: 1, ticks: [0, 1], format: (v) => (v < 0.5 ? "highest" : "lowest"), label: "Way to join" },
        y: { min: 0, max: 1.15 * wide, label: "Price" },
        still: (p, ink) => p.rule("y", usual, { color: ink.theory, width: 2, dash: [6, 4] }),
        draw: (p, t, ink) => p.line(Float64Array.of(0, Math.max(t, 1e-6)), Float64Array.of(j.highest, j.highest + t * (j.lowest - j.highest)), { color: ink.random, width: 3 }),
        over: (p, t, ink) => p.dot(t, j.highest + t * (j.lowest - j.highest), ink.random),
      }),
    ];
  },
  readouts: (j, { contract }, t) => [
    { label: "Price with this way", value: num(j.highest + t * (j.lowest - j.highest), 2), ink: "random" },
    { label: "Usual model", value: num(USUAL[contract as Contract], 2), ink: "theory" },
    { label: "Range", value: `${num(j.lowest, 1)} to ${num(j.highest, 1)}` },
  ],
  legend: [
    { mark: "dot", ink: "drift", label: "Probability of a pair of prices" },
    { mark: "dash", ink: "ink3", label: "No move" },
    { mark: "line", ink: "random", label: "Price" },
    { mark: "dash", ink: "theory", label: "Usual model" },
  ],
});

export const scenes = { "uncross-the-pairs": pairs, "carry-one-distribution-to-the-other": earth, "all-prices-that-fit": limits };
