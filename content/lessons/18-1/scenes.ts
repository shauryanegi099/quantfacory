import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { bestShare, CONCERT, crashBet, evenBet, power, quickPrice, surePrice, sureWealth, worth, type Bet } from "./maths";

const thousand = (v: number) => (v === 0 ? "0" : `${int(v / 1000)}k`);
const between = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

/** The concert on a bent curve: average of the two ends, then back to the sure amount. */
const sure = scene<{ savings: string; swing: number; gamma: number }, { u: (x: number) => number; low: number; high: number; price: number }>({
  title: "A price for the rain",
  description:
    "A bent curve gives the utility of what a concert brings, from 0 to 120,000. Two points on it mark rain, with 10,000, and dry weather, with 110,000. A straight line joins them, and its middle lies above 60,000. From there a horizontal line goes to the left until it meets the curve, at 46,603. That is the sure price. A second chart shows how this price falls when the swing between rain and dry weather grows.",
  initial: { savings: "40000", swing: 50000, gamma: 1 },
  seconds: 7,
  controls: [
    {
      choice: "savings",
      label: "Savings of the seller",
      options: [
        { value: "40000", label: "40,000" },
        { value: "200000", label: "200,000" },
        { value: "10000000", label: "10 million" },
      ],
    },
    { slider: "swing", label: "Rain or dry changes the result by", min: 5000, max: 60000, step: 5000, text: (v) => `± ${int(v)}` },
    { slider: "gamma", label: "Relative risk aversion", min: 0, max: 6, step: 0.5, text: (v) => num(v, 1) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You organise an open-air concert. In the rain it brings 10,000, in dry weather 110,000, so 60,000 on average. Both are equally likely. You own 40,000 besides, and your utility is the logarithm of your wealth. From which price on should you sell?",
        min: 10000,
        max: 110000,
        step: 100,
        start: 60000,
        truth: 46600,
        format: (v) => int(v),
        why: "Your wealth will be 50,000 or 150,000. For the logarithm the sure wealth that is as good is $\\sqrt{50{,}000 \\times 150{,}000} = 86{,}603$. Take away your 40,000.",
      },
      caption: "The middle of the straight line is the average utility of the gamble. Go left until you meet the curve: a **sure 46,603** gives the same utility. The gap to 60,000 is what the rain costs you.",
    },
    {
      from: 0,
      to: 1,
      params: { savings: "10000000" },
      predict: { question: "The buyer has 10 million and the same kind of curve. What is the concert worth to this buyer?", options: ["Also about 46,600", "Nearly 60,000", "More than 60,000"], answer: 1, reveal: "For someone this rich the two results are nearly the same wealth. On such a short stretch the curve is almost straight." },
      caption: "59,876 for the buyer, 46,603 for you. Any price in between makes **both better off**, and nobody was wrong about the weather. This gap is one reason why insurance exists.",
    },
    { from: 0, to: 1, params: { gamma: 4 }, caption: "A seller with a stronger bend. The curve is steep where wealth is small, so the rainy evening counts a lot. Now a sure 22,000 is already as good as the gamble." },
  ],
  time: { name: "Construction", text: (t) => (t < 0.35 ? "two outcomes" : t < 0.65 ? "their average" : "the sure price") },
  world: ({ savings, swing, gamma }) => {
    const s = Number(savings);
    const low = CONCERT - swing;
    const high = CONCERT + swing;
    // any positive multiple and any shift of a utility says the same: here rain is 0 and dry weather 1
    const scale = s + CONCERT;
    const raw = (x: number) => power((s + x) / scale, gamma);
    const u = (x: number) => (raw(x) - raw(low)) / (raw(high) - raw(low));
    return { u, low, high, price: surePrice(s, swing, gamma) };
  },
  panels: ({ u, low, high, price }, { savings, swing, gamma }) => [
    chart({
      id: "curve",
      label: "Utility of what the concert brings",
      height: 340,
      span: 7,
      x: { min: 0, max: 125000, format: thousand, label: "What the concert brings" },
      y: { min: -0.25, max: 1.2, ticks: [0, 0.5, 1], format: (v) => (v === 0 ? "rain" : v === 1 ? "dry" : "half"), label: "Utility" },
      draw: (p, t, ink) => {
        p.curve(u, { color: ink.drift, width: 2.75, from: 500, to: 124000 });
        p.dot(low, 0, ink.random, 6);
        p.dot(high, 1, ink.random, 6);
        const line = between(t, 0.1, 0.4);
        p.line([low, low + line * (high - low)], [0, line], { color: ink.random, width: 2 });
        if (t > 0.35) {
          p.dot(CONCERT, 0.5, ink.random, 6);
          p.line([CONCERT, CONCERT], [-0.25, 0.5], { color: ink.random, width: 1.5, dash: [4, 4] });
        }
        const back = between(t, 0.5, 0.8);
        if (back > 0) p.line([CONCERT, CONCERT + back * (price - CONCERT)], [0.5, 0.5], { color: ink.theory, width: 2.5 });
        if (t > 0.8) {
          p.dot(price, 0.5, ink.theory, 6);
          p.line([price, price], [0.5, 0.5 - 0.75 * between(t, 0.8, 1)], { color: ink.theory, width: 2, dash: [6, 4] });
        }
      },
    }),
    chart({
      id: "price",
      label: "Sure price for every size of the swing, exact and with half the variance",
      height: 340,
      span: 5,
      x: { min: 0, max: 60000, ticks: [0, 20000, 40000, 60000], format: thousand, label: "Swing between rain and dry, ±" },
      y: { min: 0, max: 70000, format: thousand, label: "Sure price" },
      draw: (p, t, ink) => {
        const xs = range(0, 59000, 60);
        p.rule("y", CONCERT, { color: ink.random, width: 1.5 });
        p.line(xs, xs.map((d) => quickPrice(Number(savings), d, gamma)), { color: ink.ink2, width: 1.75, dash: [3, 4] });
        p.line(xs, xs.map((d) => surePrice(Number(savings), d, gamma)), { color: ink.theory, width: 2.75 });
        if (t > 0.8) p.dot(Math.min(swing, 59000), price, ink.theory, 6);
      },
    }),
  ],
  readouts: ({ price }, { savings, swing, gamma }, t) => [
    { label: "Average", value: int(CONCERT), ink: "random" },
    { label: "Sure price", value: t < 0.8 ? "not yet" : int(price), ink: "theory" },
    { label: "With half the variance", value: t < 0.8 ? "not yet" : int(quickPrice(Number(savings), swing, gamma)) },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Utility" },
    { mark: "line", ink: "random", label: "The gamble and its average" },
    { mark: "line", ink: "theory", label: "Sure price, exact" },
    { mark: "dash", ink: "ink", label: "Average minus half the variance" },
  ],
});

type Kind = "even" | "crash" | "bell";
const discount = (kind: Kind, sd: number, g: number) => (kind === "bell" ? 0.5 * g * sd * sd : 1 - sureWealth(kind === "even" ? evenBet(sd) : crashBet(sd), g));

/** Two bets with the same average and the same variance. */
const variance = scene<{ kind: string; gamma: number }, { exact: Float64Array; quick: Float64Array; sds: Float64Array }>({
  title: "Same variance, other price",
  description:
    "A bet on a wealth of 100 grows riskier from left to right in time. A first chart shows its possible outcomes as bars, with a mark for the average and one for the sure wealth that is as good. A second chart shows the gap between the two marks as a curve over the standard deviation, against the quick rule of half the variance. For an even bet the two curves stay close. For a bet with a rare crash and the same standard deviation, the true curve leaves the rule and climbs to 35% at a standard deviation of 25%. For exponential utility and normal wealth the two curves are one.",
  initial: { kind: "even", gamma: 3 },
  seconds: 9,
  controls: [
    {
      choice: "kind",
      label: "The bet",
      options: [
        { value: "even", label: "a fair coin, up or down by the same" },
        { value: "crash", label: "a crash with probability 10%" },
        { value: "bell", label: "a bell curve, exponential utility" },
      ],
    },
    { slider: "gamma", label: "Relative risk aversion", min: 0.5, max: 6, step: 0.5, text: (v) => num(v, 1) },
  ],
  steps: [
    {
      from: 0,
      to: 0.8333,
      params: { kind: "crash" },
      guess: {
        question: "Two bets on your whole wealth of 100 have the average 100 and a standard deviation of 25. A coin with 75 or 125 is as good as a sure 91 for you, with a risk aversion of 3. The other gives 108.3 with 90% and 25 with 10%. What is it worth to you?",
        min: 40,
        max: 100,
        start: 91,
        truth: 65,
        format: (v) => int(v),
        why: "The sure wealth is $100\\,(0.1 \\times 0.25^{-2} + 0.9 \\times 1.083^{-2})^{-1/2} = 65$. A loss of three quarters of your wealth costs far more than its share in the variance.",
      },
      caption: "The risk grows from 0 to 25. For small risks the crash costs what the rule says. Then the true curve climbs away: **the variance does not know which side the risk is on**.",
    },
    { from: 0, to: 0.8333, params: { kind: "even" }, caption: "The coin with the same standard deviation. Here half the variance gives 9.4% and the truth is 9.0%. The rule is good, because both sides are equal and no outcome comes near zero." },
    {
      from: 0,
      to: 1,
      params: { kind: "bell" },
      predict: { question: "Now wealth has a bell curve and the utility is exponential. How far is the rule off when the standard deviation is 30?", options: ["It is exact", "By about a tenth", "By about a half"], answer: 0, reveal: "For this pair the average utility can be computed, and half the variance is the whole answer." },
      caption: "The two curves lie on each other at every size of the risk. This case is the reason why so many formulas in finance are written with **average minus half the variance**.",
    },
  ],
  time: { name: "Standard deviation", text: (t) => num(30 * t, 1) },
  world: ({ kind, gamma }) => {
    const sds = range(0, 0.3, 120);
    return { sds, exact: sds.map((s) => discount(kind as Kind, s, gamma)), quick: sds.map((s) => 0.5 * gamma * s * s) };
  },
  panels: ({ sds, exact, quick }, { kind, gamma }) => [
    chart({
      id: "outcomes",
      label: "Possible wealth, with the average and the sure wealth that is as good",
      height: 320,
      span: 6,
      x: { min: 0, max: 200, label: "Wealth" },
      y: { min: 0, max: 1.08, label: kind === "bell" ? "Density, scaled" : "Probability", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const sd = Math.max(0.004, 0.3 * t);
        if (kind === "bell") {
          const top = Math.min(1, 0.05 / sd);
          p.curve((x) => (top * normPdf((x / 100 - 1) / sd)) / normPdf(0), { color: ink.random, width: 2.5, points: 400 });
        } else {
          const bet: Bet = kind === "even" ? evenBet(sd) : crashBet(sd);
          for (const b of bet) p.bars([100 * b.wealth - 2], 4, [b.chance], ink.random, { gap: 0, alpha: 0.85 });
        }
        const c = 100 * (1 - discount(kind as Kind, sd, gamma));
        p.line([100, 100], [0, 1.02], { color: ink.drift, width: 2 });
        if (c > 0) p.line([c, c], [0, 1.02], { color: ink.theory, width: 2.5 });
      },
    }),
    chart({
      id: "discount",
      label: "Risk discount, exact and with half the variance",
      height: 320,
      span: 6,
      scrub: true,
      x: { min: 0, max: 30, label: "Standard deviation, % of wealth" },
      y: { min: 0, max: 60, label: "Risk discount, % of wealth", format: (v) => num(v, 0) },
      draw: (p, t, ink) => {
        const xs = sds.map((s) => 100 * s);
        const n = Math.round(t * 120) + 1;
        p.line(xs, quick.map((v) => 100 * v), { color: ink.ink2, width: 1.75, dash: [3, 4] });
        p.line(xs, exact.map((v) => 100 * v), { color: ink.theory, width: 2.75, count: n });
        p.dot(xs[n - 1], 100 * exact[n - 1], ink.theory, 5);
      },
    }),
  ],
  readouts: ({ exact, quick }, _, t) => {
    const n = Math.round(t * 120);
    return [
      { label: "Average", value: "100", ink: "drift" },
      { label: "As good as a sure", value: num(100 * (1 - exact[n]), 1), ink: "theory" },
      { label: "Rule: half the variance", value: num(100 * (1 - quick[n]), 1) },
    ];
  },
  legend: [
    { mark: "band", ink: "random", label: "Outcomes" },
    { mark: "line", ink: "drift", label: "Average" },
    { mark: "line", ink: "theory", label: "As good as a sure amount, exact" },
    { mark: "dash", ink: "ink", label: "Half the variance" },
  ],
});

/** The value of holding a share x of wealth in a risky fund. */
const hold = scene<{ mu: number; vol: number; gamma: number }, { best: number }>({
  title: "How much to hold",
  description:
    "A curve shows what a risky fund is worth to an investor, in percent a year above cash, for every share of wealth held in it. It rises, reaches its top at a share of 89%, falls back to zero at twice that share, and goes negative after it. A second chart shows the bell curve of the yearly result for the share at the moment, with a mark for its average and one for the sure result that is as good. The average keeps moving to the right, while the second mark turns round.",
  initial: { mu: 0.06, vol: 0.15, gamma: 3 },
  seconds: 9,
  controls: [
    { slider: "mu", label: "Average return above cash", min: 0.02, max: 0.1, step: 0.01, text: (v) => pct(v, 0) },
    { slider: "vol", label: "Volatility", min: 0.1, max: 0.3, step: 0.01, text: (v) => pct(v, 0) },
    { slider: "gamma", label: "Relative risk aversion", min: 1, max: 8, step: 0.5, text: (v) => num(v, 1) },
  ],
  steps: [
    {
      from: 0,
      to: 0.7111,
      guess: {
        question: "A fund earns 6% a year above cash with 15% volatility. With a risk aversion of 3 the best share is 89% of the wealth, as good as a sure 2.7% above cash. Now an investor borrows and holds twice as much. As good as which sure result is that?",
        min: -3,
        max: 8,
        step: 0.1,
        start: 5.4,
        truth: 0,
        format: (v) => `${num(v, 1)}%`,
        why: "Twice the share doubles the average, from 5.3% to 10.7%. But it makes the variance four times as large, and half of 3 times the variance is then also 10.7%.",
      },
      caption: "Follow the point over the top and down again. At twice the best share **all of the extra average is eaten by the risk**, and cash would be as good.",
    },
    {
      from: 0,
      to: 0.2,
      params: { vol: 0.3 },
      predict: { question: "The same fund with twice the volatility, 30%. What happens to the best share?", options: ["It halves", "It falls to a quarter", "It stays, the average is the same"], answer: 1, reveal: "The variance stands in the denominator, and it has grown by a factor of four." },
      caption: "The top has moved from 89% to 22% of the wealth, and it is much lower. **The best share falls with the square of the volatility.**",
    },
    { from: 0, to: 0.5, params: { mu: 0.04 }, caption: "Back to 15% volatility, but the average is 4% and not 6%. The best share is 59%. Nobody knows the average this well: the error bar of 25 years of data is about ±6% (lesson 3.1). The weak point is the input, not the formula." },
  ],
  time: { name: "Share held", text: (t) => pct(2.5 * t, 0) },
  world: ({ mu, vol, gamma }) => ({ best: bestShare(mu, vol, gamma) }),
  panels: ({ best }, { mu, vol, gamma }) => {
    const xs = range(0, 250, 100);
    const value = xs.map((x) => 100 * worth(x / 100, mu, vol, gamma));
    return [
      chart({
        id: "worth",
        label: "What the holding is worth, for every share",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: 250, label: "Share of wealth in the fund, %" },
        y: { min: -8, max: 8, label: "As good as a sure result of, % a year", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          p.line([0, 250], [0, 250 * mu], { color: ink.drift, width: 1.75 });
          p.line(xs, value, { color: ink.theory, width: 2.75 });
          if (best < 2.5) p.line([100 * best, 100 * best], [-8, 100 * worth(best, mu, vol, gamma)], { color: ink.theory, width: 1.5, dash: [6, 4] });
          p.dot(250 * t, 100 * worth(2.5 * t, mu, vol, gamma), ink.theory, 6);
        },
      }),
      chart({
        id: "year",
        label: "Result of one year with this share",
        height: 330,
        span: 6,
        x: { min: -80, max: 100, label: "Result of the year above cash, %" },
        y: { min: 0, max: 1.12, ticks: [], label: "How likely" },
        draw: (p, t, ink) => {
          const x = Math.max(0.03, 2.5 * t);
          const sd = 100 * x * vol;
          const top = Math.min(1, 6 / sd);
          const bell = (v: number) => (top * normPdf((v - 100 * x * mu) / sd)) / normPdf(0);
          const grid = range(-80, 100, 240);
          p.band(grid, new Float64Array(241), grid.map(bell), ink.random, 0.3);
          p.curve(bell, { color: ink.random, width: 2, points: 300 });
          p.line([100 * x * mu, 100 * x * mu], [0, 1.05], { color: ink.drift, width: 2 });
          p.line([100 * worth(x, mu, vol, gamma), 100 * worth(x, mu, vol, gamma)], [0, 1.05], { color: ink.theory, width: 2.5 });
        },
      }),
    ];
  },
  readouts: ({ best }, { mu, vol, gamma }, t) => [
    { label: "Average result", value: pct(2.5 * t * mu, 1), ink: "drift" },
    { label: "As good as a sure", value: pct(worth(2.5 * t, mu, vol, gamma), 1), ink: "theory" },
    { label: "Best share", value: pct(best, 0), ink: "theory" },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Average" },
    { mark: "line", ink: "theory", label: "As good as a sure result" },
    { mark: "band", ink: "random", label: "Results of one year" },
  ],
});

export const scenes = { "sure-price": sure, "same-variance": variance, "how-much-to-hold": hold };
