import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { mean, std } from "@/lib/quant/stats";
import { bestShare, CITY, RULES, shrunk } from "./maths";

const VISITS = 800;
/** A few samples slowly, then more and more. */
const seen = (t: number, all: number) => Math.min(all, Math.max(1, Math.ceil(all * t ** 3)));

/** Numbered taxis, a small sample, and three rules for the size of the fleet. */
const estimateCloud = scene<{ rule: string; n: number; seed: number }, { taxis: Uint16Array; answers: Float64Array }>({
  title: "Counting taxis from five numbers",
  description: "On the left, 500 small squares stand for the taxis of a city. A few of them light up: these were seen on the street. A rule turns their numbers into an estimate, and the estimate is shown as the shaded part of the grid. On the right the estimates of many visits collect in a histogram. For one rule it sits to the left of the truth, for another it is centred but wide, for the third it is centred and narrower.",
  initial: { rule: "max", n: 5, seed: 6 },
  seconds: 11,
  controls: [
    { choice: "rule", label: "Rule", options: Object.entries(RULES).map(([value, r]) => ({ value, label: r.name })) },
    { slider: "n", label: "Taxis seen", min: 2, max: 50, step: 1 },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A city has 500 taxis, numbered 1 to 500, but you do not know that. You see five of them and report the largest number. Over many visits, what do you report on average?",
        min: 100,
        max: 900,
        step: 0.5,
        start: 500,
        truth: 417.5,
        format: (v) => num(v, 1),
        why: "The largest number you saw can never be above 500, and is nearly always below it. The five numbers leave six gaps, and the last gap is missing from your answer.",
      },
      caption: "Every visit gives five numbers and one estimate, the shaded part. It never covers too much, and almost always too little. A rule that is wrong in one direction on average is **biased**.",
    },
    { from: 0, to: 1, params: { rule: "mean" }, caption: "Another rule: twice the average, minus 1. Now the heap is centred on the truth, so the rule is **unbiased**. But look at the single visits. They are anywhere from 200 to 800, and in one visit out of five the estimate is lower than a number you have just seen." },
    {
      from: 0,
      to: 1,
      params: { rule: "scaled" },
      predict: { question: "Third rule: take the largest number, add a fifth, subtract 1. Compared with twice the average, how wide is its heap?", options: ["Wider", "The same", "About a third narrower"], answer: 2, reveal: "84 against 129. Both are right on average, and one of them is much closer in a single visit." },
      caption: "The missing gap is one fifth of the largest number, so adding it removes the bias. Both of the last two rules are unbiased. **Being right on average does not say how wrong you are today.**",
    },
    { from: 0.3, to: 1, params: { rule: "scaled", n: 20 }, caption: "Twenty taxis instead of five. The spread falls from 84 to 23, much faster than the $1/\\sqrt n$ of an average, which would give 42. A good rule uses what is special about the problem." },
  ],
  time: { name: "Visits", text: (t) => `visit ${seen(t, VISITS)}` },
  world: ({ rule, n, seed }) => {
    const rng = createRng(seed);
    const taxis = new Uint16Array(VISITS * n);
    const answers = new Float64Array(VISITS);
    for (let v = 0; v < VISITS; v++) {
      const row = taxis.subarray(v * n, (v + 1) * n);
      for (let i = 0; i < n; ) {
        const k = 1 + Math.floor(rng.uniform() * CITY);
        if (!row.subarray(0, i).includes(k)) row[i++] = k;
      }
      answers[v] = RULES[rule].from(Math.max(...row), mean(row), n);
    }
    return { taxis, answers };
  },
  panels: ({ taxis, answers }, { rule, n }) => {
    const r = RULES[rule];
    const wide = r.sd(n) > 40 ? 25 : r.sd(n) > 15 ? 10 : 5;
    const first = CITY + 0.5 - 400; // so that 500 itself is counted on the left of the truth
    const top = (rule === "mean" ? 0.55 : 1.15) / r.sd(n);
    return [
      {
        id: "city",
        label: "The taxis of the city, the ones you saw, and your estimate",
        height: 330,
        span: 6,
        draw({ ctx, w, h, ink }, t) {
          const v = seen(t, VISITS) - 1;
          const columns = w < 420 ? 32 : 40;
          const above = 46;
          const size = Math.min((w - 8) / columns, ((h - above) * columns) / 800);
          const left = (w - size * columns) / 2;
          const row = taxis.subarray(v * n, (v + 1) * n);
          const estimate = Math.round(answers[v]);
          ctx.save();
          for (let k = 1; k <= 800; k++) {
            const x0 = left + ((k - 1) % columns) * size;
            const y0 = above + Math.floor((k - 1) / columns) * size;
            if (k > CITY && k > estimate) break;
            ctx.globalAlpha = k <= estimate ? 0.38 : 0.16;
            ctx.fillStyle = k <= estimate ? ink.random : ink.ink3;
            ctx.fillRect(x0 + 0.75, y0 + 0.75, size - 1.5, size - 1.5);
            if (k > CITY) {
              ctx.globalAlpha = 0.8;
              ctx.strokeStyle = ink.random;
              ctx.strokeRect(x0 + 1.25, y0 + 1.25, size - 2.5, size - 2.5);
            }
          }
          ctx.globalAlpha = 1;
          ctx.fillStyle = ink.drift;
          for (const k of row) {
            ctx.beginPath();
            ctx.arc(left + (((k - 1) % columns) + 0.5) * size, above + (Math.floor((k - 1) / columns) + 0.5) * size, Math.max(size * 0.62, 4), 0, 7);
            ctx.fill();
          }
          ctx.font = `600 12.5px ${ink.font}`;
          ctx.fillStyle = ink.ink2;
          ctx.fillText(`Visit ${v + 1}: estimate ${int(estimate)}`, left, 15);
          ctx.fillText(n <= 6 ? `Seen: ${Array.from(row).sort((a, b) => a - b).join(", ")}` : `Seen: ${n} taxis`, left, 34);
          ctx.restore();
        },
      },
      chart({
        id: "answers",
        label: "All estimates so far",
        height: 330,
        span: 6,
        x: { min: 100, max: 900, label: "Estimated number of taxis" },
        y: { min: 0, max: top, label: "Density of the estimates", ticks: [] },
        margin: { left: 16 },
        draw: (p, t, ink) => {
          const h = histogram(answers.subarray(0, seen(t, VISITS)), first, first + 800, 800 / wide);
          p.band([r.mean(n) - r.sd(n), r.mean(n) + r.sd(n)], [0, 0], [top, top], ink.theory, 0.13);
          p.bars(h.left, h.width, h.density.map((v) => Math.min(v, top)), ink.random, { alpha: 0.65 });
          p.rule("x", CITY, { color: ink.drift, dash: [], width: 2 });
          p.rule("x", r.mean(n), { color: ink.theory, width: 2 });
        },
        over: (p, _, ink) => p.note("truth: 500", CITY, top, { dx: 7, dy: 13, color: ink.drift }),
      }),
    ];
  },
  readouts: ({ answers }, { rule, n }, t) => {
    const a = answers.subarray(0, seen(t, VISITS));
    const r = RULES[rule];
    const bias = r.mean(n) - CITY;
    let square = 0;
    for (const v of a) square += (v - CITY) ** 2 / a.length;
    return [
      { label: "Average estimate", value: num(mean(a), 1), theory: num(r.mean(n), 1), ink: "random" },
      { label: "Spread of the estimates", value: a.length > 1 ? num(std(a), 1) : "one visit", theory: num(r.sd(n), 1), ink: "random" },
      { label: "Typical error", value: num(Math.sqrt(square), 1), theory: num(Math.hypot(bias, r.sd(n)), 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Estimates" },
    { mark: "bar", ink: "drift", label: "Taxis seen, and the truth" },
    { mark: "band", ink: "theory", label: "Exact average and spread" },
  ],
});

const GROUPS = 1500;
const SIGMA = 10;

/** Squares drawn from each value to the true mean, and to the group's own mean. */
const nMinusOne = scene<{ n: number; seed: number }, { values: Float64Array; own: Float64Array; divided: Float64Array; fixed: Float64Array }>({
  title: "Why divide by n − 1",
  description: "Three values lie on a line. Above the line, a square is drawn from each value to the true mean. Below it, a square is drawn from each value to the average of the three. The lower squares always have the smaller total area. Beside it, the running average of the lower squares settles at two thirds of the true variance, and the same sum divided by two settles on the truth.",
  initial: { n: 3, seed: 8 },
  seconds: 11,
  controls: [{ slider: "n", label: "Values in a group", min: 2, max: 20, step: 1 }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The true variance is 100. You draw three values and average their squared distances from their own mean. What do you get, on average?",
        min: 0,
        max: 200,
        step: 0.1,
        start: 100,
        truth: 66.7,
        format: (v) => num(v, 1),
        why: "The three values pull their own mean towards themselves. One third of the variance is lost in the movement of that mean.",
      },
      caption: "The squares above the line are measured from the true mean, which you do not know in practice. Those below are measured from the group's own mean, and together they are always smaller.",
    },
    { from: 0.25, to: 0.4667, caption: "Stop at group 153. All three values lie to the left of the true mean, by 12 to 20. The squares above add up to 858, and those below only to 37. Their own mean has moved along with them and hides how far off they are." },
    {
      from: 0.3,
      to: 1,
      params: { n: 20 },
      predict: { question: "With 20 values in a group instead of 3, how much too small is the result on average?", options: ["Still a third", "5%", "0.25%"], answer: 1, reveal: "The share that is lost is 1/n." },
      caption: "The loss is $1/n$, so dividing by $n-1$ repairs it exactly, for every $n$ and every shape. With 20 values it is 5%. With 250 days of returns nobody would notice.",
    },
  ],
  time: { name: "Groups", text: (t) => `group ${int(seen(t, GROUPS))}` },
  world: ({ n, seed }) => {
    const rng = createRng(seed);
    const values = Float64Array.from({ length: GROUPS * n }, () => SIGMA * rng.normal());
    const own = new Float64Array(GROUPS);
    const divided = new Float64Array(GROUPS);
    const fixed = new Float64Array(GROUPS);
    let total = 0;
    for (let g = 0; g < GROUPS; g++) {
      const row = values.subarray(g * n, (g + 1) * n);
      own[g] = mean(row);
      for (const v of row) total += (v - own[g]) ** 2;
      divided[g] = total / ((g + 1) * n);
      fixed[g] = total / ((g + 1) * (n - 1));
    }
    return { values, own, divided, fixed };
  },
  panels: ({ values, own, divided, fixed }, { n }) => {
    const groups = range(1, GROUPS, GROUPS - 1);
    return [
      {
        id: "squares",
        label: "Squares from each value to the true mean, and to their own mean",
        height: 350,
        span: 6,
        draw({ ctx, w, h, ink }, t) {
          const g = seen(t, GROUPS) - 1;
          const middle = h / 2;
          const scale = Math.min(w / 64, h / (n > 6 ? 72 : 52));
          const x = (v: number) => w / 2 + v * scale;
          const row = values.subarray(g * n, (g + 1) * n);
          ctx.save();
          for (const [c, sign, color] of [[0, -1, ink.drift], [own[g], 1, ink.random]] as const) {
            ctx.fillStyle = color;
            ctx.strokeStyle = color;
            for (const v of row) {
              const side = Math.abs(v - c) * scale;
              const from = Math.min(x(v), x(c));
              ctx.globalAlpha = n > 6 ? 0.08 : 0.2;
              ctx.fillRect(from, sign < 0 ? middle - side : middle, side, side);
              ctx.globalAlpha = 0.8;
              ctx.strokeRect(from, sign < 0 ? middle - side : middle, side, side);
            }
            ctx.globalAlpha = 1;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(x(c), middle);
            ctx.lineTo(x(c), middle + sign * h * 0.42);
            ctx.stroke();
            ctx.lineWidth = 1;
          }
          ctx.strokeStyle = ink.ink2;
          ctx.beginPath();
          ctx.moveTo(6, middle);
          ctx.lineTo(w - 6, middle);
          ctx.stroke();
          for (const v of row) {
            ctx.beginPath();
            ctx.arc(x(v), middle, 5, 0, 7);
            ctx.fillStyle = ink.ink;
            ctx.fill();
          }
          let up = 0;
          let down = 0;
          for (const v of row) {
            up += v * v;
            down += (v - own[g]) ** 2;
          }
          ctx.font = `600 12.5px ${ink.font}`;
          ctx.fillStyle = ink.drift;
          ctx.fillText(`From the true mean: total ${int(up)}`, 6, 15);
          ctx.fillStyle = ink.random;
          ctx.fillText(`From their own mean: total ${int(down)}`, 6, h - 8);
          ctx.restore();
        },
      },
      chart({
        id: "average",
        label: "Running average of the two ways to divide",
        height: 350,
        span: 6,
        x: { min: 1, max: GROUPS, log: true, label: "Groups so far", ticks: [1, 10, 100, 1000], format: (v) => int(v) },
        y: { min: 0, max: 200, label: "Average variance estimate" },
        draw: (p, t, ink) => {
          const m = seen(t, GROUPS);
          p.rule("y", 100, { color: ink.drift, dash: [], width: 2 });
          p.rule("y", (100 * (n - 1)) / n, { color: ink.theory });
          p.line(groups, fixed, { color: ink.ink2, width: 2, count: m });
          p.line(groups, divided, { color: ink.random, width: 2.5, count: m });
        },
        over: (p, t, ink) => {
          const m = seen(t, GROUPS);
          p.dot(m, Math.min(divided[m - 1], 200), ink.random);
        },
      }),
    ];
  },
  readouts: ({ divided, fixed }, { n }, t) => {
    const g = seen(t, GROUPS) - 1;
    return [
      { label: `Divided by ${n}, on average`, value: num(divided[g], 1), theory: num((100 * (n - 1)) / n, 1), ink: "random" },
      { label: `Divided by ${n - 1}, on average`, value: num(fixed[g], 1), theory: "100.0" },
      { label: "True variance", value: "100", ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Own mean, divided by n" },
    { mark: "line", ink: "ink", label: "Own mean, divided by n − 1" },
    { mark: "line", ink: "drift", label: "True mean, true variance" },
    { mark: "dash", ink: "theory", label: "Exact" },
  ],
});

const CLOUD = 500;

/** Pull a noisy average towards zero: t is the share taken away. */
const biasVarianceDial = scene<{ years: number; truth: number; vol: number; seed: number }, { raw: Float64Array; se: number }>({
  title: "How much of an average to believe",
  description: "Each dot is the average return that one investor measured over a few years. The dots are centred on the true return but spread very widely. As the dial turns, every estimate is pulled towards zero. The cloud gets narrower and also drifts away from the truth. Beside it, one curve falls, one rises, and their sum has its lowest point in between.",
  initial: { years: 5, truth: 6, vol: 20, seed: 2 },
  seconds: 9,
  controls: [
    { slider: "years", label: "Years of data", min: 1, max: 100, step: 1 },
    { slider: "truth", label: "True yearly return", min: 1, max: 15, step: 0.5, text: (v) => `${num(v, 1)}%` },
    { slider: "vol", label: "Yearly volatility", min: 5, max: 40, step: 1, text: (v) => `${num(v, 0)}%` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.69,
      guess: {
        question: "A stock has a true return of 6% a year and a volatility of 20%. You measure its average over five years. To be as close as possible to the truth, how much of your measured average should you believe?",
        min: 0,
        max: 100,
        start: 100,
        truth: 31,
        format: (v) => `${int(v)}%`,
        why: "The measured average has a standard error of 8.9 points, more than the 6% it tries to measure. Keeping a third of it gives the smallest typical error.",
      },
      caption: "Pull every estimate towards zero. The cloud shrinks, which is good, and moves away from the truth, which is bad. At first the gain is much larger than the loss.",
    },
    { from: 0.69, to: 1, caption: "Go on to the end and you ignore the data and always say zero. The typical error is then 6 points. Even that is better than the plain average, which is off by 8.9. **The unbiased rule is the worst of the three.**" },
    {
      from: 0,
      to: 0.18,
      params: { years: 50 },
      predict: { question: "Now you have 50 years of data. How much of the average should you believe?", options: ["Still about 30%", "About 80%", "All of it"], answer: 1, reveal: "82%. More data, more trust, but not full trust even after 50 years." },
      caption: "With 50 years the cloud is narrower from the start, so there is less to gain by pulling it in. The best place depends on how large the noise is compared with the truth.",
    },
  ],
  time: { name: "Share believed", text: (t) => `believe ${int(100 * (1 - t))}%` },
  world: ({ years, truth, vol, seed }) => {
    const rng = createRng(seed);
    const se = vol / Math.sqrt(years);
    return { raw: Float64Array.from({ length: CLOUD }, () => truth + se * rng.normal()), se };
  },
  panels: ({ raw, se }, { truth }) => {
    const reach = Math.max(3 * se + truth, 1.5 * truth);
    const away = range(0, 1, 120);
    const parts = away.map((_, i) => i);
    const bias = parts.map((i) => shrunk(1 - away[i], truth, se).bias ** 2);
    const spread = parts.map((i) => shrunk(1 - away[i], truth, se).spread ** 2);
    const sum = parts.map((i) => bias[i] + spread[i]);
    const top = Math.max(sum[0], sum[120]) * 1.15;
    const best = 1 - bestShare(truth, se);
    return [
      chart({
        id: "cloud",
        label: "Estimates of many investors, pulled towards zero",
        height: 330,
        span: 6,
        x: { min: truth - reach, max: truth + reach, label: "Estimated yearly return", format: (v) => `${num(v, 0)}%` },
        y: { min: 0, max: 1, label: "One dot for each investor", ticks: [] },
        margin: { left: 16 },
        draw: (p, t, ink) => {
          const c = 1 - t;
          const s = shrunk(c, truth, se);
          p.band([truth + s.bias - s.spread, truth + s.bias + s.spread], [0, 0], [1, 1], ink.theory, 0.13);
          const { ctx } = p.p;
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = 0.6;
          for (let i = 0; i < CLOUD; i++) {
            ctx.beginPath();
            ctx.arc(p.x(c * raw[i]), p.y(0.06 + 0.8 * ((i * 0.618034) % 1)), 2.6, 0, 7);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
          p.rule("x", truth + s.bias, { color: ink.theory, width: 2 });
          p.rule("x", truth, { color: ink.drift, width: 2.25, dash: [] });
        },
        over: (p, _, ink) => p.note("truth", truth, 1, { dx: 7, dy: 13, color: ink.drift }),
      }),
      chart({
        id: "parts",
        label: "Squared bias, variance and their sum, against the share taken away",
        height: 330,
        span: 6,
        x: { min: 0, max: 1, label: "Share of the average you believe", ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => pct(1 - v, 0) },
        y: { min: 0, max: top, label: "Squared error, in squared points" },
        draw: (p, t, ink) => {
          p.line(away, spread, { color: ink.random, width: 2 });
          p.line(away, bias, { color: ink.drift, width: 2 });
          p.line(away, sum, { color: ink.theory, width: 2.75 });
          p.rule("x", best, { color: ink.ink3 });
          p.rule("x", t, { color: ink.ink2, dash: [], width: 1.25 });
        },
        over: (p, t, ink) => {
          const s = shrunk(1 - t, truth, se);
          p.dot(t, s.spread ** 2, ink.random);
          p.dot(t, s.bias ** 2, ink.drift);
          p.dot(t, s.error ** 2, ink.theory, 5.5);
        },
      }),
    ];
  },
  readouts: ({ raw, se }, { truth }, t) => {
    const c = 1 - t;
    const s = shrunk(c, truth, se);
    let square = 0;
    for (const v of raw) square += (c * v - truth) ** 2 / CLOUD;
    return [
      { label: "Typical error, in points", value: num(Math.sqrt(square), 2), theory: num(s.error, 2), ink: "random" },
      { label: "Bias", value: num(c * mean(raw) - truth, 2), theory: num(s.bias, 2), ink: "drift" },
      { label: "Spread", value: num(c * std(raw), 2), theory: num(s.spread, 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Estimates, and their variance" },
    { mark: "line", ink: "drift", label: "Truth, and the squared bias" },
    { mark: "line", ink: "theory", label: "Exact average, and the sum of both" },
  ],
});

export const scenes = { "estimate-cloud": estimateCloud, "n-minus-one": nMinusOne, "bias-variance-dial": biasVarianceDial };
