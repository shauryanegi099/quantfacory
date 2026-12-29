import { chart, phase, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { mean, std } from "@/lib/quant/stats";
import { ACROSS, call, explained, gaps, mirrored, plotOf, PLOTS, PRICE, SPREAD, table, UP } from "./maths";

const NAMES: Record<string, string> = { random: "random", halton: "Halton", late: "Halton, bases 29 and 31" };

/** Seventy-two points for seventy-two plots: random ones leave holes, spread ones do not. */
const plots = scene<{ kind: string; seed: number }, { x: Float64Array; y: Float64Array; empty: Float64Array }>({
  title: "A seed for every plot",
  description:
    "On the left, a square bed is cut into 8 by 9 plots. Seeds fall into it one after another, and plots that are still empty are shaded. On the right, a line counts the empty plots. With random seeds the line falls more and more slowly, and about 26 plots are still empty after 72 seeds. With Halton points it falls in a straight line to zero, one plot for each seed. With Halton points in the bases 29 and 31 the seeds lie in slanted rows, and most plots stay empty.",
  initial: { kind: "random", seed: 2 },
  seconds: 8,
  controls: [
    {
      choice: "kind",
      label: "The points",
      options: [
        { value: "random", label: "random" },
        { value: "halton", label: "Halton, bases 2 and 3" },
        { value: "late", label: "Halton, bases 29 and 31" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A bed is cut into 72 equal plots, and 72 seeds are thrown at random. How many plots stay empty?",
        min: 0,
        max: 72,
        step: 1,
        start: 5,
        truth: 26,
        format: (v) => num(v, 0),
        why: "A plot is missed by one seed with the chance 71/72, and by all 72 seeds with the chance $(71/72)^{72} = 0.37$. Random points do not know about each other. **They leave holes in one place and heaps in another.**",
      },
      caption: "The shaded plots are still empty. The first seeds nearly always find a free plot. The later ones often fall where a seed already lies.",
    },
    { from: 0, to: 1, params: { kind: "halton" }, caption: "These points come from a rule and not from chance. Each seed goes to a plot that is still free, and the 72nd fills the last one. This holds for any 72 points in a row." },
    {
      from: 0,
      to: 1,
      params: { kind: "late" },
      predict: {
        question: "The rule needs one prime number for each direction. The square above used 2 and 3. A problem with 11 random numbers also uses 29 and 31. How well do 72 of these points fill the square?",
        options: ["As well as before", "A little less well", "Far worse than random points"],
        answer: 2,
        reveal: "In base 29 the first 28 points walk through the interval in even steps. In base 31 they do almost the same. So the two walk side by side.",
      },
      caption: "The seeds lie in slanted rows. **A large base needs very many points before it fills its square.**",
    },
  ],
  time: { name: "Seeds", text: (t) => `${int(Math.round(t * PLOTS))} seeds` },
  world: ({ kind, seed }) => {
    const rng = createRng(seed);
    const first = kind === "halton" ? 1 + PLOTS * (seed - 2) + PLOTS * 40 * (seed < 2 ? 1 : 0) : 1;
    const [a, b] = kind === "late" ? [29, 31] : [2, 3];
    const x = Float64Array.from({ length: PLOTS }, (_, i) => (kind === "random" ? rng.uniform() : mirrored(first + i, a)));
    const y = Float64Array.from({ length: PLOTS }, (_, i) => (kind === "random" ? rng.uniform() : mirrored(first + i, b)));
    const seen = new Set<number>();
    const empty = new Float64Array(PLOTS + 1).fill(PLOTS);
    for (let i = 0; i < PLOTS; i++) {
      seen.add(plotOf(x[i], y[i]));
      empty[i + 1] = PLOTS - seen.size;
    }
    return { x, y, empty };
  },
  panels: ({ x, y, empty }, { kind }) => {
    const ns = range(0, PLOTS, PLOTS);
    const typical = ns.map((n) => PLOTS * (1 - 1 / PLOTS) ** n);
    return [
      chart({
        id: "bed",
        label: `The bed with 72 plots and the ${NAMES[kind]} points in it`,
        height: 340,
        span: 6,
        x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: "First number of the point" },
        y: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Second number of the point" },
        draw: (p, t, ink) => {
          const n = Math.round(t * PLOTS);
          const full = new Set<number>();
          for (let i = 0; i < n; i++) full.add(plotOf(x[i], y[i]));
          for (let a = 0; a < ACROSS; a++)
            for (let b = 0; b < UP; b++) if (!full.has(a * UP + b)) p.band([a / ACROSS, (a + 1) / ACROSS], [b / UP, b / UP], [(b + 1) / UP, (b + 1) / UP], ink.drift, 0.16);
          for (let a = 0; a <= ACROSS; a++) p.line([a / ACROSS, a / ACROSS], [0, 1], { color: ink.ink3, width: 0.75, alpha: 0.6 });
          for (let b = 0; b <= UP; b++) p.line([0, 1], [b / UP, b / UP], { color: ink.ink3, width: 0.75, alpha: 0.6 });
          for (let i = 0; i < n; i++) p.dot(x[i], y[i], kind === "random" ? ink.random : ink.theory, i === n - 1 ? 6 : 3.6);
        },
      }),
      chart({
        id: "empty",
        label: "Plots that are still empty, against the number of points",
        height: 340,
        span: 6,
        x: { min: 0, max: PLOTS, ticks: [0, 18, 36, 54, 72], label: "Seeds so far" },
        y: { min: 0, max: PLOTS, ticks: [0, 18, 36, 54, 72], label: "Plots that are still empty" },
        draw: (p, t, ink) => {
          const n = Math.round(t * PLOTS) + 1;
          p.line(ns, typical, { color: ink.ink3, width: 1.75, dash: [5, 4], count: n });
          p.line(ns, empty, { color: kind === "random" ? ink.random : ink.theory, width: 3, count: n });
          p.dot(n - 1, empty[n - 1], kind === "random" ? ink.random : ink.theory, 5);
        },
      }),
    ];
  },
  readouts: ({ empty }, { kind }, t) => {
    const n = Math.round(t * PLOTS);
    return [
      { label: "Plots still empty", value: int(empty[n]), ink: kind === "random" ? "random" : "theory" },
      { label: "Random points, on average", value: num(PLOTS * (1 - 1 / PLOTS) ** n, 0) },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Random point" },
    { mark: "dot", ink: "theory", label: "Halton point" },
    { mark: "band", ink: "drift", label: "Empty plot" },
    { mark: "dash", ink: "ink3", label: "Random points, on average" },
  ],
});

const [LEAST, MANY] = [16, 16_384];
const count = (t: number) => Math.round(LEAST * (MANY / LEAST) ** t);
/** The moment at which n points are reached. */
const whenAt = (n: number) => Math.log(n / LEAST) / Math.log(MANY / LEAST);
const [SHIFTS, STUDENT] = [16, 2.131];

/** Error of a price with random and with spread points, and a range from random shifts. */
const errors = scene<{ view: string; seed: number }, { random: Float64Array; spread: Float64Array; off: Float64Array[]; shifted: Float64Array }>({
  title: "Two ways to fill a line",
  description:
    "On the left, two curves show for each place between 0 and 1 how far the share of points below it is from the length, magnified by the root of the number of points. For random points the curve wanders and keeps its height. For the van der Corput points it stays close to zero, and the more points there are, the flatter it gets. On the right, the error of a call price is drawn against the number of points on log axes. The random error falls slowly with many jumps. The other one falls about twice as steeply. A second view shows sixteen prices from sixteen random shifts of the same points, close together, with a short range that holds the true price.",
  initial: { view: "error", seed: 3 },
  seconds: 9,
  controls: [
    {
      choice: "view",
      label: "On the right",
      options: [
        { value: "error", label: "the error against the number of points" },
        { value: "shifts", label: "sixteen shifts of 1,024 points" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: whenAt(1024),
      guess: {
        question: "With 1,024 random paths the price of a call is typically wrong by 0.46. Now the 1,024 points are placed evenly by a rule. How large is the error?",
        min: 0,
        max: 1,
        step: 0.01,
        start: 0.46,
        truth: 0.05,
        format: (v) => num(v, 2),
        why: "The price is an area under a curve. Chance places points too densely here and too thinly there, and that is where its error comes from. **The rule leaves no holes.**",
      },
      caption: "Left: how far the share of points below $u$ is from $u$ itself, magnified by $\\sqrt n$. The green curve hardly leaves zero. Right: the error of the price.",
    },
    { from: whenAt(1024), to: 1, caption: "Sixteen times as many points. On the left the orange curve keeps its height and the green one goes flat. On the right the dashed line, one standard error of random paths, falls by a factor of 4. The green error falls by a factor of 13." },
    {
      from: 0,
      to: 1,
      params: { view: "shifts" },
      predict: {
        question: "The 1,024 even points give 10.40, and the price is 10.45. Someone computes the usual 95% range, $1.96\\,\\hat s/\\sqrt n$, from these points. What comes out?",
        options: ["About ±0.05, as it should be", "±0.89", "0, because nothing is random"],
        answer: 1,
        reveal: "The formula knows only the spread of the payoffs. That is the same for both kinds of points. It gives the error of *random* points, and says nothing about these.",
      },
      caption: "The same points are moved sixteen times, each time by a random amount. Sixteen independent prices give a range that is honest: about ±0.02.",
    },
  ],
  time: { name: "Points", text: (t, _, { view }) => (view === "error" ? `${int(count(t))} points` : `${Math.max(2, Math.round(phase(t, 0, 0.8) * SHIFTS))} shifts`) },
  world: ({ seed }) => {
    const rng = createRng(seed);
    const random = Float64Array.from({ length: MANY }, () => rng.uniform());
    const spread = Float64Array.from({ length: MANY }, (_, i) => mirrored(i + 1, 2));
    const off = [random, spread].map((points) => {
      let sum = 0;
      return points.map((u, i) => Math.abs((sum += call(u)) / (i + 1) - PRICE));
    });
    const shifted = Float64Array.from({ length: SHIFTS }, () => {
      const by = rng.uniform();
      let sum = 0;
      for (let i = 0; i < 1024; i++) sum += call((spread[i] + by) % 1);
      return sum / 1024;
    });
    return { random, spread, off, shifted };
  },
  panels: ({ random, spread, off, shifted }, { view }) => {
    const us = range(0, 1, 512);
    const at = Array.from(range(0, 1, 160), count);
    const gap = chart({
      id: "gap",
      label: "Share of the points below u, minus u, times the root of the number of points",
      height: 330,
      span: 6,
      x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Place u between 0 and 1" },
      y: { min: -1.6, max: 1.6, ticks: [-1, 0, 1], label: "(Share of points below u − u) × √n" },
      draw: (p, t, ink) => {
        const n = view === "error" ? count(t) : 1024;
        p.rule("y", 0, { color: ink.ink3 });
        const large = (v: Float64Array) => v.map((g) => g * Math.sqrt(n));
        p.line(us, large(gaps(random.subarray(0, n), us).gap), { color: ink.random, width: 2 });
        p.line(us, large(gaps(spread.subarray(0, n), us).gap), { color: ink.theory, width: 2.25 });
      },
    });
    const error = chart({
      id: "error",
      label: "Error of the price against the number of points, on log axes",
      height: 330,
      span: 6,
      x: { min: LEAST, max: MANY, log: true, ticks: [16, 128, 1024, 8192], label: "Points (log scale)" },
      y: { min: 0.001, max: 10, log: true, ticks: [0.001, 0.01, 0.1, 1, 10], label: "Error of the price (log scale)" },
      draw: (p, t, ink) => {
        const upto = at.filter((n) => n <= count(t));
        p.line(upto, upto.map((n) => SPREAD / Math.sqrt(n)), { color: ink.random, width: 2, dash: [6, 4] });
        p.line(upto, upto.map((n) => Math.max(off[0][n - 1], 0.001)), { color: ink.random, width: 1.75, alpha: 0.75 });
        p.line(upto, upto.map((n) => Math.max(off[1][n - 1], 0.001)), { color: ink.theory, width: 2.75 });
        p.dot(count(t), off[1][count(t) - 1], ink.theory, 5);
      },
    });
    const prices = chart({
      id: "shifted",
      label: "Prices from sixteen random shifts of the same 1,024 points",
      height: 330,
      span: 6,
      x: { min: 0, max: SHIFTS + 3, ticks: [1, 4, 8, 12, 16], label: "Number of the shift" },
      y: { min: 10.3, max: 10.6, ticks: [10.3, 10.4, 10.5, 10.6], format: (v) => num(v, 2), label: "Price from 1,024 points" },
      draw: (p, t, ink) => {
        const n = Math.max(2, Math.round(phase(t, 0, 0.8) * SHIFTS));
        p.rule("y", PRICE, { color: ink.theory, width: 2 });
        for (let i = 0; i < n; i++) p.dot(i + 1, shifted[i], ink.random, 5);
        if (t > 0.85) {
          const [m, h] = [mean(shifted), (STUDENT * std(shifted)) / Math.sqrt(SHIFTS)];
          p.line([SHIFTS + 1.8, SHIFTS + 1.8], [m - h, m + h], { color: ink.drift, width: 5 });
          p.dot(SHIFTS + 1.8, m, ink.drift, 6);
        }
      },
    });
    return [gap, view === "error" ? error : prices];
  },
  readouts: ({ random, spread, off, shifted }, { view }, t) => {
    if (view === "shifts") {
      const done = t > 0.85;
      return [
        { label: "Average of the shifts", value: done ? num(mean(shifted), 3) : "not yet", theory: num(PRICE, 3), ink: "drift" },
        { label: "95% range, 16 shifts", value: done ? `± ${num((STUDENT * std(shifted)) / Math.sqrt(SHIFTS), 3)}` : "not yet", ink: "drift" },
        { label: "16,384 random paths", value: `± ${num((1.96 * SPREAD) / 128, 3)}`, ink: "random" },
      ];
    }
    const n = count(t);
    return [
      { label: "Largest gap, random points", value: num(gaps(random.subarray(0, n), new Float64Array(0)).largest, 4), ink: "random" },
      { label: "Largest gap, even points", value: num(gaps(spread.subarray(0, n), new Float64Array(0)).largest, 4), ink: "theory" },
      { label: "Error, even points", value: num(off[1][n - 1], off[1][n - 1] < 0.1 ? 3 : 2), ink: "theory" },
    ];
  },
  legend: ({ view }) =>
    view === "error"
      ? [
          { mark: "line", ink: "random", label: "Random points" },
          { mark: "dash", ink: "random", label: "One standard error" },
          { mark: "line", ink: "theory", label: "Even points (van der Corput)" },
        ]
      : [
          { mark: "dot", ink: "random", label: "One random shift" },
          { mark: "line", ink: "drift", label: "Their average with its range" },
          { mark: "dash", ink: "theory", label: "True price" },
        ],
});

const MONTHS = 12;
const FAN = 24;

/** Which random number decides about the path? That depends on the order in which they are used. */
const first = scene<{ order: string; seed: number }, { fan: Float64Array[][]; share: number[] }>({
  title: "The first number decides",
  description:
    "On the left stands a fan of price paths over twelve months. All of them share the first few random numbers and differ in the rest. If the first number fixes the end of the path and the second the middle, the fan becomes narrow after two numbers. If each number stands for one month, the fan stays wide until the last months. On the right, a line shows which share of the luck of the average price is fixed after each number. It rises to 95 percent after two numbers in one order, and slowly in the other.",
  initial: { order: "bridge", seed: 2 },
  seconds: 8,
  controls: [
    {
      choice: "order",
      label: "The random numbers fix",
      options: [
        { value: "bridge", label: "the end first, then the middles" },
        { value: "steps", label: "month after month" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 2 / MONTHS,
      guess: {
        question: "A path over twelve months needs twelve random numbers. The first one fixes the price at the end, the second the price in the middle. How much of the luck of the average price is then decided?",
        min: 0,
        max: 100,
        step: 1,
        start: 17,
        truth: 95,
        format: (v) => `${num(v, 0)}%`,
        why: "The end and the middle say where the path runs in broad strokes. The other ten numbers only add small wiggles, and in an average these nearly cancel.",
      },
      caption: "All paths on the left share these two numbers. They still differ, and their averages hardly do.",
    },
    {
      from: 0,
      to: 2 / MONTHS,
      params: { order: "steps" },
      predict: {
        question: "Now the first number fixes January and the second February, as in lesson 15.1. How much of the luck of the average is decided by these two?",
        options: ["17%, two of twelve", "41%", "95%, as before"],
        answer: 1,
        reveal: "The early months count more than the late ones, because every later price starts from them. But ten more numbers are still needed for the rest.",
      },
      caption: "The fan opens after February. The late numbers matter, and they are the ones that get the large bases.",
    },
    { from: 0, to: 1, params: { order: "bridge" }, caption: "The end first, and all twelve numbers. The paths have the same law in both orders. Random points do not care about the order. **Even points do: their first directions are filled best, so give these to the numbers that decide.**" },
  ],
  time: { name: "Numbers known", text: (t) => `${Math.round(t * MONTHS)} of 12 known` },
  world: ({ order, seed }) => {
    const rng = createRng(seed);
    const rows = table(order);
    const shared = Float64Array.from({ length: MONTHS }, () => rng.normal());
    const own = Array.from({ length: FAN }, () => Float64Array.from({ length: MONTHS }, () => rng.normal()));
    const fan = Array.from({ length: MONTHS + 1 }, (_, k) =>
      own.map((z) => {
        const path = new Float64Array(MONTHS + 1);
        path[0] = 100;
        for (let m = 0; m < MONTHS; m++) {
          let noise = 0;
          for (let j = 0; j < MONTHS; j++) noise += rows[m][j] * (j < k ? shared[j] : z[j]);
          path[m + 1] = 100 * Math.exp((0.03 * (m + 1)) / MONTHS + 0.2 * noise);
        }
        return path;
      }),
    );
    return { fan, share: explained(rows) };
  },
  panels: ({ fan, share }) => {
    const months = range(0, MONTHS, MONTHS);
    return [
      chart({
        id: "fan",
        label: "Paths that share the first random numbers and differ in the rest",
        height: 330,
        span: 7,
        x: { min: 0, max: MONTHS, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: 55, max: 170, label: "Share price" },
        draw: (p, t, ink) => {
          const k = Math.round(t * MONTHS);
          for (const path of fan[k]) {
            p.line(months, path, { color: ink.random, width: 1.5, alpha: 0.5 });
          }
          for (const path of fan[k]) p.dot(MONTHS + 0.0, mean(path.subarray(1)), ink.drift, 3.5);
        },
        over: (p, _, ink) => p.note("averages of the paths", MONTHS, 57, { align: "right", dx: -2, color: ink.drift }),
      }),
      chart({
        id: "share",
        label: "Share of the luck of the average that is decided after each number",
        height: 330,
        span: 5,
        x: { min: 0, max: MONTHS, ticks: [0, 2, 4, 6, 8, 10, 12], label: "Random numbers known" },
        y: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => `${num(100 * v, 0)}%`, label: "Decided share of the average's luck" },
        draw: (p, t, ink) => {
          const k = Math.round(t * MONTHS);
          p.line(months, share, { color: ink.theory, width: 2.75, count: k + 1 });
          for (let j = 0; j <= k; j++) p.dot(j, share[j], ink.theory, 4.5);
        },
      }),
    ];
  },
  readouts: ({ fan, share }, _, t) => {
    const k = Math.round(t * MONTHS);
    const averages = fan[k].map((path) => mean(path.subarray(1)));
    return [
      { label: "Decided share of the average's luck", value: `${num(100 * share[k], 0)}%`, ink: "theory" },
      { label: "Spread of the averages that is left", value: num(k === MONTHS ? 0 : std(averages), 1), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Paths with the same first numbers" },
    { mark: "dot", ink: "drift", label: "Average of each path" },
    { mark: "line", ink: "theory", label: "Decided share" },
  ],
});

export const scenes = { "seed-for-every-plot": plots, "even-points": errors, "first-number-decides": first };
