import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { safest, volatility } from "../18-2/maths";
import { blame, BOOK, estimates, OWN, pairNumbers, PLACES, realRisk, SHARES, shareWorld, split } from "./maths";

const DAYS = 30;
const day = range(1, DAYS, DAYS - 1);
const placesAt = (t: number) => Math.max(1, Math.round(1 + t * (PLACES - 1)));
const counts = Array.from({ length: PLACES }, (_, i) => i + 1);

/** The average of more and more places: own parts cancel, common parts stay. */
const places = scene<{ own: number; hidden: number; calm: boolean; seed: number }, { sun: Float64Array; holiday: Float64Array; third: Float64Array; own: Float64Array[] }>({
  title: "Forty places, two influences",
  description:
    "On the left, thirty days of visitors for the average place of a leisure company, compared with a normal day. A blue line shows the part that comes from sun and holidays, and an orange line the visitors. With one place, the orange line jumps around the blue one. With every place that is added, the two lines move closer, until they are nearly the same at forty. On the right, the variance of the average falls quickly at first and then stays flat at 13, the part that all places share. With an influence that nobody listed, the lines stay apart, however many places there are.",
  initial: { own: OWN, hidden: 0, calm: false, seed: 3 },
  seconds: 9,
  controls: [
    { slider: "own", label: "Own part of a place", min: 0, max: 10, step: 1, text: (v) => num(v, 0) },
    { slider: "hidden", label: "Share of it that all places have in common", min: 0, max: 0.6, step: 0.1, text: (v) => pct(v, 0) },
    { toggle: "calm", label: "Cancel the exposure to sun" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A company runs forty places, such as a zoo and a cinema. Visitors depend on the sun, on school holidays and on things that happen only at one place. At the zoo, these own things make up 26% of the variance. All forty places have own parts of the same size. What share of the variance do they make up for the average of all forty?",
        min: 0,
        max: 50,
        step: 0.5,
        start: 26,
        truth: 3,
        format: (v) => `${num(v, 1)}%`,
        why: "The own parts have nothing to do with each other, so they cancel. Sun and holidays reach all places on the same day, and nothing cancels them.",
      },
      caption: "The orange line closes in on the blue one. Out of a variance of 13.4 for all places together, **the own parts bring 0.4**.",
    },
    {
      from: 0,
      to: 1,
      params: { calm: true },
      caption: "A contract with a weather insurer cancels the average exposure to sun. The variance falls from 13.4 to 9.4 with a single trade. To remove a common influence, you must know your exposure to it.",
    },
    {
      from: 0,
      to: 1,
      params: { hidden: 0.3 },
      predict: { question: "Now 30% of what looks like an own part is common to all places, for example a new motorway. Nobody has it on the list. What happens with forty places?", options: ["The own parts still cancel", "About a third of the own variance stays", "The variance grows with each place"], answer: 1, reveal: "What is common does not cancel, whether you have a name for it or not." },
      caption: "The two lines stay apart. The model blames 0.4 on the own parts, and the truth is 5.1. **A forgotten factor hides in the residuals.**",
    },
  ],
  time: { name: "Places", text: (t) => int(placesAt(t)) },
  world: ({ seed }) => {
    const rng = createRng(seed);
    const draw = () => Float64Array.from({ length: DAYS }, () => rng.normal());
    return { sun: draw(), holiday: draw(), third: draw(), own: counts.map(draw) };
  },
  panels: ({ sun, holiday, third, own: noise }, { own, hidden, calm }) => [
    chart({
      id: "days",
      label: "Visitors of the average place in 30 made-up days, compared with a normal day",
      height: 330,
      span: 7,
      x: { min: 1, max: DAYS, ticks: [1, 10, 20, 30], label: "Day" },
      y: { min: -20, max: 20, label: "Visitors above normal, in hundreds" },
      draw: (p, t, ink) => {
        const n = placesAt(t);
        const s = split(n, own, hidden, calm);
        const common = day.map((_, d) => s.sun * sun[d] + s.holiday * holiday[d]);
        const all = common.map((v, d) => {
          let e = 0;
          for (let i = 0; i < n; i++) e += noise[i][d] / n;
          return v + own * (Math.sqrt(1 - hidden) * e + Math.sqrt(hidden) * third[d]);
        });
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        p.line(day, all, { color: ink.random, width: 2.5 });
        p.line(day, common, { color: ink.drift, width: 2.5 });
      },
    }),
    chart({
      id: "variance",
      label: "Variance of the average place, common part and total",
      height: 330,
      span: 5,
      x: { min: 1, max: PLACES, ticks: [1, 10, 20, 30, 40], label: "Places" },
      y: { min: 0, max: 65, label: "Variance" },
      draw: (p, t, ink) => {
        const n = placesAt(t);
        const all = counts.map((k) => split(k, own, hidden, calm));
        p.area(counts.slice(0, n), all.slice(0, n).map((s) => s.common), ink.drift, 0.25);
        p.line(counts, all.map((s) => s.common), { color: ink.drift, width: 2, count: n });
        p.line(counts, all.map((s) => s.common + s.own), { color: ink.random, width: 2.75, count: n });
      },
      over: (p, t, ink) => {
        const n = placesAt(t);
        const s = split(n, own, hidden, calm);
        p.dot(n, s.common + s.own, ink.random, 5);
      },
    }),
  ],
  readouts: (_, { own, hidden, calm }, t) => {
    const s = split(placesAt(t), own, hidden, calm);
    return [
      { label: "Common part", value: num(s.common, 1), ink: "drift" },
      { label: "Own part", value: num(s.own, 1), ink: "random" },
      { label: "Share of the own part", value: pct(s.own / (s.own + s.common), 0) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "All influences" },
    { mark: "line", ink: "drift", label: "Sun and holidays only" },
  ],
});

const FIRST = 45;
const LAST = 500;
const STOPS = Array.from(range(0, 1, 30), (t) => Math.round(FIRST * (LAST / FIRST) ** t));
const stopAt = (t: number) => Math.round(t * 30);
const at60 = Math.log(60 / FIRST) / Math.log(LAST / FIRST);
const WORLD = shareWorld(3);
const BEST = volatility(safest(WORLD.table), WORLD.table);

/** One covariance matrix measured in two ways, and what a mix built from it is worth. */
const fewNumbers = scene<{ factors: number; seed: number }, { sample: number[][]; model: number[][]; realSample: number; realModel: number }[]>({
  title: "A big table from few numbers",
  description:
    "On the left, a square of forty by forty cells shows correlations between made-up shares, orange for positive and blue for negative. Above the diagonal every pair is measured for itself. Below it the same correlations are computed from three factors. With few days the upper half is full of noise, and the lower half shows a calm pattern. On the right, the safest mix is built from each table, and the lines show the volatility that it really has. From about sixty days, the mix built from pairs has 26 percent, and the mix built from factors 15 percent, not far above the best possible 14. As the days grow in number, both approach it. A model with too few factors stops improving, and the pairs overtake it.",
  initial: { factors: 3, seed: 13 },
  seconds: 9,
  controls: [{ slider: "factors", label: "Factors used, of the three that exist", min: 1, max: 3, step: 1, text: (v) => int(v) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: at60,
      guess: {
        question: "To know the risk of every portfolio of 500 shares, you need 125,250 variances and covariances. Suppose that five factors explain all common movement. How many numbers do you need now?",
        min: 0,
        max: 130000,
        step: 5,
        start: 125250,
        truth: 3015,
        format: (v) => int(v),
        why: "Each share needs five exposures and one own variance, 3,000 numbers. The five factors need 15 more.",
      },
      caption: "Forty shares and 62 days. Above the diagonal, each pair is measured for itself. Below, the same table is built **from three factors**. On the right is what happens if you trust it: the mix built from pairs swings by 26%, the other by 15%.",
    },
    { from: at60, to: 1, caption: "With 500 days both tables lead to nearly the same mix, close to the best possible. The factor model is a help **when data are short** for the number of shares." },
    {
      from: 0,
      to: 1,
      params: { factors: 1 },
      predict: { question: "Three factors move these shares, but the model knows only the first. What happens as the days go by?", options: ["The model gets as good as before, only later", "It stops improving, and the plain table overtakes it", "It is wrong from the first day on"], answer: 1, reveal: "More days shrink the noise. They do not add the missing factors." },
      caption: "With few days the crude model still wins, because its error is smaller than the noise of the pairs. Towards 500 days the order changes. **A crude model helps while data are short.**",
    },
  ],
  time: { name: "Days of data", text: (t) => int(STOPS[stopAt(t)]) },
  world: ({ factors, seed }) => estimates(WORLD, STOPS, factors, seed).map((e) => ({ ...e, realSample: realRisk(e.sample, WORLD.table), realModel: realRisk(e.model, WORLD.table) })),
  panels: (stops) => [
    chart({
      id: "square",
      label: "Correlations of 40 shares: measured pair by pair above the diagonal, from factors below it",
      height: 350,
      span: 6,
      x: { min: 0, max: SHARES, ticks: [0, 10, 20, 30, 40], label: "Share" },
      y: { min: 0, max: SHARES, ticks: [0, 10, 20, 30, 40], label: "Share", format: (v) => int(SHARES - v) },
      draw: (p, t, ink) => {
        const { sample, model } = stops[stopAt(t)];
        const ctx = p.p.ctx;
        const [w, h] = [Math.abs(p.x(1) - p.x(0)), Math.abs(p.y(1) - p.y(0))];
        ctx.save();
        for (let i = 0; i < SHARES; i++)
          for (let j = 0; j < SHARES; j++) {
            const table = j > i ? sample : model;
            const c = i === j ? 0 : table[i][j] / Math.sqrt(table[i][i] * table[j][j]);
            ctx.globalAlpha = i === j ? 0.5 : Math.min(1, Math.abs(c) * 1.25);
            ctx.fillStyle = i === j ? ink.ink3 : c > 0 ? ink.random : ink.drift;
            ctx.fillRect(p.x(j), p.y(SHARES - i), w - 0.4, h - 0.4);
          }
        ctx.restore();
      },
    }),
    chart({
      id: "real",
      label: "True volatility of the safest mix built from each table",
      height: 350,
      span: 6,
      x: { min: FIRST, max: LAST, log: true, ticks: [50, 100, 200, 500], label: "Days of data" },
      y: { min: 10, max: 30, label: "True volatility a year", format: (v) => `${num(v, 0)}%` },
      draw: (p, t, ink) => {
        const count = Math.max(1, stopAt(t) + 1);
        p.rule("y", BEST, { color: ink.theory });
        p.line(STOPS, stops.map((s) => Math.min(30, s.realSample)), { color: ink.random, width: 2.5, count });
        p.line(STOPS, stops.map((s) => s.realModel), { color: ink.drift, width: 2.75, count });
      },
      over: (p, t, ink) => p.note("best possible", LAST, BEST, { align: "right", dy: 16, color: ink.theory }),
    }),
  ],
  readouts: (stops, { factors }, t) => {
    const s = stops[stopAt(t)];
    return [
      { label: "Mix from pairs", value: `${num(s.realSample, 1)}%`, theory: `${num(BEST, 1)}%`, ink: "random" },
      { label: "Mix from factors", value: `${num(s.realModel, 1)}%`, theory: `${num(BEST, 1)}%`, ink: "drift" },
      { label: "Numbers measured", value: `${int(pairNumbers(SHARES))} or ${int(SHARES * (factors + 1) + (factors * (factors + 1)) / 2)}` },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Positive correlation" },
    { mark: "bar", ink: "drift", label: "Negative correlation" },
    { mark: "line", ink: "random", label: "Mix from pairs" },
    { mark: "line", ink: "drift", label: "Mix from factors" },
    { mark: "dash", ink: "theory", label: "Best possible mix" },
  ],
});

const MOST_SHORT = 1.4;
const short = (t: number) => t * MOST_SHORT;
/** How the variance is divided between two correlated factors. */
const sign = scene<{ link: number }, null>({
  title: "Risk with a minus sign",
  description:
    "A fund follows the market and sells a second factor short, a little more with every moment. On the left, three bars show how the variance is divided between the market, the second factor and the fund's own part. The bar of the market shrinks. The bar of the second factor first grows downwards, below zero, because the short position cancels some of the market's risk. Beyond 0.64 it turns positive and grows quickly. On the right, the volatility of the fund falls to its lowest point at the same 0.64 and then rises again. Without a correlation the second bar is positive from the start.",
  initial: { link: 0.8 },
  seconds: 7,
  controls: [{ slider: "link", label: "Correlation of the two factors", min: -0.5, max: 0.95, step: 0.05, text: (v) => num(v, 2) }],
  steps: [
    {
      from: 0,
      to: 0.5 / MOST_SHORT,
      guess: {
        question: "A fund has an exposure of 1 to the market, with 16% volatility. It is also short 0.5 of a technology factor with 20% volatility. Its own risk is 4%. The two factors have a correlation of 0.8. If you add up the separate variances, the technology position makes up 27%. What share of the fund's variance does a risk report give it?",
        min: -60,
        max: 60,
        step: 1,
        start: 27,
        truth: -24,
        format: (v) => `${num(v, 0)}%`,
        why: "The position moves against the market part and removes more risk than it adds. Its share is negative, and the shares still add up to 100%.",
      },
      caption: "The short position alone has a volatility of 10%. Beside the market it **lowers** the fund's volatility from 16.5% to 10.8%. So its bar points down.",
    },
    { from: 0.5 / MOST_SHORT, to: 1, caption: "At 0.64 the bar of the second factor is back at zero, and the volatility is at its lowest. Beyond that point the hedge has become a bet of its own. At 1.0 the market bar is zero." },
    {
      from: 0,
      to: 1,
      params: { link: 0 },
      predict: { question: "Suppose that the two factors are uncorrelated. When does the short position have a negative share?", options: ["For small sizes, as before", "Never", "Only beyond 0.64"], answer: 1, reveal: "Without a common part there is nothing to cancel. Each factor has a share of its own, and none can be negative." },
      caption: "With uncorrelated factors the question \"whose risk is it?\" has one clear answer. With correlated ones **the common part must be divided by some rule**, and the rule is a choice.",
    },
  ],
  time: { name: "Short in the second factor", text: (t) => num(short(t), 2) },
  world: () => null,
  panels: (_, { link }) => [
    chart({
      id: "shares",
      label: "How the variance of the fund is divided",
      height: 330,
      span: 6,
      x: { min: 0, max: 3, ticks: [0.5, 1.5, 2.5], format: (v) => ["Market", "Technology", "Own part"][Math.floor(v)] },
      y: { min: -150, max: 500, label: "Part of the variance" },
      draw: (p, t, ink) => {
        const b = blame(short(t), link);
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        [b.market, b.second, b.own].forEach((v, i) => p.bars([i + 0.2], 0.6, [Math.max(-150, Math.min(500, v))], v < 0 ? ink.drift : ink.random, { alpha: 0.85 }));
      },
      over: (p, t) => {
        const b = blame(short(t), link);
        [b.market, b.second, b.own].forEach((v, i) => p.note(pct(v / b.total, 0), i + 0.5, Math.max(-150, Math.min(490, v)), { dy: v < 0 ? 15 : -7, align: "center" }));
      },
    }),
    chart({
      id: "size",
      label: "Volatility of the fund for every size of the short position",
      height: 330,
      span: 6,
      x: { min: 0, max: MOST_SHORT, ticks: [0, 0.5, 1], label: "Short in the second factor" },
      y: { min: 0, max: 35, label: "Volatility a year", format: (v) => `${num(v, 0)}%` },
      draw: (p, t, ink) => {
        const x = range(0, MOST_SHORT, 100);
        const vol = x.map((h) => Math.sqrt(blame(h, link).total));
        p.rule("y", BOOK.own, { color: ink.ink3 });
        p.line(x, vol, { color: ink.ink3, width: 1.25 });
        p.line(x, vol, { color: ink.theory, width: 3, count: Math.round(100 * t) + 1 });
      },
      over: (p, t, ink) => {
        p.note("own part alone", MOST_SHORT, BOOK.own, { align: "right", dy: 16, color: ink.ink3 });
        p.dot(short(t), Math.sqrt(blame(short(t), link).total), ink.theory, 6);
      },
    }),
  ],
  readouts: (_, { link }, t) => {
    const b = blame(short(t), link);
    return [
      { label: "Volatility of the fund", value: `${num(Math.sqrt(b.total), 1)}%`, ink: "theory" },
      { label: "Share of the technology factor", value: pct(b.second / b.total, 0) },
      { label: "Lowest risk at a short of", value: link > 0 ? num((link * BOOK.market) / BOOK.second, 2) : "zero" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Adds risk" },
    { mark: "bar", ink: "drift", label: "Removes risk" },
    { mark: "line", ink: "theory", label: "Volatility, exact" },
  ],
});

export const scenes = { "forty-places-two-influences": places, "table-from-few-numbers": fewNumbers, "risk-with-a-sign": sign };
