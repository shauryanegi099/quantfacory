import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { bars, bestBars, BEYOND, expectedError, normalBand, partners, place, sample, sorted, type Kind } from "./maths";

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

/** Sorted data and the model walk from left to right together. Each pair of values with the same share to its left is one dot. */
const pairs = scene<{ kind: string; seed: number }, { x: Float64Array; q: Float64Array }>({
  title: "Pairs in order",
  description: "On the left a bell curve stands above a strip of a thousand sorted data values. Two markers walk from left to right so that the same share of area and of data lies behind them. On the right each pair of marker positions becomes one dot. Bell-shaped data gives a straight line, data with twice the spread a steeper line, data with fat tails an S that leaves the line at both ends, and lopsided data a curve that lies above the line at both ends.",
  initial: { kind: "bell", seed: 14 },
  seconds: 9,
  controls: [
    {
      choice: "kind",
      label: "Where the data comes from",
      options: [
        { value: "bell", label: "The bell curve itself" },
        { value: "wide", label: "Twice the spread" },
        { value: "fat", label: "Fat tails, same spread" },
        { value: "skew", label: "Lopsided, same spread" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You draw 1,000 values from a bell curve with mean 0 and spread 1. Where does the model expect the largest of them?",
        min: 1,
        max: 10,
        step: 0.1,
        start: 2,
        truth: 3.3,
        format: (v) => num(v, 1),
        why: "The largest of 1,000 stands at the place $999.5/1000$. Left of 3.3 lies just that share of the bell curve. Do the same for **every** value, and each one gets a partner in the model. The pairs lie on a line.",
      },
      caption: "Both markers have the same share behind them. Their two positions make one dot on the right.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "wide" },
      predict: { question: "Now every value lies twice as far from the middle. What will the dots do?", options: ["Bend into an S", "Lie on a steeper straight line", "Scatter more around the same line"], answer: 1, reveal: "Each data value is twice its partner." },
      caption: "The line is still straight, with slope 2. A wrong spread is not a wrong **shape**. You read the spread off the slope.",
    },
    { from: 0, to: 1, params: { kind: "fat" }, caption: "This data has the same spread as the model. In the middle the dots follow the line. At both ends they leave it: the low values are lower and the high values higher than the model allows. An S like this means **fat tails**." },
    { from: 0, to: 1, params: { kind: "skew" }, caption: "Lopsided data lies above the line at both ends. The low values are not low enough, and the high ones are too high." },
  ],
  time: { name: "Place", text: (t, { x }) => `value ${int(clamp(Math.ceil(t * x.length), 1, x.length))} of ${int(x.length)}` },
  world: ({ kind, seed }) => ({ x: sorted(sample(kind as Kind, 1000, seed)), q: partners(1000) }),
  panels: ({ x, q }) => {
    const n = x.length;
    const wide = Math.max(4.4, 1.08 * Math.max(-x[0], x[n - 1]));
    const at = (t: number) => clamp(Math.ceil(t * n), 1, n) - 1;
    return [
      chart({
        id: "walk",
        label: "Bell curve of the model above a strip with the sorted data",
        height: 330,
        span: 6,
        margin: { left: 14 },
        x: { min: -wide, max: wide, label: "Value" },
        y: { min: -0.17, max: 0.44, label: "Model above, sorted data below", ticks: [], format: () => "" },
        draw: (p, t, ink) => {
          const i = at(t);
          const xs = range(-wide, q[i], 160);
          p.area(xs, xs.map(normPdf), ink.theory, 0.3);
          p.curve(normPdf, { color: ink.theory });
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          p.line([q[i], q[i]], [0, 0.44], { color: ink.theory, width: 2 });
          const { ctx } = p.p;
          for (let k = 0; k < n; k++) {
            ctx.fillStyle = k <= i ? ink.random : ink.ink3;
            ctx.globalAlpha = k <= i ? 0.55 : 0.22;
            ctx.fillRect(p.x(x[k]) - 0.75, p.y(-0.04), 1.5, p.y(-0.12) - p.y(-0.04));
          }
          ctx.globalAlpha = 1;
          p.line([x[i], x[i]], [-0.15, -0.015], { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => {
          const i = at(t);
          p.dot(q[i], normPdf(q[i]), ink.theory);
          p.dot(x[i], -0.015, ink.random);
        },
      }),
      chart({
        id: "qq",
        label: "Data value against its partner in the model, one dot per pair",
        height: 330,
        span: 6,
        x: { min: -3.6, max: 3.6, label: "Partner in the model", ticks: [-3, -2, -1, 0, 1, 2, 3] },
        y: { min: -wide, max: wide, label: "Data value" },
        draw: (p, t, ink) => {
          p.line([-4, 4], [-4, 4], { color: ink.theory, dash: [6, 4] });
          const { ctx } = p.p;
          ctx.fillStyle = ink.random;
          for (let k = 0; k <= at(t); k++) {
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.arc(p.x(q[k]), p.y(x[k]), 2.6, 0, 7);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        },
        over: (p, t, ink) => p.dot(q[at(t)], x[at(t)], ink.random, 5.5),
      }),
    ];
  },
  readouts: ({ x, q }, _, t) => {
    const i = clamp(Math.ceil(t * x.length), 1, x.length);
    return [
      { label: "Share behind both markers", value: pct(place(i, x.length), 2) },
      { label: "Value in the model", value: num(q[i - 1], 2), ink: "theory" },
      { label: "Value in the data", value: num(x[i - 1], 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Model" },
    { mark: "dot", ink: "random", label: "Data, 1,000 values" },
  ],
});

const LOW = 4;
const TIMES = 75;
/** The point in time at which the picture has b bars */
const when = (b: number) => Math.log(b / LOW) / Math.log(TIMES);
const barsAt = (t: number) => Math.round(LOW * TIMES ** t);

type Bars = { x: Float64Array; n: number; at: Float64Array; blur: Float64Array; luck: Float64Array; best: number };

/** The same data with more and more bars. */
const howMany = scene<{ size: string; seed: number }, Bars>({
  title: "How many bars?",
  description: "On the left a histogram of draws from a bell curve is cut into more and more bars, and the true curve lies over it. With few bars it is a coarse staircase, and with hundreds a row of needles. On the right two curves show the two parts of the error. The blur of wide bars falls as the bars get narrower, and the error from luck rises. Their sum is lowest in between, at about 23 bars for 1,000 values.",
  initial: { size: "1000", seed: 4 },
  seconds: 7,
  controls: [
    {
      choice: "size",
      label: "Values in the data",
      options: [
        { value: "100", label: "100" },
        { value: "1000", label: "1,000" },
        { value: "10000", label: "10,000" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: when(23),
      guess: {
        question: "1,000 values come from a bell curve. You draw them as a histogram from −4 to 4. With how many bars do you come closest to the true curve?",
        min: 4,
        max: 200,
        start: 60,
        truth: 23,
        format: (v) => int(v),
        why: "Wide bars blur the curve. Narrow bars hold so few values that luck decides their height. The sum of the two errors is lowest at 23 bars. Each is then about a third of a typical spread wide.",
      },
      caption: "Watch the dot on the right run down to the lowest point.",
    },
    { from: when(23), to: 1, caption: "Go on cutting. The blur is gone, and the error grows, because each bar now holds only a handful of values. The gaps and needles on the left are luck. None of them says anything about the curve behind the data." },
    {
      from: 0,
      to: when(49),
      params: { size: "10000" },
      predict: { question: "Now you have 10,000 values, ten times as many. How many bars are best?", options: ["Still about 23", "About 49", "About 230"], answer: 1, reveal: "The best number grows with the cube root of the number of values." },
      caption: "$\\sqrt[3]{10} \\approx 2.15$ times as many bars, and a much better picture. More data pays for narrower bars, but slowly.",
    },
  ],
  time: { name: "Bars", text: (t) => `${barsAt(t)} bars` },
  world: ({ size, seed }) => {
    const n = Number(size);
    const at = Float64Array.from({ length: 81 }, (_, i) => LOW * TIMES ** (i / 80));
    const parts = Array.from(at, (b) => expectedError(8 / b, n));
    return { x: sample("bell", n, seed), n, at, blur: Float64Array.from(parts, (e) => e.blur), luck: Float64Array.from(parts, (e) => e.luck), best: bestBars(n) };
  },
  panels: ({ x, n, at, blur, luck, best }) => [
    chart({
      id: "histogram",
      label: "Histogram of the data with the true curve",
      height: 320,
      span: 6,
      x: { min: -4, max: 4, label: "Value" },
      y: { min: 0, max: 0.65, label: "Density" },
      draw: (p, t, ink) => {
        const h = 8 / barsAt(t);
        const b = bars(x, h);
        p.bars(b.left, h, b.height, ink.random, { alpha: 0.55, gap: h > 0.12 ? 1 : 0 });
        p.curve(normPdf, { color: ink.theory, width: 2.5 });
      },
    }),
    chart({
      id: "error",
      label: "Expected error of the histogram against the number of bars",
      height: 320,
      span: 6,
      margin: { left: 54 },
      x: { min: LOW, max: LOW * TIMES, log: true, label: "Number of bars", ticks: [4, 10, 30, 100, 300], format: (v) => int(v) },
      y: { min: 0, max: Math.max(0.02, 8 / n) * 1.25, label: "Average squared error", format: (v) => num(v, 3) },
      draw: (p, _, ink) => {
        p.line(at, blur, { color: ink.drift });
        p.line(at, luck, { color: ink.random });
        p.line(at, blur.map((v, i) => v + luck[i]), { color: ink.theory, width: 2.75 });
        p.rule("x", best, { color: ink.theory, alpha: 0.6 });
      },
      over: (p, t, ink) => {
        const e = expectedError(8 / barsAt(t), n);
        p.dot(barsAt(t), Math.min(e.blur + e.luck, p.ys.max), ink.theory, 5.5);
      },
    }),
  ],
  readouts: ({ x, n, best }, _, t) => {
    const e = expectedError(8 / barsAt(t), n);
    return [
      { label: "Error of this picture", value: num(bars(x, 8 / barsAt(t)).error, 4), theory: num(e.blur + e.luck, 4), ink: "random" },
      { label: "Width of a bar", value: num(8 / barsAt(t), 2) },
      { label: "Best number of bars", value: num(best, 0), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Blur of wide bars" },
    { mark: "line", ink: "random", label: "Luck in narrow bars" },
    { mark: "line", ink: "theory", label: "Truth, and the sum of both errors" },
  ],
});

const DAYS = 2520;
const daysAt = (t: number) => Math.round(20 + t * (DAYS - 20));
/** Ten years arrive day by day, in a histogram and in a QQ plot. */
const hiding = scene<{ kind: string; seed: number }, Float64Array>({
  title: "A tail in hiding",
  description: "Ten years of synthetic daily returns arrive one after the other. The left chart collects them in a histogram, which is a bit higher in the middle than the bell curve drawn over it and looks the same at the ends. The right chart shows the same returns as a QQ plot with a band in which 95 of 100 bell-shaped samples would put each dot. For data with fat tails the outer dots walk out of the band, while the ends of the histogram show nothing.",
  initial: { kind: "fat", seed: 16 },
  seconds: 10,
  controls: [
    {
      choice: "kind",
      label: "Daily returns come from",
      options: [
        { value: "fat", label: "A model with fat tails" },
        { value: "bell", label: "The bell curve" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "In a bell curve, how often does a day come that is more than four typical days large, up or down? Once in how many years?",
        min: 1,
        max: 150,
        start: 5,
        truth: 63,
        format: (v) => `${int(v)} years`,
        why: "This model with fat tails brings about **twelve** such days in ten years. Compare the two charts. At its ends the histogram looks like the bell curve. The dots on the right leave the band at both ends.",
      },
      caption: "Watch the outer dots on the right, and then look for the same days in the histogram on the left.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "bell" },
      predict: { question: "Now all 2,520 days come from the bell curve. How many of them will be larger than four typical days?", options: ["None, most likely", "About 5", "About 12"], answer: 0, reveal: "The bell curve expects 0.16 such days in ten years." },
      caption: "The ends of the histogram look just as before. The QQ plot does not: its dots now follow the line to the very end.",
    },
    { from: 0, to: 0.1, params: { kind: "fat" }, caption: "Fat tails again, after a bit more than one year. With so few days the band is wide, and little can be said about the tail. A short record that looks normal proves nothing." },
  ],
  time: { name: "Day", text: (t) => `${int(daysAt(t))} days` },
  world: ({ kind, seed }) => sample(kind as Kind, DAYS, seed),
  panels: (all) => {
    const top = Math.max(7, 1.05 * Math.max(...all.map(Math.abs)));
    return [
      chart({
        id: "bars",
        label: "Histogram of the returns so far with the bell curve",
        height: 330,
        span: 6,
        x: { min: -5, max: 5, label: "Return, in typical days" },
        y: { min: 0, max: 0.66, label: "Density" },
        draw: (p, t, ink) => {
          const h = histogram(all.subarray(0, daysAt(t)), -5, 5, 40);
          p.bars(h.left, h.width, h.density, ink.random, { alpha: 0.55 });
          p.curve(normPdf, { color: ink.theory, width: 2.5 });
        },
      }),
      chart({
        id: "tails",
        label: "QQ plot of the returns so far with a 95% band",
        height: 330,
        span: 6,
        x: { min: -3.8, max: 3.8, label: "Partner in the bell curve", ticks: [-3, -2, -1, 0, 1, 2, 3] },
        y: { min: -top, max: top, label: "Return, in typical days" },
        draw: (p, t, ink) => {
          const n = daysAt(t);
          const b = normalBand(n);
          p.band(b.q, b.a, b.b, ink.theory, 0.22);
          p.line([-4, 4], [-4, 4], { color: ink.theory });
          const x = sorted(all.slice(0, n));
          const q = partners(n);
          const { ctx } = p.p;
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = 0.75;
          for (let k = 0; k < n; k++) {
            ctx.beginPath();
            ctx.arc(p.x(q[k]), p.y(x[k]), 2.6, 0, 7);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        },
      }),
    ];
  },
  readouts: (all, _, t) => {
    const n = daysAt(t);
    const x = all.subarray(0, n);
    return [
      { label: "Larger than 4 typical days", value: `${x.filter((v) => Math.abs(v) > 4).length} days`, theory: num(n * BEYOND, 2), ink: "random" },
      { label: "Lowest return so far", value: num(Math.min(...x), 1), theory: num(partners(n)[0], 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Data" },
    { mark: "line", ink: "theory", label: "Bell curve" },
    { mark: "band", ink: "theory", label: "Where 95 of 100 bell-shaped samples put a dot" },
  ],
});

export const scenes = { "pairs-in-order": pairs, "how-many-bars": howMany, "tail-in-hiding": hiding };
