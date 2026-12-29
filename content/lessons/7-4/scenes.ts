import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { mean } from "@/lib/quant/stats";
import { AMOUNT, averagePower, CURVES, HOURS, keepAmount, pricePath, STEPS, TICKS, WIND, winds } from "./maths";

const PAIRS = 300;

/** Points wander on the floor without direction, and their images on a bent curve rise on average. */
const bend = scene<{ curve: string; seed: number }, { paths: Float64Array[]; averages: Float64Array; exact: Float64Array; hours: Float64Array }>({
  title: "Wandering on a bend",
  description:
    "On the left, the power of the wind is drawn as a curve over its speed. A cloud of dots starts at one point of the curve. Each dot stands for one possible day on which the wind speed wanders at random, and it slides up and down along the curve. A small histogram on the floor shows how the speeds spread evenly to both sides. The average speed, marked by a dotted line, does not move. The average height of the dots, marked at the side, rises, because the curve bends upwards. On the right, this average is drawn over time and follows a straight line. On a straight line of power the average stays, and on a curve that bends down it falls.",
  initial: { curve: "cube", seed: 3 },
  seconds: 10,
  controls: [{ choice: "curve", label: "Power is", options: Object.entries(CURVES).map(([value, { label }]) => ({ value, label })) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The wind blows at 8 m/s. Its power is the cube of the speed, so 512 units. For 8 hours the speed wanders at random, as easily up as down, by about 1 m/s in an hour. What is the *average* power after 8 hours?",
        min: 300,
        max: 1000,
        step: 4,
        start: 512,
        truth: 704,
        format: (v) => `${num(v, 0)} units`,
        why: "The average speed is still 8. But faster wind gains more power than slower wind loses. Each hour adds 24 units on average.",
      },
      caption: "The dots slide to both sides. Those on the right climb more than those on the left sink.",
    },
    { from: 0, to: 1, params: { curve: "line" }, caption: "A straight line in place of the bend. The dots wander as before, ups and downs balance, and the average stays at 512. **The drift comes from the bend and from nothing else.**" },
    {
      from: 0,
      to: 1,
      params: { curve: "root" },
      predict: {
        question: "Now power grows like the root of the speed, a curve that bends the other way. What does the average do?",
        options: ["It rises, more slowly", "It stays at 512", "It falls"],
        answer: 2,
        reveal: "On a curve that bends down, a fall costs more than a rise brings.",
      },
      caption: "The average sinks, although the average speed does not change. The sign of the bend decides the sign of the drift.",
    },
  ],
  time: { name: "Hours", text: (t) => `${num(HOURS * t, 1)} hours` },
  world: ({ curve, seed }) => {
    const { f } = CURVES[curve];
    const paths = winds(PAIRS, seed);
    const hours = range(0, HOURS, TICKS);
    return { paths, hours, averages: hours.map((_, i) => mean(paths.map((v) => f(v[i])))), exact: hours.map((h) => averagePower(f, h)) };
  },
  panels: ({ paths, averages, exact, hours }, { curve }) => {
    const { f } = CURVES[curve];
    const at = (t: number) => Math.round(t * TICKS);
    const top = curve === "cube" ? 2600 : 1150;
    const y = { min: curve === "cube" ? -200 : 0, max: top, label: "Power", format: (v: number) => num(v, 0) };
    const near = curve === "cube" ? { min: 460, max: 760 } : { min: 440, max: 560 };
    return [
      chart({
        id: "curve",
        label: "Power against wind speed, with one dot for each possible day",
        height: 340,
        span: 7,
        x: { min: 0, max: 14.5, ticks: [0, 2, 4, 6, 8, 10, 12, 14], label: "Wind speed, m/s" },
        y,
        still: (p, ink) => p.curve(f, { color: ink.ink3, width: 2 }),
        draw: (p, t, ink) => {
          const i = at(t);
          const { ctx } = p.p;
          const floor = histogram(paths.map((v) => v[i]), 0, 14.5, 58);
          const unit = (0.2 * (y.max - y.min)) / Math.max(...floor.density);
          p.bars(floor.left, floor.width, floor.density.map((d) => y.min + d * unit), ink.random, { alpha: 0.3, base: y.min });
          ctx.save();
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = 0.3;
          for (const v of paths.slice(0, 260)) {
            ctx.beginPath();
            ctx.arc(p.x(v[i]), p.y(f(v[i])), 3.2, 0, 7);
            ctx.fill();
          }
          ctx.restore();
          p.line([0, WIND], [averages[i], averages[i]], { color: ink.drift, width: 2.25, dash: [6, 4] });
          p.line([WIND, WIND], [y.min, averages[i]], { color: ink.ink3, width: 1.5, dash: [3, 4] });
        },
        over: (p, t, ink) => {
          p.dot(WIND, f(WIND), ink.ink, 5);
          p.dot(WIND, averages[at(t)], ink.drift, 6);
          p.note(`average ${num(averages[at(t)], 0)}`, 0.3, averages[at(t)], { dy: -8, color: ink.drift });
        },
      }),
      chart({
        id: "average",
        label: "Average power over time",
        height: 340,
        span: 5,
        scrub: true,
        x: { min: 0, max: HOURS, ticks: [0, 2, 4, 6, 8], label: "Hours" },
        y: { ...near, label: "Average power", format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => {
          p.rule("y", f(WIND), { color: ink.ink3, dash: [] });
          p.line(hours, exact, { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(hours, averages, { color: ink.drift, width: 2.75 });
        },
        over: (p, t, ink) => p.dot(hours[at(t)], averages[at(t)], ink.drift, 5),
      }),
    ];
  },
  readouts: ({ paths, averages, exact }, _, t) => {
    const i = Math.round(t * TICKS);
    return [
      { label: "Average wind speed", value: `${num(mean(paths.map((v) => v[i])), 2)} m/s`, theory: "8" },
      { label: "Average power", value: num(averages[i], 0), theory: num(exact[i], 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Possible days" },
    { mark: "line", ink: "drift", label: "Average power" },
    { mark: "dash", ink: "theory", label: "Exact average" },
  ],
});

const OTHERS = [55, 70, 85, 100, 120, 145, 190];

/** Keeping a fixed amount in a stock earns the growth of the logarithm plus half the variance, on every path. */
const gapScene = scene<{ end: number; vol: number; seed: number }, { S: Float64Array; now: ReturnType<typeof keepAmount>; gaps: Float64Array[] }>({
  title: "The same gap on every path",
  description:
    "On the left, a stock price wanders for a year and ends at a price that can be chosen. In the middle, two lines are compared: the gain of somebody who always keeps exactly 1,000 in the stock, and 1,000 times the change of the logarithm of the price. The first line pulls away from the second at a steady pace. On the right, the distance between them is drawn for eight prices with very different ends. All eight lines run together along one straight line, which depends only on the volatility.",
  initial: { end: 100, vol: 0.4, seed: 10 },
  seconds: 10,
  controls: [
    { slider: "end", label: "Price at the end of the year", min: 50, max: 200, step: 5, text: (v) => num(v, 0) },
    { slider: "vol", label: "Volatility", min: 0.1, max: 0.6, step: 0.05, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A stock swings with a volatility of 40% and ends the year exactly where it began. You kept exactly 1,000 in it all the time: after each rise you sold a little, after each fall you bought a little. What have you gained?",
        min: -200,
        max: 200,
        step: 5,
        start: 0,
        truth: 80,
        format: (v) => (v > 0 ? "+" : "") + num(v, 0),
        why: "The logarithm of the price went nowhere. Your gain is that, plus half the squared volatility: $1{,}000 \\times \\frac12 \\times 0.4^2 = 80$.",
      },
      caption: "The stock goes nowhere. The fixed amount in it earns 80.",
    },
    { from: 0, to: 1, params: { end: 150 }, caption: "Now the stock ends at 150. Both lines in the middle end much higher, and the distance between them is about 80 again. On the right, prices that end anywhere from 55 to 190 keep the same distance." },
    { from: 0, to: 1, params: { end: 100, vol: 0.2 }, caption: "Half the volatility, a quarter of the gap: 20. The gap does not know where the price is going. It only measures how much the price moves. That makes it a **measuring device for volatility**." },
  ],
  time: { name: "Part of the year", text: (t) => num(t, 2) },
  world: ({ end, vol, seed }) => {
    const S = pricePath(end, vol, seed);
    return { S, now: keepAmount(S), gaps: OTHERS.map((e, i) => keepAmount(pricePath(e, vol, seed + 101 * (i + 1))).gap) };
  },
  panels: ({ S, now, gaps }, { vol }) => {
    const times = range(0, 1, STEPS);
    const at = (t: number) => Math.round(t * STEPS);
    const span = (...lines: Float64Array[]) => {
      let [lo, hi] = [Infinity, -Infinity];
      for (const l of lines) for (const v of l) [lo, hi] = [Math.min(lo, v), Math.max(hi, v)];
      const pad = 0.1 * (hi - lo);
      return { min: lo - pad, max: hi + pad };
    };
    const x = { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Part of the year" };
    const target = (AMOUNT * vol ** 2) / 2;
    const top = 1.45 * target;
    return [
      chart({
        id: "price",
        label: "Price of the stock over one year",
        height: 330,
        span: 4,
        margin: { left: 38 },
        scrub: true,
        x,
        y: { ...span(S), label: "Price of the stock", format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => {
          p.rule("y", 100, { color: ink.ink3 });
          p.line(times, S, { color: ink.random, width: 1.75 });
        },
        over: (p, t, ink) => p.dot(times[at(t)], S[at(t)], ink.random),
      }),
      chart({
        id: "lines",
        label: "Gain with 1,000 kept in the stock, and 1,000 times the change of the logarithm",
        height: 330,
        span: 4,
        margin: { left: 44 },
        scrub: true,
        x,
        y: { ...span(now.gain, now.growth), label: "Gain, and 1,000 × change of log", format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => {
          p.band(times, now.growth, now.gain, ink.drift, 0.3);
          p.line(times, now.growth, { color: ink.ink, width: 1.5 });
          p.line(times, now.gain, { color: ink.random, width: 1.75 });
        },
        over: (p, t, ink) => {
          p.dot(times[at(t)], now.growth[at(t)], ink.ink);
          p.dot(times[at(t)], now.gain[at(t)], ink.random);
        },
      }),
      chart({
        id: "gaps",
        label: "Distance between the two lines, for eight prices",
        height: 330,
        span: 4,
        margin: { left: 38 },
        scrub: true,
        x,
        y: { min: 0, max: top, label: "The gap, eight prices", format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => {
          for (const g of gaps) p.line(times, g, { color: ink.drift, width: 1.25, alpha: 0.45 });
          p.line(times, now.gap, { color: ink.drift, width: 2.75 });
          p.line([0, 1], [0, target], { color: ink.theory, width: 2, dash: [6, 4] });
        },
        over: (p, t, ink) => p.dot(times[at(t)], now.gap[at(t)], ink.drift, 5),
      }),
    ];
  },
  readouts: ({ S, now }, { vol }, t) => {
    const i = Math.round(t * STEPS);
    return [
      { label: "Price", value: num(S[i], 1), ink: "random" },
      { label: "Gain with 1,000 kept in the stock", value: num(now.gain[i], 1), ink: "random" },
      { label: "Gap to the logarithm", value: num(now.gap[i], 1), theory: num((AMOUNT * vol ** 2 * t) / 2, 1), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Price, and gain of the fixed amount" },
    { mark: "line", ink: "ink", label: "1,000 × change of the logarithm" },
    { mark: "line", ink: "drift", label: "The gap" },
    { mark: "dash", ink: "theory", label: "Exact gap" },
  ],
});

export const scenes = { "wander-on-a-bend": bend, "same-gap-every-path": gapScene };
