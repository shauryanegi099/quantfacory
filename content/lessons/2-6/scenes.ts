import { Plot, type Scale } from "@/lib/engine/draw";
import { chart, ease, histogram, phase, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normCdf, normInv, normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { LINES } from "./maths";

const PEOPLE = 2000;
const LAST = 18;
const BOX = 2;

/** People at a bus stop, and how much longer those who are left will wait. */
const busWait = scene<{ line: string; seed: number }, { waits: Float64Array }>({
  title: "Ten minutes at the bus stop",
  description:
    "On the left, two thousand dots stand for people who all started to wait at the same moment. A dot fades when that person's bus comes. On the right, a histogram shows how much longer the people who are left will still wait, counted from now. With a timetable it is squeezed towards zero as time passes. With buses that come at random it keeps the same shape for ever. With buses that bunch it spreads out.",
  initial: { line: "random", seed: 12 },
  seconds: 11,
  controls: [
    { choice: "line", label: "Bus line", options: Object.entries(LINES).map(([value, l]) => ({ value, label: l.name })) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 10 / LAST,
      guess: {
        question: "Buses come at random, and people wait 10 minutes on average. You have waited 10 minutes already. How many more minutes should you expect?",
        min: 0,
        max: 20,
        step: 0.5,
        start: 4,
        truth: 10,
        format: (v) => num(v, v % 1 ? 1 : 0),
        why: "A bus that comes at random does not know how long you have stood there. The clock starts again at every moment.",
      },
      caption: "Dots fade as buses come. Watch the right side: it shows only the people who are **left**, and their wait from **now**. The bars never move away from the same shape.",
    },
    { from: 10 / LAST, to: 1, caption: "Eighteen minutes in, five out of six people have gone. For the rest nothing has changed: ten more minutes on average. This is what \"no memory\" looks like." },
    {
      from: 0,
      to: 16 / LAST,
      params: { line: "timetable" },
      caption: "Line A runs every 20 minutes to the second, and you arrive at a random moment. The average wait is again 10 minutes. But now waiting **pays**: the longest possible wait shrinks with every minute, and the bars are pushed to the left.",
    },
    {
      from: 0,
      to: 15 / LAST,
      params: { line: "bunched" },
      predict: {
        question: "On line C the buses bunch: many short gaps and a few very long ones, 10 minutes on average. After 15 minutes without a bus, how much longer?",
        options: ["About 3 minutes", "About 10 minutes", "About 22 minutes"],
        answer: 2,
        reveal: "People in a short gap have left. Those who remain are nearly all in a long one.",
      },
      caption: "Here a long wait is bad news. It tells you which kind of gap you are in. Trades in a market often come in bunches too, and then line C is the better picture.",
    },
  ],
  time: { name: "Minutes since everyone arrived", text: (t) => `${num(t * LAST, 1)} minutes` },
  world: ({ line, seed }) => {
    const rng = createRng(seed);
    return { waits: Float64Array.from({ length: PEOPLE }, () => LINES[line].wait(rng.uniform(), rng.uniform())) };
  },
  panels: ({ waits }, { line }) => [
    {
      id: "people",
      label: "Two thousand people at the stop. Bright dots are still waiting, faded dots have left",
      height: 320,
      span: 6,
      draw: (p, t) => {
        const s = t * LAST;
        const [cols, rows] = [50, 40];
        const [top, bottom] = [30, 12];
        const dx = (p.w - 12) / cols;
        const dy = (p.h - top - bottom) / rows;
        const r = Math.min(dx, dy) * 0.4;
        const { ctx, ink } = p;
        ctx.save();
        ctx.font = `500 12px ${ink.font}`;
        ctx.fillStyle = ink.ink2;
        ctx.fillText("People at the stop", 2, 13);
        waits.forEach((w, i) => {
          const gone = phase(s, w, w + 1);
          ctx.globalAlpha = 1 - 0.78 * gone;
          ctx.fillStyle = gone > 0.5 ? ink.ink3 : ink.random;
          ctx.beginPath();
          ctx.arc(6 + ((i % cols) + 0.5) * dx, top + (Math.floor(i / cols) + 0.5) * dy, r * (1 - 0.45 * gone), 0, 7);
          ctx.fill();
        });
        ctx.restore();
      },
    },
    chart({
      id: "further",
      label: "How much longer the people who are left will wait",
      height: 320,
      span: 6,
      x: { min: 0, max: 40, label: "Further minutes, counted from now" },
      y: { min: 0, max: { timetable: 0.55, random: 0.25, bunched: 0.35 }[line] ?? 0.4, format: (v) => pct(v, 0), label: "Share of those still waiting" },
      draw: (p, t, ink) => {
        const s = t * LAST;
        const left = waits.filter((w) => w > s).map((w) => w - s);
        const { left: edges, density } = histogram(left, 0, 40, 40 / BOX);
        p.bars(edges, BOX, density.map((d) => d * BOX), ink.random, { alpha: 0.75 });
        const { longer, further } = LINES[line];
        const xs: number[] = [];
        const ys: number[] = [];
        for (let a = 0; a < 40; a += BOX) {
          const share = (longer(s + a) - longer(s + a + BOX)) / longer(s);
          xs.push(a, a + BOX);
          ys.push(share, share);
        }
        p.line(xs, ys, { color: ink.theory, width: 2.25 });
        p.rule("x", further(s), { color: ink.drift, width: 2 });
      },
      over: (p, t, ink) => {
        const m = LINES[line].further(t * LAST);
        p.note(`average ${num(m, 1)}`, m, p.ys.max, { dx: 7, dy: 14, color: ink.drift });
      },
    }),
  ],
  readouts: ({ waits }, { line }, t) => {
    const s = t * LAST;
    const left = waits.filter((w) => w > s);
    return [
      { label: "Still waiting", value: pct(left.length / PEOPLE, 1), theory: pct(LINES[line].longer(s), 1), ink: "random" },
      { label: "Average further wait", value: `${num(left.reduce((a, w) => a + w - s, 0) / left.length, 1)} min`, theory: num(LINES[line].further(s), 1), ink: "random" },
      { label: "Waited so far", value: `${num(s, 1)} min` },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "People still waiting" },
    { mark: "line", ink: "theory", label: "Exact shares" },
    { mark: "dash", ink: "drift", label: "Average further wait" },
  ],
});

interface Shape {
  name: string;
  x: Scale;
  cdf: (x: number) => number;
  inverse: (u: number) => number;
  density: (x: number) => number;
  mean: number;
  peak: number;
  unit: string;
}

const LOG = { m: Math.log(100) - 0.08, s: 0.4 };
const SHAPES: Record<string, Shape> = {
  uniform: { name: "Uniform: wait for line A", x: { min: 0, max: 24, label: "Minutes" }, cdf: (x) => Math.min(Math.max(x / 20, 0), 1), inverse: (u) => 20 * u, density: (x) => (x >= 0 && x <= 20 ? 0.05 : 0), mean: 10, peak: 0.05, unit: "minutes" },
  exponential: { name: "Exponential: wait for line B", x: { min: 0, max: 50, label: "Minutes" }, cdf: (x) => 1 - Math.exp(-x / 10), inverse: (u) => -10 * Math.log(1 - u), density: (x) => Math.exp(-x / 10) / 10, mean: 10, peak: 0.1, unit: "minutes" },
  normal: { name: "Normal: weight of a loaf", x: { min: 760, max: 840, label: "Grams" }, cdf: (x) => normCdf((x - 800) / 12), inverse: (u) => 800 + 12 * normInv(u), density: (x) => normPdf((x - 800) / 12) / 12, mean: 800, peak: normPdf(0) / 12, unit: "grams" },
  lognormal: {
    name: "Lognormal: price in a year",
    x: { min: 0, max: 250, label: "Price" },
    cdf: (x) => (x <= 0 ? 0 : normCdf((Math.log(x) - LOG.m) / LOG.s)),
    inverse: (u) => Math.exp(LOG.m + LOG.s * normInv(u)),
    density: (x) => (x <= 0 ? 0 : normPdf((Math.log(x) - LOG.m) / LOG.s) / (x * LOG.s)),
    mean: 100,
    peak: normPdf(0) / (LOG.s * Math.exp(LOG.m - LOG.s ** 2 / 2)) * 1.02,
    unit: "",
  },
};
const DRAWS = 800;
const BINS = 32;
const FLIGHT = 0.1;
/** When draw i sets off. The first few go one at a time, the last ones in a crowd. */
const start = (i: number) => ((1 - FLIGHT) * Math.log(1 + (i + 0.5) / 2)) / Math.log(1 + DRAWS / 2);
/** One height that every shape sends through, so that they can be compared. */
const MARK = 0.95;

/** Uniform draws become any distribution by reading its curve backwards. */
const uniformMachine = scene<{ shape: string; seed: number }, { u: Float64Array; x: Float64Array; bin: Int32Array }>({
  title: "One machine, any shape",
  description:
    "The upper chart shows a distribution function rising from 0 to 1. Random heights, all equally likely, start at the left edge, travel across to the curve and drop straight down. They pile up in the histogram below. Where the curve is steep many heights land close together, so the pile is tall there. The pile takes the shape of the density, whichever distribution is chosen.",
  initial: { shape: "exponential", seed: 11 },
  seconds: 12,
  controls: [{ choice: "shape", label: "Turn the draws into", options: Object.entries(SHAPES).map(([value, s]) => ({ value, label: s.name })) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.42,
      guess: {
        question: "Waits are exponential with an average of 10 minutes. A random height of 0.95 comes out of the machine. Which wait does it become, in minutes?",
        min: 0,
        max: 60,
        step: 0.5,
        start: 10,
        truth: 30,
        format: (v) => num(v, v % 1 ? 1 : 0),
        why: "It must be the wait that beats 95% of all waits: −10 × log(1 − 0.95) = 30.0 minutes, three times the average.",
      },
      caption: "Each dot starts at a random height, and every height is equally likely. It goes across to the curve and falls. The place where it lands is one draw from the distribution. The dashed line does this for the height 0.95.",
    },
    { from: 0.42, to: 1, caption: "Eight hundred draws. The curve is steepest near zero, so a wide range of heights falls on a short stretch of minutes. **Steep curve above, tall pile below.** The slope of the upper curve is the density." },
    { from: 0, to: 1, params: { shape: "normal" }, caption: "The same random heights, a different curve. It is steepest in the middle, so the pile is a bell. Only heights very close to 0 or 1 reach the tails." },
    { from: 0, to: 1, params: { shape: "lognormal" }, caption: "The lognormal rises fast and then takes a long time to reach 1. So the pile leans to the left and has a long tail on the right." },
  ],
  time: { name: "Progress", text: (t) => `${int(landed(t))} draws` },
  world: ({ shape, seed }) => {
    const rng = createRng(seed);
    const s = SHAPES[shape];
    const u = Float64Array.from({ length: DRAWS }, () => rng.uniform());
    const x = u.map(s.inverse);
    const width = (s.x.max - s.x.min) / BINS;
    return { u, x, bin: Int32Array.from(x, (v) => Math.floor((v - s.x.min) / width)) };
  },
  panels: ({ u, x, bin }, { shape }) => [
    {
      id: "machine",
      label: "A distribution function above, and the draws that fall from it below",
      height: 430,
      draw: (p, t) => {
        const s = SHAPES[shape];
        const { ink, ctx } = p;
        const split = p.h * 0.52;
        const upper = new Plot(p, { ...s.x, label: undefined, ticks: [] }, { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => num(v, 2), label: "Height: chance of a smaller value" }, { bottom: p.h - split, right: 18 });
        const lower = new Plot(p, s.x, { min: 0, max: s.peak * 1.35 }, { top: split + 28, right: 18 });
        upper.axes();
        lower.axes({ yTicks: false });
        ctx.save();
        ctx.font = `500 12px ${ink.font}`;
        ctx.fillStyle = ink.ink2;
        ctx.textAlign = "right";
        ctx.fillText("Where the draws land", lower.box.right, split + 20);
        ctx.restore();
        const width = (s.x.max - s.x.min) / BINS;
        const pile = new Float64Array(BINS);
        const n = landed(t);
        for (let i = 0; i < n; i++) if (bin[i] >= 0 && bin[i] < BINS) pile[bin[i]] += 1 / (DRAWS * width);
        lower.clip(() => {
          lower.bars(pile.map((_, k) => s.x.min + k * width), width, pile, ink.random, { alpha: 0.75 });
          lower.curve(s.density, { color: ink.theory, width: 2, points: 400 });
        });
        upper.clip(() => upper.curve(s.cdf, { color: ink.theory, width: 2.5, points: 400 }));
        // The marked height: across to the curve, down to its value, and it stays.
        const goal = s.inverse(MARK);
        const [mx, my] = [upper.x(goal), upper.y(MARK)];
        const reach = ease(phase(t, 0.02, 0.16));
        const fall = ease(phase(t, 0.16, 0.3));
        ctx.save();
        ctx.strokeStyle = ink.ink;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(upper.box.left, my);
        ctx.lineTo(upper.box.left + (mx - upper.box.left) * reach, my);
        if (fall > 0) ctx.lineTo(mx, my + (lower.box.bottom - my) * fall);
        ctx.stroke();
        ctx.restore();
        const far = mx > p.w * 0.65;
        if (fall >= 1) lower.text(`0.95 → ${num(goal, goal < 100 ? 1 : 0)}`, mx + (far ? -7 : 7), lower.box.top + 14, { align: far ? "right" : "left" });
        // Dots on their way: across to the curve, then down.
        ctx.save();
        ctx.beginPath();
        ctx.rect(upper.box.left - 6, 0, upper.box.right - upper.box.left + 12, p.h);
        ctx.clip();
        for (let i = n; i < DRAWS && start(i) <= t; i++) {
          const f = (t - start(i)) / FLIGHT;
          const [x0, x1, y0] = [upper.box.left, upper.x(x[i]), upper.y(u[i])];
          const y1 = lower.y(Math.min(bin[i] >= 0 && bin[i] < BINS ? pile[bin[i]] : 0, s.peak * 1.3));
          const across = ease(phase(f, 0, 0.5));
          const down = phase(f, 0.5, 1) ** 2;
          const [px, py] = [x0 + (x1 - x0) * across, y0 + (y1 - y0) * down];
          ctx.strokeStyle = ink.random;
          ctx.globalAlpha = i < 40 ? 0.6 : 0.07;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(px, y0);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.fillStyle = ink.random;
          ctx.beginPath();
          ctx.arc(px, py, i < 40 ? 4 : 2.2, 0, 7);
          ctx.fill();
        }
        ctx.restore();
      },
    },
  ],
  readouts: ({ x }, { shape }, t) => {
    const s = SHAPES[shape];
    const n = landed(t);
    const done = x.subarray(0, n);
    return [
      { label: "Draws landed", value: int(n) },
      { label: "Their average", value: n ? num(done.reduce((a, v) => a + v, 0) / n, 1) : "none yet", theory: num(s.mean, 1), ink: "random" },
      { label: "Share below the true average", value: n ? pct(done.filter((v) => v < s.mean).length / n, 0) : "none yet", theory: pct(s.cdf(s.mean), 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Random draws" },
    { mark: "line", ink: "theory", label: "Distribution function, and its density below" },
    { mark: "dash", ink: "ink", label: "The height 0.95" },
  ],
});

function landed(t: number) {
  if (t >= 1) return DRAWS;
  let n = 0;
  while (n < DRAWS && start(n) + FLIGHT <= t) n++;
  return n;
}

const PATHS = 1600;
const STEPS = 72;
const SHOWN = 140;

/** The same shocks, added to a price or multiplied into it. */
const addOrMultiply = scene<{ rule: string; vol: number; years: number; seed: number }, { paths: Float64Array[]; time: Float64Array }>({
  title: "Added or multiplied",
  description:
    "On the left, many possible prices start at 100 and wander for some years. On the right, a histogram shows where they stand now. When the random pushes are added, the histogram is a symmetric bell and some prices fall below zero. When they are multiplied, no price reaches zero, most of them end below 100, and a few end far above it. In both cases the average stays at 100.",
  initial: { rule: "multiply", vol: 0.6, years: 3, seed: 7 },
  seconds: 9,
  controls: [
    {
      choice: "rule",
      label: "Each random push is",
      options: [
        { value: "multiply", label: "multiplied: a share of the price" },
        { value: "add", label: "added: an amount of money" },
      ],
    },
    { slider: "vol", label: "Volatility per year", min: 0.1, max: 0.8, step: 0.05, text: (v) => pct(v, 0) },
    { slider: "years", label: "Years", min: 0.5, max: 5, step: 0.5, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "An imaginary share costs 100. Its price is multiplied by random factors that average exactly 1, so its average stays at 100. Volatility is 60%. After three years, which percentage of the outcomes is below 100?",
        min: 0,
        max: 100,
        start: 50,
        truth: 69.8,
        format: (v) => `${num(v, v % 1 ? 1 : 0)}%`,
        why: "A few very large winners hold the average up. The outcome in the middle is only 58.",
      },
      caption: "The average stays at 100 all the way. The **middle** outcome sinks. Most prices drift down, and a few run far up and pay for all of them.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "add" },
      predict: {
        question: "Now the random pushes are amounts of money: about 8 up or down each week, however small the price is by then. What goes wrong?",
        options: ["Nothing, it is a fair bell", "Some prices fall below zero", "The average drifts upwards"],
        answer: 1,
        reveal: "A fixed amount keeps being taken away, however small the price already is.",
      },
      caption: "Added pushes make a normal distribution. It is symmetric, half of it is below 100, and 16.8% of it is **below zero**. A share cannot be worth less than nothing.",
    },
    { from: 0, to: 1, params: { vol: 0.2, years: 1 }, caption: "A calmer share for one year, multiplied again. Now 54% end below 100, and the shape is close to a bell. For small moves over short times, adding and multiplying nearly agree." },
  ],
  time: { name: "Time", text: (t, _, { years }) => `${num(t * years, 2)} years` },
  world: ({ rule, vol, years, seed }) => {
    const rng = createRng(seed);
    const dt = years / STEPS;
    const time = Float64Array.from({ length: STEPS + 1 }, (_, k) => k * dt);
    const paths = Array.from({ length: PATHS }, () => {
      const path = new Float64Array(STEPS + 1);
      path[0] = 100;
      for (let k = 1; k <= STEPS; k++) {
        const push = vol * Math.sqrt(dt) * rng.normal();
        path[k] = rule === "add" ? path[k - 1] + 100 * push : path[k - 1] * Math.exp(push - (vol * vol * dt) / 2);
      }
      return path;
    });
    return { paths, time };
  },
  panels: ({ paths, time }, { rule, vol, years }) => {
    const spread = vol * Math.sqrt(years);
    const low = rule === "add" ? 100 - 260 * spread : 0;
    const high = rule === "add" ? 100 + 260 * spread : 100 * Math.exp((3 * spread) / (1 + 0.9 * spread));
    const price: Scale = { min: low, max: high, format: (v) => num(v, 0) };
    const bins = 36;
    const now = (t: number) => vol * Math.sqrt(Math.max(t, 1 / STEPS) * years);
    const density = (x: number, s: number) => (rule === "add" ? normPdf((x - 100) / (100 * s)) / (100 * s) : x <= 0 ? 0 : normPdf((Math.log(x / 100) + (s * s) / 2) / s) / (x * s));
    return [
      chart({
        id: "paths",
        label: "Possible prices over time",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: years, label: "Years" },
        y: { ...price, label: "Price" },
        reveal: true,
        still: (p, ink) => {
          for (const path of paths.slice(0, SHOWN)) p.line(time, path, { color: ink.random, width: 1, alpha: 0.32 });
        },
        draw: (p, t, ink) => {
          if (low < 0) p.rule("y", 0, { color: ink.ink, dash: [], width: 1.25 });
          p.line([0, t * years], [100, 100], { color: ink.drift, width: 2.5 });
          if (rule === "multiply") p.curve((x) => 100 * Math.exp((-vol * vol * x) / 2), { from: 0, to: t * years, color: ink.ink, width: 2.25, dash: [6, 4] });
        },
      }),
      chart({
        id: "now",
        label: "Where the prices stand now",
        height: 330,
        span: 5,
        x: { ...price, label: "Price now" },
        y: { min: 0, max: density(rule === "add" ? 100 : 100 * Math.exp(-1.5 * spread * spread), spread) * 1.5, ticks: [], label: "Share of the outcomes" },
        margin: { left: 16 },
        draw: (p, t, ink) => {
          const at = Math.max(Math.round(t * STEPS), 1);
          const { left, width, density: bars } = histogram(paths.map((path) => path[at]), low, high, bins);
          p.bars(left, width, bars, ink.random, { alpha: 0.7 });
          p.curve((x) => density(x, now(at / STEPS)), { color: ink.theory, width: 2.25, points: 400 });
          if (low < 0) p.rule("x", 0, { color: ink.ink, dash: [], width: 1.25 });
          p.rule("x", 100, { color: ink.drift, width: 2, dash: [] });
          if (rule === "multiply") p.rule("x", 100 * Math.exp(-(now(at / STEPS) ** 2) / 2), { color: ink.ink, width: 1.75 });
        },
      }),
    ];
  },
  readouts: ({ paths }, { rule, vol, years }, t) => {
    const at = Math.max(Math.round(t * STEPS), 1);
    const s = vol * Math.sqrt((at / STEPS) * years);
    const share = (f: (v: number) => boolean) => paths.filter((path) => f(path[at])).length / PATHS;
    return [
      { label: "Average price", value: num(paths.reduce((a, path) => a + path[at], 0) / PATHS, 1), theory: "100", ink: "drift" },
      { label: "Ended below 100", value: pct(share((v) => v < 100)), theory: pct(rule === "add" ? 0.5 : normCdf(s / 2)), ink: "random" },
      { label: "Ended below zero", value: pct(share((v) => v < 0)), theory: pct(rule === "add" ? normCdf(-1 / s) : 0), ink: "random" },
    ];
  },
  legend: ({ rule }) => [
    { mark: "line", ink: "random", label: "Possible prices" },
    { mark: "line", ink: "drift", label: "Average" },
    ...(rule === "multiply" ? ([{ mark: "dash", ink: "ink", label: "Middle outcome" }] as const) : []),
    { mark: "line", ink: "theory", label: rule === "multiply" ? "Lognormal density" : "Normal density" },
  ],
});

export const scenes = { "bus-wait": busWait, "uniform-machine": uniformMachine, "add-or-multiply": addOrMultiply };
