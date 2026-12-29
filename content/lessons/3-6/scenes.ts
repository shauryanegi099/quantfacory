import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { mean, variance } from "@/lib/quant/stats";
import { coverage, inflation, linked, products, square } from "./maths";

const BETA = 1.2;
const OWN = 1.5;
const MOST = 100;
const DAYS = 250;
const held = (t: number) => Math.max(1, Math.round(MOST ** t));

/** Shares are added to a portfolio. Their own news averages out, and the common news does not. */
const ownNewsFades = scene<{ hidden: number; model: string; seed: number }, { market: Float64Array; second: Float64Array; sums: Float64Array[] }>({
  title: "Own news fades, common news stays",
  description: "Each dot is one day. It shows the return of a portfolio against what the market explains. With a single share the dots form a wide cloud around the line. As shares are added one by one the cloud shrinks onto the line, and the share of the variance that comes from the market climbs from 39% to nearly 100%. If the shares have a second influence in common, the climb stops early, until that influence is added to the model.",
  initial: { hidden: 0, model: "one", seed: 3 },
  seconds: 9,
  controls: [
    { slider: "hidden", label: "Own variance that all shares have in common", min: 0, max: 0.5, step: 0.05, text: (v) => pct(v, 0) },
    { choice: "model", label: "The model contains", options: [{ value: "one", label: "The market" }, { value: "two", label: "The market and the second factor" }] },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.35,
      guess: {
        question: "A share moves 1.2% for each 1% of the market. The market moves by about 1% a day, and the share's own news adds 1.5%. Which part of the share's variance comes from the market?",
        min: 0,
        max: 100,
        start: 65,
        truth: 39,
        format: (v) => `${int(v)}%`,
        why: "Variances add, so square first: $1.2^2 = 1.44$ from the market against $1.5^2 = 2.25$ of its own. That is 1.44 of 3.69. Most of what one share does is not the market. With five shares it is already 76%.",
      },
      caption: "Each dot is a day. The line is what the market explains.",
    },
    { from: 0.35, to: 1, caption: "Keep adding shares, up to 100. The own news of different companies cancels out, and the cloud falls onto the line. The beta of 1.2 stays: **you can spread own news away, but not the market.**" },
    {
      from: 0,
      to: 1,
      params: { hidden: 0.2 },
      predict: { question: "Now the 100 shares are all small companies, and a fifth of their \"own\" variance is news that hits all small companies together. How far does the market's part climb?", options: ["To nearly 100% again", "To about 76%", "It stays at 39%"], answer: 1, reveal: "The common fifth does not average out. However many shares you buy, the market explains at most $1.44/(1.44 + 0.45) = 76\\%$." },
      caption: "The cloud stops shrinking. If a large portfolio still scatters around the line, a **factor** is missing.",
    },
    { from: 0, to: 1, params: { hidden: 0.2, model: "two" }, caption: "Put the return of small companies into the model as a second factor. The horizontal axis now holds both, and the dots fall onto the line again." },
  ],
  time: { name: "Shares in the portfolio", text: (t) => `${held(t)} ${held(t) === 1 ? "share" : "shares"}` },
  world: ({ hidden, seed }) => {
    const rng = createRng(seed);
    const market = Float64Array.from({ length: DAYS }, () => rng.normal());
    const common = Float64Array.from({ length: DAYS }, () => rng.normal());
    const second = common.map((v) => OWN * Math.sqrt(hidden) * v);
    const sums: Float64Array[] = [];
    let sum = new Float64Array(DAYS);
    for (let k = 0; k < MOST; k++) {
      const own = createRng(mixSeed(seed, k + 1));
      sum = sum.map((v) => v + OWN * Math.sqrt(1 - hidden) * own.normal());
      sums.push(sum);
    }
    return { market, second, sums };
  },
  panels: ({ market, second, sums }, { hidden, model }) => {
    const two = model === "two";
    const shared = OWN ** 2 * hidden;
    const theory = (n: number) => {
      const known = BETA ** 2 + (two ? shared : 0);
      return known / (BETA ** 2 + shared + (OWN ** 2 - shared) / n);
    };
    return [
      chart({
        id: "cloud",
        label: "Return of the portfolio against what the model explains, one dot a day",
        height: 340,
        span: 7,
        x: { min: -4, max: 4, label: two ? "What both factors explain, %" : "What the market explains, %", format: int },
        y: { min: -6, max: 6, label: "Return of the portfolio, %", format: int },
        draw: (p, t, ink) => {
          const n = held(t);
          p.line([-6, 6], [-6, 6], { color: ink.drift, width: 2.5 });
          const { ctx } = p.p;
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = 0.7;
          for (let i = 0; i < DAYS; i++) {
            const known = BETA * market[i] + (two ? second[i] : 0);
            ctx.beginPath();
            ctx.arc(p.x(known), p.y(BETA * market[i] + second[i] + sums[n - 1][i] / n), 2.8, 0, 7);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        },
      }),
      chart({
        id: "part",
        label: "Share of the variance that the model explains, against the number of shares",
        height: 340,
        span: 5,
        x: { min: 1, max: MOST, log: true, ticks: [1, 5, 20, 100], label: "Shares", format: int },
        y: { min: 0, max: 1, label: "Variance explained", format: (v) => pct(v, 0) },
        margin: { left: 50, right: 18 },
        draw: (p, t, ink) => p.curve(theory, { to: held(t), color: ink.theory, width: 2.5 }),
        over: (p, t, ink) => {
          const n = held(t);
          if (t) p.dot(n, theory(n), ink.drift, 6);
        },
      }),
    ];
  },
  readouts: ({ market, second, sums }, { hidden, model }, t) => {
    const n = held(t);
    const two = model === "two";
    const rest = Float64Array.from({ length: DAYS }, (_, i) => (two ? 0 : second[i]) + sums[n - 1][i] / n);
    const all = Float64Array.from({ length: DAYS }, (_, i) => BETA * market[i] + second[i] + sums[n - 1][i] / n);
    const shared = OWN ** 2 * hidden;
    const left = (OWN ** 2 - shared) / n + (two ? 0 : shared);
    const known = BETA ** 2 + (two ? shared : 0);
    return [
      { label: "Explained in these 250 days", value: pct(1 - variance(rest) / variance(all), 0), theory: pct(known / (known + left), 0), ink: "drift" },
      { label: "Spread around the line", value: `${num(Math.sqrt(variance(rest)), 2)}%`, theory: `${num(Math.sqrt(left), 2)}%`, ink: "random" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "One day" },
    { mark: "line", ink: "drift", label: "What the model explains" },
    { mark: "line", ink: "theory", label: "Exact share" },
  ],
});

const N = 60;
const lagAt = (t: number) => Math.round((N - 1) * t ** 1.6);

/** The variance of an average is a sum over all pairs of days. Which part of the square do you count? */
const wholeSquare = scene<{ source: string; weights: string; phi: number; seed: number }, { cell: Float64Array; equal: Float64Array; falling: Float64Array; truth: number }>({
  title: "The square that the ordinary formula skips",
  description: "A square has one row and one column for each of 60 days. The cell where two days meet is coloured by how much they move together. The ordinary formula adds up only the diagonal. Starting there, a band grows outwards and takes in pairs of days that lie further apart. A second chart shows the total. With the true links it climbs from 1 to 8.3. With products from a single record and equal weights it rises, falls and ends at exactly zero. With weights that fall with the distance it stays positive.",
  initial: { source: "exact", weights: "equal", phi: 0.8, seed: 118 },
  seconds: 9,
  controls: [
    { choice: "source", label: "The cells hold", options: [{ value: "exact", label: "The true links" }, { value: "record", label: "Products from one record" }] },
    { choice: "weights", label: "Weights", options: [{ value: "equal", label: "All equal" }, { value: "falling", label: "Falling with the distance" }] },
    { slider: "phi", label: "Share kept from the day before", min: 0, max: 0.9, step: 0.05, text: (v) => pct(v, 0) },
    { seed: true, when: (p) => p.source === "record" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Each day keeps 80% of the day before and adds something new. You average 60 such days. The true variance of that average is how many times what the ordinary formula says?",
        min: 1,
        max: 20,
        start: 1.8,
        truth: 8.3,
        format: (v) => num(v, 1),
        why: "The variance of an average adds up *all pairs* of days, the whole square. The ordinary formula takes only the diagonal, 60 cells of 3,600. The error bar should be $\\sqrt{8.3} = 2.9$ times as long.",
      },
      caption: "The band grows out from the diagonal and takes in pairs of days that lie further apart.",
    },
    {
      from: 0,
      to: 1,
      params: { source: "record" },
      predict: { question: "In real life you have one record and not the true links. So you put products into the cells: deviation of day i times deviation of day j. What is the total of the whole square?", options: ["About 8.3, like the truth", "Exactly 0", "It could be anything"], answer: 1, reveal: "The deviations from the average of the record add up to zero. The total of the square is that sum times itself." },
      caption: "The total climbs, turns, and ends at 0. Far from the diagonal the products are noise, and all of them together are useless. You have to stop early.",
    },
    { from: 0, to: 0.36, params: { source: "record", weights: "falling" }, caption: "The Newey-West idea: count the diagonal in full, near neighbours almost in full, far ones less, and stop at a distance L that you choose. The total cannot become negative." },
    { from: 0.36, to: 1, params: { source: "record", weights: "falling" }, caption: "Now raise L too far. The total sinks again, because each far pair brings noise and pulls the sum towards zero. **Too few neighbours miss the links, too many wash them out.** Here both make the error bar too short." },
  ],
  time: { name: "Neighbours counted", text: (t) => `up to ${lagAt(t)} days apart` },
  world: ({ source, phi, seed }) => {
    const x = linked(createRng(seed), N, phi);
    const m = mean(x);
    const cell = new Float64Array(N * N);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) cell[i * N + j] = source === "exact" ? phi ** Math.abs(i - j) : (x[i] - m) * (x[j] - m);
    const p = source === "exact" ? Float64Array.from({ length: N }, (_, l) => (N - l) * phi ** l) : products(x, N - 1);
    const line = (falling: boolean) => Float64Array.from({ length: N }, (_, L) => square(p, L, falling) / N);
    return { cell, equal: line(false), falling: line(true), truth: inflation(phi, N) };
  },
  panels: ({ cell, equal, falling, truth }, { weights }) => [
    {
      id: "pairs",
      label: "All pairs of 60 days as a square, with the counted band around the diagonal",
      height: 340,
      span: 6,
      draw: ({ ctx, w, h, ink }, t) => {
        const L = lagAt(t);
        const side = Math.min(w - 20, h - 46);
        const [x0, y0] = [(w - side) / 2, 24];
        const s = side / N;
        ctx.save();
        ctx.font = `500 12px ${ink.font}`;
        ctx.fillStyle = ink.ink2;
        ctx.fillText("Pairs of days", 2, 13);
        ctx.textAlign = "right";
        ctx.fillText("Day, 1 to 60, both ways", x0 + side, y0 + side + 16);
        for (let i = 0; i < N; i++)
          for (let j = 0; j < N; j++) {
            const far = Math.abs(i - j);
            const v = cell[i * N + j];
            const weight = far > L ? 0.1 : weights === "falling" ? Math.max(1 - far / (L + 1), 0.1) : 1;
            ctx.globalAlpha = Math.min(Math.abs(v) / 1.4, 1) * weight;
            ctx.fillStyle = v < 0 ? ink.random : ink.drift;
            ctx.fillRect(x0 + j * s, y0 + i * s, s + 0.4, s + 0.4);
          }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = ink.ink3;
        ctx.strokeRect(x0, y0, side, side);
        ctx.strokeStyle = ink.ink;
        ctx.lineWidth = 1.5;
        const b = (L + 1) * s;
        if (b < side) {
          ctx.beginPath();
          ctx.moveTo(x0 + b, y0);
          ctx.lineTo(x0 + side, y0 + side - b);
          ctx.moveTo(x0, y0 + b);
          ctx.lineTo(x0 + side - b, y0 + side);
          ctx.stroke();
        }
        ctx.restore();
      },
    },
    chart({
      id: "total",
      label: "Total of the counted cells, against the distance that is counted",
      height: 340,
      span: 6,
      x: { min: 0, max: N - 1, label: "Neighbours counted, L", ticks: [0, 10, 20, 30, 40, 50], format: int },
      y: { min: 0, max: Math.max(truth, ...equal, ...falling) * 1.12, label: "Total, ordinary formula = about 1", format: (v) => num(v, v % 1 ? 1 : 0) },
      draw: (p, t, ink) => {
        const days = range(0, N - 1, N - 1);
        if (t) p.rule("y", truth, { color: ink.theory });
        const [now, other] = weights === "falling" ? [falling, equal] : [equal, falling];
        if (weights === "falling") p.line(days, other, { color: ink.ink, width: 1.5, alpha: 0.45 });
        p.line(days, now, { color: ink.random, width: 2.75, count: lagAt(t) + 1 });
      },
      over: (p, t, ink) => {
        const now = weights === "falling" ? falling : equal;
        p.dot(lagAt(t), now[lagAt(t)], ink.random, 6);
        if (t) p.note("truth", N - 2, truth, { align: "right", dy: -7, color: ink.theory });
      },
    }),
  ],
  readouts: ({ equal, falling, truth }, { weights }, t) => {
    const v = (weights === "falling" ? falling : equal)[lagAt(t)];
    return [
      { label: "Total of the counted cells", value: num(Math.abs(v) < 0.005 ? 0 : v, 1), theory: `${num(truth, 1)} is the truth`, ink: "random" },
      { label: "Error bar, ordinary = 1", value: num(Math.sqrt(Math.max(v, 0) / equal[0]), 1), theory: num(Math.sqrt(truth), 1), ink: "random" },
    ];
  },
  legend: ({ source, weights }) => [
    { mark: "bar", ink: "drift", label: "Pair that moves together" },
    ...(source === "record" ? [{ mark: "bar" as const, ink: "random" as const, label: "Pair that moves against each other" }] : []),
    { mark: "line", ink: "random", label: "Total so far" },
    ...(weights === "falling" ? [{ mark: "line" as const, ink: "ink" as const, label: "With equal weights" }] : []),
    { mark: "dash", ink: "theory", label: "Truth" },
  ],
});

const RECORDS = 300;
const ROWS = 22;
/** Records before a share of them is shown. */
const ENOUGH = 20;
const GRID = [0, 1, 2, 3, 5, 8, 12, 16, 20, 30, 40, 60, 80, 100, 130, 160, 200];
const shown = (t: number) => Math.min(RECORDS, Math.max(1, Math.ceil(RECORDS * t ** 2.2)));

interface Miss {
  first: Float64Array[];
  means: Float64Array;
  halves: Float64Array;
  grid: number[];
  /** hits[k][r]: ranges that hold the truth among the first r + 1 records, with grid[k] neighbours */
  hits: Uint16Array[];
  own: Uint16Array;
}

/** Record after record of linked days, each with an error bar. The truth is zero. */
const barsThatMiss = scene<{ phi: number; days: number; count: number; seed: number }, Miss>({
  title: "Error bars that miss the truth",
  description: "On the left a series of 250 days wanders above and below its true average, zero. Its own average is marked with a 95% range. In the middle the ranges of many such records are stacked, and those that miss zero are orange. On the right a curve shows how often the ranges hold the truth, depending on how many neighbouring days the formula counts. With none it is 48%. It rises to about 88% near twenty neighbours and falls again when far too many are counted.",
  initial: { phi: 0.8, days: 250, count: 0, seed: 147 },
  seconds: 10,
  controls: [
    { slider: "phi", label: "Share kept from the day before", min: 0, max: 0.9, step: 0.05, text: (v) => pct(v, 0) },
    { slider: "days", label: "Days in a record", min: 100, max: 500, step: 50 },
    { slider: "count", label: "Neighbours counted, L", min: 0, max: 80 },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Each day keeps 80% of the day before. You average 250 days and draw the ordinary 95% range, as if the days were independent. How often does it hold the truth?",
        min: 0,
        max: 100,
        start: 90,
        truth: 48,
        format: (v) => `${int(v)}%`,
        why: "The formula believes in 250 separate pieces of evidence. The days are worth about 28. The bars are three times too short, so more than half of them miss.",
      },
      caption: "Look at the middle: the orange bars miss the truth, which is zero.",
    },
    { from: 0, to: 1, params: { phi: 0 }, caption: "The same formula on days that are not linked. The series on the left no longer wanders, and 95 bars in 100 hold the truth. **The formula is right. It was used on the wrong kind of data.**" },
    {
      from: 0,
      to: 1,
      params: { days: 500 },
      predict: { question: "Linked days again, but twice as many of them. How often do the ordinary ranges hold the truth now?", options: ["About 48% again", "About 70%", "Nearly 95%"], answer: 0, reveal: "The bars get shorter and the averages get closer to zero, both by the same factor. The share that misses hardly changes." },
      caption: "More data do not repair a wrong formula. They only make it look more exact.",
    },
    { from: 0, to: 1, params: { count: 20 }, caption: "Now the formula counts neighbours up to 20 days apart, with falling weights. The bars grow, and about 88% hold the truth. The curve on the right shows other choices: few neighbours are bad, and so are very many. **It never quite gets to 95%.**" },
  ],
  time: { name: "Records", text: (t) => `${int(shown(t))} ${shown(t) === 1 ? "record" : "records"}` },
  world: ({ phi, days, count, seed }) => {
    const grid = GRID.filter((l) => l <= 0.8 * days);
    const hits = grid.map(() => new Uint16Array(RECORDS));
    const own = new Uint16Array(RECORDS);
    const means = new Float64Array(RECORDS);
    const halves = new Float64Array(RECORDS);
    const first: Float64Array[] = [];
    for (let r = 0; r < RECORDS; r++) {
      const x = linked(createRng(mixSeed(seed, r)), days, phi);
      first.push(x);
      means[r] = mean(x);
      const p = products(x, grid[grid.length - 1]);
      const half = (L: number) => (1.96 * Math.sqrt(Math.max(square(p, L, true), 0))) / days;
      grid.forEach((L, k) => (hits[k][r] = (r ? hits[k][r - 1] : 0) + (Math.abs(means[r]) <= half(L) ? 1 : 0)));
      halves[r] = half(count);
      own[r] = (r ? own[r - 1] : 0) + (Math.abs(means[r]) <= halves[r] ? 1 : 0);
    }
    return { first, means, halves, grid, hits, own };
  },
  panels: ({ first, means, halves, grid, hits, own }, { days, count }) => [
    chart({
      id: "series",
      label: "The latest record, with its average and range",
      height: 320,
      span: 4,
      x: { min: 0, max: days, label: "Day", ticks: [0, days / 2, days], format: int },
      y: { min: -3.4, max: 3.4, label: "One record", ticks: [-2, 0, 2], format: int },
      margin: { left: 30 },
      draw: (p, t, ink) => {
        const r = shown(t) - 1;
        const xs = range(0, days - 1, days - 1);
        const miss = Math.abs(means[r]) > halves[r];
        p.line(xs, first[r], { color: ink.ink3, width: 1.25, alpha: 0.9 });
        p.band([0, days], [means[r] - halves[r], means[r] - halves[r]], [means[r] + halves[r], means[r] + halves[r]], miss ? ink.random : ink.ink2, 0.4);
        p.line([0, days], [means[r], means[r]], { color: miss ? ink.random : ink.ink, width: 2 });
        p.rule("y", 0, { color: ink.drift, width: 2 });
      },
    }),
    chart({
      id: "bars",
      label: "The ranges of the latest records. Those that miss the truth are orange",
      height: 320,
      span: 4,
      x: { min: -1.25, max: 1.25, label: "Average and its 95% range", ticks: [-1, 0, 1], format: int },
      y: { min: 0, max: ROWS + 1, label: "The latest records", ticks: [] },
      margin: { left: 14 },
      draw: (p, t, ink) => {
        const m = shown(t);
        p.line([0, 0], [0, ROWS + 1], { color: ink.drift, width: 2 });
        for (let k = 0; k < Math.min(ROWS, m); k++) {
          const r = m - 1 - k;
          const miss = Math.abs(means[r]) > halves[r];
          const color = miss ? ink.random : ink.ink3;
          p.line([means[r] - halves[r], means[r] + halves[r]], [ROWS - k, ROWS - k], { color, width: miss ? 3 : 2 });
        }
      },
    }),
    chart({
      id: "holds",
      label: "Share of the ranges that hold the truth, against the number of neighbours counted",
      height: 320,
      span: 4,
      x: { min: 0, max: grid[grid.length - 1], label: "Neighbours counted, L", ticks: [0, 50, 100, 150, 200].filter((l) => l <= grid[grid.length - 1]), format: int },
      y: { min: 0, max: 1, label: "Ranges that hold", format: (v) => pct(v, 0) },
      margin: { left: 48 },
      draw: (p, t, ink) => {
        const m = shown(t);
        p.rule("y", 0.95, { color: ink.theory });
        // A share of a handful of records says nothing.
        if (m >= ENOUGH) p.line(grid, hits.map((h) => h[m - 1] / m), { color: ink.random, width: 2.5 });
      },
      over: (p, t, ink) => {
        if (shown(t) >= ENOUGH) p.dot(count, own[shown(t) - 1] / shown(t), ink.random, 6);
      },
    }),
  ],
  readouts: ({ own, halves }, { phi, days, count }, t) => [
    { label: "Ranges that hold the truth", value: shown(t) >= ENOUGH ? pct(own[shown(t) - 1] / shown(t), 0) : "not yet", theory: count === 0 ? pct(coverage(phi, days), 0) : "95% promised", ink: "random" },
    { label: "Average half-width", value: num(mean(halves.subarray(0, shown(t))), 2), theory: `${num((1.96 * Math.sqrt(inflation(phi, days))) / Math.sqrt(days), 2)} is needed`, ink: "random" },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Truth" },
    { mark: "line", ink: "random", label: "Ranges that miss, and the share that holds" },
    { mark: "dash", ink: "theory", label: "What a 95% range promises" },
  ],
});

export const scenes = { "own-news-fades": ownNewsFades, "whole-square": wholeSquare, "bars-that-miss": barsThatMiss };
