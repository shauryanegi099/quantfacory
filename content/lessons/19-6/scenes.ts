import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { correlation, fortyShares, rankCorrelation, worth } from "./maths";

const MONTHS = 120;

/** The same weak forecast, used on one share or on many. */
const months = scene<{ shares: string; ic: number; seed: number }, { z: Float32Array[]; r: Float32Array[]; gain: Float64Array }>({
  title: "One weak forecast, many shares",
  description:
    "Left: the shares of one month as dots, their rating against their return of the next month. The cloud has no visible direction. Right: the gain of each month as a bar, blue for a gain and orange for a loss. With one share, gains and losses are nearly balanced. With one hundred shares about two bars in three are gains, and with four hundred more than four in five, although each single forecast is as weak as before.",
  initial: { shares: "100", ic: 0.05, seed: 5 },
  seconds: 11,
  controls: [
    {
      choice: "shares",
      label: "The ratings cover",
      options: [
        { value: "1", label: "1 share" },
        { value: "100", label: "100 unlinked shares" },
        { value: "400", label: "400 unlinked shares" },
      ],
    },
    { slider: "ic", label: "Correlation of rating and return", min: 0, max: 0.1, step: 0.01, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A rating has a correlation of 0.05 with the return of the next month. On a single share that is right in 52 of 100 months. You use it on 100 unlinked shares at once, more on high ratings and short on low ones. In how many of 100 months do you gain?",
        min: 50,
        max: 100,
        start: 52,
        truth: 69,
        format: (v) => int(v),
        why: "The average gain is the same as with one share. The luck of 100 unlinked bets is ten times smaller. So the gain lies half a standard deviation above zero, and that is right in 69% of the months.",
      },
      caption: "Look for the direction in the cloud on the left. Nobody can see it. **The bars on the right see it, because each of them adds up 100 small bets.**",
    },
    { from: 0, to: 1, params: { shares: "1" }, caption: "The same forecast on one share. A bar is now a single bet, ten times as wild, and gains and losses are almost balanced. Ten years do not show that the forecast is any good." },
    { from: 0, to: 1, params: { shares: "400" }, caption: "On 400 shares about 84 of 100 months are gains. **The forecast has not become better. There are more chances to be right.**" },
    {
      from: 0,
      to: 1,
      params: { shares: "400", ic: 0 },
      predict: { question: "Now the rating is worthless. What do 400 shares do for you?", options: ["They still help a little", "Nothing: half of the months are gains", "They make losses more likely"], answer: 1, reveal: "Breadth multiplies the skill. Zero times twenty is zero." },
      caption: "Smaller bars, and as many up as down. Breadth makes luck smaller. It cannot make skill out of nothing.",
    },
  ],
  time: { name: "Months", text: (t) => `month ${int(Math.max(1, t * MONTHS))}` },
  world: ({ shares, ic, seed }) => {
    const rng = createRng(seed);
    const n = Number(shares);
    const rest = Math.sqrt(1 - ic * ic);
    const gain = new Float64Array(MONTHS + 1);
    const z: Float32Array[] = [];
    const r: Float32Array[] = [];
    for (let m = 0; m <= MONTHS; m++) {
      const a = new Float32Array(n);
      const b = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        a[i] = rng.normal();
        b[i] = ic * a[i] + rest * rng.normal();
        gain[m] += (a[i] * b[i]) / n;
      }
      z.push(a);
      r.push(b);
    }
    return { z, r, gain };
  },
  panels: ({ z, r, gain }, { shares, ic }) => {
    const n = Number(shares);
    const top = n === 1 ? 4 : n === 100 ? 0.36 : 0.2;
    const now = (t: number) => Math.max(1, Math.round(t * MONTHS));
    return [
      chart({
        id: "cloud",
        label: "Rating and next return, this month",
        height: 330,
        span: 5,
        x: { min: -3.6, max: 3.6, label: "Rating" },
        y: { min: -3.6, max: 3.6, label: "Return of the next month, usual moves" },
        draw: (p, t, ink) => {
          const m = now(t);
          const { ctx } = p.p;
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = n === 1 ? 1 : 0.75;
          for (let i = 0; i < n; i++) {
            ctx.beginPath();
            ctx.arc(p.x(z[m][i]), p.y(r[m][i]), n === 1 ? 5 : n === 100 ? 3 : 2, 0, 7);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
          p.curve((v) => ic * v, { color: ink.drift, width: 2.5 });
        },
      }),
      chart({
        id: "gains",
        label: "Gain of each month",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: MONTHS, label: "Months", ticks: [0, 24, 48, 72, 96, 120] },
        y: { min: -top, max: top, label: "Gain of the month, usual moves" },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          const m = now(t);
          const at: number[] = [];
          const up: number[] = [];
          const down: number[] = [];
          for (let k = 1; k <= m; k++) {
            at.push(k - 1);
            const v = Math.max(-top, Math.min(top, gain[k]));
            up.push(Math.max(0, v));
            down.push(Math.min(0, v));
          }
          p.bars(at, 1, up, ink.drift, { gap: 1, base: 0 });
          p.bars(at, 1, down, ink.random, { gap: 1, base: 0 });
          p.rule("y", ic, { color: ink.theory, width: 2 });
        },
      }),
    ];
  },
  readouts: ({ z, r, gain }, { shares, ic }, t) => {
    const m = Math.max(1, Math.round(t * MONTHS));
    const n = Number(shares);
    let up = 0;
    let sum = 0;
    for (let k = 1; k <= m; k++) {
      up += gain[k] > 0 ? 1 : 0;
      sum += gain[k] / m;
    }
    const chance = n === 1 ? 0.5 + Math.asin(ic) / Math.PI : normCdf((ic * Math.sqrt(n)) / Math.sqrt(1 + ic * ic));
    return [
      { label: "Correlation of rating and return this month", value: n === 1 ? "needs more shares" : num(correlation(z[m], r[m]), 2), theory: num(ic, 2), ink: "random" },
      { label: "Months with a gain so far", value: pct(up / m, 0), theory: pct(chance, 0), ink: "drift" },
      { label: "Average gain so far", value: num(sum, 3), theory: num(ic, 3) },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "One share" },
    { mark: "bar", ink: "drift", label: "Month with a gain" },
    { mark: "bar", ink: "random", label: "Month with a loss" },
    { mark: "dash", ink: "theory", label: "Average gain, exact" },
  ],
});

const MAX = 500;
const PERIODS = 260;
const STEPS = 50;

/** Adding shares helps only as long as the bets are not all the same bet. */
const ceiling = scene<{ q: number; c: number; seed: number }, { found: Float64Array }>({
  title: "Breadth has a ceiling",
  description:
    "Shares are added one group after the other, up to 500. Left: the spread of the monthly gain, on the vertical axis, falls as shares are added. For unlinked bets it falls like one over the square root of their number. Right: the number of independent shares they are worth. If both the ratings and the unexplained returns of two shares are linked, the curve bends and stays below 20. If only one of the two is linked, it follows the straight line up to 500.",
  initial: { q: 0.2, c: 0.25, seed: 74 },
  seconds: 10,
  controls: [
    { slider: "q", label: "Correlation of two ratings", min: 0, max: 0.6, step: 0.05, text: (v) => num(v, 2) },
    { slider: "c", label: "Correlation of two returns", min: 0, max: 0.6, step: 0.05, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You rate 500 shares. The ratings of two shares have a correlation of 0.2, because similar companies get similar ratings. The parts of their returns that the ratings do not explain have a correlation of 0.25. How many independent shares are the 500 worth?",
        min: 1,
        max: 500,
        start: 350,
        truth: 19,
        format: (v) => int(v),
        why: "Two bets have a correlation of $0.2 \\times 0.25 = 0.05$. That is small, but there are 124,750 pairs of them. The number is $500/(1 + 499 \\times 0.05)$.",
      },
      caption: "The first 20 shares do nearly all the work. After that the orange curve is flat. **With a link of 0.05 between two bets, no number of shares is worth more than 20.**",
    },
    {
      from: 0,
      to: 1,
      params: { q: 0 },
      predict: { question: "The returns are as linked as before, but the ratings of two shares now have nothing to do with each other. What are 500 shares worth?", options: ["About 19, the returns have not changed", "About 100", "500"], answer: 2, reveal: "Among unlinked ratings, as many shares are bought as sold in every corner of the market. What moves them all together drops out." },
      caption: "Linked returns alone do no harm. The correlation of two bets is a **product**, and one of its factors is zero.",
    },
    { from: 0, to: 1, params: { q: 0.6, c: 0.05 }, caption: "Now the ratings are strongly linked, 0.6, and the returns hardly, 0.05. The product is 0.03, and 500 shares are worth 31. **Look at both links, not at one.**" },
  ],
  time: { name: "Shares", text: (t) => (t * MAX < 1.5 ? "1 share" : `${int(t * MAX)} shares`) },
  world: ({ q, c, seed }) => {
    const rng = createRng(seed);
    const found = new Float64Array(STEPS + 1);
    const square = new Float64Array(STEPS + 1);
    const [a, b, d, e] = [Math.sqrt(q), Math.sqrt(1 - q), Math.sqrt(c), Math.sqrt(1 - c)];
    for (let m = 0; m < PERIODS; m++) {
      const view = rng.normal();
      const news = rng.normal();
      let sum = 0;
      for (let i = 1; i <= MAX; i++) {
        sum += (a * view + b * rng.normal()) * (d * news + e * rng.normal());
        if (i % (MAX / STEPS) === 0) square[(i * STEPS) / MAX] += (sum / i) ** 2 / PERIODS;
        if (i === 1) square[0] += sum ** 2 / PERIODS;
      }
    }
    for (let k = 0; k <= STEPS; k++) found[k] = Math.sqrt(square[k]);
    return { found };
  },
  panels: ({ found }, { q, c }) => {
    const n = Float64Array.from({ length: STEPS + 1 }, (_, k) => Math.max(1, (k * MAX) / STEPS));
    const fine = range(1, MAX, 499);
    const link = q * c;
    return [
      chart({
        id: "spread",
        label: "Luck in the gain of a month",
        height: 320,
        span: 6,
        scrub: true,
        reveal: true,
        x: { min: 0, max: MAX, label: "Shares" },
        y: { min: 0, max: 0.5, label: "Spread of the monthly gain, usual moves" },
        still: (p, ink) => {
          p.line(fine, fine.map((v) => 1 / Math.sqrt(v)), { color: ink.ink3, width: 2, dash: [6, 4] });
          p.line(fine, fine.map((v) => 1 / Math.sqrt(worth(v, link))), { color: ink.theory, width: 2.25, dash: [6, 4] });
          for (let k = 1; k <= STEPS; k += 2) p.dot(n[k], found[k], ink.random);
        },
        draw: () => {},
      }),
      chart({
        id: "worth",
        label: "Independent shares they are worth",
        height: 320,
        span: 6,
        scrub: true,
        reveal: true,
        x: { min: 0, max: MAX, label: "Shares" },
        y: { min: 0, max: link > 0 ? 60 : 560, label: "Worth this many independent shares" },
        still: (p, ink) => {
          p.line(fine, fine, { color: ink.ink3, width: 2, dash: [6, 4] });
          p.line(fine, fine.map((v) => worth(v, link)), { color: ink.theory, width: 2.25, dash: [6, 4] });
          p.line(n, found.map((v) => 1 / v ** 2), { color: ink.random, width: 2.5 });
        },
        draw: () => {},
      }),
    ];
  },
  readouts: ({ found }, { q, c }, t) => {
    const k = Math.round(t * STEPS);
    const shares = Math.max(1, (k * MAX) / STEPS);
    return [
      { label: "Correlation of two bets, a product", value: num(q * c, 3) },
      { label: "Worth, measured in 260 months", value: k ? `${num(1 / found[k] ** 2, 0)} shares` : "1 share", theory: num(worth(shares, q * c), 0), ink: "random" },
      { label: "Ceiling, for any number of shares", value: q * c > 0 ? (t > 0.99 ? num(1 / (q * c), 0) : "at the end") : t > 0.99 ? "none" : "at the end" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Measured" },
    { mark: "dash", ink: "theory", label: "Exact, with links" },
    { mark: "dash", ink: "ink3", label: "If all bets were unlinked" },
  ],
});

const COUNT = 40;

/** One share jumps. The ordinary correlation follows it, the ranks hardly notice. */
const jump = scene<{ rating: number; link: number; seed: number }, { z: Float64Array; r: Float64Array }>({
  title: "One wild share",
  description:
    "Left: forty shares, rating against return, with a visible link. One share, drawn larger, rises further and further until its return is fifteen usual moves. Right: the ordinary correlation, a line that falls steeply as the share moves, and the correlation of the ranks, a line that makes a few small steps and then stays flat.",
  initial: { rating: -1.5, link: 0.5, seed: 416 },
  seconds: 9,
  controls: [
    { slider: "rating", label: "Rating of the wild share", min: -2, max: 2, step: 0.25, text: (v) => num(v, 2) },
    { slider: "link", label: "Link in the other shares", min: 0, max: 0.8, step: 0.1, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Forty shares have a correlation of 0.44 between rating and return. One of them had a low rating, and its company is bought: its return is not average but 15 usual moves. What is the correlation of all forty now?",
        min: -0.4,
        max: 0.6,
        step: 0.02,
        start: 0.44,
        truth: -0.11,
        format: (v) => num(v, 2),
        why: "The ordinary correlation multiplies distances from the average. One share at 15 counts for more than the other 39 together.",
      },
      caption: "Follow the large dot. The orange line falls below zero, pulled by a single share. **The ranks know only that it came first,** and first by a little or by a lot is the same.",
    },
    { from: 0, to: 1, params: { rating: 0 }, caption: "The wild share now has an average rating. It pulls in no direction, and the orange line still sinks. **One huge return makes all the others look small,** and with them their link." },
    {
      from: 0,
      to: 1,
      params: { rating: 2, link: 0 },
      predict: { question: "Now the ratings are worthless: they have no link with the returns. One share with a high rating jumps. What does the ordinary correlation of the forty show?", options: ["About 0, as it should", "About 0.3", "About 0.9"], answer: 1, reveal: "In the end it hardly looks at the other 39. It reports the rating of a single share." },
      caption: "One lucky share looks like a useful rating. **The ranks move a little, stop, and stay near zero.**",
    },
  ],
  time: { name: "Return of the share", text: (t) => `${num(15 * t, 1)} usual moves` },
  world: ({ rating, link, seed }) => fortyShares(link, rating, 0, createRng(seed)),
  panels: ({ z, r }) => {
    const at = range(0, 15, 150);
    const plain = new Float64Array(at.length);
    const rank = new Float64Array(at.length);
    at.forEach((v, k) => {
      const moved = Float64Array.from(r);
      moved[0] = v;
      plain[k] = correlation(z, moved);
      rank[k] = rankCorrelation(z, moved);
    });
    return [
      chart({
        id: "cloud",
        label: "Rating and return of forty shares",
        height: 320,
        span: 6,
        x: { min: -3, max: 3, label: "Rating" },
        y: { min: -4, max: 16, label: "Return, usual moves" },
        draw: (p, t, ink) => {
          for (let i = 1; i < COUNT; i++) p.dot(z[i], r[i], ink.drift, 3.5);
          p.dot(z[0], 15 * t, ink.random, 7);
        },
      }),
      chart({
        id: "two",
        label: "Two correlations of the same forty shares",
        height: 320,
        span: 6,
        scrub: true,
        reveal: true,
        x: { min: 0, max: 15, label: "Return of the wild share, usual moves" },
        y: { min: -0.3, max: 0.7, label: "Correlation of rating and return" },
        still: (p, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          p.line(at, plain, { color: ink.random, width: 2.75 });
          p.line(at, rank, { color: ink.drift, width: 2.75 });
        },
        draw: () => {},
      }),
    ];
  },
  readouts: ({ z, r }, _, t) => {
    const moved = Float64Array.from(r);
    moved[0] = 15 * t;
    return [
      { label: "Ordinary correlation", value: num(correlation(z, moved), 2), ink: "random" },
      { label: "Correlation of the ranks", value: num(rankCorrelation(z, moved), 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The wild share; ordinary correlation" },
    { mark: "line", ink: "drift", label: "The other shares; correlation of the ranks" },
  ],
});

export const scenes = { "weak-forecast-many-shares": months, "breadth-has-a-ceiling": ceiling, "one-wild-share": jump };
