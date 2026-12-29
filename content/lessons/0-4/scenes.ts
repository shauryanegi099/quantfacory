import { chart, phase, range, scene } from "@/lib/engine/scene";
import { createRng } from "@/lib/quant/rng";
import { int, num, pct } from "@/lib/format";
import { averageRefund, callPrice, chance, delayDensity, priceDensity, refund, TRIPS } from "./maths";

const SECONDS = 40;
const FINE = 800;

/** The area under the speed, and the distance it makes. */
const areaGrows = scene<{ trip: string }, { time: Float64Array; speed: Float64Array; distance: Float64Array; low: number; high: number; top: number }>({
  title: "The area is the distance",
  description: "On the left, the speed of a bus during 40 seconds. The area under it is shaded as time passes. On the right, the size of that area is drawn as a curve: it is the distance travelled. The slope of this curve is always the speed at that moment. On the second trip the bus backs up, and the area below zero is taken away.",
  initial: { trip: "stops" },
  seconds: 8,
  controls: [
    {
      choice: "trip",
      label: "Trip",
      options: [
        { value: "stops", label: "From one stop to the next" },
        { value: "back", label: "Too far, and back again" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A bus speeds up evenly from 0 to 15 metres per second in 10 seconds. It holds that speed for 20 seconds, and brakes evenly to a stop in 10. How far apart are the two stops?",
        min: 200,
        max: 800,
        step: 10,
        start: 600,
        truth: 450,
        format: (v) => `${int(v)} m`,
        why: "The two slopes are triangles of 75 each and the middle is a block of 300. The distance is the area.",
      },
      caption: "Watch the blue area grow and the curve on the right grow with it. Fast bus, tall strip, steep curve.",
    },
    { from: 0, to: 0.75, caption: "Now read it backwards. The short blue line on the right is the slope of the distance. It is steep where the speed is high and constant where the speed is constant. **The slope of the area is the height of the curve.**" },
    {
      from: 0,
      to: 1,
      params: { trip: "back" },
      predict: { question: "This bus overshoots its stop and reverses. What happens to the area below zero?", options: ["It is added like the rest", "It is taken away", "It does not count"], answer: 1, reveal: "A negative speed makes the distance from the start shrink." },
      caption: "The bus goes 270 metres forward and 44 back, and ends 226 metres from the start. An integral keeps count with a sign.",
    },
  ],
  time: { name: "Time", text: (t) => `${num(t * SECONDS, 0)} s` },
  world: ({ trip }) => {
    const time = range(0, SECONDS, FINE);
    const speed = time.map(TRIPS[trip]);
    const distance = new Float64Array(FINE + 1);
    for (let i = 1; i <= FINE; i++) distance[i] = distance[i - 1] + ((speed[i] + speed[i - 1]) / 2) * (SECONDS / FINE);
    return { time, speed, distance, low: Math.min(0, ...speed), high: Math.max(...speed), top: Math.max(...distance) };
  },
  panels: ({ time, speed, distance, low, high, top }) => {
    const x = { min: 0, max: SECONDS, label: "Seconds" };
    return [
      chart({
        id: "speed",
        label: "Speed of the bus, with the area under it shaded up to now",
        height: 320,
        span: 6,
        scrub: true,
        x,
        y: { min: low * 1.4, max: high * 1.15, label: "Speed, metres per second" },
        reveal: true,
        still: (p, ink) => {
          p.area(time, speed.map((v) => Math.max(v, 0)), ink.drift, 0.32);
          p.area(time, speed.map((v) => Math.min(v, 0)), ink.ink3, 0.45);
        },
        draw: (p, t, ink) => {
          p.line(time, speed, { color: ink.drift, width: 2.25 });
          if (low < 0) p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          const s = t * SECONDS;
          p.line([s, s], [0, speed[Math.round(t * FINE)]], { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => p.dot(t * SECONDS, speed[Math.round(t * FINE)], ink.drift),
      }),
      chart({
        id: "distance",
        label: "Distance travelled, with a short line that shows its slope",
        height: 320,
        span: 6,
        scrub: true,
        x,
        y: { min: 0, max: top * 1.12, label: "Metres from the start" },
        reveal: true,
        still: (p, ink) => p.line(time, distance, { color: ink.theory, width: 2.75 }),
        draw: (p, t, ink) => {
          const i = Math.round(t * FINE);
          p.line([time[i] - 5, time[i] + 5], [distance[i] - 5 * speed[i], distance[i] + 5 * speed[i]], { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => p.dot(t * SECONDS, distance[Math.round(t * FINE)], ink.theory),
      }),
    ];
  },
  readouts: ({ time, speed, distance }, _, t) => {
    const i = Math.round(t * FINE);
    const [a, b] = [Math.max(i - 1, 0), Math.min(i + 1, FINE)];
    return [
      { label: "Area so far", value: `${num(distance[i], 0)} m`, ink: "theory" },
      { label: "Speed now", value: `${num(speed[i], 1)} m/s`, ink: "drift" },
      { label: "Slope of the distance now", value: `${num((distance[b] - distance[a]) / (time[b] - time[a]), 1)} m/s`, theory: `${num(speed[i], 1)} m/s`, ink: "drift" },
    ];
  },
  legend: ({ trip }) => [
    { mark: "line", ink: "drift", label: "Speed, and the slope on the right" },
    { mark: "line", ink: "theory", label: "Distance, which is the area" },
    ...(trip === "back" ? [{ mark: "band" as const, ink: "ink" as const, label: "Counted as negative" }] : []),
  ],
});

const DRAWS = 6000;
type RefundWorld = { x: Float64Array; pay: Float64Array; running: Float64Array; paid: Float64Array; min: number; max: number; bins: number; exact: number; often: number; p: (v: number) => number; g: (v: number) => number };

/** Thousands of outcomes, and what they cost on average. */
const trainRefund = scene<{ story: string; mean: number; free: number; strike: number; seed: number }, RefundWorld>({
  title: "What late trains cost",
  description: "On the left, a pile of simulated outcomes grows until it fills the shape of a density curve. On the right, each part of the pile is multiplied by what it costs. The area of the bars on the right is the average cost, and it closes in on the exact value. The same picture is then used for the price of a call option.",
  initial: { story: "train", mean: 6, free: 10, strike: 100, seed: 3 },
  seconds: 9,
  controls: [
    {
      choice: "story",
      label: "Story",
      options: [
        { value: "train", label: "Refund for a late train" },
        { value: "call", label: "Call option on a stock" },
      ],
    },
    { slider: "mean", label: "Average delay", min: 3, max: 12, step: 0.5, text: (v) => `${num(v, 1)} min`, when: (p) => p.story === "train" },
    { slider: "free", label: "No refund for the first", min: 0, max: 20, step: 1, text: (v) => `${num(v, 0)} min`, when: (p) => p.story === "train" },
    { slider: "strike", label: "Strike", min: 70, max: 150, step: 5, text: (v) => num(v, 0), when: (p) => p.story === "call" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Trains are 6 minutes late on average. A passenger gets 2 for every minute beyond the first 10. What does one passenger cost the railway on average?",
        min: 0,
        max: 6,
        step: 0.01,
        start: 0,
        truth: 2.27,
        format: (v) => num(v, 2),
        why: "The average train costs nothing. But one train in five is more than 10 minutes late, and those are paid for.",
      },
      caption: "Left: how late the trains are. Right: the same trains, multiplied by the refund. The first 10 minutes disappear, and the few very late trains stand out.",
    },
    {
      from: 0,
      to: 1,
      params: { mean: 8 },
      predict: { question: "The average delay grows by a third, from 6 to 8 minutes. What happens to the average refund?", options: ["It also grows by a third", "It doubles", "Hardly anything"], answer: 1, reveal: "It goes from 2.27 to 4.58." },
      caption: "A small change of the average moves a lot of trains over the 10-minute mark. The area on the right lives in the **tail**, and tails react strongly.",
    },
    { from: 0, to: 1, params: { story: "call" }, caption: "Change the words and keep the picture. Left: where the stock may end in a year. Right: the same outcomes times what a call with strike 100 pays, discounted to today. The area is **10.45**, the price of the option." },
  ],
  time: { name: "Outcomes", text: (t, _, { story }) => {
    const n = Math.max(1, Math.floor(t * t * DRAWS));
    const one = story === "train" ? "train" : "future";
    return `${int(n)} ${n === 1 ? one : `${one}s`}`;
  } },
  world: ({ story, mean, free, strike, seed }) => {
    const rng = createRng(seed);
    const train = story === "train";
    const x = new Float64Array(DRAWS);
    const pay = new Float64Array(DRAWS);
    const running = new Float64Array(DRAWS);
    const paid = new Float64Array(DRAWS);
    const g = train ? (v: number) => refund(v, free) : (v: number) => Math.exp(-0.05) * Math.max(v - strike, 0);
    let [sum, count] = [0, 0];
    for (let i = 0; i < DRAWS; i++) {
      x[i] = train ? -mean * Math.log(rng.uniform()) : 100 * Math.exp(0.05 - 0.02 + 0.2 * rng.normal());
      pay[i] = g(x[i]);
      sum += pay[i];
      if (pay[i] > 0) count++;
      running[i] = sum / (i + 1);
      paid[i] = count / (i + 1);
    }
    return {
      x,
      pay,
      running,
      paid,
      g,
      p: train ? (v) => delayDensity(v, mean) : (v) => priceDensity(v, 0.2),
      min: train ? 0 : 40,
      max: train ? Math.max(40, mean * 7) : 200,
      bins: 32,
      exact: train ? averageRefund(mean, free) : callPrice(strike),
      often: train ? Math.exp(-free / mean) : chance(strike),
    };
  },
  panels: ({ x, pay, min, max, bins, p: density, g }, { story, free, strike }) => {
    const train = story === "train";
    const width = (max - min) / bins;
    const left = Array.from({ length: bins }, (_, i) => min + i * width);
    const count = (t: number, weight?: Float64Array) => {
      const n = Math.max(1, Math.floor(t * t * DRAWS));
      const h = new Float64Array(bins);
      for (let i = 0; i < n; i++) {
        const k = Math.floor((x[i] - min) / width);
        if (k >= 0 && k < bins) h[k] += (weight ? weight[i] : 1) / (n * width);
      }
      return h;
    };
    const grid = Array.from(range(min, max, 200));
    const top = Math.max(...grid.map(density));
    const topCost = Math.max(...grid.map((v) => g(v) * density(v)));
    const axis = { min, max, label: train ? "Minutes late" : "Stock price in a year" };
    const level = train ? free : strike;
    return [
      chart({
        id: "outcomes",
        label: train ? "How often each delay happens" : "How often each stock price happens",
        height: 320,
        span: 6,
        x: axis,
        y: { min: 0, max: top * 1.22, label: train ? "Share of trains per minute" : "Share of futures per unit", format: (v) => pct(v, train ? 0 : 1) },
        margin: { left: 46 },
        draw: (p, t, ink) => {
          p.bars(left, width, count(t), ink.random, { alpha: 0.55 });
          p.curve(density, { color: ink.theory, width: 2.25 });
          p.rule("x", level, { color: ink.ink3, width: 1.25 });
        },
      }),
      chart({
        id: "costs",
        label: train ? "Refund times how often it happens. The area is the average refund" : "Discounted payoff times how often it happens. The area is the price",
        height: 320,
        span: 6,
        x: axis,
        y: { min: 0, max: topCost * 1.45, label: train ? "Refund × share of trains" : "Payoff × share of futures", format: (v) => num(v, topCost > 0.5 ? 1 : 2) },
        draw: (p, t, ink) => {
          p.area(grid, grid.map((v) => g(v) * density(v)), ink.theory, 0.14);
          p.bars(left, width, count(t, pay), ink.random, { alpha: 0.55 });
          p.curve((v) => g(v) * density(v), { color: ink.theory, width: 2.25 });
          p.rule("x", level, { color: ink.ink3, width: 1.25 });
        },
      }),
    ];
  },
  readouts: ({ running, paid, exact, often }, { story }, t) => {
    const i = Math.max(1, Math.floor(t * t * DRAWS)) - 1;
    const train = story === "train";
    return [
      { label: train ? "Average refund so far" : "Average payoff today", value: num(running[i], 2), theory: num(exact, 2), ink: "random" },
      { label: train ? "Trains with a refund" : "Futures that pay", value: pct(paid[i], 1), theory: pct(often, 1), ink: "random" },
    ];
  },
  legend: ({ story }) => [
    { mark: "bar", ink: "random", label: story === "train" ? "Simulated trains" : "Simulated futures" },
    { mark: "line", ink: "theory", label: "Exact curve" },
    { mark: "dash", ink: "ink", label: story === "train" ? "Refund starts" : "Strike" },
  ],
});

/** Strips under 1/u. */
const stripsSqueeze = scene<{ width: number; view: string }, { end: number; exact: number }>({
  title: "Strips that squeeze an area",
  description: "On the left, the curve 1/u with vertical strips under it and strips that stick out above it. On the right, the total of the low strips, of the high strips, and of strips with the height taken in the middle. As the number of strips grows from 1 to 128, the low and the high totals close in on the same number, the logarithm.",
  initial: { width: 1, view: "values" },
  seconds: 8,
  controls: [
    { slider: "width", label: "How far the area reaches", min: 0.18, max: 3, step: 0.01, text: (v) => `1 to ${num(1 + v, 2)}` },
    {
      choice: "view",
      label: "Chart on the right",
      options: [
        { value: "values", label: "The three totals" },
        { value: "errors", label: "How far off they are" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "One strip that stays under the curve 1/u between 1 and 2 has an area of 0.50. One strip that covers it has 1.00. What is the area under the curve?",
        min: 0.5,
        max: 1,
        step: 0.01,
        start: 0.75,
        truth: 0.69,
        format: (v) => num(v, 2),
        why: "It is log 2 = 0.693. The curve sags, so there is less under it than halfway between the two strips.",
      },
      caption: "Each time the number of strips doubles, the floor rises and the cap sinks. Nothing is left between them but **0.693**.",
    },
    { from: 0, to: 0.44, params: { width: 0.18 }, caption: "The credit card from lesson 0.1. A single strip already traps $\\log 1.18$ between $\\frac{0.18}{1.18} = 0.153$ and $0.18$, the floor and the cap you used there. Eight strips leave a gap of only 0.003." },
    { from: 0, to: 1, params: { view: "errors" }, caption: "Both scales are in powers. Twice the strips halve the error of the low and high totals. The strips measured in the **middle** do far better: twice the strips give a quarter of the error." },
  ],
  time: { name: "Strips", text: (t) => (Math.round(2 ** (7 * t)) === 1 ? "1 strip" : `${int(2 ** (7 * t))} strips`) },
  world: ({ width }) => ({ end: 1 + width, exact: Math.log(1 + width) }),
  panels: ({ end, exact }, { width, view }) => {
    const total = (n: number, side: number) => {
      let sum = 0;
      for (let i = 0; i < n; i++) sum += width / n / (1 + ((i + side) * width) / n);
      return sum;
    };
    const strips = (t: number) => Math.round(2 ** (7 * t));
    const errors = view === "errors";
    const counts = [...new Set(Array.from({ length: 57 }, (_, i) => strips(i / 56)))];
    const upTo = (t: number) => counts.filter((n) => n <= strips(t));
    const totals = (t: number, side: number) => upTo(t).map((n) => total(n, side));
    const small = Math.abs(total(128, 0.5) - exact);
    return [
      chart({
        id: "strips",
        label: "Strips under and over the curve 1/u",
        height: 330,
        span: 6,
        x: { min: 1 - width * 0.12, max: end + width * 0.12, label: "u", format: (v) => num(v, width < 0.5 ? 2 : 1), ticks: [1, 1 + width / 2, end] },
        y: { min: 0, max: 1.12, label: "1/u", format: (v) => num(v, v % 1 ? 1 : 0) },
        draw: (p, t, ink) => {
          const n = strips(t);
          const w = width / n;
          const left = Array.from({ length: n }, (_, i) => 1 + i * w);
          const gap = n > 40 ? 0 : 1.5;
          p.bars(left, w, left.map((u) => 1 / u), ink.random, { alpha: 0.4, gap });
          p.bars(left, w, left.map((u) => 1 / (u + w)), ink.sheet, { gap });
          p.bars(left, w, left.map((u) => 1 / (u + w)), ink.drift, { alpha: 0.55, gap });
          p.curve((u) => 1 / u, { color: ink.theory, width: 2.75 });
        },
      }),
      chart({
        id: "totals",
        label: errors ? "Error of each total against the number of strips" : "Each total against the number of strips",
        height: 330,
        span: 6,
        x: { min: 1, max: 128, log: true, ticks: [1, 4, 16, 64], label: "Number of strips", format: (v) => num(v, 0) },
        y: errors
          ? { min: small * 0.6, max: width * 1.2, log: true, label: "Distance from the true area", format: (v) => (v < 0.001 ? `10^${Math.round(Math.log10(v))}`.replace("-", "−") : num(v, v < 0.01 ? 3 : v < 0.1 ? 2 : 1)) }
          : { min: total(1, 1) - (total(1, 0) - total(1, 1)) * 0.12, max: total(1, 0) + (total(1, 0) - total(1, 1)) * 0.12, label: "Total area of the strips", format: (v) => num(v, width < 0.5 ? 3 : 1) },
        margin: { left: 52 },
        draw: (p, t, ink) => {
          const ns = upTo(t);
          const show = (side: number) => totals(t, side).map((v) => (errors ? Math.max(Math.abs(v - exact), 1e-12) : v));
          if (!errors) {
            p.rule("y", exact, { color: ink.theory, width: 2 });
            p.band(ns, show(1), show(0), ink.ink3, 0.14);
          }
          p.line(ns, show(0), { color: ink.random, width: 2.5 });
          p.line(ns, show(1), { color: ink.drift, width: 2.5 });
          if (errors) p.line(ns, show(0.5), { color: ink.theory, width: 2.5 });
        },
        over: (p, t, ink) => {
          const n = strips(t);
          const v = (side: number) => (errors ? Math.max(Math.abs(total(n, side) - exact), 1e-12) : total(n, side));
          p.dot(n, v(0), ink.random);
          p.dot(n, v(1), ink.drift);
          if (errors) p.dot(n, v(0.5), ink.theory);
          else p.note(`${num(exact, 3)}`, 128, exact, { dx: -4, dy: phase(t, 0.7, 0.8) > 0 ? -16 : -7, align: "right", color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ exact }, { width }, t) => {
    const n = Math.round(2 ** (7 * t));
    const total = (side: number) => {
      let sum = 0;
      for (let i = 0; i < n; i++) sum += width / n / (1 + ((i + side) * width) / n);
      return sum;
    };
    return [
      { label: "Strips under the curve", value: num(total(1), 4), theory: num(exact, 4), ink: "drift" },
      { label: "Strips over the curve", value: num(total(0), 4), theory: num(exact, 4), ink: "random" },
      { label: "Height in the middle", value: num(total(0.5), 5), theory: num(exact, 5), ink: "theory" },
    ];
  },
  legend: ({ view }) => [
    { mark: "bar", ink: "drift", label: "Low strips" },
    { mark: "bar", ink: "random", label: "High strips" },
    { mark: "line", ink: "theory", label: view === "errors" ? "The curve, and strips measured in the middle" : "The curve, and its true area" },
  ],
});

export const scenes = { "area-grows": areaGrows, "train-refund": trainRefund, "strips-squeeze": stripsSqueeze };
