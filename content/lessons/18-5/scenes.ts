import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { averageWorth, bestScale, FAIR, GAMMA, histories, holdings, MARKET, oneView, RATIO2, type Draw } from "./maths";

const S = Math.sqrt(RATIO2);
const COUNT = 300;
const mean = (x: number[]) => x.reduce((s, v) => s + v, 0) / Math.max(x.length, 1);

/** Every history gives one mix: the ratio it promises, and the ratio it has. */
const promise = scene<{ funds: number; years: number; seed: number }, Draw[]>({
  title: "What the mix promises and what it keeps",
  description:
    "On the left, a chart with the promised ratio of a mix across and its real ratio upwards. A dashed line marks where both are equal. Each dot is the best mix computed from one made-up history of ten years. The dots land far below the line, to the right of the best possible ratio of 0.40, and some of them have a real ratio below zero. On the right, two lines show the averages of all histories so far. The promise settles near 0.70 and the truth near 0.21. With twelve funds in place of four, the promise rises and the truth falls.",
  initial: { funds: 4, years: 10, seed: 2 },
  seconds: 9,
  controls: [
    { slider: "funds", label: "Number of funds", min: 2, max: 20, step: 1, text: (v) => int(v) },
    { slider: "years", label: "Years of data", min: 5, max: 100, step: 5, text: (v) => int(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Four funds. The best mix of all has a ratio of 0.40: that is what it earns above cash for each unit of volatility. You do not know the true averages, so you measure them over ten years and compute the best mix. What ratio does the computer show you, on average?",
        min: 0,
        max: 1.5,
        step: 0.01,
        start: 0.4,
        truth: 0.71,
        format: (v) => num(v, 2),
        why: "The computer looks for the funds with the highest measured averages. Those are often the ones whose luck was good, so it adds up the luck.",
      },
      caption: "Each dot is one history. The computer promises 0.7 on average, and the mix really has 0.2. **No dot can lie above 0.40**, because nothing better exists.",
    },
    {
      from: 0,
      to: 1,
      params: { funds: 12 },
      predict: { question: "Now twelve funds to choose from, and the best possible ratio is still 0.40. What happens?", options: ["The promise and the truth both rise", "The promise rises and the truth falls", "Nothing, the best ratio is the same"], answer: 1, reveal: "Twelve averages bring twelve errors. The computer finds more luck to add up." },
      caption: "The promise is above 1, and the truth is near 0.14. **More choice gives more errors to choose from.**",
    },
    { from: 0, to: 1, params: { years: 50 }, caption: "Four funds and fifty years. The promise is 0.47 and the truth 0.33. The gap closes, but slowly." },
  ],
  time: { name: "Histories", text: (t) => int(Math.max(1, t * COUNT)) },
  world: ({ funds, years, seed }) => histories(COUNT, funds, years, S, seed),
  panels: (draws, { funds }) => [
    chart({
      id: "plane",
      label: "Promised and real ratio of the best mix, one dot for each history",
      height: 340,
      span: 6,
      x: { min: 0, max: funds > 10 ? 2 : 1.6, label: "Promised ratio" },
      y: { min: -0.5, max: 1, label: "Real ratio" },
      draw: (p, t, ink) => {
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        p.line([0, 1], [0, 1], { color: ink.ink3, width: 1.5, dash: [5, 4] });
        p.rule("y", S, { color: ink.theory });
        const ctx = p.p.ctx;
        ctx.save();
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = ink.random;
        for (const d of draws.slice(0, Math.max(1, Math.round(t * COUNT)))) {
          ctx.beginPath();
          ctx.arc(p.x(d.promised), p.y(Math.max(-0.5, d.real)), 2.8, 0, 7);
          ctx.fill();
        }
        ctx.restore();
      },
      over: (p, t, ink) => {
        p.note("best possible", p.xs.max, S, { align: "right", dy: -8, color: ink.theory });
        p.note("promise kept", 0.78, 0.78, { dx: 10, dy: 4, color: ink.ink3 });
      },
    }),
    chart({
      id: "averages",
      label: "Average promised and average real ratio of the histories so far",
      height: 340,
      span: 6,
      x: { min: 0, max: COUNT, label: "Histories so far" },
      y: { min: 0, max: funds > 10 ? 1.6 : 1.2, label: "Average ratio" },
      draw: (p, t, ink) => {
        let [a, b] = [0, 0];
        const [xs, up, low]: number[][] = [[], [], []];
        draws.forEach((d, i) => {
          a += d.promised;
          b += d.real;
          xs.push(i + 1);
          up.push(a / (i + 1));
          low.push(Math.max(0, b / (i + 1)));
        });
        const count = Math.max(1, Math.round(t * COUNT));
        p.rule("y", S, { color: ink.theory });
        p.line(xs, up, { color: ink.drift, width: 2.5, count });
        p.line(xs, low, { color: ink.random, width: 2.5, count });
      },
    }),
  ],
  readouts: (draws, _, t) => {
    const seen = draws.slice(0, Math.max(1, Math.round(t * COUNT)));
    return [
      { label: "Promised, average", value: num(mean(seen.map((d) => d.promised)), 2), ink: "drift" },
      { label: "Real, average", value: num(mean(seen.map((d) => d.real)), 2), ink: "random" },
      { label: "Mixes worse than cash", value: pct(seen.filter((d) => d.real < 0).length / seen.length, 0) },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "One history" },
    { mark: "line", ink: "drift", label: "Promised" },
    { mark: "line", ink: "random", label: "Real" },
    { mark: "dash", ink: "theory", label: "Best possible" },
  ],
});

const SHORT = ["Shares", "Bonds", "Prop.", "Metals"];
const VIEWS = {
  alone: { p: [0, 0, 1, 0], start: 8 },
  pair: { p: [-1, 0, 1, 0], start: 1 },
};
type ViewName = keyof typeof VIEWS;

/** The market's averages, moved by one opinion. Time is how strongly the opinion is believed. */
const opinion = scene<{ view: string; typed: boolean }, { p: number[]; q: number }>({
  title: "One opinion, four averages",
  description:
    "On the left, four bars show the average returns above cash of shares, bonds, property and metals. Short lines show the averages at which the market portfolio would be the best one. On the right, bars show what to hold, with short lines for the market portfolio. The only opinion is that property will earn 8 percent. As it is believed more strongly, all four bars on the left rise, shares almost as much as property, because the two move together. On the right only the bar of property grows. When the same number is typed straight into the formula, without the update, property jumps to more than the whole portfolio and shares go short.",
  initial: { view: "alone", typed: false },
  seconds: 7,
  controls: [
    { choice: "view", label: "Opinion", options: [{ value: "alone", label: "Property earns 8%" }, { value: "pair", label: "Property earns 1 point more than shares" }] },
    { toggle: "typed", label: "Type it in without the update" },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "The market portfolio fits averages above cash of 5.9% for shares and 4.7% for property. You are convinced that property will earn 8%. You believe your opinion as much as the market's, so the new average for property is 6.3%, half way. You have no opinion about shares. Shares and property have a correlation of 0.8. What is the new average for shares?",
        min: 3,
        max: 10,
        step: 0.1,
        start: 5.9,
        truth: 7.4,
        format: (v) => `${num(v, 1)}%`,
        why: "If the market was wrong about property, it was probably wrong in the same direction about something that moves with property.",
      },
      caption: "One opinion lifts **all four** averages, shares by 1.5 points and bonds by 0.1. Now look at the right: in the portfolio **only property** changes.",
    },
    {
      from: 0,
      to: 0.5,
      params: { view: "pair" },
      predict: { question: "Another opinion: property will earn 1 point more than shares. The market's averages say 1.2 points less. Which holdings change?", options: ["Only property", "Property up and shares down, by the same amount", "All four a little"], answer: 1, reveal: "The opinion is about a pair, long property and short shares. The portfolio moves by exactly that pair." },
      caption: "Shares fall from 45% to 16%, and property rises from 15% to 44%. Bonds and metals stay. The opinion says nothing about them, and the method leaves them alone.",
    },
    { from: 0, to: 1, params: { typed: true }, caption: "The first opinion again, now typed straight into the formula, with the other three averages left as they were. At full belief it asks for 138% property and shorts the shares by 39%. The formula takes it as news that **property and shares have come apart**. Nobody said that." },
  ],
  time: { name: "Belief in the opinion", text: (t) => pct(t, 0) },
  world: ({ view }) => ({ p: VIEWS[view as ViewName].p, q: VIEWS[view as ViewName].start }),
  panels: ({ p: pick, q }, { typed }) => {
    const at = (t: number) => {
      if (!typed) return oneView(pick, q, t);
      const now = FAIR.reduce((s, v, i) => s + v * pick[i], 0);
      const excess = FAIR.map((v, i) => (i === 2 ? v + t * (q - now) : v));
      return { excess, w: holdings(excess), gap: q - now };
    };
    return [
      chart({
        id: "averages",
        label: "Average return above cash of each fund, now and in the market",
        height: 340,
        span: 6,
        x: { min: 0, max: 4, ticks: [0.5, 1.5, 2.5, 3.5], format: (v) => SHORT[Math.floor(v)] },
        y: { min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10], label: "Average above cash", format: (v) => `${num(v, 0)}%` },
        draw: (p, t, ink) => {
          p.bars([0.2, 1.2, 2.2, 3.2], 0.6, at(t).excess, ink.drift, { alpha: 0.8 });
          FAIR.forEach((v, i) => p.line([i + 0.08, i + 0.92], [v, v], { color: ink.ink, width: 3 }));
        },
        over: (p, t) => at(t).excess.forEach((v, i) => p.note(num(v, 1), i + 0.5, Math.max(v, FAIR[i]), { dy: -8, align: "center" })),
      }),
      chart({
        id: "holdings",
        label: "What to hold, and the market portfolio",
        height: 340,
        span: 6,
        x: { min: 0, max: 4, ticks: [0.5, 1.5, 2.5, 3.5], format: (v) => SHORT[Math.floor(v)] },
        y: { min: -0.5, max: 1.5, label: "Part of the money", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          p.bars([0.2, 1.2, 2.2, 3.2], 0.6, at(t).w, ink.theory, { alpha: 0.85 });
          MARKET.forEach((v, i) => p.line([i + 0.08, i + 0.92], [v, v], { color: ink.ink, width: 3 }));
        },
        over: (p, t) => at(t).w.forEach((v, i) => p.note(pct(v, 0), i + 0.5, v < 0 ? v : Math.max(v, MARKET[i]), { dy: v < 0 ? 15 : -8, align: "center" })),
      }),
    ];
  },
  readouts: ({ p, q }, { typed }, t) => {
    const now = oneView(p, q, t);
    const money = (typed ? holdings(FAIR.map((v, i) => (i === 2 ? v + t * now.gap : v))) : now.w).reduce((s, v) => s + v, 0);
    return [
      { label: "Opinion against the market", value: `${num(now.gap, 1)} points`, ink: "drift" },
      { label: "New average for shares", value: `${num(typed ? FAIR[0] : now.excess[0], 1)}%` },
      { label: "Money in the four funds", value: pct(money, 0), ink: "theory" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Averages now" },
    { mark: "bar", ink: "theory", label: "Holdings now" },
    { mark: "line", ink: "ink", label: "The market" },
  ],
});

const MANY = 400;
const SHOWN = 40;
const TOP = 1.2;
const worth = (d: Draw, c: number) => (100 * (c * d.gain - (c * c * d.cost) / 2)) / GAMMA;
/** Holding only a part of the computed mix. */
const amount = scene<{ funds: number; years: number; seed: number }, Draw[]>({
  title: "How much of the best mix to hold",
  description:
    "On the left, the part of the computed mix that you hold runs across, and what it is worth for the investor upwards, in percent a year above cash. Thin curves show forty made-up histories. A thick curve is the average of all of them. It rises at first, reaches its top at 29 percent, falls through zero at 58 percent and is at minus 3 at 100 percent. A dashed curve shows what the formula itself promises. It climbs to plus 7. On the right, bars count how the four hundred histories are spread for the part held now. With a small part nearly all of them lie close to zero, and with the full mix they reach far to both sides.",
  initial: { funds: 4, years: 10, seed: 6 },
  seconds: 7,
  controls: [
    { slider: "years", label: "Years of data", min: 5, max: 100, step: 5, text: (v) => int(v) },
    { slider: "funds", label: "Number of funds", min: 2, max: 12, step: 1, text: (v) => int(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.289 / TOP,
      guess: {
        question: "The averages of four funds were measured over ten years. The formula tells an investor how much to hold. If the averages were exact, 100% of that would be best. They are not. Which part of it is best on average?",
        min: 0,
        max: 100,
        start: 100,
        truth: 29,
        format: (v) => `${num(v, 0)}%`,
        why: "The formula believes in everything it has seen, and in ten years more than two thirds of what it has seen is luck.",
      },
      caption: "The thick curve is the average over all histories. Its top is at **29%** of what the formula says. There, the investor is as well off as with a sure 0.6% a year above cash.",
    },
    { from: 0.289 / TOP, to: 1 / TOP, caption: "All of it. The formula promises a worth of 7.0% a year above cash. The average truth is **−3.0%**. An investor who trusts it fully would be better off with cash alone." },
    {
      from: 0,
      to: 0.62 / TOP,
      params: { years: 40 },
      predict: { question: "Forty years of data in place of ten. Which part is best now?", options: ["About 60%", "Exactly 100%", "Still 29%"], answer: 0, reveal: "The errors have a quarter of their former variance. The best part goes from 29% to 62%. It would be 100% only with endless data." },
      caption: "The top moves to the right, and it is higher. Even after forty years, more than a third of the formula's answer is better left out.",
    },
  ],
  time: { name: "Part of the mix held", text: (t) => pct(t * TOP, 0) },
  world: ({ funds, years, seed }) => histories(MANY, funds, years, S, seed),
  panels: (draws, { funds, years }) => [
    chart({
      id: "worth",
      label: "Worth of the mix for each part of it that is held",
      height: 340,
      span: 7,
      x: { min: 0, max: TOP, label: "Part of the computed mix that is held", format: (v) => pct(v, 0) },
      y: { min: -12, max: 10, label: "Worth above cash a year", format: (v) => `${num(v, 0)}%` },
      draw: (p, t, ink) => {
        const c = range(0, TOP, 80);
        const count = Math.max(1, Math.round(80 * t) + 1);
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        for (const d of draws.slice(0, SHOWN)) p.line(c, c.map((x) => worth(d, x)), { color: ink.random, width: 1, alpha: 0.35, count });
        p.line(c, c.map((x) => (100 * (x - (x * x) / 2) * (RATIO2 + funds / years)) / GAMMA), { color: ink.drift, width: 2, dash: [6, 4], count });
        p.line(c, c.map((x) => averageWorth(x, RATIO2, funds, years)), { color: ink.theory, width: 3.5, count });
      },
      over: (p, t, ink) => {
        const best = bestScale(RATIO2, funds, years);
        p.dot(t * TOP, averageWorth(t * TOP, RATIO2, funds, years), ink.theory, 6);
        if (t * TOP >= best - 0.005) p.note("best", best, averageWorth(best, RATIO2, funds, years), { dy: -12, align: "center", color: ink.theory });
      },
    }),
    chart({
      id: "spread",
      label: "How the 400 histories are spread for the part held now",
      height: 340,
      span: 5,
      x: { min: -12, max: 6, label: "Worth above cash a year", format: (v) => `${num(v, 0)}%` },
      y: { min: 0, max: 1, label: "Share of the histories", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const left = Array.from(range(-12, 5, 17));
        const share = left.map(() => 0);
        for (const d of draws) share[Math.max(0, Math.min(17, Math.floor(worth(d, t * TOP) + 12)))] += 1 / MANY;
        p.bars(left, 1, share, ink.random, { alpha: 0.8 });
        p.rule("x", 0, { color: ink.ink3 });
      },
    }),
  ],
  readouts: (draws, { funds, years }, t) => [
    { label: "Average worth", value: `${num(mean(draws.map((d) => worth(d, t * TOP))), 1)}%`, theory: `${num(averageWorth(t * TOP, RATIO2, funds, years), 1)}%`, ink: "random" },
    { label: "Best part", value: pct(bestScale(RATIO2, funds, years), 0), ink: "theory" },
    { label: "Histories worse than cash", value: pct(draws.filter((d) => worth(d, t * TOP) < 0).length / MANY, 0) },
  ],
  legend: [
    { mark: "line", ink: "random", label: "Single histories" },
    { mark: "line", ink: "theory", label: "Average, exact" },
    { mark: "dash", ink: "drift", label: "What the formula promises" },
  ],
});

export const scenes = { "promise-and-truth": promise, "one-opinion-moves-all": opinion, "how-much-to-believe": amount };
