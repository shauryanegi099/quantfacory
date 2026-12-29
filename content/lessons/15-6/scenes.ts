import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { DAYS, big, explicit, factor, heatFactor, needed, ring, roughness, STATIONS, type Run, type Start } from "./maths";

const NUMBERS = Float64Array.from({ length: STATIONS }, (_, i) => i + 1);

const pricesOnARingRoad = scene<{ way: number; start: Start; days: number }, { frames: Float64Array[] }>({
  title: "Prices on a ring road",
  description:
    "Twenty-four petrol stations on a ring road. Every evening each one moves its price towards the average of its two neighbours. If it goes half of the way, all differences fade, the short ones first. If it goes 120 percent of the way, prices that alternate swing over by 1.4 times as much every day. Even a smooth start with a single station one cent off ends in a wild zigzag.",
  initial: { way: 1.2, start: "zigzag", days: 10 },
  seconds: 8,
  controls: [
    { slider: "way", label: "How far they go", min: 0.2, max: 1.4, step: 0.1, text: (v) => `${num(100 * v, 0)}%` },
    { slider: "days", label: "Days", min: 5, max: DAYS, step: 1, text: (v) => num(v, 0) },
    { choice: "start", label: "First day", options: [{ value: "zigzag", label: "in turn dear and cheap" }, { value: "smooth", label: "one smooth hill" }] },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "On a ring road the petrol costs 2.10 and 1.90 in turn, 0.10 above and below 2.00. Every evening each station moves towards the average of its two neighbours, but goes **120% of the way**. How far from 2.00 are the prices after ten days?",
        min: 0,
        max: 5,
        step: 0.05,
        start: 0.1,
        truth: 2.9,
        format: (v) => num(v, 2),
        why: "The distance to the neighbours is 0.20. Going 120% of it moves a price by 0.24, to 0.14 on the **other** side. So each day multiplies the distance by $-1.4$, and $0.10 \\times 1.4^{10} = 2.89$.",
      },
      caption: "Every station acts sensibly on its own and goes a little too far. Together they build a zigzag that grows by 40% a day.",
    },
    {
      from: 0,
      to: 1,
      params: { way: 0.8, start: "smooth", days: 22 },
      caption: "Now they go 80% of the way, from a smooth hill with one station that is a cent off. The cent is gone within days. The hill goes down slowly.",
    },
    {
      from: 0,
      to: 1,
      params: { way: 1.2, start: "smooth", days: 22 },
      predict: {
        question: "The same smooth hill, one station a cent off, and 120% again. What will the prices look like after three weeks?",
        options: ["A lower, smooth hill", "A wild zigzag", "The same hill, moved along the road"],
        answer: 1,
        reveal: "The hill does go down, as before. But the cent contains a small zigzag, and that part grows by 40% a day.",
      },
      caption: "For ten days nothing seems wrong. Then the zigzag of one cent has grown enough to be seen, and in a few more days it is all there is.",
    },
  ],
  time: { name: "Day", text: (t, _, { days }) => `day ${Math.round(t * days)}` },
  world: ({ way, start }) => ({ frames: ring(start, way) }),
  panels: ({ frames }, { start, days, way }) => {
    const wild = way > 1;
    return [
      chart({
        id: "ring",
        label: "Price at each of 24 stations",
        height: 330,
        span: 12,
        x: { min: 0.5, max: 24.5, label: "Station along the ring road" },
        y: start === "zigzag" && wild ? { min: -1.5, max: 5.5, label: "Price per litre" } : { min: 0.5, max: 3.5, label: "Price per litre" },
        draw: (p, t, ink) => {
          const d = Math.round(t * days);
          p.rule("y", 2, { color: ink.theory, width: 1.5 });
          p.line(NUMBERS, frames[0], { color: ink.ink3, width: 1.5, alpha: 0.7 });
          if (d > 0) p.line(NUMBERS, frames[d], { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => {
          const d = Math.round(t * days);
          frames[d].forEach((v, i) => p.dot(i + 1, v, ink.random, 4));
        },
      }),
    ];
  },
  readouts: ({ frames }, { days }, t) => {
    const p = frames[Math.round(t * days)];
    return [
      { label: "Highest price", value: num(Math.max(...p), 2), ink: "random" },
      { label: "Lowest price", value: num(Math.min(...p), 2), ink: "random" },
      { label: "Distance to the neighbours, on average", value: num(roughness(p), 3), ink: "random" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "The prices today" },
    { mark: "line", ink: "ink3", label: "The prices on the first day" },
    { mark: "dash", ink: "theory", label: "The average, 2.00" },
  ],
});

const WAVE_NODES = 16;
const nodes = range(0, WAVE_NODES, WAVE_NODES);

const oneStepOnEveryWave = scene<{ lambda: number }, { angles: Float64Array }>({
  title: "One step on every wave",
  description:
    "On the left a wave on the nodes of a grid, before and after one explicit step. The wave gets shorter and shorter, until neighbours alternate. On the right the factor by which the step multiplies each wave, against the factor of the heat equation. Long waves agree. For the shortest wave the scheme gives 1 less 4 lambda. With lambda 0.55 that is minus 1.2, and the wave grows with every step.",
  initial: { lambda: 0.55 },
  seconds: 8,
  controls: [{ slider: "lambda", label: "λ", min: 0.05, max: 0.6, step: 0.05, text: (v) => num(v, 2) }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A computer rounds every number, with an error of about $10^{-16}$. On a grid with $\\lambda = 0.55$ one wave is multiplied by $-1.2$ in every step. After how many steps is the rounding error as large as **1**?",
        min: 0,
        max: 2000,
        step: 10,
        start: 2000,
        truth: 202,
        format: (v) => int(v),
        why: "$1.2^{n} = 10^{16}$ gives $n = 16/\\log_{10} 1.2 = 202$. No care with the numbers can prevent it. A grid for one year may well have more steps than that.",
      },
      caption: "Left: one step on a wave that gets shorter. Right: its factor. At the end neighbours alternate, and the factor is below $-1$.",
    },
    {
      from: 0,
      to: 1,
      params: { lambda: 0.5 },
      caption: "At $\\lambda = 0.5$ the shortest wave just changes its sign, for ever. It should have died at once: the heat equation leaves 0.7% of it.",
    },
    {
      from: 0,
      to: 1,
      params: { lambda: 0.25 },
      predict: {
        question: "At $\\lambda = 0.25$, which wave does the scheme remove completely in a single step?",
        options: ["The longest one", "The one with four nodes in a wave", "The shortest one, where neighbours alternate"],
        answer: 2,
        reveal: "Its factor is $1 - 4\\lambda = 0$. Each node takes half of its own value and a quarter of each neighbour. For $+1$ and $-1$ in turn that is zero.",
      },
      caption: "All factors now lie between 0 and 1. The scheme follows the heat equation closely, and it makes no wave larger.",
    },
  ],
  time: { name: "Wave", text: (t) => (t < 0.02 ? "no wave" : `${num(2 / t, 1)} nodes in a wave`) },
  world: () => ({ angles: range(0, Math.PI, 200) }),
  panels: ({ angles }, { lambda }) => [
    chart({
      id: "wave",
      label: "A wave on the nodes before and after one step",
      height: 330,
      span: 6,
      x: { min: 0, max: WAVE_NODES, label: "Node" },
      y: { min: -1.5, max: 1.5, label: "The wave" },
      draw: (p, t, ink) => {
        const angle = Math.PI * t;
        const f = factor(lambda, angle);
        p.line(nodes, nodes.map((i) => Math.cos(angle * i)), { color: ink.ink3, width: 1.75 });
        p.line(nodes, nodes.map((i) => f * Math.cos(angle * i)), { color: ink.random, width: 2.5 });
      },
      over: (p, t, ink) => {
        const angle = Math.PI * t;
        const f = factor(lambda, angle);
        for (const i of nodes) {
          p.dot(i, Math.cos(angle * i), ink.ink3, 3);
          p.dot(i, f * Math.cos(angle * i), ink.random, 4);
        }
      },
    }),
    chart({
      id: "factor",
      label: "The factor of one step, for every wave",
      height: 330,
      span: 6,
      x: { min: 0, max: 1, label: "From long waves (0) to the shortest (1)" },
      y: { min: -1.5, max: 1.5, label: "Factor of one step" },
      draw: (p, t, ink) => {
        p.rule("y", 1, { color: ink.ink3, width: 1.25 });
        p.rule("y", -1, { color: ink.ink3, width: 1.25 });
        const count = Math.max(2, Math.round(t * 200) + 1);
        const x = angles.map((a) => a / Math.PI);
        p.line(x, angles.map((a) => heatFactor(lambda, a)), { color: ink.theory, width: 2.5, count });
        p.line(x, angles.map((a) => factor(lambda, a)), { color: ink.random, width: 3, count });
      },
      over: (p, t, ink) => {
        p.dot(t, heatFactor(lambda, Math.PI * t), ink.theory);
        p.dot(t, factor(lambda, Math.PI * t), ink.random, 6);
      },
    }),
  ],
  readouts: (_, { lambda }, t) => {
    const f = factor(lambda, Math.PI * t);
    return [
      { label: "Factor of one step", value: num(f, 2), theory: num(heatFactor(lambda, Math.PI * t), 2), ink: "random" },
      { label: "Size after 100 steps", value: Math.abs(f) > 1.0001 ? big(Math.abs(f) ** 100) : num(Math.abs(f) ** 100, 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink3", label: "The wave before the step" },
    { mark: "line", ink: "random", label: "After one step of the scheme" },
    { mark: "line", ink: "theory", label: "What the heat equation does" },
  ],
});

const FRAMES = 120;
const NODES = 200;

const oneGridHoldsOneBreaks = scene<{ steps: number; log: boolean }, { good: Run; bad: Run; full: number }>({
  title: "One grid holds, one breaks",
  description:
    "The same put, computed backward from expiry on two grids with 201 nodes. The left one has enough time steps and the kink of the payoff melts away. The right one has too few. On a grid of share prices it breaks at the highest prices first, while the price at the strike still looks right. On a grid of log prices far fewer steps are enough.",
  initial: { steps: 1300, log: false },
  seconds: 9,
  controls: [
    { slider: "steps", label: "Time steps on the right", min: 200, max: 1700, step: 20, text: (v) => int(v) },
    { toggle: "log", label: "Grid of log prices" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A grid has share prices from 0 to 200 in steps of 1. The volatility is 20%, the rate 5%, and the option has one year. How many equal time steps does the explicit scheme need so that the weight of the old value at the same node is nowhere negative?",
        min: 0,
        max: 3000,
        step: 10,
        start: 250,
        truth: 1601,
        format: (v) => int(v),
        why: "The strike does not decide this, the **highest price** does. At 200 a share moves by 40 a year, which is 40 nodes. That needs $40^2 = 1{,}600$ steps, and one more for the interest.",
      },
      caption: "Left 1,601 steps, right 1,300. The right grid breaks at the top edge, where the option is worth nothing. From there it spreads.",
    },
    {
      from: 0,
      to: 1,
      params: { steps: 1400 },
      caption: "With 1,400 steps the price at 100 still ends at 5.57. But look at the largest number on the same grid. A test that reads only the price at 100 passes.",
    },
    {
      from: 0,
      to: 1,
      params: { steps: 260, log: true },
      caption: "The same number of nodes, evenly spaced in the **log price**. Now every node has the same limit: 278 steps are enough. With 260 it breaks first at the kink of the payoff.",
    },
  ],
  time: { name: "Time left", text: (t) => `${num(12 * t, 1)} months` },
  world: ({ steps, log }) => {
    const full = needed(NODES, log);
    return { full, good: explicit(NODES, full, { log, frames: FRAMES }), bad: explicit(NODES, steps, { log, frames: FRAMES }) };
  },
  panels: ({ good, bad, full }, { steps, log }) =>
    ([["holds", good, full], ["breaks", bad, steps]] as [string, Run, number][]).map(([id, run, n]) => {
      // far beyond the picture a value is only drawn as "off the chart"
      const inside = (v: Float64Array) => v.map((y) => Math.max(-60, Math.min(160, y)));
      return chart({
        id,
        label: `The put on a grid with ${int(n)} time steps`,
        height: 330,
        span: 6,
        x: { min: log ? 40 : 0, max: 200, label: "Share price" },
        y: { min: -20, max: 110, label: `Value, ${int(n)} time steps` },
        draw: (p, t, ink) => {
          p.line(run.S, run.frames[0], { color: ink.ink3, width: 1.5 });
          if (t > 0.004) p.line(run.S, inside(run.frames[Math.round(t * FRAMES)]), { color: id === "holds" ? ink.drift : ink.random, width: 2.5 });
        },
      });
    }),
  readouts: ({ good, bad }, _, t) => {
    const f = Math.round(t * FRAMES);
    const middle = NODES / 2;
    const show = (v: number) => (Math.abs(v) < 1000 ? num(v, 2) : `${v < 0 ? "−" : ""}${big(Math.abs(v))}`);
    return [
      { label: "Price at 100, left", value: show(good.frames[f][middle]), ink: "drift" },
      { label: "Price at 100, right", value: show(bad.frames[f][middle]), theory: num(good.frames[f][middle], 2), ink: "random" },
      { label: "Largest number on the right", value: big(bad.largest[f]), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Enough time steps" },
    { mark: "line", ink: "random", label: "Too few" },
    { mark: "line", ink: "ink3", label: "The payoff" },
  ],
});

export const scenes = {
  "prices-on-a-ring-road": pricesOnARingRoad,
  "one-step-on-every-wave": oneStepOnEveryWave,
  "one-grid-holds-one-breaks": oneGridHoldsOneBreaks,
};
