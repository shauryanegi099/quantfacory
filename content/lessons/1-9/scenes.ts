import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { DRIFT, driftRange, lossKnown, lossMeasured, measure, spread, START, VOL, volRange, walk, YEARS } from "./maths";

const points = (v: number, digits = 1) => `${num(100 * v, digits)}`;

const LINES = 60;
const HISTORIES = 1200;
const STEPS = 200;

/** Many histories of one share with a known drift. */
const growthOrLuck = scene<{ drift: number; years: number; seed: number }, { paths: Float64Array[]; seen: Float64Array }>({
  title: "One share, many possible histories",
  description:
    "On the left, sixty possible price histories of the same share, on a scale where equal steps mean equal percentages. All have the same true drift, and still some end far above the start and some below it. On the right, the drift that somebody would measure from each of 1,200 histories, as a histogram. It is a wide bell around the true value, and a good part of it lies below zero.",
  initial: { drift: 100 * DRIFT, years: YEARS, seed: 3 },
  seconds: 9,
  controls: [
    { slider: "drift", label: "True drift, a year", min: -10, max: 25, step: 1, text: (v) => `${v}%` },
    { slider: "years", label: "Length of the history", min: 1, max: 40, step: 1, text: (v) => `${v} years` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share really grows by 9% a year, with a volatility of 25%. Imagine 100 possible histories of four years. In how many of them is the price **lower** at the end than at the start?",
        min: 0,
        max: 60,
        start: 5,
        truth: 24,
        format: (v) => `${num(v, 0)} of 100`,
        why: "Four years of growth add up to 36%. Four years of luck have a standard deviation of $25\\% \\times \\sqrt 4 = 50\\%$. The luck is larger than the growth.",
      },
      caption: "Every line has the same drift. Yet about one in four ends below the start, and others look like a miracle. **You will only ever see one of these lines.**",
    },
    {
      from: 0,
      to: 1,
      params: { drift: 0 },
      predict: {
        question: "Now the share has no drift at all. How many of the four-year histories will show a growth of 9% a year or more?",
        options: ["Almost none", "About one in four", "About half"],
        answer: 1,
        reveal: "24%, just as many as before ended with a loss. The bell has moved to the left by 9 points and has kept its width.",
      },
      caption: "The bell without growth and the bell with 9% growth have more than two thirds of their area in common. One history of four years can hardly tell you from which of the two it came.",
    },
    {
      from: 0,
      to: 1,
      params: { years: 40 },
      caption: "Forty years. The growth adds up to 360%, the luck to 158%. Now only 1% of the histories end with a loss. **The drift needs years, and there is no shortcut.**",
    },
  ],
  time: { name: "Time", text: (t, _, { years }) => `year ${num(t * years, 1)}` },
  world: ({ drift, years, seed }) => {
    const rng = createRng(mixSeed(seed, 77));
    return {
      paths: Array.from({ length: LINES }, (_, i) => walk(mixSeed(seed, i), drift / 100, VOL, years, STEPS).map((x) => START * Math.exp(x))),
      seen: Float64Array.from({ length: HISTORIES }, () => drift / 100 + (VOL / Math.sqrt(years)) * rng.normal()),
    };
  },
  panels: ({ paths, seen }, { drift, years }) => {
    const time = range(0, years, STEPS);
    const long = years > 12;
    const bars = histogram(seen, -0.65, 0.85, 50);
    const se = VOL / Math.sqrt(years);
    const top = 1.25 * Math.max(normPdf(0) / se, 4);
    return [
      chart({
        id: "histories",
        label: "Sixty possible price histories of the same share",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: years, label: "Years" },
        y: { min: long ? 5 : 25, max: long ? 100_000 : 500, log: true, ticks: long ? [10, 100, 1000, 10_000, 100_000] : [50, 100, 200, 400], format: int, label: "Price" },
        margin: { left: 58 },
        draw: (p, t, ink) => {
          const count = Math.round(t * STEPS) + 1;
          p.rule("y", START, { color: ink.ink3, width: 1 });
          paths.forEach((path) => p.line(time, path, { color: ink.random, width: 1.2, alpha: 0.35, count }));
          p.curve((u) => START * Math.exp((drift / 100) * u), { color: ink.drift, width: 3, to: Math.max(t * years, 1e-6) });
        },
        over: (p, t, ink) => {
          const k = Math.round(t * STEPS);
          paths.forEach((path) => p.dot(time[k], path[k], path[k] < START ? ink.ink3 : ink.random, 2.5));
        },
      }),
      chart({
        id: "measured",
        label: "Drift measured from 1,200 histories",
        height: 340,
        span: 5,
        x: { min: -0.65, max: 0.85, ticks: [-0.5, -0.25, 0, 0.25, 0.5, 0.75], format: (v) => pct(v, 0), label: "Measured drift, a year" },
        y: { min: 0, max: top, ticks: [] },
        margin: { left: 14 },
        draw: (p, t, ink) => {
          const grow = Math.min(1, Math.max(0, (t - 0.45) / 0.5));
          p.bars(bars.left, bars.width, bars.density.map((d) => d * grow), ink.random, { alpha: 0.55 });
          p.curve((v) => normPdf((v - drift / 100) / se) / se, { color: ink.theory, width: 2.5 });
          p.rule("x", 0, { color: ink.ink3, width: 1 });
          p.rule("x", drift / 100, { color: ink.drift, width: 2, dash: [] });
        },
        over: (p, _, ink) => p.note("true drift", drift / 100, top, { dx: 7, dy: 14, color: ink.drift }),
      }),
    ];
  },
  readouts: ({ seen }, { drift, years }) => [
    { label: "Histories with a loss", value: pct(seen.filter((v) => v < 0).length / HISTORIES, 0), theory: pct(lossKnown(drift / 100, VOL, years), 0), ink: "random" },
    { label: "95% of the measured drifts, in points", value: `±${points(driftRange(VOL, years))} around ${drift}`, ink: "theory" },
  ],
  legend: [
    { mark: "line", ink: "random", label: "Possible histories" },
    { mark: "line", ink: "drift", label: "True drift" },
    { mark: "line", ink: "theory", label: "Exact distribution" },
  ],
});

const FINE = 4096;
/** How many returns the fine history is cut into at time t: 4, 8, 16, ... 4096. */
const cuts = (t: number) => 2 ** (2 + Math.round(10 * t));

/** One history, read more and more often. */
const morePrices = scene<{ years: number; seed: number }, { x: Float64Array; at: ReturnType<typeof measure>[] }>({
  title: "The same history, read more often",
  description:
    "On the left, one price history. Dots mark the prices that are read, first one a year, later one every few hours, and a line joins them. On the right, two bars show the 95% ranges for the drift and for the volatility that follow from these prices. The bar of the volatility shrinks to a short piece around the true value. The bar of the drift stays exactly as wide as it was, and in the same place.",
  initial: { years: YEARS, seed: 12 },
  seconds: 10,
  controls: [{ slider: "years", label: "Length of the history", min: 1, max: 40, step: 1, text: (v) => `${v} years` }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "From 48 **monthly** returns you know the drift to ±24.5 points a year, with 95% confidence. Now you get the **daily** prices of the same four years, 21 times as many. To within how many points do you know the drift now?",
        min: 0,
        max: 30,
        step: 0.5,
        start: 5,
        truth: 24.5,
        format: (v) => `±${num(v, 1)}`,
        why: "The measured drift is the last log price minus the first, divided by the years. The prices in between cancel. So it does not matter how many there are.",
      },
      caption: "More and more prices are read. The bar of the volatility shrinks (for the first few prices its length is only rough). The bar of the drift does not move, because **only the first and the last price enter it.**",
    },
    {
      from: 0,
      to: 1,
      params: { years: 16 },
      predict: {
        question: "Sixteen years and not four. What happens to the range of the drift?",
        options: ["It is a quarter as wide", "It is half as wide", "It stays the same"],
        answer: 1,
        reveal: "Four times the years halve the error of the drift, from ±24.5 points to about ±12.",
      },
      caption: "Only time helps, and it helps slowly. For ±2 points you would need 600 years.",
    },
    {
      from: 0,
      to: 1,
      params: { years: 1 },
      caption: "One single year, read again and again. The volatility is known to half a point, and the drift to ±49 points. **How much a price swings can be seen. Where it is heading cannot.**",
    },
  ],
  time: { name: "Prices read", text: (t) => int(cuts(t) + 1) },
  world: ({ years, seed }) => {
    const x = walk(seed, DRIFT, VOL, years, FINE);
    return { x, at: Array.from({ length: 11 }, (_, k) => measure(x, years, FINE / 2 ** (2 + k))) };
  },
  panels: ({ x, at }, { years }) => {
    const price = x.map((v) => START * Math.exp(v));
    const time = range(0, years, FINE);
    const [low, high] = [Math.min(...price), Math.max(...price)];
    return [
      chart({
        id: "history",
        label: "One price history and the prices that are read",
        height: 320,
        span: 7,
        x: { min: 0, max: years, label: "Years" },
        y: { min: low * 0.9, max: high * 1.08, log: high / low > 6, format: (v) => num(v, 0), label: "Price" },
        margin: { left: 54 },
        draw: (p, t, ink) => {
          const n = cuts(t);
          const pick = (a: Float64Array) => Float64Array.from({ length: n + 1 }, (_, i) => a[(i * FINE) / n]);
          p.line(time, price, { color: ink.ink3, width: 1, alpha: 0.35 });
          p.line(pick(time), pick(price), { color: ink.random, width: 1.8 });
          if (n <= 128) pick(time).forEach((u, i) => p.dot(u, price[(i * FINE) / n], ink.random, n > 32 ? 2.5 : 4));
        },
        over: (p, _, ink) => {
          p.dot(0, price[0], ink.drift, 6);
          p.dot(years, price[FINE], ink.drift, 6);
        },
      }),
      chart({
        id: "ranges",
        label: "95% ranges of drift and volatility",
        height: 320,
        span: 5,
        x: { min: -0.5, max: 0.75, ticks: [-0.5, -0.25, 0, 0.25, 0.5, 0.75], format: (v) => pct(v, 0), label: "A year" },
        y: { min: 0, max: 3, ticks: [] },
        margin: { left: 14 },
        draw: (p, t, ink) => {
          const m = at[Math.round(10 * t)];
          const bar = (centre: number, half: number, y: number, truth: number) => {
            p.line([centre - half, centre + half], [y, y], { color: ink.random, width: 16, alpha: 0.35 });
            p.line([truth, truth], [y - 0.33, y + 0.33], { color: ink.theory, width: 3 });
          };
          p.rule("x", 0, { color: ink.ink3, width: 1 });
          bar(m.drift, driftRange(VOL, years), 2.05, DRIFT);
          bar(m.vol, volRange(VOL, m.n), 0.75, VOL);
        },
        over: (p, t, ink) => {
          const m = at[Math.round(10 * t)];
          p.dot(m.drift, 2.05, ink.random, 6);
          p.dot(m.vol, 0.75, ink.random, 6);
          p.note("Drift", -0.48, 2.55, { color: ink.ink });
          p.note("Volatility", -0.48, 0.71, { color: ink.ink });
        },
      }),
    ];
  },
  readouts: ({ at }, { years }, t) => {
    const m = at[Math.round(10 * t)];
    return [
      { label: "Drift, % a year", value: `${points(m.drift)} ± ${points(driftRange(VOL, years))}`, theory: points(DRIFT), ink: "random" },
      { label: "Volatility, % a year", value: `${points(m.vol)} ± ${points(volRange(VOL, m.n))}`, theory: points(VOL), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "What the prices say, with the 95% range" },
    { mark: "line", ink: "theory", label: "The truth" },
    { mark: "dot", ink: "drift", label: "First and last price" },
  ],
});

const GRID = 160;
/** Ticks for a log scale: 1, 2, 5 times each power of ten, or the powers alone if there are many. */
const logTicks = (min: number, max: number) => [-1, 0, 1, 2, 3, 4, 5, 6, 7].flatMap((e) => (max / min < 200 ? [1, 2, 5] : [1]).map((k) => k * 10 ** e)).filter((v) => v >= min && v <= max);

/** A forecast with a drift that was measured. */
const luckAndIgnorance = scene<{ years: number; horizon: number; drift: number }, { past: Float64Array }>({
  title: "Two reasons not to know the future",
  description:
    "On the left of the vertical line, a price history. On the right, the forecast opens like a fan. The inner blue fan holds 95% of the futures if the measured drift were the true one. The outer orange fan also counts that the drift was only measured. Close to today both are the same. Further out the orange fan becomes much wider, and its lower edge keeps falling.",
  initial: { years: 4, horizon: 5, drift: 15 },
  seconds: 9,
  controls: [
    { slider: "years", label: "Length of the history", min: 1, max: 30, step: 1, text: (v) => `${v} years` },
    { slider: "horizon", label: "How far ahead", min: 1, max: 25, step: 1, text: (v) => `${v} years` },
    { slider: "drift", label: "Measured drift, a year", min: 0, max: 30, step: 1, text: (v) => `${v}%` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "The history is four years long, and you look five years ahead. Two things blur the forecast: the luck still to come, and your error in the drift. Which one is larger?",
        options: ["The luck to come", "The error in the drift", "They cannot be compared"],
        answer: 1,
        reveal: "The variances are in the ratio 5 to 4, which is years ahead to years of history. When you look further ahead than you can look back, the drift is the larger problem.",
      },
      caption: "Inside the blue fan, only luck. The orange fan adds the error of the drift. After five years the chance of a loss is 19%, not 9%.",
    },
    {
      from: 0,
      to: 1,
      params: { years: 25 },
      caption: "With 25 years of history behind you the two fans are almost the same. The forecast is still wide, but now it is wide because of **luck**.",
    },
    {
      from: 0,
      to: 1,
      params: { years: 4, horizon: 25 },
      caption: "\"In the long run a share always wins.\" The blue fan agrees: the chance of a loss falls to 0.1%. The orange one does not. It says 13%, because a **wrong drift does not average out**.",
    },
  ],
  time: { name: "Years ahead", text: (t, _, { horizon }) => num(t * horizon, 1) },
  world: ({ years, drift }) => {
    // A random history, bent so that it starts at 100 and shows exactly the chosen drift.
    const x = walk(5, 0, VOL, years, GRID);
    return { past: x.map((v, i) => START * Math.exp(v - (x[GRID] * i) / GRID + ((drift / 100) * years * i) / GRID)) };
  },
  panels: ({ past }, { years, horizon, drift }) => {
    const m = drift / 100;
    const now = past[GRID];
    const ahead = range(0, horizon, GRID);
    const edge = (sign: number, known: boolean) => ahead.map((h) => now * Math.exp(m * h + sign * 1.96 * spread(VOL, h, known ? Infinity : years)));
    const [inLow, inHigh, outLow, outHigh] = [edge(-1, true), edge(1, true), edge(-1, false), edge(1, false)];
    const [min, max] = [Math.min(...past, outLow[GRID], inLow[GRID]) * 0.7, Math.max(...past, outHigh[GRID]) * 1.3];
    const gap = [1, 2, 5, 10].find((g) => (years + horizon) / g <= 10) ?? 10;
    const ticks = Array.from({ length: 120 }, (_, i) => (i - 60) * gap).filter((v) => v >= -years && v <= horizon);
    return [
      chart({
        id: "fan",
        label: "Price history and the 95% range of the forecast",
        height: 360,
        span: 12,
        x: { min: -years, max: horizon, ticks, label: "Years from today", format: (v) => num(v, 0) },
        y: { min, max, log: true, ticks: logTicks(min, max), format: (v) => (v >= 1 ? int(v) : num(v, 1)), label: "Price" },
        margin: { left: 66 },
        draw: (p, t, ink) => {
          const n = Math.max(1, Math.round(t * GRID));
          const cut = (a: Float64Array) => a.subarray(0, n + 1);
          p.band(cut(ahead), cut(outLow), cut(outHigh), ink.random, 0.22);
          p.band(cut(ahead), cut(inLow), cut(inHigh), ink.drift, 0.25);
          p.rule("y", now, { color: ink.ink3, width: 1 });
          p.rule("x", 0, { color: ink.ink3, width: 1 });
          p.line(range(-years, 0, GRID), past, { color: ink.ink, width: 1.8 });
          p.line(cut(ahead), cut(ahead.map((h) => now * Math.exp(m * h))), { color: ink.drift, width: 2.5 });
        },
        over: (p, _, ink) => p.dot(0, now, ink.ink, 5),
      }),
    ];
  },
  readouts: (_, { years, horizon, drift }, t) => {
    const h = Math.max(t * horizon, 0.01);
    const m = drift / 100;
    return [
      { label: "Chance of a loss, drift known", value: pct(lossKnown(m, VOL, h), 1), ink: "drift" },
      { label: "Chance of a loss, drift measured", value: pct(lossMeasured(m, VOL, h, years), 1), ink: "random" },
      { label: "Share of the variance due to the drift", value: pct(h / (h + years), 0) },
    ];
  },
  legend: [
    { mark: "line", ink: "ink", label: "The history" },
    { mark: "band", ink: "drift", label: "95% range, if the measured drift were true" },
    { mark: "band", ink: "random", label: "95% range, with the error of the drift" },
  ],
});

export const scenes = { "growth-or-luck": growthOrLuck, "the-same-history": morePrices, "luck-and-ignorance": luckAndIgnorance };
