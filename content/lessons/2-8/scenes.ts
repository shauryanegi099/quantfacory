import { chart, histogram, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { std } from "@/lib/quant/stats";
import { average, JOINT, mix, spread, SUNSCREEN, UMBRELLAS } from "./maths";

const DAYS = 120;

/** A stall with two products: the same two margins, joined in three ways. */
const stall = scene<{ link: string; seed: number }, { u: Int8Array; s: Int8Array; umbrellas: Float64Array; sunscreen: Float64Array; total: Float64Array }>({
  title: "Umbrellas and sunscreen",
  description:
    "On the left, a table with four boxes: umbrellas sell well or badly, sunscreen sells well or badly. Every day drops a dot into one box. On the right, each day is a bar made of the umbrella profit and the sunscreen profit on top of it. When the two do well on opposite days, the bars are nearly level. When they do well on the same days, the bars jump up and down, although each product on its own behaves exactly as before.",
  initial: { link: "opposite", seed: 17 },
  seconds: 11,
  controls: [{ choice: "link", label: "The two do well on days that are", options: Object.entries(JOINT).map(([value, j]) => ({ value, label: j.name })) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A stall's profit from umbrellas swings by 245 a day (that is its standard deviation), and its profit from sunscreen by 199. By how much does the total swing?",
        min: 0,
        max: 450,
        start: 330,
        truth: 178,
        format: (v) => num(v, 0),
        why: "Rain is bad for one and good for the other. The swings largely cancel, and the two together are calmer than either alone.",
      },
      caption: "Most dots fall into the two **opposite** boxes: one product sells well and the other does not. So the bars are nearly level, although each part of them jumps.",
    },
    { from: 0, to: 1, params: { link: "unrelated" }, caption: "The same shares of good days for each product, but now one says nothing about the other. The total swings by 316. That is more than before, and still far less than 245 + 199 = 444." },
    {
      from: 0,
      to: 1,
      params: { link: "together" },
      caption: "Now both depend on how full the beach is. Umbrellas alone still swing by 245 and sunscreen by 199. Together they swing by 389. **Nothing about either product has changed.** Only the table on the left has.",
    },
  ],
  time: { name: "Days", text: (t) => `day ${int(Math.max(1, t * DAYS))}` },
  world: ({ link, seed }) => {
    const rng = createRng(seed);
    const [[bb, bg], [gb]] = JOINT[link].joint;
    const u = new Int8Array(DAYS);
    const s = new Int8Array(DAYS);
    for (let i = 0; i < DAYS; i++) {
      const x = rng.uniform();
      u[i] = x < bb + bg ? 0 : 1;
      s[i] = x < bb || (x >= bb + bg && x < bb + bg + gb) ? 0 : 1;
    }
    const umbrellas = Float64Array.from(u, (k) => UMBRELLAS[k]);
    const sunscreen = Float64Array.from(s, (k) => SUNSCREEN[k]);
    return { u, s, umbrellas, sunscreen, total: umbrellas.map((v, i) => v + sunscreen[i]) };
  },
  panels: ({ u, s, umbrellas, total }, { link }) => [
    {
      id: "table",
      label: "Four boxes: umbrellas good or bad, sunscreen good or bad. One dot for each day",
      height: 330,
      span: 5,
      draw: (p, t) => {
        const { ctx, ink } = p;
        const n = Math.max(1, Math.round(t * DAYS));
        const [left, top, gap] = [26, 44, 6];
        const w = (p.w - left - gap - 4) / 2;
        const h = (p.h - top - gap - 6) / 2;
        const words = (text: string, x: number, y: number, align: CanvasTextAlign, color: string, weight = 500) => {
          ctx.font = `${weight} 12px ${ink.font}`;
          ctx.textAlign = align;
          ctx.fillStyle = color;
          ctx.fillText(text, x, y);
        };
        ctx.save();
        words("Sunscreen", left, 13, "left", ink.ink2);
        ["bad day", "good day"].forEach((name, j) => words(name, left + j * (w + gap) + w / 2, 34, "center", ink.ink2));
        ["Umbrellas good", "Umbrellas bad"].forEach((name, i) => {
          ctx.save();
          ctx.translate(14, top + i * (h + gap) + h / 2);
          ctx.rotate(-Math.PI / 2);
          words(name, 0, 0, "center", ink.ink2);
          ctx.restore();
        });
        const seen = [0, 0, 0, 0];
        const last = n - 1;
        for (const i of [0, 1])
          for (const j of [0, 1]) {
            const [x, y] = [left + j * (w + gap), top + (1 - i) * (h + gap)];
            const same = i === j;
            ctx.globalAlpha = 0.06 + 0.4 * JOINT[link].joint[i][j];
            ctx.fillStyle = same ? ink.random : ink.drift;
            ctx.fillRect(x, y, w, h);
            ctx.globalAlpha = 1;
            if (u[last] === i && s[last] === j) {
              ctx.strokeStyle = ink.ink;
              ctx.lineWidth = 1.5;
              ctx.strokeRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5);
            }
            words(`chance ${pct(JOINT[link].joint[i][j], 0)}`, x + 8, y + 17, "left", ink.ink, 600);
          }
        const across = 12;
        const step = (w - 16) / across;
        const down = Math.min(step, (h - 34) / 6);
        for (let d = 0; d < n; d++) {
          const box = 2 * u[d] + s[d];
          const k = seen[box]++;
          const x = left + s[d] * (w + gap) + 8 + ((k % across) + 0.5) * step;
          const y = top + (1 - u[d]) * (h + gap) + 28 + (Math.floor(k / across) + 0.5) * down;
          ctx.fillStyle = u[d] === s[d] ? ink.random : ink.drift;
          ctx.beginPath();
          ctx.arc(x, y, Math.min(step, down) * 0.36, 0, 7);
          ctx.fill();
        }
        ctx.restore();
      },
    },
    chart({
      id: "days",
      label: "Profit of each day, umbrellas below and sunscreen on top",
      height: 330,
      span: 7,
      scrub: true,
      x: { min: 0, max: DAYS, label: "Days" },
      y: { min: 0, max: 1250, label: "Profit of the day" },
      draw: (p, t, ink) => {
        const n = Math.max(1, Math.round(t * DAYS));
        const day = Float64Array.from({ length: n }, (_, i) => i);
        const both = (a: number, b: number) => a + b;
        const m = average(link, both);
        const sd = spread(link, both);
        p.bars(day, 1, total.subarray(0, n), ink.random, { alpha: 0.35, gap: 0.5 });
        p.bars(day, 1, umbrellas.subarray(0, n), ink.random, { gap: 0.5 });
        p.band([0, DAYS], [m - sd, m - sd], [m + sd, m + sd], ink.theory, 0.16);
        for (const y of [m - sd, m + sd]) p.rule("y", y, { color: ink.theory, width: 1.75, dash: [] });
        p.rule("y", m, { color: ink.drift, width: 2 });
      },
      over: (p, t, ink) => p.note("average 620", DAYS, 620, { dx: -4, dy: -6, align: "right", color: ink.drift }),
    }),
  ],
  readouts: ({ umbrellas, sunscreen, total }, { link }, t) => {
    const n = Math.max(2, Math.round(t * DAYS));
    const sd = (x: Float64Array) => num(std(x.subarray(0, n)), 0);
    return [
      { label: "Umbrellas alone swing by", value: sd(umbrellas), theory: num(spread(link, (a) => a), 0), ink: "random" },
      { label: "Sunscreen alone", value: sd(sunscreen), theory: num(spread(link, (_, b) => b), 0), ink: "random" },
      { label: "The two together", value: sd(total), theory: num(spread(link, (a, b) => a + b), 0), ink: "theory" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Umbrellas" },
    { mark: "band", ink: "random", label: "Sunscreen, on top" },
    { mark: "dash", ink: "drift", label: "Average total" },
    { mark: "line", ink: "theory", label: "One standard deviation either way" },
  ],
});

const POINTS = 400;
const WILD = 60;
/** How many points have landed. The first ones come slowly. */
const landed = (t: number) => Math.min(POINTS, Math.max(1, Math.floor(3 * (Math.exp(t * Math.log(1 + POINTS / 3)) - 1) + 1.001)));

/** Covariance as the average area of rectangles with a sign. */
const correlationCloud = scene<{ shape: string; rho: number; seed: number }, { x: Float64Array; y: Float64Array; mean: Float64Array }>({
  title: "Correlation as an average of rectangles",
  description:
    "Points land one after another on a chart whose middle is the average of both quantities. Each point spans a rectangle with the middle. Rectangles in the upper right and lower left count as positive and are blue, the others count as negative and are orange. On the right, a line shows the average of all the areas so far, with their signs. It settles at the correlation. For a cloud that leans upwards it is positive, for a round cloud it is zero, and for a perfect curve that goes down and up again it is also zero.",
  initial: { shape: "cloud", rho: 0.8, seed: 163 },
  seconds: 11,
  controls: [
    {
      choice: "shape",
      label: "The two are linked by",
      options: [
        { value: "cloud", label: "a leaning cloud" },
        { value: "curve", label: "a perfect curve" },
        { value: "wild", label: "nothing, but one wild day" },
      ],
    },
    { slider: "rho", label: "Correlation, ρ", min: -1, max: 1, step: 0.05, text: (v) => num(v, 2), when: ({ shape }) => shape === "cloud" },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 1, caption: "Both quantities are counted in standard deviations from their average. Each point draws a rectangle with the middle: **blue counts as plus, orange as minus**. The average area settles at 0.8. That average is the correlation." },
    { from: 0, to: 1, params: { rho: -0.6 }, caption: "Now one is high when the other is low. Most rectangles are orange and the average is negative. In a portfolio this is the friendly kind: losses in one meet gains in the other." },
    { from: 0, to: 1, params: { rho: 0 }, caption: "Unrelated quantities. Blue and orange rectangles come equally often and are equally large on average. The average area goes to zero, but slowly: a few dozen points can easily show 0.2 by luck." },
    {
      from: 0,
      to: 1,
      params: { shape: "curve" },
      predict: {
        question: "Here the second quantity is computed from the first, with no randomness at all: a curve that goes down and up again. What is the correlation?",
        options: ["1, the link is perfect", "About 0.5", "0"],
        answer: 2,
        reveal: "Every rectangle on the right side has a twin on the left with the opposite sign.",
      },
      caption: "Correlation asks one question only: how well does a **straight line** describe the link? If you know the first value here you know the second exactly, and the correlation is still zero.",
    },
    { from: 0, to: 1, params: { shape: "wild" }, caption: "Unrelated again, except that point 60 is far away in both directions. Its rectangle is larger than the 59 before it together. One day alone creates a \"correlation\", and hundreds of ordinary days are needed to wash it out." },
  ],
  time: { name: "Points", text: (t) => `${int(landed(t))} ${landed(t) === 1 ? "point" : "points"}` },
  world: ({ shape, rho, seed }) => {
    const rng = createRng(seed);
    const x = new Float64Array(POINTS);
    const y = new Float64Array(POINTS);
    const mean = new Float64Array(POINTS);
    let sum = 0;
    for (let i = 0; i < POINTS; i++) {
      const [a, b] = [rng.normal(), rng.normal()];
      x[i] = a;
      y[i] = shape === "cloud" ? rho * a + Math.sqrt(1 - rho * rho) * b : shape === "curve" ? (a * a - 1) / Math.SQRT2 : b;
      if (shape === "wild" && i === WILD - 1) x[i] = y[i] = 8;
      sum += x[i] * y[i];
      mean[i] = sum / (i + 1);
    }
    return { x, y, mean };
  },
  panels: ({ x, y, mean }, { shape, rho }) => {
    const reach = shape === "wild" ? 9 : 3.6;
    const truth = shape === "cloud" ? rho : 0;
    return [
      chart({
        id: "cloud",
        label: "Points and the rectangles they span with the middle",
        height: 340,
        span: 6,
        x: { min: -reach, max: reach, label: "First quantity, in standard deviations" },
        y: { min: -reach, max: reach, label: "Second quantity" },
        draw: (p, t, ink) => {
          const n = landed(t);
          const { ctx } = p.p;
          const [cx, cy] = [p.x(0), p.y(0)];
          for (let i = 0; i < n; i++) {
            const newest = i === n - 1 && n < POINTS;
            const [px, py] = [p.x(x[i]), p.y(y[i])];
            ctx.globalAlpha = newest ? 0.55 : Math.min(0.3, 0.045 + 1.4 / n);
            ctx.fillStyle = x[i] * y[i] > 0 ? ink.drift : ink.random;
            ctx.fillRect(Math.min(cx, px), Math.min(cy, py), Math.abs(px - cx), Math.abs(py - cy));
          }
          ctx.globalAlpha = 1;
          p.rule("x", 0, { color: ink.ink3, dash: [], width: 1 });
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          for (let i = 0; i < n; i++) p.dot(x[i], y[i], x[i] * y[i] > 0 ? ink.drift : ink.random, i === n - 1 ? 4.5 : 2.3);
        },
      }),
      chart({
        id: "average",
        label: "Average area so far, against the number of points",
        height: 340,
        span: 6,
        x: { min: 1, max: POINTS, log: true, ticks: [1, 10, 100, 400], label: "Number of points, log scale" },
        y: { min: -1.5, max: 1.5, ticks: [-1, -0.5, 0, 0.5, 1], format: (v) => num(v, 1), label: "Average area so far" },
        draw: (p, t, ink) => {
          const n = landed(t);
          if (shape === "cloud") {
            // The area of one rectangle has the standard deviation √(1 + ρ²).
            const grid = Float64Array.from({ length: 60 }, (_, k) => POINTS ** (k / 59));
            const half = grid.map((m) => 1.96 * Math.sqrt((1 + rho * rho) / m));
            p.band(grid, half.map((h) => truth - h), half.map((h) => truth + h), ink.theory, 0.12);
          }
          p.rule("y", truth, { color: ink.theory, width: 2 });
          p.line(Float64Array.from({ length: n }, (_, i) => i + 1), mean.subarray(0, n), { color: ink.ink, width: 2.25 });
        },
        over: (p, t, ink) => {
          const n = landed(t);
          if (Math.abs(mean[n - 1]) < 1.5) p.dot(n, mean[n - 1], ink.ink);
        },
      }),
    ];
  },
  readouts: ({ x, y, mean }, { shape, rho }, t) => {
    const n = landed(t);
    let blue = 0;
    for (let i = 0; i < n; i++) if (x[i] * y[i] > 0) blue++;
    return [
      { label: "Average area so far", value: num(mean[n - 1], 2), theory: num(shape === "cloud" ? rho : 0, 2), ink: "theory" },
      { label: "Points that count as plus", value: pct(blue / n, 0), theory: pct(0.5 + (shape === "cloud" ? Math.asin(rho) / Math.PI : 0), 0), ink: "drift" },
      { label: "Newest rectangle", value: num(x[n - 1] * y[n - 1], 2), ink: x[n - 1] * y[n - 1] > 0 ? "drift" : "random" },
    ];
  },
  legend: [
    { mark: "band", ink: "drift", label: "Counts as plus" },
    { mark: "band", ink: "random", label: "Counts as minus" },
    { mark: "line", ink: "ink", label: "Average of the areas" },
    { mark: "dash", ink: "theory", label: "True correlation" },
  ],
});

const RETURNS = 6000;
const VOL_A = 0.15;

/** Moving money into the riskier asset, one percent at a time. */
const addingRisk = scene<{ rho: number; vol: number; seed: number }, { a: Float64Array; b: Float64Array; low: number }>({
  title: "Adding the risky one",
  description:
    "Money moves from a calm asset A into an asset B that is twice as risky. On the left, a histogram of the portfolio's yearly returns first becomes narrower and then wider. On the right, a dot runs along the curve of total risk. With a low correlation the curve dips below its starting point before it climbs. With a high correlation it only climbs. A straight dashed line shows what the risk would be if risks added up.",
  initial: { rho: 0.1, vol: 0.3, seed: 3 },
  seconds: 8,
  controls: [
    { slider: "rho", label: "Correlation of A and B", min: -1, max: 1, step: 0.05, text: (v) => num(v, 2) },
    { slider: "vol", label: "Volatility of B", min: 0.15, max: 0.6, step: 0.01, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.2,
      guess: {
        question: "Asset A has a volatility of 15% and asset B of 30%. Their correlation is 0.1. You move 20% of your money from A to B. What is the volatility of the whole?",
        min: 5,
        max: 25,
        step: 0.1,
        start: 18,
        truth: 13.9,
        format: (v) => `${num(v, 1)}%`,
        why: "B is twice as risky, but it mostly moves on its own. Its swings fill the gaps of A instead of adding to them.",
      },
      caption: "The dot runs **downhill**. A fifth of the money now sits in something twice as risky, and the whole is calmer than before.",
    },
    { from: 0.2, to: 1, caption: "Keep going and B takes over. The best share is 17%. At 35% the risk is back where it started, and beyond that it climbs to 30%." },
    { from: 0, to: 1, params: { rho: 0.8 }, caption: "With a correlation of 0.8 there is no dip. The turning point is a correlation of $15/30 = 0.5$: below it, a little of B lowers the risk, above it every bit of B raises it." },
    { from: 0, to: 1, params: { rho: -0.5 }, caption: "With a correlation of $-0.5$ the dip is deep. The dashed line is what you get only when the two move in perfect step. Everything between the line and the curve is **diversification**." },
  ],
  time: { name: "Share in B", text: (t) => `${pct(t, 0)} in B` },
  world: ({ rho, vol, seed }) => {
    const rng = createRng(seed);
    const a = new Float64Array(RETURNS);
    const b = new Float64Array(RETURNS);
    for (let i = 0; i < RETURNS; i++) {
      const z = rng.normal();
      a[i] = VOL_A * z;
      b[i] = vol * (rho * z + Math.sqrt(1 - rho * rho) * rng.normal());
    }
    const best = (VOL_A * VOL_A - rho * VOL_A * vol) / (VOL_A * VOL_A + vol * vol - 2 * rho * VOL_A * vol || 1);
    return { a, b, low: Math.min(Math.max(best, 0), 1) };
  },
  panels: ({ a, b, low }, { rho, vol }) => {
    const wide = Math.max(vol, VOL_A) * 2.6;
    return [
      chart({
        id: "returns",
        label: "Yearly returns of the portfolio, as distance from their average",
        height: 330,
        span: 6,
        x: { min: -wide, max: wide, format: (v) => pct(v, 0), label: "Return, distance from its average" },
        y: { min: 0, max: Math.max(normPdf(0) / VOL_A, normPdf(0) / Math.max(mix(low, VOL_A, vol, rho), 0.045)) * 1.12, ticks: [], label: "Portfolio returns in a year" },
        margin: { left: 16 },
        draw: (p, t, ink) => {
          const { left, width, density } = histogram(a.map((v, i) => (1 - t) * v + t * b[i]), -wide, wide, 60);
          p.bars(left, width, density, ink.random, { alpha: 0.7 });
          p.curve((x) => normPdf(x / VOL_A) / VOL_A, { color: ink.ink, width: 1.75, dash: [6, 4] });
          const s = Math.max(mix(t, VOL_A, vol, rho), 1e-3);
          p.curve((x) => normPdf(x / s) / s, { color: ink.theory, width: 2.25 });
        },
      }),
      chart({
        id: "risk",
        label: "Volatility of the portfolio against the share in B",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: 1, format: (v) => pct(v, 0), label: "Share of the money in B" },
        y: { min: 0, max: Math.max(vol, VOL_A) * 1.12, format: (v) => pct(v, 0), label: "Volatility of the whole" },
        draw: (p, t, ink) => {
          p.line([0, 1], [VOL_A, vol], { color: ink.ink3, dash: [6, 4] });
          p.rule("y", VOL_A, { color: ink.line, dash: [], width: 1.5 });
          p.curve((w) => mix(w, VOL_A, vol, rho), { color: ink.theory, width: 1.75, alpha: 0.45 });
          p.curve((w) => mix(w, VOL_A, vol, rho), { color: ink.theory, width: 3, from: 0, to: t });
        },
        over: (p, t, ink) => {
          if (low > 0.02 && low < 0.98) p.note(`lowest at ${pct(low, 0)}`, low, mix(low, VOL_A, vol, rho), { dx: 6, dy: 18, color: ink.theory });
          p.dot(t, mix(t, VOL_A, vol, rho), ink.random, 5.5);
        },
      }),
    ];
  },
  readouts: ({ a, b }, { rho, vol }, t) => [
    { label: "Volatility of the whole", value: pct(std(a.map((v, i) => (1 - t) * v + t * b[i]))), theory: pct(mix(t, VOL_A, vol, rho)), ink: "random" },
    { label: "If risks added up", value: pct((1 - t) * VOL_A + t * vol) },
    { label: "Share in B", value: pct(t, 0) },
  ],
  legend: [
    { mark: "bar", ink: "random", label: "The portfolio now" },
    { mark: "line", ink: "theory", label: "Exact risk of every mixture" },
    { mark: "dash", ink: "ink", label: "Only A (left), or risks added up (right)" },
  ],
});

export const scenes = { "umbrellas-and-sunscreen": stall, "correlation-cloud": correlationCloud, "adding-risk": addingRisk };
