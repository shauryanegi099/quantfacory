import { chart, range, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { costWithFunds, play, sizes, TIME, withFunds, type Round } from "./maths";

const HOURS = TIME.map((t) => 6.5 * t);
const ROUNDS = 14;
const round = (t: number) => Math.min(ROUNDS, Math.round(t * ROUNDS));
const fallControl = { slider: "fall" as const, label: "Fall of the price if all sell", min: 0.2, max: 1.4, step: 0.1, text: (v: number) => num(v, 1) };
const day = { min: 0, max: 6.5, ticks: [0, 2, 4, 6], label: "Hours since the opening" };

const race = scene<{ fall: number }, Round[]>({
  title: "Everybody sells first",
  description:
    "All funds must sell the same share today. If all sell evenly, each pays 0.60 per share. Against such a crowd the best answer is to sell very early, which costs only 0.39. So in each round half of the funds switch to the best answer. The crowd sells earlier and earlier, and the best answer gets more expensive. After about ten rounds the two plans are the same. Nobody can gain any more, and each pays 0.75.",
  initial: { fall: 1 },
  seconds: 9,
  controls: [fallControl],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Very many funds must sell the same share today. If all sell evenly, each pays 0.60 per share: 0.50 because the price falls by 1.00 on the way, and 0.10 for the speed. Now each fund does what is best for itself. What does each pay?",
        min: 0.2,
        max: 1.2,
        step: 0.01,
        start: 0.6,
        truth: 0.75,
        format: (v) => num(v, 2),
        why: "Each one tries to sell before the others. The price falls just as far, and all have paid more for speed.",
      },
      caption: "In each round half of the funds switch to the best answer to the crowd. **The lines meet where nobody can gain by switching.** Each fund has done its best, and all are worse off.",
    },
    {
      from: 0,
      to: 0.03,
      predict: {
        question: "Back to the start: all sell evenly. One fund looks for its cheapest plan. What does it do?",
        options: ["It sells evenly, too", "It waits until the others are done", "It sells more than it has, and buys back later"],
        answer: 2,
        reveal: "It uses the fall that the others cause. The dashed line goes below zero.",
      },
      caption: "The first one to leave the crowd pays 0.39 instead of 0.60. **This gain is what starts the race.**",
    },
    { from: 0, to: 1, params: { fall: 0.2 }, caption: "If the crowd moves the price by 0.20 only, there is little to gain. The plans stay nearly even, and the race costs almost nothing." },
  ],
  time: { name: "Round", text: (t) => num(round(t), 0) },
  world: ({ fall }) => play(fall, ROUNDS),
  panels: (game) => {
    const low = Math.min(0, ...game.flatMap((r) => Array.from(r.best)));
    const pays = [...game.map((r) => r.pays), ...game.map((r) => r.bestPays)];
    const x = range(0, ROUNDS, ROUNDS);
    return [
      chart({
        id: "plans",
        label: "Shares left, during the day",
        height: 340,
        span: 7,
        x: day,
        y: { min: low * 1.15, max: 1.05, label: "Part of the order" },
        still: (p, ink) => {
          p.line(HOURS, TIME.map((t) => 1 - t), { color: ink.ink3, width: 1.5, dash: [2, 4] });
          if (low < 0) p.rule("y", 0, { color: ink.ink3, width: 1 });
        },
        draw: (p, t, ink) => {
          p.line(HOURS, game[round(t)].best, { color: ink.random, width: 2.5, dash: [6, 4] });
          p.line(HOURS, game[round(t)].crowd, { color: ink.drift, width: 3 });
        },
      }),
      chart({
        id: "pays",
        label: "Cost per share, by round",
        height: 340,
        span: 5,
        x: { min: 0, max: ROUNDS, ticks: [0, 5, 10], label: "Round" },
        y: { min: 0, max: 1.15 * Math.max(...pays), label: "Cost per share" },
        draw: (p, t, ink) => {
          p.line(x, Float64Array.from(game, (r) => r.bestPays), { color: ink.random, width: 2.5, dash: [6, 4], count: round(t) + 1 });
          p.line(x, Float64Array.from(game, (r) => r.pays), { color: ink.drift, width: 3, count: round(t) + 1 });
        },
        over: (p, t, ink) => {
          p.dot(round(t), game[round(t)].bestPays, ink.random);
          p.dot(round(t), game[round(t)].pays, ink.drift);
        },
      }),
    ];
  },
  readouts: (game, _, t) => [
    { label: "The crowd pays", value: num(game[round(t)].pays, 2), ink: "drift" },
    { label: "The best answer pays", value: num(game[round(t)].bestPays, 2), ink: "random" },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Crowd" },
    { mark: "dash", ink: "random", label: "Best answer to it" },
    { mark: "dash", ink: "ink3", label: "Evenly" },
  ],
});

const FUNDS = [1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 40];
const LAST = FUNDS.length - 1;
const at = (t: number) => Math.min(LAST, Math.round(t * LAST));

const many = scene<{ fall: number }, { plans: Float64Array[]; costs: number[]; limit: Float64Array; limitCost: number }>({
  title: "From one fund to very many",
  description:
    "The same total order is shared by one fund, by two, and by up to forty. One fund alone sells evenly and pays 0.60 per share. With two funds the race begins, and each pays 0.65. With ten it is 0.73. The curves approach the plan for very many funds, which is much easier to compute, and its cost of 0.75.",
  initial: { fall: 1 },
  seconds: 8,
  controls: [fallControl],
  steps: [
    {
      from: 0,
      to: 1 / LAST,
      predict: {
        question: "One fund sells everything alone. Now the same order is split between two funds that do not talk to each other. The price falls by the same amount in the end. What changes?",
        options: ["Nothing, the total is the same", "Both sell earlier and pay more", "Both sell later and pay less"],
        answer: 1,
        reveal: "Half of the fall is now caused by the other one. Each tries to sell before it happens.",
      },
      caption: "Alone, there is nobody to run from. **Two are enough for a race.**",
    },
    { from: 1 / LAST, to: 1, caption: "With more funds the plan moves towards the dashed one, for very many. With 10 funds the cost is 0.73, and in the limit 0.75. **The limit is the easy problem: one fund against one crowd.**" },
    { from: 0, to: 1, params: { fall: 0.3 }, caption: "With a fall of 0.30 the picture is the same, only milder." },
  ],
  time: { name: "Number of funds", text: (t) => num(FUNDS[at(t)], 0) },
  world: ({ fall }) => ({
    plans: FUNDS.map((n) => withFunds(n, fall)),
    costs: FUNDS.map((n) => costWithFunds(n, fall)),
    limit: withFunds(Infinity, fall),
    limitCost: costWithFunds(Infinity, fall),
  }),
  panels: ({ plans, costs, limit, limitCost }) => [
    chart({
      id: "left",
      label: "Shares left, during the day",
      height: 340,
      span: 7,
      x: day,
      y: { min: 0, max: 1.05, label: "Part of the order" },
      still: (p, ink) => p.line(HOURS, limit, { color: ink.theory, width: 2.5, dash: [6, 4] }),
      draw: (p, t, ink) => p.line(HOURS, plans[at(t)], { color: ink.drift, width: 3 }),
    }),
    chart({
      id: "cost",
      label: "Cost per share, by number of funds",
      height: 340,
      span: 5,
      x: { min: 0, max: 41, ticks: [1, 10, 20, 30, 40], label: "Number of funds" },
      y: { min: 0, max: 1.2 * limitCost, label: "Cost per share" },
      still: (p, ink) => p.rule("y", limitCost, { color: ink.theory, width: 2, dash: [6, 4] }),
      draw: (p, t, ink) => p.line(Float64Array.from(FUNDS), Float64Array.from(costs), { color: ink.drift, width: 2.5, count: at(t) + 1 }),
      over: (p, t, ink) => p.dot(FUNDS[at(t)], costs[at(t)], ink.drift),
    }),
  ],
  readouts: ({ costs, limitCost }, _, t) => [
    { label: "Each pays", value: num(costs[at(t)], 3), ink: "drift" },
    { label: "With very many funds", value: num(limitCost, 3), ink: "theory" },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "This number of funds" },
    { mark: "dash", ink: "theory", label: "Very many funds" },
  ],
});

const COUNT = 400;
const SHOWN = 40;
const BINS = 24;
const crowd = scene<{ fall: number; seed: number }, { size: Float64Array; middle: Float64Array }>({
  title: "A crowd of different sizes",
  description:
    "Four hundred funds with orders of different size, one unit on average. On the left the holdings of 40 of them during the day, with the average as a thick line. Every fund follows the average, and it sells what it has more than the average evenly over the day. On the right the distribution of all holdings. It moves to the left quickly at first and gets narrower until the evening, when all are at zero.",
  initial: { fall: 1, seed: 5 },
  seconds: 9,
  controls: [fallControl, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.7,
      predict: {
        question: "The orders have different sizes. Must each fund know the orders of all others to find its best plan?",
        options: ["Yes, of all 399", "Only the total speed of the crowd", "Only its own order"],
        answer: 1,
        reveal: "The price depends on the total alone. The single funds are too small to matter.",
      },
      caption: "Each fund looks only at the thick line, the average of all. **And the average is made by the funds themselves.** The two must fit together.",
    },
    { from: 0, to: 0.25, caption: "In the first hours the whole distribution moves to the left. All race at the same speed, whatever their size." },
    { from: 0, to: 1, params: { fall: 0.2 }, caption: "With a small fall the race is slow. The distribution moves evenly and becomes narrower all day." },
  ],
  time: { name: "Hours", text: (t) => num(6.5 * t, 1) },
  world: ({ fall, seed }) => ({ size: sizes(COUNT, seed), middle: withFunds(Infinity, fall) }),
  panels: ({ size, middle }) => {
    const path = (s: number) => TIME.map((t, i) => middle[i] + (s - 1) * (1 - t));
    const edges = range(-0.5, 3.3, BINS);
    const wide = edges[1] - edges[0];
    const bars = (t: number) => {
      const i = Math.round(t * (TIME.length - 1));
      const out = new Float64Array(BINS);
      size.forEach((s) => out[Math.max(0, Math.min(BINS - 1, Math.floor((middle[i] + (s - 1) * (1 - TIME[i]) - edges[0]) / wide)))]++);
      return out.map((c) => (100 * c) / size.length);
    };
    return [
      chart({
        id: "each",
        label: "Shares left, 40 of the funds",
        height: 340,
        span: 7,
        x: day,
        y: { min: -0.5, max: 1.05 * Math.max(...size.slice(0, SHOWN)), label: "Shares left" },
        still: (p, ink) => p.rule("y", 0, { color: ink.ink3, width: 1 }),
        draw: (p, t, ink) => {
          const count = Math.round(t * (TIME.length - 1)) + 1;
          size.slice(0, SHOWN).forEach((s) => p.line(HOURS, path(s), { color: ink.random, width: 1, alpha: 0.45, count }));
          p.line(HOURS, middle, { color: ink.drift, width: 3.5, count });
        },
      }),
      chart({
        id: "all",
        label: "All 400 funds",
        height: 340,
        span: 5,
        x: { min: -0.5, max: 3.3, ticks: [0, 1, 2, 3], label: "Shares left" },
        y: { min: 0, max: 100, ticks: [0, 50, 100], format: (v) => `${num(v, 0)}%`, label: "Funds" },
        draw: (p, t, ink) => p.bars(edges.slice(0, BINS), wide, bars(t), ink.random, { alpha: 0.7, gap: 1 }),
        over: (p, t, ink) => p.rule("x", middle[Math.round(t * (TIME.length - 1))], { color: ink.drift, width: 3 }),
      }),
    ];
  },
  readouts: ({ size, middle }, _, t) => {
    const i = Math.round(t * (TIME.length - 1));
    const left = size.map((s) => middle[i] + (s - 1) * (1 - TIME[i]));
    return [
      { label: "Average left", value: num(middle[i], 2), ink: "drift" },
      { label: "Largest left", value: num(Math.max(...left), 2), ink: "random" },
      { label: "Smallest left", value: num(Math.min(...left), 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Average of all" },
    { mark: "line", ink: "random", label: "Single funds" },
    { mark: "bar", ink: "random", label: "Share of the funds" },
  ],
});

export const scenes = { "everybody-sells-first": race, "from-one-fund-to-very-many": many, "a-crowd-of-different-sizes": crowd };
