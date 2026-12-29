import { chart, histogram, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { mean, quantile, std } from "@/lib/quant/stats";
import { inflation, keptByBlocks, largestChances, linked, medianChances, plugIn, TIMES } from "./maths";

const ROUNDS = 2000;
const NINE = TIMES.length;
const drawn = (t: number) => Math.min(ROUNDS, Math.max(1, Math.ceil(ROUNDS * t ** 3)));
const NAMES: Record<string, string> = { median: "median", mean: "average", largest: "largest value" };

/** Nine slips in a hat. Draw nine with replacement, note the statistic, repeat. */
const slipsFromAHat = scene<{ stat: string; seed: number }, { counts: Uint8Array[]; values: Float64Array }>({
  title: "Nine slips in a hat",
  description: "Nine delivery times stand on a line. Each round draws nine of them with replacement, so some are drawn two or three times and others not at all. The dots above the line show which ones came up. The median of the round is marked and added to a chart below. After 2,000 rounds the chart shows how much the median depends on luck: the middle 95% reach from 21 to 44 minutes. For the largest value the same recipe fails, because two rounds in three give exactly 62.",
  initial: { stat: "median", seed: 4 },
  seconds: 11,
  controls: [
    {
      choice: "stat",
      label: "What is worked out from each round",
      options: [
        { value: "median", label: "The median" },
        { value: "mean", label: "The average" },
        { value: "largest", label: "The largest value" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Nine deliveries took 18, 21, 22, 24, 25, 27, 31, 44 and 62 minutes. The median is 25. Draw nine from these with replacement, note the median, and do it 2,000 times. The middle 95% of the medians start at 21. Where do they end?",
        min: 25,
        max: 62,
        start: 28,
        truth: 44,
        format: (v) => `${int(v)} min`,
        why: "In 3% of the rounds five or more of the slips say 44 or 62. Above the median the deliveries are far apart, so the true median may be far higher. A symmetric \"25 ± something\" would hide that.",
      },
      caption: "Watch the dots: each round leaves some deliveries out and takes others twice.",
    },
    { from: 0, to: 1, params: { stat: "mean" }, caption: "The same rounds, now with the average. Nothing had to be worked out again: **the recipe is the same for every number you can compute from the data.** For the average there is also a formula, and the two agree." },
    {
      from: 0,
      to: 1,
      params: { stat: "largest" },
      predict: { question: "Now note the largest value of each round. How often is it exactly 62, the longest delivery in the sample?", options: ["In about 11% of the rounds", "In about 35%", "In about 65%"], answer: 2, reveal: "Each draw misses the 62 with chance 8/9, and nine draws all miss it with chance $(8/9)^9 = 35\\%$." },
      caption: "No round can show a delivery that took longer than 62 minutes, although one may well exist. **The hat holds only what has already happened.**",
    },
  ],
  time: { name: "Rounds", text: (t) => `${int(drawn(t))} ${drawn(t) === 1 ? "round" : "rounds"}` },
  world: ({ stat, seed }) => {
    const rng = createRng(seed);
    const counts: Uint8Array[] = [];
    const values = new Float64Array(ROUNDS);
    for (let r = 0; r < ROUNDS; r++) {
      const c = new Uint8Array(NINE);
      for (let i = 0; i < NINE; i++) c[Math.floor(rng.uniform() * NINE)]++;
      counts.push(c);
      if (stat === "mean") values[r] = c.reduce((s, k, i) => s + k * TIMES[i], 0) / NINE;
      else {
        const rank = stat === "median" ? 5 : NINE;
        let seen = 0;
        let i = -1;
        while (seen < rank) seen += c[++i];
        values[r] = TIMES[i];
      }
    }
    return { counts, values };
  },
  panels: ({ counts, values }, { stat }) => {
    const exact = stat === "median" ? medianChances(NINE) : stat === "largest" ? largestChances(NINE) : null;
    const se = plugIn(TIMES) / 3;
    const top = stat === "largest" ? 0.75 : stat === "median" ? 0.32 : 0.12;
    return [
      chart({
        id: "round",
        label: "The slips drawn in the latest round, as dots above the nine delivery times",
        height: 170,
        x: { min: 14, max: 66, label: "Minutes", ticks: TIMES.filter((v) => ![21, 24, 27].includes(v)), format: int },
        y: { min: 0, max: 4.6, label: "The latest round", ticks: [] },
        margin: { left: 18 },
        over: (p, t, ink) => {
          const r = drawn(t) - 1;
          p.line([values[r], values[r]], [0, 4.6], { color: ink.random, width: 3, alpha: 0.8 });
          TIMES.forEach((v, i) => {
            if (!counts[r][i]) p.dot(v, 0, ink.ink3, 2.5);
            for (let k = 0; k < Math.min(counts[r][i], 5); k++) p.dot(v, 0.5 + k * 0.92, ink.ink, 5.5);
          });
        },
      }),
      chart({
        id: "all",
        label: `How often each ${NAMES[stat]} came up in all rounds so far`,
        height: 220,
        x: { min: 14, max: 66, label: `The ${NAMES[stat]} of a round, minutes`, ticks: stat === "mean" ? [20, 30, 40, 50, 60] : TIMES.filter((v) => ![21, 24, 27].includes(v)), format: int },
        y: { min: 0, max: top, label: "Share of the rounds", ticks: [], format: (v) => pct(v, 0) },
        margin: { left: 18 },
        draw: (p, t, ink) => {
          const now = values.subarray(0, drawn(t));
          const [low, high] = [quantile(now, 0.025), quantile(now, 0.975)];
          p.band([low, high], [0, 0], [top, top], ink.random, 0.12);
          if (exact) {
            const share = TIMES.map((v) => now.reduce((s, x) => s + (x === v ? 1 : 0), 0) / now.length);
            p.bars(TIMES.map((v) => v - 0.45), 0.9, share, ink.random, { gap: 0, alpha: 0.75 });
            if (t) TIMES.forEach((v, i) => p.line([v - 0.9, v + 0.9], [exact[i], exact[i]], { color: ink.theory, width: 3 }));
          } else {
            const h = histogram(now, 14, 66, 52);
            p.bars(h.left, h.width, h.density.map((v) => Math.min(v, top)), ink.random, { alpha: 0.7 });
            p.curve((x) => normPdf((x - mean(TIMES)) / se) / se, { color: ink.theory, width: 2.25 });
          }
        },
      }),
    ];
  },
  readouts: ({ values }, { stat }, t) => {
    const now = values.subarray(0, drawn(t));
    const share = now.reduce((s, x) => s + (x === 62 ? 1 : 0), 0) / now.length;
    const exact = medianChances(NINE);
    const centre = TIMES.reduce((s, v, i) => s + v * exact[i], 0);
    const spread = stat === "mean" ? plugIn(TIMES) / 3 : Math.sqrt(TIMES.reduce((s, v, i) => s + (v - centre) ** 2 * exact[i], 0));
    return [
      { label: "Middle 95% of the rounds", value: `${int(quantile(now, 0.025))} to ${int(quantile(now, 0.975))} min`, theory: stat === "median" ? "21 to 44" : undefined, ink: "random" },
      stat === "largest"
        ? { label: "Rounds that give exactly 62", value: pct(share, 0), theory: pct(1 - (8 / 9) ** 9, 0), ink: "random" as const }
        : { label: "Spread of the rounds", value: now.length > 1 ? `${num(std(now), 2)} min` : "one round", theory: num(spread, 2), ink: "random" as const },
    ];
  },
  legend: ({ stat }) => [
    { mark: "dot", ink: "ink", label: "A slip that was drawn" },
    { mark: "line", ink: "random", label: `The ${NAMES[stat]} of the round` },
    { mark: "line", ink: "theory", label: stat === "mean" ? "Bell curve with the exact spread" : "Exact share" },
  ],
});

const DAYS = 250;
const SAMPLES = 600;
const PHI = 0.8;
const laid = (t: number) => phase(t, 0, 0.45);
const sample = (t: number) => Math.min(SAMPLES, Math.max(1, Math.ceil(SAMPLES * phase(t, 0.45, 1) ** 2.2)));

/** A linked series is cut up and laid again, day by day or in whole blocks. */
const blocksOfDays = scene<{ block: number; seed: number }, { x: Float64Array; starts: Uint16Array[]; means: Float64Array; claimed: number; average: number }>({
  title: "Shuffle days, or move whole blocks",
  description: "The first chart shows 250 days in which each day keeps 80% of the day before, so the series wanders in long waves. Below it a new series is put together from pieces of the first. With single days the waves are destroyed and the new series is a dense scribble. With blocks of 20 days the waves survive inside the blocks. A third chart collects the averages of many new series. With single days they lie much too close together. With blocks of 20 the spread comes near the true one.",
  initial: { block: 1, seed: 410 },
  seconds: 11,
  controls: [{ slider: "block", label: "Days in a block", min: 1, max: 125 }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Each day keeps 80% of the day before. You have 250 such days, and you bootstrap their average by drawing single days. What percentage of the true standard error will you find?",
        min: 0,
        max: 100,
        start: 90,
        truth: 33,
        format: (v) => `${int(v)}%`,
        why: "Drawing single days cuts every link between neighbours. The new series has no waves, so its average hardly moves. You get the same wrong answer as from the formula $s/\\sqrt n$.",
      },
      caption: "Compare the two series. The waves of the first are gone in the second.",
    },
    { from: 0, to: 1, params: { block: 20 }, caption: "Now 20 neighbouring days are moved at a time. Inside a block the wave survives, and only the seams are wrong. The averages spread out almost as far as the truth. **Draw what is independent: here that is a block, not a day.**" },
    {
      from: 0,
      to: 1,
      params: { block: 125 },
      predict: { question: "If long blocks are good, why not take blocks of 125 days, half of the record?", options: ["It would be best of all", "The new series are all too much alike", "The waves would be cut"], answer: 1, reveal: "Each new series consists of only two pieces, and each piece already holds half of the record. There is hardly any variety left." },
      caption: "Blocks must be longer than the links and much shorter than the record. With 250 days, blocks of 20 leave only about twelve pieces, and that is already few.",
    },
  ],
  time: { name: "New series", text: (t) => (t < 0.45 ? "laying the first one" : `${int(sample(t))} new series`) },
  world: ({ block, seed }) => {
    const x = linked(createRng(seed), DAYS, PHI);
    const rng = createRng(seed + 1000);
    const starts: Uint16Array[] = [];
    const means = new Float64Array(SAMPLES);
    const pieces = Math.ceil(DAYS / block);
    for (let r = 0; r < SAMPLES; r++) {
      const s = Uint16Array.from({ length: pieces }, () => Math.floor(rng.uniform() * DAYS));
      starts.push(s);
      let sum = 0;
      for (let i = 0; i < DAYS; i++) sum += x[(s[Math.floor(i / block)] + (i % block)) % DAYS];
      means[r] = sum / DAYS;
    }
    return { x, starts, means, claimed: std(means), average: mean(x) };
  },
  panels: ({ x, starts, means, average }, { block }) => {
    const truth = Math.sqrt(inflation(PHI, DAYS) / DAYS);
    const days = range(0, DAYS - 1, DAYS - 1);
    const top = 0.5 / Math.max(truth / 3, std(means));
    return [
      chart({
        id: "record",
        label: "The record of 250 linked days, with the block that is being copied",
        height: 150,
        span: 7,
        x: { min: 0, max: DAYS, ticks: [0, 50, 100, 150, 200, 250], format: int },
        y: { min: -3.3, max: 3.3, label: "The record", ticks: [-2, 0, 2], format: int },
        margin: { left: 30 },
        draw: (p, t, ink) => {
          p.line(days, x, { color: ink.ink, width: 1.5 });
          const pieces = starts[0].length;
          if (t >= 0.45) return;
          const s = starts[0][Math.min(Math.floor(laid(t) * pieces), pieces - 1)];
          p.band([s, s + block], [-3.3, -3.3], [3.3, 3.3], ink.random, 0.3);
          if (s + block > DAYS) p.band([0, s + block - DAYS], [-3.3, -3.3], [3.3, 3.3], ink.random, 0.3);
        },
      }),
      chart({
        id: "averages",
        label: "Averages of the new series, against the true spread of an average",
        height: 310,
        span: 5,
        x: { min: -0.8, max: 0.8, label: "Average, measured from the record's", ticks: [-0.5, 0, 0.5], format: (v) => num(v, 1) },
        y: { min: 0, max: top, label: "Averages of the new series", ticks: [] },
        margin: { left: 14 },
        draw: (p, t, ink) => {
          if (t >= 0.45) {
            const h = histogram(means.subarray(0, sample(t)).map((v) => v - average), -0.8, 0.8, 50);
            p.bars(h.left, h.width, h.density.map((v) => Math.min(v, top)), ink.random, { alpha: 0.7 });
          }
          p.curve((v) => normPdf(v / truth) / truth, { color: ink.theory, width: 2.5 });
        },
      }),
      chart({
        id: "relaid",
        label: "A new series, laid from pieces of the record",
        height: 160,
        span: 7,
        x: { min: 0, max: DAYS, label: "Day", ticks: [0, 50, 100, 150, 200, 250], format: int },
        y: { min: -3.3, max: 3.3, label: "A new series", ticks: [-2, 0, 2], format: int },
        margin: { left: 30 },
        draw: (p, t, ink) => {
          const s = starts[sample(t) - 1];
          const upTo = Math.max(1, Math.round((t < 0.45 ? laid(t) : 1) * DAYS));
          for (let a = 0; a < upTo; a += block) {
            const b = Math.min(a + block, upTo);
            if (block >= 5 && a) p.line([a, a], [-3.3, 3.3], { color: ink.line, width: 1 });
            const from = Math.max(a - 1, 0);
            const at = days.subarray(from, b);
            p.line(at, at.map((i) => x[(s[Math.floor(i / block)] + (i % block)) % DAYS]), { color: ink.random, width: 1.5 });
          }
        },
      }),
    ];
  },
  readouts: ({ means }, { block }, t) => {
    const truth = Math.sqrt(inflation(PHI, DAYS) / DAYS);
    const now = means.subarray(0, sample(t));
    const some = t >= 0.45 && now.length > 9;
    return [
      { label: "Standard error found", value: some ? num(std(now), 3) : "not yet", theory: `${num(truth, 3)} is true`, ink: "random" },
      { label: "Share of the true error", value: some ? pct(std(now) / truth, 0) : "not yet", theory: `${pct(Math.sqrt(Math.max(keptByBlocks(PHI, block) - inflation(PHI, DAYS) * (block / DAYS), 0) / inflation(PHI, DAYS)), 0)} for a typical record`, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink", label: "The record" },
    { mark: "line", ink: "random", label: "New series and their averages" },
    { mark: "line", ink: "theory", label: "True spread of the average" },
  ],
});

const YEARS = 5;
const TRADING = 1260;
const PAIRS = 500;
const pairs = (t: number) => Math.min(PAIRS, Math.max(1, Math.ceil(PAIRS * t ** 2)));

/** Two funds with a common market. Draw the same days for both, or not. */
const sameDays = scene<{ together: boolean; rho: number; seed: number }, { a: Float64Array; b: Float64Array }>({
  title: "The same days for both funds",
  description: "Two funds are compared by their Sharpe ratios, 1.0 and 0.5, over five years. Each dot is one bootstrap round, with the ratio of fund A across and that of fund B upwards. When both funds get the same days, the dots form a narrow cloud along the diagonal: good rounds are good for both. When each fund gets its own days the cloud is round. A histogram shows the difference A minus B, which is narrow in the first case and three times as wide in the second.",
  initial: { together: true, rho: 0.9, seed: 24 },
  seconds: 9,
  controls: [
    { toggle: "together", label: "Draw the same days for both" },
    { slider: "rho", label: "Correlation of the two funds", min: 0, max: 0.95, step: 0.05, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two funds have Sharpe ratios of 1.0 and 0.5 over five years, each with a standard error of 0.45. Their daily returns have a correlation of 0.9. What is the standard error of the *difference* of 0.5?",
        min: 0,
        max: 1,
        start: 0.63,
        truth: 0.2,
        format: (v) => num(v, 2),
        why: "Most of the luck is shared. A good market lifts both, and it cancels in the difference: $\\sqrt{2\\,(1-0.9)/5} = 0.20$. So the difference is 2.5 standard errors, although neither fund is measured well.",
      },
      caption: "The dots run along the diagonal, because each round gives both funds the same days.",
    },
    { from: 0, to: 1, params: { together: false }, caption: "The mistake: fund A gets one set of days and fund B another. The cloud turns round, the shared luck no longer cancels, and the error of the difference is **three times too large**. A real difference looks like nothing." },
    { from: 0, to: 1, params: { rho: 0 }, caption: "If the funds have nothing in common, it makes no difference how you draw. So always draw whole **rows**, all columns of one day together. It is right in both cases." },
  ],
  time: { name: "Rounds", text: (t) => `${int(pairs(t))} ${pairs(t) === 1 ? "round" : "rounds"}` },
  world: ({ together, rho, seed }) => {
    const rng = createRng(seed);
    // Two columns whose averages, spreads and correlation are exactly the ones in the text.
    const tidy = (v: Float64Array) => {
      const m = mean(v);
      const s = std(v);
      return v.map((x) => (x - m) / s);
    };
    const u = tidy(Float64Array.from({ length: TRADING }, () => rng.normal()));
    const raw = tidy(Float64Array.from({ length: TRADING }, () => rng.normal()));
    const lean = raw.reduce((s, v, i) => s + v * u[i], 0) / (TRADING - 1);
    const w = tidy(raw.map((v, i) => v - lean * u[i]));
    const day = Math.sqrt(252);
    const A = u.map((v) => v + 1 / day);
    const B = u.map((v, i) => rho * v + Math.sqrt(1 - rho * rho) * w[i] + 0.5 / day);
    const a = new Float64Array(PAIRS);
    const b = new Float64Array(PAIRS);
    for (let r = 0; r < PAIRS; r++) {
      let [sa, qa, sb, qb] = [0, 0, 0, 0];
      for (let i = 0; i < TRADING; i++) {
        const k = Math.floor(rng.uniform() * TRADING);
        const l = together ? k : Math.floor(rng.uniform() * TRADING);
        sa += A[k];
        qa += A[k] * A[k];
        sb += B[l];
        qb += B[l] * B[l];
      }
      const ratio = (s: number, q: number) => (day * (s / TRADING)) / Math.sqrt(q / TRADING - (s / TRADING) ** 2);
      a[r] = ratio(sa, qa);
      b[r] = ratio(sb, qb);
    }
    return { a, b };
  },
  panels: ({ a, b }, { together, rho }) => {
    const se = Math.sqrt((2 * (1 - (together ? rho : 0))) / YEARS);
    const gap = a.map((v, i) => v - b[i]);
    return [
      chart({
        id: "cloud",
        label: "Sharpe ratio of fund B against fund A, one dot for each round",
        height: 330,
        span: 6,
        x: { min: -0.7, max: 2.7, label: "Sharpe ratio of fund A", ticks: [0, 1, 2], format: int },
        y: { min: -1.2, max: 2.2, label: "Sharpe ratio of fund B", ticks: [-1, 0, 1, 2], format: int },
        draw: (p, t, ink) => {
          p.line([-1.2, 2.7], [-1.2, 2.7], { color: ink.ink3, width: 1.5, dash: [5, 4] });
          const { ctx } = p.p;
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = 0.55;
          for (let i = 0; i < pairs(t); i++) {
            ctx.beginPath();
            ctx.arc(p.x(a[i]), p.y(b[i]), 2.6, 0, 7);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        },
        over: (p, _, ink) => p.dot(1, 0.5, ink.drift, 6),
      }),
      chart({
        id: "gap",
        label: "Sharpe ratio of A minus that of B, in all rounds so far",
        height: 330,
        span: 6,
        x: { min: -1.5, max: 2.5, label: "A minus B", ticks: [-1, 0, 1, 2], format: int },
        y: { min: 0, max: 0.5 / se, label: "How often it comes up", ticks: [] },
        margin: { left: 16 },
        draw: (p, t, ink) => {
          const h = histogram(gap.subarray(0, pairs(t)), -1.5, 2.5, Math.round(4 / (0.35 * se)));
          p.bars(h.left, h.width, h.density.map((v) => Math.min(v, p.ys.max)), ink.random, { alpha: 0.7 });
          if (t) p.curve((v) => normPdf((v - 0.5) / se) / se, { color: ink.theory, width: 2.25 });
          p.rule("x", 0, { color: ink.ink });
        },
      }),
    ];
  },
  readouts: ({ a, b }, { together, rho }, t) => {
    const gap = a.map((v, i) => v - b[i]).subarray(0, pairs(t));
    const se = Math.sqrt((2 * (1 - (together ? rho : 0))) / YEARS);
    return [
      { label: "Error of the difference", value: gap.length > 1 ? num(std(gap), 2) : "one round", theory: num(se, 2), ink: "random" },
      { label: "Middle 95% of A minus B", value: `${num(quantile(gap, 0.025), 1)} to ${num(quantile(gap, 0.975), 1)}`, theory: `${num(0.5 - 1.96 * se, 1)} to ${num(0.5 + 1.96 * se, 1)}`, ink: "random" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "One round" },
    { mark: "dot", ink: "drift", label: "What was measured" },
    { mark: "line", ink: "theory", label: "Exact, for normal returns" },
  ],
});

export const scenes = { "slips-from-a-hat": slipsFromAHat, "blocks-of-days": blocksOfDays, "same-days-for-both": sameDays };
