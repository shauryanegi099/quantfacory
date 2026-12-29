import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { cirRate, fromPaths, gammaDensity, luck, normalBelow, PULL, reach, twins, vasicekRate } from "./maths";

const PATHS = 500;
const PER_YEAR = 50;
const YEARS = 10;

/** Highest point of the CIR curve that the picture must hold. */
function peak(level: number, spread: number) {
  return Math.min(1.1 / spread, gammaDensity(Math.max(spread / 6, level - spread ** 2 / level), level, spread));
}

const near = scene<{ level: number; spread: number; seed: number }, { a: Float64Array[]; b: Float64Array[]; time: Float64Array }>({
  title: "The same luck near the floor",
  description:
    "Two short rates start at their usual level and use the same random numbers over ten years. On the left, one pair of paths. The Vasicek rate, in orange, walks through zero again and again. The CIR rate, in blue, slows down near zero and turns back. On the right, bars show where 500 such pairs are at this moment. The Vasicek bars reach below zero, the CIR bars pile up just above it. Curves show the shapes after a long time. With a higher usual level the two shapes become almost the same.",
  initial: { level: 0.01, spread: 0.01, seed: 10 },
  seconds: 11,
  controls: [
    { slider: "level", label: "Usual level of the rate", min: 0.005, max: 0.06, step: 0.005, text: (v) => pct(v, 1) },
    { slider: "spread", label: "Long-run standard deviation", min: 0.004, max: 0.02, step: 0.001, text: (v) => `${num(100 * v, 1)} points` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A rate is pulled back to 1% again and again. In the long run its standard deviation is 1 point, and its luck has the same size at every level. In what share of the time is it **below zero**?",
        min: 0,
        max: 40,
        step: 0.5,
        start: 0,
        truth: 15.9,
        format: (v) => `${num(v, 1)}%`,
        why: "Later values are normal. Zero lies one standard deviation below the average, and a normal number falls below that point in 15.9% of cases.",
      },
      caption: "Both rates have the same average and the same standard deviation. **Below zero there are only orange bars.** The blue ones pile up just above it.",
    },
    {
      from: 0,
      to: 1,
      params: { level: 0.05 },
      predict: {
        question: "The usual level rises to 5%. The standard deviation stays 1 point. What happens to the difference between the two models?",
        options: ["It stays as large", "It nearly disappears", "It grows"],
        answer: 1,
        reveal: "Five standard deviations above zero, the floor is out of reach. Both shapes are close to the same normal curve.",
      },
      caption: "Far from zero the choice between the two hardly matters. **Near zero it decides everything.**",
    },
    {
      from: 0,
      to: 1,
      params: { level: 0.01, spread: 0.016 },
      caption: "More luck at a level of 1%. The Feller condition of lesson 8.4 no longer holds, and the blue path touches zero. It still never goes below.",
    },
  ],
  time: { name: "Years", text: (t) => num(t * YEARS, 1) },
  world: ({ level, spread, seed }) => {
    const rng = createRng(seed);
    return { ...twins(() => rng.normal(), PATHS, YEARS, PER_YEAR, level, spread), time: range(0, YEARS, YEARS * PER_YEAR) };
  },
  panels: ({ a, b, time }, { level, spread }) => {
    const low = level - 3.2 * spread;
    const high = level + 4 * spread;
    const wide = spread / 4;
    const bins = Math.round((high - Math.floor(low / wide) * wide) / wide);
    const start = Math.floor(low / wide) * wide;
    return [
      chart({
        id: "pair",
        label: "One pair of rates over ten years",
        height: 310,
        span: 7,
        scrub: true,
        reveal: true,
        x: { min: 0, max: YEARS, label: "Year" },
        y: { min: low, max: high, label: "Short rate", format: (v) => pct(v, 1) },
        still: (p, ink) => {
          p.rule("y", level, { color: ink.ink3, width: 1.25 });
          p.rule("y", 0, { color: ink.ink, width: 2, dash: [] });
          p.line(time, a[0], { color: ink.random, width: 2 });
          p.line(time, b[0], { color: ink.drift, width: 2 });
        },
        over: (p, t, ink) => {
          const i = Math.round(t * YEARS * PER_YEAR);
          p.dot(time[i], a[0][i], ink.random);
          p.dot(time[i], b[0][i], ink.drift);
        },
      }),
      chart({
        id: "pool",
        label: "Where 500 pairs are at this moment",
        height: 310,
        span: 5,
        x: { min: start, max: high, label: "Short rate", format: (v) => pct(v, 0) },
        y: { min: 0, max: Math.max(0.46, spread * 1.15 * peak(level, spread)) / spread, label: "Density", format: () => "" },
        draw: (p, t, ink) => {
          const i = Math.round(t * YEARS * PER_YEAR);
          p.rule("x", 0, { color: ink.ink, width: 2, dash: [] });
          if (i < 10) return;
          const lefts = Float64Array.from({ length: bins }, (_, k) => start + k * wide);
          const at = (x: Float64Array[]) => histogram(Float64Array.from(x, (r) => r[i]), start, start + bins * wide, bins).density;
          p.bars(lefts, wide, at(a), ink.random, { alpha: 0.6 });
          p.bars(lefts, wide, at(b), ink.drift, { alpha: 0.45 });
          if (t < 0.5) return;
          p.curve((x) => Math.exp(-0.5 * ((x - level) / spread) ** 2) / spread / Math.sqrt(2 * Math.PI), { color: ink.random, width: 2 });
          p.curve((x) => gammaDensity(x, level, spread), { color: ink.drift, width: 2 });
        },
      }),
    ];
  },
  readouts: ({ a, b }, { level, spread }, t) => {
    const i = Math.round(t * YEARS * PER_YEAR);
    const below = (x: Float64Array[]) => x.filter((r) => r[i] < 0).length / x.length;
    return [
      { label: "Vasicek below zero", value: pct(below(a), 1), theory: pct(normalBelow(0, t * YEARS, level, level, luck(level, spread).sigma), 1), ink: "random" },
      { label: "CIR below zero", value: pct(below(b), 1), theory: pct(0, 1), ink: "drift" },
      { label: "Feller condition", value: level * 2 * PULL >= luck(level, spread).xi ** 2 * (1 - 1e-9) ? "holds" : "fails" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Vasicek: luck of constant size" },
    { mark: "line", ink: "drift", label: "CIR: luck goes with the root" },
  ],
});

const LONG = 30;
const FLAT = 0.04;

const flat = scene<{ kappa: number; sigma: number; seed: number }, { time: Float64Array; shown: Float64Array[]; rate: Float64Array; exact: Float64Array }>({
  title: "The average stays, the curve falls",
  description:
    "Short rates in a Vasicek model start at 4 percent and are expected to be 4 percent at every later date. On the left, 24 paths fan out around that level. On the right, the zero rate that belongs to the average price of a bond, over 1,000 paths, is drawn for every term up to 30 years. It starts at 4 percent and falls with the term, close to the curve of the formula. Without luck it stays flat. With a strong pull the paths cannot go far, and the curve is almost flat.",
  initial: { kappa: 0.1, sigma: 0.015, seed: 3 },
  seconds: 10,
  controls: [
    { slider: "sigma", label: "Luck per root of a year", min: 0, max: 0.02, step: 0.0025, text: (v) => `${num(100 * v, 2)} points` },
    { slider: "kappa", label: "Pull back per year", min: 0.05, max: 0.6, step: 0.05, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The short rate is 4% today, and for every later day its expected value is 4%, under $Q$. A bond pays once, after 30 years. What is its zero rate?",
        min: 2,
        max: 6,
        step: 0.05,
        start: 4,
        truth: 3.4,
        format: (v) => `${num(v, 2)}%`,
        why: "The price is an average of $e^{-\\int r}$, and this function is convex. Paths with low rates add more to the average price than paths with high rates take away. A higher price is a lower zero rate.",
      },
      caption: "The fan on the left has no direction. The curve on the right falls all the same. **That is what convexity costs.**",
    },
    {
      from: 0,
      to: 1,
      params: { sigma: 0 },
      caption: "Without luck every path is the average path, and the curve is flat at 4%.",
    },
    {
      from: 0,
      to: 1,
      params: { kappa: 0.5 },
      predict: {
        question: "The same luck as at first, but a pull five times as strong. How far below 4% is the 30-year rate now?",
        options: ["Still 0.6 points", "About 3 points", "About 0.04 points"],
        answer: 2,
        reveal: "A strong pull brings each path back within a few years, so its average over 30 years is close to 4%. Hardly any luck is left for the bond.",
      },
      caption: "The pull and the luck work together. What counts is $\\sigma/\\kappa$, the distance that the average of a path can drift away.",
    },
  ],
  time: { name: "Term in years", text: (t) => num(t * LONG, 0) },
  world: ({ kappa, sigma, seed }) => {
    const rng = createRng(seed);
    const { rate, shown } = fromPaths(() => rng.normal(), 500, LONG, FLAT, kappa, sigma);
    const time = range(0, LONG, LONG * 4);
    return { time, shown, rate, exact: time.map((T) => (T > 0 ? vasicekRate(T, FLAT, kappa, FLAT, sigma) : FLAT)) };
  },
  panels: ({ time, shown, rate, exact }) => {
    const x = { min: 0, max: LONG, ticks: [0, 5, 10, 15, 20, 25, 30] };
    return [
      chart({
        id: "fan",
        label: "24 paths of the short rate",
        height: 310,
        span: 6,
        scrub: true,
        reveal: true,
        x: { ...x, label: "Year" },
        y: { min: -0.08, max: 0.16, label: "Short rate", format: (v) => pct(v, 0) },
        still: (p, ink) => {
          for (const s of shown) p.line(time, s, { color: ink.random, width: 1, alpha: 0.55 });
          p.rule("y", FLAT, { color: ink.drift, width: 2.5, dash: [] });
        },
      }),
      chart({
        id: "curve",
        label: "Zero rate from the average price, for every term",
        height: 310,
        span: 6,
        scrub: true,
        reveal: true,
        x: { ...x, label: "Term in years" },
        y: { min: 0.03, max: 0.045, label: "Zero rate", format: (v) => pct(v, 1) },
        still: (p, ink) => {
          p.rule("y", FLAT, { color: ink.drift, width: 2 });
          p.line(time, exact, { color: ink.theory, width: 4, alpha: 0.6 });
          p.line(time, rate, { color: ink.random, width: 2 });
        },
        over: (p, t, ink) => p.dot(t * LONG, rate[Math.round(t * LONG * 4)], ink.random),
      }),
    ];
  },
  readouts: ({ rate, exact }, _, t) => {
    const i = Math.round(t * LONG * 4);
    return [
      { label: "Expected short rate", value: pct(FLAT, 2), ink: "drift" },
      { label: "Zero rate of the bond", value: pct(rate[i], 2), theory: pct(exact[i], 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Simulated" },
    { mark: "line", ink: "theory", label: "Vasicek formula" },
    { mark: "line", ink: "drift", label: "Expected short rate" },
  ],
});

const TERMS = range(0.05, 30, 120);
const MARKS = [1, 2, 5, 10, 20, 30];

const handle = scene<{ kappa: number; cir: boolean }, { zero: (r: number) => Float64Array }>({
  title: "One handle for the whole curve",
  description:
    "The short rate slides from 4 to 8 percent. On the left the whole zero curve of the model follows, held at its long end by the usual level of 4 percent. The curve before the move stays as a dashed line. On the right, bars show how many points the rates for 1, 2, 5, 10, 20 and 30 years have moved for each point of the short rate. The bars shrink with the term. They never change their proportions, and none ever points the other way.",
  initial: { kappa: 0.5, cir: false },
  seconds: 8,
  controls: [
    { slider: "kappa", label: "Pull back per year", min: 0.02, max: 1, step: 0.02, text: (v) => num(v, 2) },
    { toggle: "cir", label: "CIR in place of Vasicek" },
  ],
  steps: [
    {
      from: 0,
      to: 0.25,
      guess: {
        question: "In a Vasicek model with a pull of 0.5 per year the short rate jumps by 1 point. By how many points does the **ten-year** zero rate move?",
        min: 0,
        max: 1.5,
        step: 0.01,
        start: 1,
        truth: 0.2,
        format: (v) => `${num(v, 2)} points`,
        why: "The pull takes the jump back. Half of it is gone after 1.4 years. Its average over ten years is $(1 - e^{-5})/5 = 0.20$ points.",
      },
      caption: "The short end jumps, the long end hardly notices. **This is not a parallel shift.**",
    },
    {
      from: 0,
      to: 1,
      params: { kappa: 0.1 },
      caption: "With a weak pull a shock lasts. The ten-year rate now takes over 0.63 of every point. For a pull near zero all rates would move together, as in lesson 16.3.",
    },
    {
      from: 0,
      to: 1,
      predict: {
        question: "On some days short rates rise while long rates fall. For which move of the short rate does this model do that?",
        options: ["For a large rise", "For no move at all", "For a fall"],
        answer: 1,
        reveal: "Every bar has the sign of the short rate, for any pull. The model has one source of luck, so it knows one kind of move.",
      },
      caption: "One source of luck, one kind of move. A twist of the curve needs a second one.",
    },
  ],
  time: { name: "Short rate", text: (t) => pct(0.04 + 0.04 * t, 2) },
  world: ({ kappa, cir }) => ({
    zero: (r) => TERMS.map((T) => (cir ? cirRate(T, r, kappa, 0.04, 0.05) : vasicekRate(T, r, kappa, 0.04, 0.01 * Math.min(1, kappa / 0.1)))),
  }),
  panels: ({ zero }, { kappa, cir }) => {
    const before = zero(0.04);
    return [
      chart({
        id: "curve",
        label: "Zero curve of the model",
        height: 300,
        span: 6,
        x: { min: 0, max: 30, ticks: [0, 5, 10, 15, 20, 25, 30], label: "Term in years" },
        y: { min: 0.03, max: 0.085, label: "Zero rate", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const now = zero(0.04 + 0.04 * t);
          p.line(TERMS, before, { color: ink.ink3, width: 1.75, dash: [5, 4] });
          p.line(TERMS, now, { color: ink.random, width: 3 });
          p.dot(TERMS[0], now[0], ink.random);
        },
      }),
      chart({
        id: "reach",
        label: "Points moved for each point of the short rate",
        height: 300,
        span: 6,
        x: { min: 0.4, max: MARKS.length + 0.6, ticks: [1, 2, 3, 4, 5, 6], label: "Term in years", format: (v) => num(MARKS[Math.round(v) - 1] ?? 0, 0) },
        y: { min: 0, max: 1.05, label: "Points per point of the short rate", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          if (t <= 0) return;
          const r = 0.04 + 0.04 * t;
          MARKS.forEach((T, i) => {
            const move = cir ? (cirRate(T, r, kappa, 0.04, 0.05) - cirRate(T, 0.04, kappa, 0.04, 0.05)) / (r - 0.04) : reach(T, kappa);
            p.bars([i + 0.7], 0.6, [move], ink.random);
          });
        },
      }),
    ];
  },
  readouts: (_, { kappa, cir }, t) => {
    const r = 0.04 + 0.04 * t;
    const ten = cir ? cirRate(10, r, kappa, 0.04, 0.05) - cirRate(10, 0.04, kappa, 0.04, 0.05) : reach(10, kappa) * (r - 0.04);
    return [
      { label: "Move of the short rate", value: `${num(4 * t, 2)} points` },
      { label: "Move of the ten-year rate", value: `${num(100 * ten, 2)} points`, ink: "random" },
      { label: "Half of a shock is gone after", value: `${num(Math.LN2 / kappa, 1)} years` },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Now" },
    { mark: "dash", ink: "ink3", label: "Before the move" },
  ],
});

export const scenes = { "two-rates-near-zero": near, "flat-average-falling-curve": flat, "one-rate-moves-all": handle };
