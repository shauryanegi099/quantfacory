import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { exponent, meanSquares, measured, measuredSquare, roughPath, simulatedSlope, slope, SPANS, strength, TRUE, type Truth } from "./maths";

const log2 = (x: number) => Math.log2(x);
const LOG_SPANS = SPANS.map(log2);
const spanAxis = { min: -0.3, max: 7, ticks: [0, 1, 2, 3, 4, 5, 6.644], label: "Days between (each step doubles)", format: (v: number) => String(Math.round(2 ** v)) };

/* ------------------------------------------------------------------ one day and a hundred */
const N = 256;
const DAYS = range(0, N, N);
const LINE = range(0, 6.644, 60);
const hundred = scene<{ H: number; seed: number }, { path: Float64Array; typical: number[] }>({
  title: "One day and a hundred",
  description:
    "On the left, the logarithm of a volatility on 256 days. Its typical move from one day to the next is always 0.3. On the right, the typical move for longer and longer times, with both axes in doublings, so that a power law is a straight line. For an exponent H of 0.14 the path jumps up and down in a narrow band, and the line is nearly flat: after 100 days the typical move is 0.57. For H of 0.5 the path wanders far away, and after 100 days the typical move is 3.0.",
  initial: { H: 0.14, seed: 4 },
  seconds: 8,
  controls: [
    { slider: "H", label: "Exponent H", min: 0.06, max: 0.7, step: 0.02, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "From one day to the next, the logarithm of this volatility typically moves by 0.3. For a random walk, a hundred days bring a typical move that is ten times as large, 3.0. But this path is much more nervous than a random walk. How large is its typical move over a hundred days?",
        min: 0,
        max: 5,
        step: 0.05,
        start: 3,
        truth: 0.57,
        format: (v) => num(v, 2),
        why: "Most of each move is taken back soon after. A hundred days bring only twice as much as one day.",
      },
      caption: "Left: large moves, and still the path stays in a band. Right: the typical move against the time between. The points lie on a line that is nearly flat. **Its slope is 0.14.**",
    },
    {
      from: 0,
      to: 1,
      params: { H: 0.5 },
      predict: {
        question: "The same luck and the same daily move, now as a random walk. How does the picture change?",
        options: ["The path wanders far away, the line gets steeper", "The path gets more nervous", "Nothing changes, the daily move is the same"],
        answer: 0,
        reveal: "In a random walk no move is taken back. After 100 days it has typically moved by 3.0.",
      },
      caption: "The slope of the line is now ½: four times the days, twice the move. That is the square-root rule.",
    },
    { from: 0, to: 1, params: { H: 0.7 }, caption: "With H above ½, each move tends to be followed by another one in the same direction. The path looks calm from day to day and goes far." },
  ],
  time: { name: "Days", text: (t) => `day ${Math.round(N * t)}` },
  world: ({ H, seed }) => {
    const path = roughPath(N, H, createRng(300 + seed)).map((x) => 0.3 * x);
    return { path, typical: meanSquares(path).map(Math.sqrt) };
  },
  panels: ({ path, typical }, { H }) => {
    const reach = Math.max(1.2, ...path.map((x) => Math.abs(x) * 1.05));
    return [
      chart({
        id: "path",
        label: "Logarithm of the volatility, compared with the first day",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: N, ticks: [0, 50, 100, 150, 200, 250], label: "Days" },
        y: { min: -reach, max: reach, label: "Log volatility" },
        margin: { left: 40 },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          p.line(DAYS, path, { color: ink.random, width: 1.75, count: Math.round(t * N) + 1 });
        },
        over: (p, t, ink) => p.dot(DAYS[Math.round(t * N)], path[Math.round(t * N)], ink.random),
      }),
      chart({
        id: "law",
        label: "Typical move for each time between two days",
        height: 330,
        span: 5,
        x: spanAxis,
        y: { min: log2(0.2), max: log2(8), ticks: [0.3, 0.6, 1.2, 2.4, 4.8].map(log2), label: "Typical move", format: (v) => num(2 ** v, 1) },
        margin: { left: 40 },
        draw: (p, t, ink) => {
          p.line(LINE, LINE.map((x) => log2(0.3) + H * x), { color: ink.theory, width: 2.5 });
          LOG_SPANS.forEach((x, i) => t * N >= 4 * SPANS[i] && p.dot(x, log2(typical[i]), ink.random));
        },
      }),
    ];
  },
  readouts: ({ typical }, { H }) => [
    { label: "After 1 day", value: num(0.3, 2), ink: "theory" },
    { label: "After 100 days", value: num(0.3 * 100 ** H, 2), ink: "theory" },
    { label: "Slope from the points", value: num(exponent(typical.map((x) => x * x)), 2), ink: "random" },
  ],
  legend: [
    { mark: "line", ink: "random", label: "One path" },
    { mark: "dot", ink: "random", label: "Measured on this path" },
    { mark: "line", ink: "theory", label: "Exact" },
  ],
});

/* ------------------------------------------------------------------ smooth, but badly measured */
const LONG = 800;
const SHOWN = 120;
const SHOWN_DAYS = range(0, SHOWN, SHOWN);
interface Seen {
  real: Float64Array;
  seen: Float64Array;
  squares: number[];
}
const lake = scene<{ truth: string; m: number; seed: number }, Seen>({
  title: "Smooth, but badly measured",
  description:
    "On the left, a line for the true logarithm of the volatility on 120 days, and a dot for the value measured on each day from a few returns. On the right, the mean squared move against the time between, both axes in doublings. The true points would lie on a line with slope one half times two. If each day has only 12 returns, the measured points are nearly level at first and rise late, and the usual estimate of H is 0.09 instead of 0.5. With 390 returns a day it is 0.41. If the volatility is truly rough, with H of 0.14, the estimate is 0.09 with 12 returns and stays at 0.14 with 390.",
  initial: { truth: "walk", m: 12, seed: 16 },
  seconds: 7,
  controls: [
    {
      choice: "truth",
      label: "The true volatility",
      options: [
        { value: "walk", label: "random walk, H = 0.5" },
        { value: "rough", label: "rough, H = 0.14" },
      ],
    },
    { slider: "m", label: "Returns per day", min: 12, max: 390, step: 6, text: (v) => `${v}` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Here the logarithm of the volatility is an ordinary random walk, so H is 0.5. Nobody can see it. We measure the volatility of each day from 12 returns and fit H to the measurements of 800 days. Which H comes out?",
        min: 0,
        max: 1,
        step: 0.01,
        start: 0.5,
        truth: 0.09,
        format: (v) => num(v, 2),
        why: "From one day to the next, nearly the whole difference is measuring error. It is as large for one day as for a month, and that looks like a tiny H.",
      },
      caption: "Left: the dots jump around a line that hardly moves. Right: the errors lift all points by the same amount, and that flattens the left part most. **The estimate says rough, and the volatility is not.**",
    },
    {
      from: 0,
      to: 1,
      params: { m: 390 },
      predict: {
        question: "The same volatility, but measured from 390 returns each day. What happens to the estimate?",
        options: ["It stays near 0.09", "It rises towards 0.5", "It falls to 0"],
        answer: 1,
        reveal: "The errors are smaller, so less of the difference is error. On average the estimate comes to about 0.41, still too low.",
      },
      caption: "Better measurements move the estimate. That is a warning: a number that depends on how well you measure is not yet a property of the volatility.",
    },
    { from: 0, to: 1, params: { truth: "rough", m: 390 }, caption: "Now a volatility that is truly rough. With 390 returns the estimate is close to 0.14, and with 12 it would be about 0.09. **It moves little**, because its daily moves are larger than the errors." },
  ],
  time: { name: "Days", text: (t) => `day ${Math.round(SHOWN * t)}` },
  world: ({ truth, m, seed }) => {
    const { real, seen } = measured(truth as Truth, m, LONG, 500 + seed);
    return { real, seen, squares: meanSquares(seen) };
  },
  panels: ({ real, seen, squares }, { truth, m }) => {
    const { H, nu } = TRUE[truth as Truth];
    const square = measuredSquare(nu, H, m);
    const near = Array.from({ length: SHOWN + 1 }, (_, i) => i);
    const all = near.flatMap((i) => [real[i], seen[i]]);
    const [low, high] = [Math.min(...all) - 0.1, Math.max(...all) + 0.1];
    const xs = range(0, 5, 50);
    return [
      chart({
        id: "days",
        label: "True and measured log volatility",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: SHOWN, ticks: [0, 30, 60, 90, 120], label: "Days" },
        y: { min: low, max: high, label: "Log volatility" },
        margin: { left: 40 },
        draw: (p, t, ink) => {
          const last = Math.round(t * SHOWN);
          for (let i = 0; i <= last; i++) p.dot(i, seen[i], ink.random, 2.5);
          p.line(SHOWN_DAYS, real.slice(0, SHOWN + 1), { color: ink.theory, width: 2.5, count: last + 1 });
        },
      }),
      chart({
        id: "squares",
        label: "Mean squared move for each time between two days",
        height: 330,
        span: 5,
        x: { min: -0.3, max: 5.3, ticks: [0, 1, 2, 3, 4, 5], label: "Days between (each step doubles)", format: (v) => String(Math.round(2 ** v)) },
        y: { min: log2(0.002), max: log2(0.5), ticks: [0.0025, 0.01, 0.04, 0.16].map(log2), label: "Mean squared move", format: (v) => num(2 ** v, 4).replace(/0+$/, "") },
        margin: { left: 46 },
        draw: (p, t, ink) => {
          p.line(xs, xs.map((x) => log2(nu * nu) + 2 * H * x), { color: ink.theory, width: 2.5 });
          p.line(xs, xs.map((x) => log2(square(2 ** x))), { color: ink.drift, width: 2, dash: [6, 4] });
          LOG_SPANS.forEach((x, i) => t * 6 >= i + 0.5 && p.dot(x, log2(squares[i]), ink.random));
        },
      }),
    ];
  },
  readouts: ({ squares }, { truth, m }) => [
    { label: "H of the volatility", value: num(TRUE[truth as Truth].H, 2), ink: "theory" },
    { label: "H from these measurements", value: num(exponent(squares), 2), ink: "random" },
    { label: "Error of one measurement", value: `${int(100 / Math.sqrt(2 * m))}%` },
  ],
  legend: [
    { mark: "line", ink: "theory", label: "True volatility" },
    { mark: "dot", ink: "random", label: "Measured" },
    { mark: "dash", ink: "drift", label: "True plus errors, on average" },
  ],
});

/* ------------------------------------------------------------------ the slope near expiry */
const DATES = [5, 10, 21, 63, 126, 252];
const LOG_DATES = range(Math.log(5), Math.log(252), 80);
const MONEY = range(-0.05, 0.05, 40);
const steep = scene<{ H: number; rho: number }, { dots: number[] }>({
  title: "Steeper every week",
  description:
    "On the left, the smile near the forward, as a straight line for strikes from 5% below to 5% above. On the right, its slope for each number of days to expiry, from one year to one week. The strengths are chosen so that every volatility has the same slope of minus 0.10 at one year. For an ordinary volatility, with H of one half, it stays at minus 0.10. For a rough one, with H of 0.1, it grows to minus 0.47 at one week. Dots from simulated prices lie on the line. If the rough volatility moves independently of the price, the slope is zero for every expiry.",
  initial: { H: 0.1, rho: -0.7 },
  seconds: 7,
  controls: [
    { slider: "H", label: "Exponent H", min: 0.06, max: 0.5, step: 0.02, text: (v) => num(v, 2) },
    { slider: "rho", label: "Correlation with the price", min: -0.9, max: 0, step: 0.1, text: (v) => num(v, 1) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "An option market has a rough volatility with H = 0.1. For one year the smile has the slope −0.10: a strike 1% lower has a volatility that is 0.10 points higher. What is the slope for options with one week left? Nothing jumps.",
        min: -1,
        max: 0,
        step: 0.01,
        start: -0.1,
        truth: -0.47,
        format: (v) => num(v, 2),
        why: "The slope grows like the time left to the power H − ½, here −0.4. One week is a fiftieth of a year, and 50 to the power 0.4 is nearly 5.",
      },
      caption: "Expiry comes near, from right to left. **The slope grows and has no limit**, although no path has a jump. The dots are simulated prices, turned into volatilities.",
    },
    {
      from: 0,
      to: 1,
      params: { H: 0.5 },
      predict: {
        question: "The same slope at one year, but now with an ordinary random walk for the log volatility. What is the slope at one week?",
        options: ["About −0.10, as at one year", "About −0.47", "Zero"],
        answer: 0,
        reveal: "With H = ½ the power is zero. The slope has a finite limit, as in lessons 14.7 and 14.8.",
      },
      caption: "The line on the right is flat, and the smile on the left hardly turns.",
    },
    { from: 0, to: 1, params: { H: 0.1, rho: 0 }, caption: "Rough again, but the volatility moves independently of the price. The slope is zero for each expiry. **Roughness alone makes no slope.** It needs the correlation." },
  ],
  time: { name: "Days to expiry", text: (t) => `${Math.round(252 * (5 / 252) ** t)} days left` },
  world: ({ H, rho }) => ({ dots: DATES.map((d, i) => simulatedSlope(H, rho, d / 252, 3000, 70 + i)) }),
  panels: ({ dots }, { H, rho }) => {
    const at = (d: number) => slope(H, strength(H), rho, d / 252);
    const days = (t: number) => 252 * (5 / 252) ** t;
    return [
      chart({
        id: "smile",
        label: "The smile near the forward",
        height: 320,
        span: 6,
        x: { min: -0.05, max: 0.05, ticks: [-0.05, -0.025, 0, 0.025, 0.05], label: "Strike, compared with the forward", format: (v) => `${num(100 * v, 1)}%` },
        y: { min: 16, max: 24, ticks: [16, 18, 20, 22, 24], label: "Volatility", format: (v) => `${num(v, 0)}%` },
        margin: { left: 42 },
        draw: (p, t, ink) => {
          p.line(MONEY, MONEY.map((k) => 20 + 100 * at(252) * k), { color: ink.ink3, width: 1.5, dash: [6, 4] });
          p.line(MONEY, MONEY.map((k) => 20 + 100 * at(days(t)) * k), { color: ink.theory, width: 3 });
        },
      }),
      chart({
        id: "slope",
        label: "Slope at the forward for each number of days",
        height: 320,
        span: 6,
        x: { min: Math.log(4.4), max: Math.log(280), ticks: DATES.map(Math.log), label: "Days to expiry", format: (v) => String(Math.round(Math.exp(v))) },
        y: { min: -0.7, max: 0.1, ticks: [-0.6, -0.4, -0.2, 0], label: "Slope of the smile", format: (v) => num(v, 1) },
        margin: { left: 42 },
        draw: (p, t, ink) => {
          const now = Math.log(days(t));
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          const on = Array.from(LOG_DATES).filter((x) => x >= now - 1e-9);
          p.line(on, on.map((x) => at(Math.exp(x))), { color: ink.theory, width: 2.5 });
          DATES.forEach((d, i) => Math.log(d) >= now - 1e-9 && p.dot(Math.log(d), dots[i], ink.random));
        },
      }),
    ];
  },
  readouts: (_, { H, rho }, t) => [
    { label: "Slope at one year", value: num(slope(H, strength(H), rho, 1), 2) },
    { label: "Slope now", value: num(slope(H, strength(H), rho, (5 / 252) ** t), 2), ink: "theory" },
  ],
  legend: [
    { mark: "line", ink: "theory", label: "Formula for short times" },
    { mark: "dash", ink: "ink3", label: "One year" },
    { mark: "dot", ink: "random", label: "From simulated prices" },
  ],
});

export const scenes = { "one-day-and-a-hundred": hundred, "smooth-but-badly-measured": lake, "steeper-every-week": steep };
