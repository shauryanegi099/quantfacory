import type { Painter } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { CoinWalks } from "@/lib/engine/sims";
import { int, num } from "@/lib/format";
import { mixSeed } from "@/lib/quant/rng";
import { std } from "@/lib/quant/stats";
import { glass, GRAIN, STEPS, WATER, type Glass } from "./maths";

const OTHERS = 8;
const stepAt = (t: number) => Math.round(t * STEPS);
/** The part of the water that is shown: the middle 0.6 of it, with the start in the middle. */
const VIEW = { from: 0.2, to: 0.8 };
const TOP = 28;
const FOOT = 42;

/** A grain hit from all sides, and its height unrolled over time. */
const pollen = scene<{ others: boolean; mass: number; seed: number }, { main: Glass; rest: Glass[] }>({
  title: "A grain in water",
  description:
    "On the left, a large round grain sits among hundreds of small particles that fly about and bounce off it. Particles that have just hit it light up. Each hit moves the grain a little, and it leaves a ragged trail behind. On the right, only the height of the grain is drawn against time. It gives one unbroken, very rough line with no direction. Eight more grains in eight more glasses give eight more lines, which spread out from the same start.",
  initial: { others: false, mass: 2, seed: 242 },
  seconds: 12,
  controls: [{ slider: "mass", label: "Weight of the grain, in water particles", min: 2, max: 12, step: 1, text: int }, { toggle: "others", label: "Show eight more glasses" }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "A grain floats in still water. Small particles hit it from all sides, from each side equally often. What will the grain do?",
        options: ["Stay in place, because the hits cancel", "Tremble around its place", "Wander off, in no particular direction"],
        answer: 2,
        reveal: "The hits cancel *on average*, but never exactly. What is left over adds up, and nothing pulls the grain back.",
      },
      caption: "Particles light up when they hit. No single hit matters. The trail is what hundreds of them leave behind.",
    },
    { from: 0, to: 1, caption: "Now follow only the **height** of the grain, the dashed line. Unrolled over time, it is one unbroken, ragged line. Price charts look like this too." },
    { from: 0, to: 1, params: { others: true }, caption: "Eight more grains in eight more glasses. All get the same treatment and all end somewhere else. Nobody can say where a grain will go. How *far* it will typically go is something we can work out." },
  ],
  time: { name: "Time", text: (t, { main }) => `${int(main.hits[stepAt(t)])} hits` },
  world: ({ others, mass, seed }) => ({ main: glass(seed, mass, true), rest: others ? Array.from({ length: OTHERS }, (_, i) => glass(mixSeed(seed, i + 1), mass)) : [] }),
  panels: ({ main, rest }, { others }) => {
    const times = range(0, 1, STEPS);
    return [
      {
        id: "water",
        label: "A large grain among small particles, with the trail it has left",
        height: 380,
        span: 5,
        draw({ ctx, w, h, ink }: Painter, t: number) {
          const s = stepAt(t);
          const side = Math.min(w - 4, h - TOP - FOOT);
          const left = w - side - 2;
          const zoom = side / (VIEW.to - VIEW.from);
          const X = (x: number) => left + (x - VIEW.from) * zoom;
          const Y = (y: number) => TOP + (VIEW.to - y) * zoom;
          ctx.save();
          ctx.font = `500 12px ${ink.font}`;
          ctx.fillStyle = ink.ink2;
          ctx.fillText("In the water", left, 13);
          ctx.beginPath();
          ctx.rect(left, TOP, side, side);
          ctx.strokeStyle = ink.line;
          ctx.stroke();
          ctx.clip();
          const { x, y, hitAt } = main.water!;
          for (let i = s * WATER; i < (s + 1) * WATER; i++) {
            const fresh = hitAt[i] >= 0 && s - hitAt[i] < 9;
            ctx.fillStyle = fresh ? ink.random : ink.ink3;
            ctx.globalAlpha = fresh ? 1 : 0.55;
            const r = fresh ? 3 : 1.75;
            ctx.fillRect(X(x[i]) - r, Y(y[i]) - r, 2 * r, 2 * r);
          }
          ctx.globalAlpha = 0.28;
          ctx.fillStyle = ink.random;
          ctx.beginPath();
          ctx.arc(X(main.x[s]), Y(main.y[s]), GRAIN * zoom, 0, 7);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = ink.random;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.lineWidth = 2;
          ctx.lineJoin = "round";
          ctx.beginPath();
          for (let k = 0; k <= s; k++) ctx.lineTo(X(main.x[k]), Y(main.y[k]));
          ctx.stroke();
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = ink.ink;
          ctx.beginPath();
          ctx.moveTo(X(main.x[s]), Y(main.y[s]));
          ctx.lineTo(X(VIEW.to), Y(main.y[s]));
          ctx.stroke();
          ctx.restore();
        },
      },
      chart({
        id: "height",
        label: "Height of the grain over time",
        height: 380,
        span: 7,
        scrub: true,
        margin: { left: 14 },
        x: { min: 0, max: 1, ticks: [], label: "Time" },
        y: { min: VIEW.from, max: VIEW.to, ticks: [0.5], format: () => "", label: others ? "Height of nine grains" : "Height of the grain, unrolled over time" },
        reveal: true,
        still: (p, ink) => {
          for (const g of rest) p.line(times, g.y, { color: ink.random, width: 1.25, alpha: 0.55 });
          p.line(times, main.y, { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => {
          for (const g of rest) p.dot(t, g.y[stepAt(t)], ink.random, 3);
          p.line([0, t], [main.y[stepAt(t)], main.y[stepAt(t)]], { color: ink.ink, width: 1.25, dash: [4, 4], alpha: 0.6 });
          p.dot(t, main.y[stepAt(t)], ink.random, 5.5);
        },
      }),
    ];
  },
  readouts: ({ main }, _, t) => {
    const s = stepAt(t);
    return [
      { label: "Hits so far", value: int(main.hits[s]), ink: "random" },
      { label: "Pushed up, pushed down", value: `${int(main.up[s])} and ${int(main.hits[s] - main.up[s])}`, ink: "random" },
      { label: "Distance from the start", value: `${num(Math.hypot(main.x[s] - 0.5, main.y[s] - 0.5) / GRAIN, 1)} grain radii`, ink: "random" },
    ];
  },
  legend: ({ others }) => [
    { mark: "line", ink: "random", label: others ? "The grain, and eight others" : "The grain and its trail" },
    { mark: "dot", ink: "random", label: "A particle that has just hit" },
    { mark: "dash", ink: "ink", label: "Its height now" },
  ],
});

const RULES = { n: { a: 1, name: "n" }, root: { a: 1 / 2, name: "√n" }, cube: { a: 1 / 3, name: "∛n" } } as const;
type Rule = keyof typeof RULES;
const CROWD = 1000;
const SHOWN = 40;
/** Decades of flips: 10 at the start, 10,000 at the end. */
const flipsAt = (t: number) => Math.round(10 ** (1 + 3 * t));

/** Divide a walk of n steps by n, by the square root of n or by the cube root, and let n grow. */
const scaling = scene<{ rule: string; seed: number }, { coins: CoinWalks; sizes: number[]; spread: number[] }>({
  title: "Only one divisor works",
  description:
    "Forty coin-flip walks are squeezed into one unit of time while the number of flips grows from ten to ten thousand. Their height is divided by the number of flips, by its square root or by its cube root. Divided by the number of flips, the walks collapse onto a flat line. Divided by the cube root they grow out of the picture. Divided by the square root, the cloud keeps its width while the lines become finer. A second chart shows the spread of the end points against the number of flips: one falling line, one rising line and one level line.",
  initial: { rule: "root", seed: 11 },
  seconds: 9,
  controls: [{ choice: "rule", label: "Divide the height by", options: [{ value: "n", label: "n" }, { value: "root", label: "the square root of n" }, { value: "cube", label: "the cube root of n" }] }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      params: { rule: "root" },
      guess: {
        question: "A walk of 10,000 coin flips goes up or down 1 each time. By what number must you divide its height, so that the end points of many such walks have a standard deviation of 1?",
        min: 0,
        max: 2000,
        step: 10,
        start: 1000,
        truth: 100,
        format: int,
        why: "The variance of 10,000 flips is 10,000, so the spread is $\\sqrt{10{,}000} = 100$. Dividing by $\\sqrt n$ keeps it at 1 for every $n$.",
      },
      caption: "Divided by $\\sqrt n$, the cloud keeps its width while the steps become too fine to see. On the right, the spread stays on the level line.",
    },
    { from: 0, to: 1, params: { rule: "n" }, caption: "Divide by $n$ instead, and the luck disappears. The walks collapse onto zero. This is the **law of large numbers**: the average flip tends to 0." },
    { from: 0, to: 1, params: { rule: "cube" }, caption: "Divide by the cube root, and the walks grow out of the picture. Any lower power of $n$ is too little, and any higher one is too much." },
  ],
  time: { name: "Number of flips", text: (t) => `${int(flipsAt(t))} flips` },
  world: ({ seed }) => {
    const coins = new CoinWalks(CROWD, 10_000, seed);
    const sizes = Array.from({ length: 25 }, (_, i) => flipsAt(i / 24));
    return { coins, sizes, spread: sizes.map((n) => std(Float64Array.from({ length: CROWD }, (_, w) => coins.position(w, n)))) };
  },
  panels: ({ coins, sizes, spread }, { rule }) => [
    chart({
      id: "walks",
      label: "Forty walks squeezed into one unit of time",
      height: 340,
      span: 7,
      x: { min: 0, max: 1, label: "Time" },
      y: { min: -3.6, max: 3.6, ticks: [-3, -2, -1, 0, 1, 2, 3], label: `Height divided by ${RULES[rule as Rule].name}` },
      draw: (p, t, ink) => {
        const n = flipsAt(t);
        const factor = n ** (0.5 - RULES[rule as Rule].a);
        const times = range(0, 1, Math.min(n, 320));
        for (let w = 0; w < SHOWN; w++) p.line(times, times.map((s) => coins.scaled(w, n, s) * factor), { color: ink.random, width: w ? 1 : 2.5, alpha: w ? 0.4 : 1 });
      },
    }),
    chart({
      id: "spread",
      label: "Spread of the end points against the number of flips, both on log scales",
      height: 340,
      span: 5,
      scrub: true,
      x: { min: 10, max: 10_000, log: true, format: int, label: "Flips n (log scale)" },
      y: { min: 0.005, max: 10, log: true, ticks: [0.01, 0.1, 1, 10], format: (v) => String(v), label: "Spread at time 1 (log scale)" },
      draw: (p, t, ink) => {
        for (const [key, { a }] of Object.entries(RULES)) p.curve((n) => n ** (0.5 - a), { color: ink.theory, width: key === rule ? 2.25 : 1.25, alpha: key === rule ? 1 : 0.45, dash: [6, 4], points: 20 });
        const { a } = RULES[rule as Rule];
        sizes.forEach((n, i) => n <= flipsAt(t) && p.dot(n, spread[i] * n ** -a, ink.random, 4));
      },
      over: (p, _, ink) => {
        p.note("÷ ∛n", 60, 60 ** (1 / 6), { dy: -12, color: ink.theory });
        p.note("÷ √n", 2000, 1, { dy: 18, color: ink.theory });
        p.note("÷ n", 400, 0.05, { dx: 8, dy: -4, color: ink.theory });
      },
    }),
  ],
  readouts: ({ coins }, { rule }, t) => {
    const n = flipsAt(t);
    const { a, name } = RULES[rule as Rule];
    const now = std(Float64Array.from({ length: CROWD }, (_, w) => coins.position(w, n))) / n ** a;
    return [
      { label: `Divisor, ${name}`, value: num(n ** a, 1) },
      { label: "Height of one step", value: num(n ** -a, 4), ink: "random" },
      { label: "Spread of 1,000 end points", value: num(now, now < 0.1 ? 3 : 2), theory: num(n ** (0.5 - a), now < 0.1 ? 3 : 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Walks" },
    { mark: "dot", ink: "random", label: "Measured spread of 1,000 walks" },
    { mark: "dash", ink: "theory", label: "Exact spread" },
  ],
});

export const scenes = { "pollen-in-water": pollen, "one-divisor-works": scaling };
