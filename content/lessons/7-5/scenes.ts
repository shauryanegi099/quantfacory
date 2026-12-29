import type { PanelSpec } from "@/components/engine/Stage";
import { Plot } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { drawSurface } from "@/lib/engine/surface";
import { int, num, pct } from "@/lib/format";
import { mixSeed } from "@/lib/quant/rng";
import {
  KILOS,
  KILOS_SPREAD,
  LEVELS,
  OPTION_STEPS,
  optionValue,
  pieces,
  PRICE,
  PRICE_SPREAD,
  season,
  totals,
  WATCH,
  type Pieces,
  type Season,
  type Total,
} from "./maths";

const signed = (v: number, d = 0) => (v > 0 ? "+" : "") + num(v, d);
/** The smallest range that holds all values, with some room */
function span(lines: ArrayLike<number>[], room = 0.08) {
  let [lo, hi] = [Infinity, -Infinity];
  for (const l of lines) for (let i = 0; i < l.length; i++) [lo, hi] = [Math.min(lo, l[i]), Math.max(hi, l[i])];
  const pad = room * (hi - lo || 1);
  return { min: lo - pad, max: hi + pad };
}

const CUTS = [
  { value: "24", label: "24 steps" },
  { value: "128", label: "128 steps" },
  { value: "1024", label: "1,024 steps" },
];

/** A product as the area of a rectangle: when both sides move, corners remain. */
const corners = scene<{ rho: number; cuts: string; seed: number }, { now: Season; others: Season[]; n: number }>({
  title: "The corner that remains",
  description:
    "On the left, a rectangle is as wide as the catch of a fisher and as high as the price of a kilo, so its area is the revenue of the day. Both sides wander at random over a season. In the middle, the wandering top right corner of the rectangle is shown enlarged. Each step is the diagonal of a small rectangle, blue if catch and price moved the same way and grey if they moved against each other. On the right, the small rectangles are added up with their sign, for seven seasons. With many steps all seven totals follow one straight line. Its slope is the correlation times the two spreads.",
  initial: { rho: -0.8, cuts: "24", seed: 5 },
  seconds: 10,
  controls: [
    { slider: "rho", label: "Correlation of catch and price", min: -1, max: 1, step: 0.1, text: (v) => num(v, 1) },
    { choice: "cuts", label: "The season is cut into", options: CUTS },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "A fisher sells 100 kg a day at 10 per kilo and takes in 1,000. Over a season both numbers wander without a trend, the catch by about 20 kg and the price by about 2. When one goes up, the other tends to go down, with a correlation of −0.8. By how much does the *average* revenue of a day change until the end of the season?",
        min: -80,
        max: 80,
        step: 2,
        start: 0,
        truth: -32,
        format: (v) => signed(v),
        why: "Average catch and average price are what they were. But each pair of moves leaves a small corner, and here most corners count as minus. They add up to about $-0.8 \\times 20 \\times 2 = -32$, so the average falls to 968.",
      },
      caption: "Each step is the diagonal of a small rectangle. Grey ones count as minus.",
    },
    { from: 0, to: 1, params: { cuts: "1024" }, caption: "The same season in 1,024 steps. Each corner is now tiny, but there are far more of them. All seven totals arrive near −32. **The total is hardly a matter of luck any more.**" },
    {
      from: 0,
      to: 1,
      params: { rho: 0 },
      predict: {
        question: "Now catch and price move independently of each other. What do the corners add up to?",
        options: ["About −32 again", "About 0", "About +40"],
        answer: 1,
        reveal: "There are as many corners with a plus as with a minus, and they cancel.",
      },
      caption: "Without correlation the totals scatter around 0. With finer steps nothing remains, and the school rule for products is right.",
    },
    { from: 0, to: 1, params: { rho: 1, cuts: "24" }, caption: "Correlation 1: both sides follow the same random moves. Every corner has a plus, and they add up to about $20 \\times 2 = 40$. This is the squared move of lesson 7.1 again, stretched by the two spreads." },
  ],
  time: { name: "Part of the season", text: (t) => num(t, 2) },
  world: ({ rho, cuts, seed }) => {
    const n = Number(cuts);
    return { n, now: season(n, rho, seed), others: Array.from({ length: 6 }, (_, i) => season(n, rho, mixSeed(seed, 50 + i))) };
  },
  panels: ({ now, others, n }, { rho }) => {
    const times = range(0, 1, n);
    const at = (t: number) => Math.round(t * n);
    const total = rho * KILOS_SPREAD * PRICE_SPREAD;
    return [
      chart({
        id: "area",
        label: "Revenue as the area of a rectangle, catch times price",
        height: 330,
        span: 4,
        margin: { left: 32 },
        x: { min: 0, max: 170, ticks: [0, 50, 100, 150], label: "Catch, kg" },
        y: { min: 0, max: 17, ticks: [0, 5, 10, 15], label: "Price of a kilo" },
        draw: (p, t, ink) => {
          const i = at(t);
          const box = (w: number, h: number, dash: number[], color: string) => p.line([0, w, w], [h, h, 0], { color, width: 1.75, dash });
          p.area([0, now.kilos[i]], [now.price[i], now.price[i]], ink.random, 0.22);
          box(KILOS, PRICE, [5, 4], ink.ink3);
          box(now.kilos[i], now.price[i], [], ink.random);
        },
        over: (p, t, ink) => {
          const i = at(t);
          p.dot(now.kilos[i], now.price[i], ink.random);
          p.note(`revenue ${num(now.kilos[i] * now.price[i], 0)}`, now.kilos[i] / 2, now.price[i] / 2, { align: "center" });
        },
      }),
      chart({
        id: "steps",
        label: "The top right corner of the rectangle, enlarged, with one small rectangle for each step",
        height: 330,
        span: 4,
        margin: { left: 32 },
        x: { ...span([now.kilos]), label: "Catch, kg" },
        y: { ...span([now.price]), label: "The same corner, enlarged" },
        draw: (p, t, ink) => {
          const i = at(t);
          const { ctx } = p.p;
          ctx.save();
          for (let k = 0; k < i; k++) {
            const [x0, x1, y0, y1] = [p.x(now.kilos[k]), p.x(now.kilos[k + 1]), p.y(now.price[k]), p.y(now.price[k + 1])];
            const plus = (now.kilos[k + 1] - now.kilos[k]) * (now.price[k + 1] - now.price[k]) > 0;
            ctx.globalAlpha = plus ? 0.6 : 0.32;
            ctx.fillStyle = plus ? ink.drift : ink.ink2;
            ctx.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
          }
          ctx.restore();
          p.line(now.kilos, now.price, { color: ink.random, width: n > 200 ? 0.8 : 1.5, count: i + 1 });
        },
        over: (p, t, ink) => {
          p.dot(KILOS, PRICE, ink.ink3, 3.5);
          p.dot(now.kilos[at(t)], now.price[at(t)], ink.random);
        },
      }),
      chart({
        id: "total",
        label: "Corners added up over the season, for seven seasons",
        height: 330,
        span: 4,
        margin: { left: 38 },
        scrub: true,
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Part of the season" },
        y: { min: -72, max: 72, ticks: [-60, -40, -20, 0, 20, 40, 60], label: "Corners added up, seven seasons", format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => {
          for (const o of others) p.line(times, o.corners, { color: ink.drift, width: 1.25, alpha: 0.5 });
          p.line(times, now.corners, { color: ink.drift, width: 2.75 });
          p.line([0, 1], [0, total], { color: ink.theory, width: 2, dash: [6, 4] });
        },
        over: (p, t, ink) => p.dot(times[at(t)], now.corners[at(t)], ink.drift, 5),
      }),
    ];
  },
  readouts: ({ now, n }, { rho }, t) => {
    const i = Math.round(t * n);
    return [
      { label: "Revenue of the day", value: num(now.kilos[i] * now.price[i], 0), ink: "random" },
      { label: "Corners added up", value: signed(now.corners[i], 1), theory: signed(rho * KILOS_SPREAD * PRICE_SPREAD * t, 1), ink: "drift" },
      { label: "Average revenue, all possible seasons", value: num(KILOS * PRICE + rho * KILOS_SPREAD * PRICE_SPREAD * t, 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Catch and price" },
    { mark: "band", ink: "drift", label: "Corner with a plus" },
    { mark: "band", ink: "ink", label: "Corner with a minus" },
    { mark: "line", ink: "drift", label: "Corners added up" },
    { mark: "dash", ink: "theory", label: "Exact average of the corners" },
  ],
});

const PAIRS = 8;
const SIDES = ["dt", "dB₁", "dB₂"];
const BOXES: Total[][] = [
  ["tt", "t1", "t2"],
  ["t1", "11", "12"],
  ["t2", "12", "22"],
];

/** Which products of two small steps survive when they are added up? */
const boxes = scene<{ rho: number; seed: number }, Record<Total, Float64Array>[]>({
  title: "Nine products of two small steps",
  description:
    "A table with three rows and three columns, for a small step of time, of a first Brownian path and of a second one. Each of the nine boxes belongs to one product of two small steps. In each box, these products are added up over one unit of time, for eight pairs of paths, and the total is drawn while the time is cut into more and more pieces, from 2 to 4,096. The five boxes that contain a step of time fall to zero. The boxes with the square of one path settle on 1. The two boxes that mix the paths settle on their correlation.",
  initial: { rho: 0.6, seed: 4 },
  seconds: 9,
  controls: [{ slider: "rho", label: "Correlation of the two paths", min: -1, max: 1, step: 0.1, text: (v) => num(v, 1) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "One unit of time is cut into 2 pieces, then 4, then 8, up to 4,096. In each box, all products of two small steps are added up. The two paths have a correlation of 0.6. Which boxes keep something in the end?",
        options: ["None. All products become tiny", "Only the two squares, dB₁ dB₁ and dB₂ dB₂", "The two squares and the two mixed boxes"],
        answer: 2,
        reveal: "The squares settle on 1, and the mixed boxes on the correlation, 0.6.",
      },
      caption: "Eight pairs of paths run in each box. On the left of a box they disagree, on the right they agree. Every box with a $dt$ falls to 0.",
    },
    { from: 0, to: 1, params: { rho: 0 }, caption: "Independent paths. The mixed boxes settle on 0 as well, and only the two squares are left." },
    { from: 0, to: 1, params: { rho: -0.9 }, caption: "Paths that move against each other. The mixed boxes settle on −0.9. **This table is the heart of Itô's calculus:** whatever survives here enters the formula, and the rest does not." },
  ],
  time: { name: "Pieces", text: (t) => `${int(2 ** Math.round(1 + t * (LEVELS - 1)))} pieces` },
  world: ({ rho, seed }) => Array.from({ length: PAIRS }, (_, i) => totals(rho, mixSeed(seed, i))),
  panels: (all, { rho }) => {
    const levels = range(1, LEVELS, LEVELS - 1);
    const limit: Record<Total, number> = { tt: 0, t1: 0, t2: 0, "11": 1, "12": rho, "22": 1 };
    const panel: PanelSpec = {
      id: "boxes",
      label: "Nine boxes with the added products of two small steps, against the number of pieces",
      height: 470,
      span: 12,
      draw(p, t) {
        const { ctx, ink } = p;
        const [left, top] = [38, 26];
        const [cw, ch] = [(p.w - left) / 3, (p.h - top) / 3];
        const to = 1 + t * (LEVELS - 1);
        SIDES.forEach((name, k) => {
          ctx.save();
          ctx.font = `600 15px ${ink.font}`;
          ctx.fillStyle = ink.ink;
          ctx.textAlign = "center";
          ctx.fillText(name, left + (k + 0.5) * cw, 15);
          ctx.textAlign = "left";
          ctx.fillText(name, 2, top + (k + 0.5) * ch + 5);
          ctx.restore();
        });
        BOXES.forEach((row, r) =>
          row.forEach((key, c) => {
            const [x, y] = [left + c * cw + 4, top + r * ch + 4];
            const [w, h] = [cw - 8, ch - 8];
            const q = new Plot(p, { min: 1, max: LEVELS }, { min: -1.6, max: 2.4 }, { left: x, right: p.w - x - w, top: y, bottom: p.h - y - h });
            const kept = limit[key] !== 0 || key === "11" || key === "22";
            ctx.save();
            ctx.globalAlpha = kept && t >= 1 ? 0.16 : 0.07;
            ctx.fillStyle = kept && t >= 1 ? ink.drift : ink.ink3;
            ctx.fillRect(x, y, w, h);
            ctx.restore();
            q.rule("y", 0, { color: ink.ink3, width: 1, alpha: 0.5, dash: [] });
            const edge = q.x(to);
            q.clip(() => {
              for (const one of all) q.line(levels, one[key], { color: key === "tt" ? ink.drift : ink.random, width: 1.5, alpha: 0.75 });
              q.line([1, LEVELS], [limit[key], limit[key]], { color: ink.theory, width: 2, dash: [6, 4] });
            }, edge);
            if (t >= 1) q.text(limit[key] ? num(limit[key], key === "12" ? 1 : 0) : "0", x + w - 6, y + 17, { align: "right", color: ink.theory });
          }),
        );
      },
    };
    return [panel];
  },
  readouts: (all, { rho }, t) => {
    const k = Math.round(t * (LEVELS - 1));
    const mean = (key: Total) => all.reduce((s, o) => s + o[key][k], 0) / all.length;
    return [
      { label: "dB₁ dB₁, average of eight totals", value: num(mean("11"), 2), theory: "1", ink: "random" },
      { label: "dB₁ dB₂, average of eight totals", value: num(mean("12"), 2), theory: num(rho, 1), ink: "random" },
      { label: "dt dt", value: num(all[0].tt[k], 3), theory: "0", ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Totals of eight pairs of paths" },
    { mark: "line", ink: "drift", label: "Total of dt dt, the same for all" },
    { mark: "dash", ink: "theory", label: "The limit" },
  ],
});

const FLOOR = { min: 65, max: 145 };

/** An option value over price and time, and the three pieces of its change along one path. */
const three = scene<{ real: number; seed: number }, Pieces & { surface: Float64Array[]; left: Float64Array }>({
  title: "Three pieces of one change",
  description:
    "On the left, the value of a call option is a surface over the price of the stock and the time. A random path of the stock runs over it for nine months and ends at the price at which it began. In the middle, the change of the value along this path is split into three pieces: one from the passing of time, one from the slope of the surface in the price, and one from its bend. On the right, the pieces of time and bend are added. When the stock moves as much as the option's value assumes, these two cancel. When it moves more, the bend wins, and when it moves less, time wins.",
  initial: { real: 0.2, seed: 3 },
  seconds: 11,
  controls: [{ slider: "real", label: "How much the stock really swings", min: 0.05, max: 0.4, step: 0.05, text: (v) => pct(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "You own a call option on a stock at 100, valued with a volatility of 20%. The stock swings that much, and after nine months it is back at 100. The passing of time has cost you 3.9. How much has the *bend* of the value brought in?",
        min: 0,
        max: 8,
        step: 0.1,
        start: 0,
        truth: 3.9,
        format: (v) => num(v, 1),
        why: "As much as time has cost. In the right-hand chart the two together stay near 0 all the way. Without interest, and with the right volatility, this is no accident.",
      },
      caption: "The blue lines mirror each other: what time takes, the bend gives back.",
    },
    {
      from: 0,
      to: 1,
      params: { real: 0.3 },
      predict: {
        question: "Now the stock swings with 30%, while the value of the option still assumes 20%. It ends at 100 again. Which piece is larger?",
        options: ["The loss from time", "They cancel again", "The gain from the bend"],
        answer: 2,
        reveal: "The bend is multiplied by the *squared* moves, and these are $1.5^2 = 2.25$ times as large.",
      },
      caption: "Time takes about 3.8, and the bend gives about 8.5. The stock moved more than the price of the option had assumed.",
    },
    { from: 0, to: 1, params: { real: 0.1 }, caption: "A quiet stock. Time takes as much as before, but the bend gives back only about 1. **Whoever owns an option pays for time and is paid for movement.**" },
  ],
  time: { name: "Months", text: (t) => `${num(12 * WATCH * t, 1)} months` },
  world: ({ real, seed }) => {
    const all = pieces(real, 100, seed);
    const prices = range(FLOOR.min, FLOOR.max, 26);
    const surface = Array.from(range(0, 0.9, 18), (t) => prices.map((S) => optionValue(t, S)));
    return { ...all, surface, left: all.time.map((v, i) => v + all.bend[i]) };
  },
  panels: ({ S, change, time, slope, bend, surface, left }) => {
    const times = range(0, 12 * WATCH, OPTION_STEPS);
    const at = (t: number) => Math.round(t * OPTION_STEPS);
    const x = { min: 0, max: 9, ticks: [0, 3, 6, 9], label: "Months" };
    const all = span([change, time, slope, bend]);
    return [
      {
        id: "surface",
        label: "Value of the call option over the price of the stock and time, with the path of one stock",
        height: 340,
        span: 5,
        draw(p, t) {
          const path: { x: number; y: number; z: number }[] = [];
          for (let i = 0; i <= at(t); i += 6) {
            const s = Math.min(Math.max(S[i], FLOOR.min), FLOOR.max);
            const time = (i / OPTION_STEPS) * WATCH;
            path.push({ x: (s - FLOOR.min) / (FLOOR.max - FLOOR.min), y: time / 0.9, z: optionValue(time, s) });
          }
          drawSurface(p, {
            z: surface,
            zMin: 0,
            zMax: 46,
            xLabel: "Price of the stock",
            yLabel: "Time",
            zLabel: "Value of the option",
            xEnds: [String(FLOOR.min), String(FLOOR.max)],
            yEnds: ["start", ""],
            turn: 32,
            color: p.ink.drift,
            path,
            pathColor: p.ink.random,
          });
        },
      },
      chart({
        id: "pieces",
        label: "Change of the option's value, and its three pieces",
        height: 340,
        span: 4,
        margin: { left: 36 },
        scrub: true,
        x,
        y: { ...all, label: "Change so far, and its pieces", format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          p.line(times, change, { color: ink.ink, width: 4.5, alpha: 0.35 });
          p.line(times, slope, { color: ink.random, width: 1.4 });
          p.line(times, time, { color: ink.drift, width: 2.25, dash: [6, 4] });
          p.line(times, bend, { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => {
          const i = at(t);
          p.dot(times[i], time[i], ink.drift, 4);
          p.dot(times[i], bend[i], ink.drift, 4);
          p.dot(times[i], change[i], ink.ink, 5);
          p.dot(times[i], slope[i], ink.random, 3.5);
        },
      }),
      chart({
        id: "left",
        label: "Time and bend together",
        height: 340,
        span: 3,
        margin: { left: 30 },
        scrub: true,
        x,
        y: { min: -10, max: 14, ticks: [-10, -5, 0, 5, 10], label: "Time + bend", format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          p.area(times, left, ink.drift, 0.3);
          p.line(times, left, { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => p.dot(times[at(t)], left[at(t)], ink.drift, 5),
      }),
    ];
  },
  readouts: ({ time, slope, bend }, _, t) => {
    const i = Math.round(t * OPTION_STEPS);
    return [
      { label: "From time", value: signed(time[i], 2), ink: "drift" },
      { label: "From the slope", value: signed(slope[i], 2), ink: "random" },
      { label: "From the bend", value: signed(bend[i], 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink", label: "Change of the value" },
    { mark: "line", ink: "random", label: "Path, and piece from the slope" },
    { mark: "dash", ink: "drift", label: "Piece from time" },
    { mark: "line", ink: "drift", label: "Piece from the bend" },
  ],
});

export const scenes = { "corner-that-remains": corners, "nine-products": boxes, "three-pieces": three };
