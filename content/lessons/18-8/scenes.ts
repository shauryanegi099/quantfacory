import { chart, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { above, best, bestAtSea, estimated, GAMMA, guesses, keep, life, MU, QUARTERS, season, VOL, VOYAGES } from "./maths";

/** The rest of the game, for every share in the next season: the curves stack up and their tops line up. */
const voyage = scene<{ gamma: number }, { top: number; one: number }>({
  title: "Ten seasons to go",
  description:
    "On the left, curves show how much ten, nine, down to one remaining seasons are worth to a spice merchant, for every share of the goods that goes by sea in the next season. The curve for the last season appears first, and the others stack up above it. They all have the same shape, and their tops stand exactly above each other. On the right, the best share for each number of seasons left: a flat row of dots.",
  initial: { gamma: 2 },
  seconds: 11,
  controls: [{ slider: "gamma", label: "Relative risk aversion of the merchant", min: 1.5, max: 8, step: 0.5, text: (v) => num(v, 1) }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A spice merchant has ten seasons left and sends 67% of the goods by sea, the best share with ten seasons to go. How much goes by sea in the very last season, when a loss can no longer be made good?",
        min: 0,
        max: 100,
        step: 1,
        start: 25,
        truth: 67,
        format: (v) => `${num(v, 0)}%`,
        why: "A season multiplies the goods by a factor. More seasons multiply again. That makes the whole future larger, by the same factor for every choice, and the best choice stays where it is.",
      },
      caption: "The lowest curve is the last season, the next one the last two, and so on. **All tops stand above the same share.** The time that is left makes the game worth more, and it does not change how to play.",
    },
    {
      from: 0,
      to: 0.32,
      caption: "Slowly, the first three curves. On this logarithmic scale each one is the curve below, moved up by the same distance everywhere. A shift upwards does not move a top to the side.",
    },
    {
      from: 0,
      to: 1,
      params: { gamma: 5 },
      predict: {
        question: "Now a more careful merchant, with a risk aversion of 5. What does the best plan look like?",
        options: ["Bold at first, then less every season", "A smaller share, the same in every season", "Careful at first, then bolder"],
        answer: 1,
        reveal: "The taste sets the height of the row, 24% here. It is still a flat row.",
      },
      caption: "Less at sea, and less gained: ten seasons are now worth about 149 coins for each 100 instead of 287. The *plan* is as simple as before: one number.",
    },
  ],
  time: { name: "Seasons left", text: (t) => (t === 0 ? "none" : int(Math.max(1, Math.min(VOYAGES, Math.ceil(t * VOYAGES - 1e-9))))) },
  world: ({ gamma }) => ({ top: bestAtSea(gamma), one: season(bestAtSea(gamma), gamma) }),
  panels: ({ top, one }, { gamma }) => {
    const xs = range(0, 1.5, 90);
    const curve = xs.map((x) => season(x, gamma));
    return [
      chart({
        id: "worth",
        label: "What the remaining seasons are worth, for every share at sea in the next one",
        height: 350,
        span: 7,
        x: { min: 0, max: 150, ticks: [0, 50, 100, 150], format: (v) => `${v}%`, label: "Share of the goods at sea next season" },
        y: { min: 80, max: 340, log: true, ticks: [100, 150, 200, 300], format: int, label: "As good as sure coins, for 100 now" },
        margin: { left: 46 },
        draw: (p, t, ink) => {
          p.rule("y", 100, { color: ink.ink3, width: 1 });
          p.note("no season left: 100", 148, 97, { align: "right", dy: 12, color: ink.ink2 });
          for (let n = 1; n <= VOYAGES; n++) {
            const seen = phase(t * VOYAGES, n - 1, n - 0.35);
            if (seen <= 0) continue;
            const lift = one ** (n - 2 + seen);
            const heights = curve.map((v) => 100 * v * (n === 1 ? 1 : lift));
            const last = t * VOYAGES <= n;
            p.line(xs.map((x) => 100 * x), heights, { color: ink.theory, width: last ? 3 : 1.75, alpha: (last ? 1 : 0.55) * Math.min(1, 2 * seen) });
            p.dot(100 * top, 100 * one * (n === 1 ? 1 : lift), ink.theory, last ? 5.5 : 3.5);
          }
        },
      }),
      chart({
        id: "plan",
        label: "Best share for each number of seasons left",
        height: 350,
        span: 5,
        x: { min: 0.4, max: VOYAGES + 0.6, ticks: [1, 4, 7, 10], format: int, label: "Seasons left" },
        y: { min: 0, max: 100, format: (v) => `${v}%`, label: "Best share at sea" },
        margin: { left: 46 },
        draw: (p, t, ink) => {
          for (let n = 1; n <= VOYAGES; n++) {
            const seen = phase(t * VOYAGES, n - 0.5, n - 0.1);
            if (seen > 0) p.bars([n - 0.34], 0.68, [100 * top * seen], ink.theory, { alpha: 0.85 });
          }
        },
      }),
    ];
  },
  readouts: ({ top, one }, _, t) => {
    const n = Math.min(VOYAGES, Math.ceil(t * VOYAGES - 1e-9));
    return [
      { label: "Best share at sea", value: n > 0 ? pct(top, 0) : "?", ink: "theory" },
      { label: "100 coins are as good as sure", value: int(100 * one ** Math.max(0, n)), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Worth of the remaining seasons (exact)" },
    { mark: "dot", ink: "theory", label: "Top: the best share" },
  ],
});

/** Holding a constant share is not doing nothing. */
const steer = scene<{ share: number; seed: number }, ReturnType<typeof life>>({
  title: "One half means trading all the time",
  description:
    "On the left, the price of a fund over twenty years on a logarithmic scale. A dot on the line marks each quarter: blue where an investor must buy to come back to the wanted share, grey where the investor must sell. With a share of one half the blue dots follow falls and the grey ones follow rises. On the right, every quarter is a dot with the fund's move across and the trade upwards. The dots lie on a straight line that slopes down. For a share above 100% the line slopes up.",
  initial: { share: 0.5, seed: 12 },
  seconds: 13,
  controls: [{ slider: "share", label: "Share of wealth in the fund", min: 0, max: 1.5, step: 0.05, text: (v) => pct(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You hold 50 coins in a fund and 50 in cash, and one half is your best share. The fund falls by 30%. For how many coins do you buy the fund now?",
        min: -20,
        max: 40,
        step: 0.5,
        start: 15,
        truth: 7.5,
        format: (v) => num(v, 1),
        why: "Now you have 35 in the fund and 50 in cash, 85 together. One half of 85 is 42.5, so you buy for 7.5. Half of the loss is replaced, because you have become poorer.",
      },
      caption: "Blue dots are quarters in which the investor buys, grey ones in which the investor sells. **A constant share means buying after falls and selling after rises.** On the right all trades lie on one line.",
    },
    {
      from: 0,
      to: 1,
      params: { share: 1.25 },
      predict: {
        question: "Another investor wants 125% in the fund and borrows the rest. The fund falls. What must this investor do?",
        options: ["Buy, as before", "Nothing", "Sell"],
        answer: 2,
        reveal: "The debt stays as it is, so after a fall the fund is more than 125% of what is left. After a fall of 30% it is 140%.",
      },
      caption: "Same prices, opposite trades. Whoever borrows to hold more must **sell into falls and buy into rises**.",
    },
    {
      from: 0,
      to: 1,
      params: { share: 1 },
      caption: "At exactly 100% there is nothing to do. The trade is $-x(1-x)$ times the move. It is zero at both ends, 0% and 100%, and between them it is largest for one half.",
    },
  ],
  time: { name: "Years", text: (t) => `year ${num(20 * t, 1)}` },
  world: ({ share, seed }) => life(share, seed),
  panels: ({ price, move, trade, wealth }, { share }) => {
    const years = range(0, 20, QUARTERS);
    const ink3 = (v: number) => v < -1e-12;
    return [
      chart({
        id: "price",
        label: "Price of the fund, with the investor's trades",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: 20, label: "Years" },
        y: { min: 40, max: 1000, log: true, ticks: [50, 100, 200, 400, 800], format: int, label: "Price and wealth, start = 100, log scale" },
        margin: { left: 46 },
        draw: (p, t, ink) => {
          const count = Math.floor(t * QUARTERS + 1e-9) + 1;
          p.rule("y", 100, { color: ink.ink3, width: 1 });
          p.line(years, wealth, { color: ink.theory, width: 2, count });
          p.line(years, price, { color: ink.random, width: 2, count });
          for (let i = 1; i < count; i++) if (Math.abs(trade[i]) > 1e-9) p.dot(years[i], price[i], ink3(trade[i]) ? ink.ink3 : ink.drift, 1.5 + Math.min(4, 90 * Math.abs(trade[i])));
        },
      }),
      chart({
        id: "trades",
        label: "Trade needed against the move of the fund",
        height: 340,
        span: 5,
        x: { min: -30, max: 40, ticks: [-20, 0, 20, 40], format: (v) => `${num(v, 0)}%`, label: "The fund's move in the quarter, above cash" },
        y: { min: -12, max: 12, ticks: [-10, -5, 0, 5, 10], format: (v) => `${num(v, 0)}%`, label: "Bought, % of old wealth" },
        margin: { left: 46 },
        draw: (p, t, ink) => {
          const count = Math.floor(t * QUARTERS + 1e-9) + 1;
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          if (count > 1) p.curve((m) => -share * (1 - share) * m, { color: ink.theory, width: 1.75 });
          for (let i = 1; i < count; i++) {
            const bought = -share * (1 - share) * move[i];
            p.dot(100 * move[i], 100 * bought, ink3(bought) ? ink.ink3 : ink.drift, 4);
          }
        },
      }),
    ];
  },
  readouts: ({ price, drifted, trade, wealth }, { share }, t) => {
    const i = Math.floor(t * QUARTERS + 1e-9);
    const traded = trade.subarray(1, i + 1).reduce((s, v) => s + Math.abs(v), 0);
    return [
      { label: "Fund", value: int(price[i]), ink: "random" },
      { label: "Wealth", value: int(wealth[i]), ink: "theory" },
      { label: "Traded so far, in parts of wealth", value: pct(traded, 0), ink: "drift" },
      { label: "Share if you never trade", value: pct(share === 0 ? 0 : drifted[i], 0) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Fund" },
    { mark: "line", ink: "theory", label: "Wealth (right: the trade by formula)" },
    { mark: "dot", ink: "drift", label: "The investor buys" },
    { mark: "dot", ink: "ink3", label: "The investor sells" },
  ],
});

/** The perfect rule, with an average that nobody knows. */
const unknown = scene<{ years: number; part: boolean; seed: number }, { shares: Float64Array; worth: Float64Array; mean: Float64Array; k: number }>({
  title: "The best share, from a short history",
  description:
    "On the left, an arch shows what each share of a fund is worth to an investor, in percent a year above cash. Its top is at 50%, and it crosses zero at 0% and 100%. One after another, dots fall on the arch: each is an investor who computed the best share from 25 other years of the same fund. They spread from far below zero to far above 100%. On the right, a curve shows the worth on average against the years of history. It crosses zero at 16 years.",
  initial: { years: 25, part: false, seed: 5 },
  seconds: 10,
  controls: [
    { slider: "years", label: "Years of history", min: 8, max: 100, step: 1, text: (v) => int(v) },
    { toggle: "part", label: "Hold only the best part of the estimate" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A fund earns 5% a year above cash with 20% volatility. With the best share of 50% it is worth 1.25% a year above cash to you. But you only have 25 years of its returns to compute that share from. What is it worth on average then, in percent a year?",
        min: -1,
        max: 1.5,
        step: 0.05,
        start: 1.1,
        truth: 0.45,
        format: (v) => `${num(v, 2)}%`,
        why: "The estimated average has a standard error of 4 points, so the share is 50% give or take 40%. Every miss costs, on either side.",
      },
      caption: "Every dot is an investor with the right formula and other 25 years. **The arch is the same for all, and most of them do not stand near its top.** Nearly two thirds of the gain are lost.",
    },
    {
      from: 0,
      to: 1,
      params: { years: 10 },
      predict: {
        question: "Ten years of history. What is the computed share worth on average?",
        options: ["About 0.2% a year", "Less than cash", "The same, the formula is exact"],
        answer: 1,
        reveal: "It is worth −0.75% a year. Below 16 years the errors cost more than the fund brings.",
      },
      caption: "With ten years many dots lie far down on the sides. Holding nothing at all would be better than holding what the formula says.",
    },
    {
      from: 0,
      to: 1,
      params: { years: 25, part: true },
      caption: "Back to 25 years. Now everybody holds only 61% of the computed share. The dots move towards zero and up the arch, and the average rises from 0.45% to 0.76%. This is the repair of lesson 18.5.",
    },
  ],
  time: { name: "Investors", text: (t) => `${int(Math.floor(400 * t * t + 1e-9))} investors` },
  world: ({ years, part, seed }) => {
    const k = part ? keep(years) : 1;
    const shares = guesses(years, k, seed);
    const worth = shares.map((x) => 100 * above(x));
    let sum = 0;
    const mean = worth.map((v, i) => (sum += v) / (i + 1));
    return { shares, worth, mean, k };
  },
  panels: ({ shares, worth, mean }, { years, part }) => [
    chart({
      id: "arch",
      label: "What each investor's share is worth",
      height: 340,
      span: 7,
      x: { min: -100, max: 200, ticks: [-100, -50, 0, 50, 100, 150, 200], format: (v) => `${num(v, 0)}%`, label: "Share in the fund" },
      y: { min: -8, max: 2.5, ticks: [-8, -6, -4, -2, 0, 2], format: (v) => `${num(v, 0)}%`, label: "Worth, % a year above cash" },
      margin: { left: 44 },
      draw: (p, t, ink) => {
        p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
        p.curve((x) => 100 * above(x / 100), { color: ink.theory, width: 2.5, points: 200 });
        const n = Math.floor(400 * t * t + 1e-9);
        for (let i = 0; i < n; i++) if (worth[i] > -8 && Math.abs(shares[i] - 0.5) < 1.5) p.dot(100 * shares[i], worth[i], ink.random, i === n - 1 && t < 1 ? 5.5 : 3);
        if (n > 0) p.line([-100, 200], [mean[n - 1], mean[n - 1]], { color: ink.drift, width: 2, dash: [7, 4] });
      },
    }),
    chart({
      id: "years",
      label: "Average worth against the years of history",
      height: 340,
      span: 5,
      x: { min: 8, max: 100, log: true, ticks: [10, 16, 25, 50, 100], format: int, label: "Years of history, log scale" },
      y: { min: -1.5, max: 1.5, ticks: [-1, 0, 1], format: (v) => `${num(v, 0)}%`, label: "Average worth, % a year above cash" },
      margin: { left: 44 },
      draw: (p, t, ink) => {
        p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
        const seen = phase(t, 0.6, 0.95);
        if (seen > 0) {
          p.rule("y", 100 * above(0.5), { color: ink.ink3, width: 1.25, alpha: seen });
          p.curve((T) => 100 * estimated(T, part ? keep(T) : 1), { color: ink.theory, width: 2.5, alpha: seen });
        }
        const n = Math.floor(400 * t * t + 1e-9);
        if (n > 0) p.dot(years, Math.max(-1.5, Math.min(1.5, mean[n - 1])), ink.drift, 6);
      },
    }),
  ],
  readouts: ({ shares, mean, k }, { years }, t) => {
    const n = Math.floor(400 * t * t + 1e-9);
    const off = shares.subarray(0, n).filter((x) => x < 0 || x > 1).length;
    return [
      { label: "Worth on average", value: n ? `${num(mean[n - 1], 2)}%` : "?", theory: n ? `${num(100 * estimated(years, k), 2)}%` : undefined, ink: "drift" },
      { label: "Worse off than with cash", value: n ? pct(off / n, 0) : "?", ink: "random" },
      { label: "With the true average", value: `${num(100 * above(best(GAMMA, MU, VOL)), 2)}%`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Exact worth" },
    { mark: "dot", ink: "random", label: "One investor with a history of their own" },
    { mark: "dash", ink: "drift", label: "Average of the investors so far" },
  ],
});

export const scenes = { "ten-seasons-to-go": voyage, "one-half-means-trading": steer, "share-from-a-short-history": unknown };
