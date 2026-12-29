import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { averageVariance, halfOfWeight, V0, wrongWorld } from "./maths";

const PATHS = 2000; // in mirrored pairs
const STEPS = 80;

const still = scene<{ theta: number; show: string; seed: number }, { X: Float64Array[]; B: Float64Array; rv: Float64Array }>({
  title: "The paths never move",
  description:
    "Ninety random paths with a drift stand still on the left. As the animation runs, their weights change: paths that ended low grow thick and bright, paths that ended high fade. The blue average line tilts until it has no slope, although no path has moved. On the right the weighted pile of the ends slides under a bell curve around 0. If the pile shows the sum of squared moves instead, the weights leave it where it is.",
  initial: { theta: 1, show: "ends", seed: 76 },
  seconds: 8,
  controls: [
    { slider: "theta", label: "Drift to be weighed away", min: -2, max: 2, step: 0.1, text: (v) => num(v, 1) },
    {
      choice: "show",
      label: "The pile shows",
      options: [
        { value: "ends", label: "where the paths end" },
        { value: "wiggle", label: "squared moves, added up" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "These paths drift upwards by 1 per unit of time. We give them weights that average 1, so that the weighted paths have no drift at all. Out of 1,000 paths, how many carry half of the total weight?",
        min: 0,
        max: 1000,
        start: 500,
        truth: 1000 * halfOfWeight(1),
        format: (v) => int(v),
        why: "About one path in six. They are the ones that stayed low against the drift. **No path has moved. Only the way we count them has changed**, and that is enough to tilt the average.",
      },
      caption: "Watch the paths: they stand still. The low ones gain weight, the high ones lose it, and the average line tilts until it is level.",
    },
    {
      from: 0,
      to: 1,
      params: { show: "wiggle" },
      predict: {
        question: "Now look at another number of each path: its squared moves, added up. The same weights come on. Where does the weighted pile of these sums go?",
        options: ["To the left, since paths without drift are calmer", "It stays where it is", "To the right, since the low paths are the wilder ones"],
        answer: 1,
        reveal: "The squared moves add up to about 1 on the low paths as well as on the high ones. Weights can only prefer what is there.",
      },
      caption: "The drift is gone and the volatility is the same. **Every path carries its volatility with it**, and nobody has touched the paths.",
    },
    { from: 0, to: 1, params: { theta: 2 }, caption: "Twice the drift to weigh away. Now about 23 paths in 1,000 carry half of the weight, and the average rests on them. The theorem still holds. The estimate from a sample gets shaky." },
    { from: 0, to: 1, params: { theta: -1 }, caption: "A drift downwards goes away by the same formula with $\\theta = -1$. This time the paths that ended **high** gain weight. A quick test of the sign: whoever swam against the drift must count more." },
  ],
  time: { name: "Weights", text: (t) => `${int(100 * t)}% on` },
  world: ({ theta, seed }) => {
    const rng = createRng(seed);
    const X: Float64Array[] = [];
    const B = new Float64Array(PATHS);
    const rv = new Float64Array(PATHS);
    const step = Math.sqrt(1 / STEPS);
    for (let j = 0; j < PATHS; j += 2) {
      const up = new Float64Array(STEPS + 1);
      const down = new Float64Array(STEPS + 1);
      let b = 0;
      for (let i = 1; i <= STEPS; i++) {
        const d = step * rng.normal();
        b += d;
        up[i] = b + (theta * i) / STEPS;
        down[i] = -b + (theta * i) / STEPS;
        rv[j] += (d + theta / STEPS) ** 2;
        rv[j + 1] += (-d + theta / STEPS) ** 2;
      }
      B[j] = b;
      B[j + 1] = -b;
      X.push(up, down);
    }
    return { X, B, rv };
  },
  panels: ({ X, B, rv }, { theta, show }) => {
    const times = range(0, 1, STEPS);
    const weight = (j: number, out: number) => Math.exp(-out * B[j] - (out * out) / 2);
    const ends = X.map((x) => x[STEPS]);
    const [low, high] = show === "ends" ? [-4, 4] : [0.3, 1.9];
    const values = show === "ends" ? ends : rv;
    const bins = 32;
    const width = (high - low) / bins;
    return [
      chart({
        id: "paths",
        label: "Ninety of the 2,000 paths, thick where the weight is large",
        height: 340,
        span: 7,
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Time" },
        y: { min: -4, max: 4, ticks: [-4, -2, 0, 2, 4], label: "Path" },
        draw: (p, t, ink) => {
          const out = t * theta;
          for (let j = 0; j < 90; j++) {
            const w = weight(j, out);
            p.line(times, X[j], { color: ink.random, width: Math.min(0.5 + 0.9 * w, 4.5), alpha: Math.min(0.1 + 0.28 * w, 0.95) });
          }
          const total = B.reduce((a, _, j) => a + weight(j, out), 0);
          const mean = times.map((_, i) => X.reduce((a, x, j) => a + weight(j, out) * x[i], 0) / total);
          p.line([0, 1], [0, theta - out], { color: ink.theory, width: 2.2, dash: [6, 4] });
          p.line(times, mean, { color: ink.drift, width: 4 });
        },
      }),
      chart({
        id: "pile",
        label: "The weighted pile",
        height: 340,
        span: 5,
        margin: { left: 14 },
        x: { min: low, max: high, ticks: show === "ends" ? [-2, 0, 2] : [0.5, 1, 1.5], label: show === "ends" ? "End of the path" : "Squared moves, added up" },
        y: { min: 0, max: show === "ends" ? 0.5 : 3.2, ticks: [], label: "Weighted pile" },
        draw: (p, t, ink) => {
          const out = t * theta;
          const heights = new Float64Array(bins);
          const plain = new Float64Array(bins);
          values.forEach((v, j) => {
            const k = Math.floor((v - low) / width);
            if (k < 0 || k >= bins) return;
            heights[k] += weight(j, out) / (PATHS * width);
            plain[k] += 1 / (PATHS * width);
          });
          const lefts = Float64Array.from({ length: bins }, (_, k) => low + k * width);
          p.bars(lefts, width, heights, ink.random, { alpha: 0.7 });
          if (show === "ends") {
            p.curve((x) => normPdf(x - theta), { color: ink.ink, width: 1.3, alpha: 0.6 });
            p.curve((x) => normPdf(x - theta + out), { color: ink.theory, width: 2.6 });
          } else
            for (let k = 0; k < bins; k++) p.line([lefts[k], lefts[k] + width], [plain[k], plain[k]], { color: ink.ink, width: 1.6 });
        },
      }),
    ];
  },
  readouts: ({ X, B, rv }, { theta, show }, t) => {
    const out = t * theta;
    const w = Array.from(B, (b) => Math.exp(-out * b - (out * out) / 2));
    const total = w.reduce((a, b) => a + b, 0);
    const mean = w.reduce((a, b, j) => a + b * X[j][STEPS], 0) / total;
    const wiggle = w.reduce((a, b, j) => a + b * rv[j], 0) / total;
    const sorted = [...w].sort((a, b) => b - a);
    let half = 0;
    for (let sum = 0; sum < total / 2; half++) sum += sorted[half];
    return [
      { label: "Average weight", value: num(total / PATHS), theory: "1.00", ink: "random" },
      show === "ends" ? { label: "Weighted average of the ends", value: num(mean), theory: num(theta - out), ink: "drift" } : { label: "Weighted average of the sums", value: num(wiggle), theory: num(1 + theta ** 2 / STEPS), ink: "drift" },
      { label: "Half of the weight, of 1,000 paths", value: int((1000 * half) / PATHS), theory: int(1000 * halfOfWeight(out)), ink: "random" },
    ];
  },
  legend: ({ show }) => [
    { mark: "line", ink: "random", label: "Paths, thick for a large weight" },
    { mark: "line", ink: "drift", label: "Weighted average" },
    show === "ends" ? { mark: "dash", ink: "theory", label: "Exact, under the new weights" } : { mark: "line", ink: "ink", label: "Pile without weights" },
  ],
});

const LIVES = 600;

const worlds = scene<{ theta: number; years: number; seed: number }, { moves: Float64Array[] }>({
  title: "How long until the two worlds part?",
  description:
    "Two groups of shares are followed for many years. In the orange group each share grows faster than the bank, in the blue group it does not. For each share the extra growth so far, per year and per unit of volatility, is drawn as a line. Both groups start wildly mixed and narrow slowly towards two different levels. On the right, two bell curves show the same at the present moment, and their overlap shrinks.",
  initial: { theta: 0.35, years: 100, seed: 4 },
  seconds: 9,
  controls: [
    { slider: "theta", label: "Extra growth per unit of volatility", min: 0.1, max: 1, step: 0.05, text: (v) => num(v) },
    { slider: "years", label: "Years", min: 20, max: 400, step: 20, text: (v) => int(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0.01,
      to: 1,
      guess: {
        question: "A share has a volatility of 20%. In world P it grows 7 points a year faster than the bank, in world Q just as fast as the bank. You see one path, day by day, and must name the world. After how many years are you right in 95 cases out of 100?",
        min: 1,
        max: 150,
        start: 10,
        truth: ((2 * 1.6448536) / 0.35) ** 2,
        format: (v) => int(v),
        why: "Every finite path is possible in both worlds, and only the weights differ. The luck of the years hides a drift for most of a lifetime. The volatility, in contrast, you could read off within days, if you looked often enough each day.",
      },
      caption: "The two groups narrow towards 0.35 and 0, and they do it slowly. After ten years, three decisions in ten are still wrong.",
    },
    {
      from: 0.25,
      to: 1,
      params: { years: 400 },
      predict: {
        question: "Suppose that you could go on watching without end. What happens to the doubt?",
        options: ["A little doubt stays, because every path is possible in both worlds", "It vanishes, and no endless path belongs to both worlds", "It grows, because the luck adds up"],
        answer: 1,
        reveal: "The average growth of an endless path settles at 0.35 in one world and at 0 in the other. No path can do both.",
      },
      caption: "For every finite time the two worlds agree on what is possible. **For an endless time they agree on nothing.** This is why Girsanov's theorem needs a last day.",
    },
    { from: 0.05, to: 1, params: { theta: 1, years: 20 }, caption: "Only the drift per unit of volatility and the time matter, as the product $\\theta\\sqrt T$. With 1 in place of 0.35, about 11 years are enough for 95 right answers in 100." },
  ],
  time: { name: "Years", text: (t, _w, p) => `year ${int(Math.max(1, t * p.years))}` },
  world: ({ seed }) => {
    const rng = createRng(seed);
    // the luck B at the end of each year, for up to 400 years
    const moves = Array.from({ length: 2 * LIVES }, () => {
      const b = new Float64Array(401);
      for (let i = 1; i <= 400; i++) b[i] = b[i - 1] + rng.normal();
      return b;
    });
    return { moves };
  },
  panels: ({ moves }, { theta, years }) => {
    const xs = range(1, years, years - 1);
    const line = (j: number) => xs.map((y) => moves[j][Math.round(y)] / y + (j < LIVES ? theta : 0));
    const lines = Array.from({ length: 45 }, (_, k) => [line(k), line(LIVES + k)]);
    const [low, high] = [-0.8, 1.2 + Math.max(0, theta - 0.4)];
    return [
      chart({
        id: "growth",
        label: "Extra growth so far, per year and per unit of volatility",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: years, label: "Years" },
        y: { min: low, max: high, label: "Extra growth so far" },
        draw: (p, t, ink) => {
          const n = Math.max(1, Math.round(t * years));
          for (const [a, b] of lines) {
            p.line(xs, a, { color: ink.random, width: 1.1, alpha: 0.45, count: n });
            p.line(xs, b, { color: ink.drift, width: 1.1, alpha: 0.45, count: n });
          }
          p.rule("y", theta, { color: ink.random });
          p.rule("y", 0, { color: ink.drift });
        },
      }),
      chart({
        id: "bells",
        label: "The two worlds at this moment",
        height: 330,
        span: 5,
        margin: { left: 14 },
        x: { min: low, max: high, ticks: [0, theta], label: "Extra growth so far" },
        y: { min: 0, max: 1.15, ticks: [], label: "How likely, scaled" },
        draw: (p, t, ink) => {
          const T = Math.max(1, t * years);
          const bell = (m: number) => (x: number) => Math.exp((-T * (x - m) ** 2) / 2);
          const grid = range(low, high, 240);
          p.band(grid, grid.map(() => 0), grid.map(bell(theta)), ink.random, 0.35);
          p.band(grid, grid.map(() => 0), grid.map(bell(0)), ink.drift, 0.35);
          p.curve(bell(theta), { color: ink.random, width: 2.4 });
          p.curve(bell(0), { color: ink.drift, width: 2.4 });
        },
      }),
    ];
  },
  readouts: ({ moves }, { theta, years }, t) => {
    const y = Math.max(1, Math.round(t * years));
    let wrong = 0;
    for (let j = 0; j < 2 * LIVES; j++) {
      const g = moves[j][y] / y + (j < LIVES ? theta : 0);
      if (g > theta / 2 !== j < LIVES) wrong++;
    }
    return [
      { label: "Wrong decisions", value: pct(wrong / (2 * LIVES), 0), theory: pct(wrongWorld(theta, y), 0), ink: "random" },
      { label: "Typical luck in the growth so far", value: `± ${num(1 / Math.sqrt(y))}`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "World P: grows faster than the bank" },
    { mark: "line", ink: "drift", label: "World Q: grows like the bank" },
  ],
});

const YEARS_DRAWN = 3000;
const WEEKS = 52;

const twice = scene<{ nu: number; rho: number; theta: number; lambda: number; seed: number }, { v: Float64Array[]; rv: Float64Array; w: Float64Array; plain: Float64Array; weighted: Float64Array }>({
  title: "One variance for each path, two averages",
  description:
    "Possible years of a share arrive one after another. On the left the volatility of the latest year wanders. Its squared moves add up to one number, the realised variance of that year, about which both sets of probabilities agree. On the right each year is dropped into two piles: an orange one where it counts as 1, and a blue one where it counts with its weight. The averages of the two piles settle at different places when the weights prefer stormy years.",
  initial: { nu: 1, rho: -0.7, theta: 0.35, lambda: 0, seed: 5 },
  seconds: 10,
  controls: [
    { slider: "nu", label: "How random volatility is", min: 0, max: 1.4, step: 0.1, text: (v) => num(v, 1) },
    { slider: "rho", label: "Link between share and volatility", min: -0.9, max: 0.9, step: 0.1, text: (v) => num(v, 1) },
    { slider: "theta", label: "Pay for share risk (θ)", min: 0, max: 0.8, step: 0.05, text: (v) => num(v) },
    { slider: "lambda", label: "Pay for volatility risk (λ)", min: -0.8, max: 0.4, step: 0.05, text: (v) => num(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The volatility of a share is random and tends to rise when the share falls. Over many years the realised variance averages 4.0 (a volatility of 20%, squared, times 100). Now weigh the years so that the share grows only like the bank. What is the weighted average of the realised variance?",
        min: 2,
        max: 7,
        step: 0.1,
        start: 4,
        truth: 100 * averageVariance(1, -0.7, 0.35, 0),
        format: (v) => num(v, 1),
        why: "The variance of no single year has changed. But years in which the share fell now count more, and those were the stormy ones.",
      },
      caption: "Each year has **one** realised variance and is counted twice. The blue pile gives more weight to years with falls, and here those were stormy.",
    },
    {
      from: 0,
      to: 1,
      params: { rho: 0 },
      predict: {
        question: "Now volatility wanders on its own, without any link to the share. The same weights remove the extra growth of the share. Where does the weighted average of the variance settle?",
        options: ["Above 4.0 again", "At 4.0", "Below 4.0"],
        answer: 1,
        reveal: "The weight depends on the share's own luck, and that says nothing about the variance any more.",
      },
      caption: "The weights still change the growth of the share. They are unrelated to the variance, so its average stays.",
    },
    { from: 0, to: 1, params: { lambda: -0.4 }, caption: "Share and volatility are linked again, and buyers also pay extra for protection against volatility itself. The weighted average is about 5.3. **The gap to 4.0 is the variance risk premium.** Nobody's measurement is wrong." },
    { from: 0, to: 1, params: { nu: 0, lambda: -0.4 }, caption: "Volatility fixed at 20%. Every year has the variance 4.0, so there is nothing for the weights to prefer. **No randomness in the variance, no gap.**" },
  ],
  time: { name: "Years drawn", text: (t) => (t * t * YEARS_DRAWN < 1.5 ? "1 year" : `${int(t * t * YEARS_DRAWN)} years`) },
  world: ({ nu, rho, theta, lambda, seed }) => {
    const rng = createRng(seed);
    const h = 1 / WEEKS;
    const v: Float64Array[] = [];
    const rv = new Float64Array(YEARS_DRAWN);
    const w = new Float64Array(YEARS_DRAWN);
    const plain = new Float64Array(YEARS_DRAWN);
    const weighted = new Float64Array(YEARS_DRAWN);
    const own = Math.sqrt(1 - rho * rho);
    let [a, b, c] = [0, 0, 0];
    for (let j = 0; j < YEARS_DRAWN; j++) {
      const line = new Float64Array(WEEKS + 1);
      let [B, B2, log] = [0, 0, 0];
      line[0] = V0;
      for (let i = 1; i <= WEEKS; i++) {
        const [x, y] = [Math.sqrt(h) * rng.normal(), Math.sqrt(h) * rng.normal()];
        rv[j] += (line[i - 1] * h) / 2;
        B += x;
        B2 += y;
        log += nu * (rho * x + own * y) - (nu * nu * h) / 2;
        line[i] = V0 * Math.exp(log);
        rv[j] += (line[i] * h) / 2;
      }
      w[j] = Math.exp(-theta * B - lambda * B2 - (theta * theta + lambda * lambda) / 2);
      a += rv[j];
      b += w[j] * rv[j];
      c += w[j];
      plain[j] = a / (j + 1);
      weighted[j] = b / c;
      v.push(line);
    }
    return { v, rv, w, plain, weighted };
  },
  panels: ({ v, rv, w, plain, weighted }) => {
    const seen = (t: number) => Math.max(1, Math.round(t * t * YEARS_DRAWN));
    const times = range(0, 12, WEEKS);
    const bins = 40;
    const width = 12 / bins;
    const pile = (n: number, f: (j: number) => number) => {
      const out = new Float64Array(bins);
      for (let j = 0; j < n; j++) out[Math.min(Math.floor((100 * rv[j]) / width), bins - 1)] += f(j) / (n * width);
      return out;
    };
    const lefts = Float64Array.from({ length: bins }, (_, k) => k * width);
    const tall = Math.max(...pile(YEARS_DRAWN, () => 1), ...pile(YEARS_DRAWN, (j) => w[j]));
    const top = tall > 1 ? tall * 1.05 : 0.36;
    return [
      chart({
        id: "year",
        label: "Volatility in the latest possible years",
        height: 330,
        span: 5,
        x: { min: 0, max: 12, ticks: [0, 6, 12], label: "Month" },
        y: { min: 0, max: 0.6, ticks: [0, 0.2, 0.4, 0.6], format: (x) => pct(x, 0), label: "Volatility" },
        draw: (p, t, ink) => {
          const n = seen(t);
          for (let k = Math.max(0, n - 14); k < n; k++) p.line(times, v[k].map(Math.sqrt), { color: ink.random, width: k === n - 1 ? 3 : 1.1, alpha: k === n - 1 ? 1 : 0.3 });
        },
      }),
      chart({
        id: "piles",
        label: "The same years in two piles: counted once, and weighted",
        height: 330,
        span: 7,
        margin: { left: 14 },
        x: { min: 0, max: 12, ticks: [0, 4, 8, 12], format: (x) => (x === 12 ? "12+" : int(x)), label: "Realised variance of the year, × 100" },
        y: { min: 0, max: top, ticks: [], label: "Two piles of the same years" },
        draw: (p, t, ink) => {
          const n = seen(t);
          const once = pile(n, () => 1);
          const heavy = pile(n, (j) => w[j]);
          p.bars(lefts, width, once, ink.random, { alpha: 0.5 });
          p.bars(lefts, width, heavy, ink.drift, { alpha: 0.4 });
          p.line([100 * plain[n - 1], 100 * plain[n - 1]], [0, top * 0.94], { color: ink.random, width: 3 });
          p.line([100 * weighted[n - 1], 100 * weighted[n - 1]], [0, top * 0.94], { color: ink.drift, width: 3 });
        },
      }),
    ];
  },
  readouts: ({ rv, w, plain, weighted }, { nu, rho, theta, lambda }, t) => {
    const n = Math.max(1, Math.round(t * t * YEARS_DRAWN));
    return [
      { label: "Latest year: variance, weight", value: `${num(100 * rv[n - 1], 1)}, ${num(w[n - 1])}` },
      { label: "Average, each year counted once", value: num(100 * plain[n - 1], 1), theory: "4.0", ink: "random" },
      { label: "Average, years weighted", value: num(100 * weighted[n - 1], 1), theory: num(100 * averageVariance(nu, rho, theta, lambda), 1), ink: "drift" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Counted once: real world P" },
    { mark: "bar", ink: "drift", label: "Weighted: pricing world Q" },
  ],
});

export const scenes = { "paths-never-move": still, "two-worlds-part": worlds, "variance-counted-twice": twice };
