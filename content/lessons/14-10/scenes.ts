import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { asVol, cashGamma, DAYS, fairVariance, howMany, INDEX, JUMP_DAY, month, parts, quote, ROW, rowStrikes, strikesWithin } from "./maths";

/* ------------------------------------------------------------------ a row of lamps */
const [LOW, HIGH] = [40, 160];
const PRICES = range(LOW, HIGH, 240);

const lamps = scene<{ rule: string; gap: string; left: number }, { strikes: number[]; count: number[]; humps: Float64Array[]; spread: number }>({
  title: "One option lights one place",
  description:
    "On the left, bars show how many options are held at each strike from 50 to 150. On the right, a thin hump belongs to each option: the weight that it gives to a squared move of the share, for each share price. The options are added one after another from the lowest strike, and a thick line shows their sum. With numbers that fall with the square of the strike the sum becomes a flat line between the first and the last strike. With the same number at each strike it climbs from left to right. With strikes far apart the sum goes up and down.",
  initial: { rule: "square", gap: "10", left: 91 },
  seconds: 8,
  controls: [
    {
      choice: "rule",
      label: "How many options at strike K",
      options: [
        { value: "square", label: "(100 / K)²" },
        { value: "same", label: "the same at each strike" },
      ],
    },
    { choice: "gap", label: "Distance between strikes", options: ["5", "10", "20", "25"].map((value) => ({ value, label: value })) },
    { slider: "left", label: "Days until expiry", min: 14, max: 182, step: 7, text: (v) => `${v}` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You want a position that earns the same from a move of 1%, whether the share stands at 50, at 100 or at 150. You buy options at strikes from 50 to 150, and one of them has the strike 100. How many do you need at the strike 50?",
        min: 0,
        max: 10,
        step: 0.5,
        start: 1,
        truth: 4,
        format: (v) => num(v, v % 1 ? 1 : 0),
        why: "An option at 50 lights half as brightly as one at 100, and only half as wide a stretch. Half times half makes a quarter, so you need four.",
      },
      caption: "Each thin hump is the weight $S^2\\Gamma$ of one strike. They add up to the thick line. Between the first and the last strike **it is flat**: the share cannot walk out of the light.",
    },
    { from: 0, to: 1, params: { rule: "same" }, caption: "One option at each strike. The high strikes shine brighter and wider. The same move of 1% now earns four times as much at 120 as at 60, so the position is also a bet on where the share goes." },
    {
      from: 0,
      to: 1,
      params: { left: 14 },
      predict: {
        question: "Back to the right numbers, but only two weeks are left. What happens to the thick line?",
        options: ["It sinks everywhere, because options lose value", "It keeps its average height, and waves appear", "It rises everywhere, because gamma grows"],
        answer: 1,
        reveal: "Each hump gets narrower and higher. The light in total stays the same, but dark places open between the lamps.",
      },
      caption: "Where the humps still overlap, the line stays at the same height as three months before. At low strikes, 10 is a wide gap, and the light flickers. **With a strike at every price it would be flat until the last day.**",
    },
  ],
  time: { name: "Strikes added", text: (t, { strikes }) => `${Math.min(Math.ceil(t * strikes.length), strikes.length)} of ${strikes.length}` },
  world: ({ rule, gap, left }) => {
    const h = Number(gap);
    const strikes = rowStrikes(h);
    const spread = ROW.vol * Math.sqrt(left / 365);
    const count = strikes.map((K) => (howMany(K, rule) * h) / 10);
    return { strikes, count, spread, humps: strikes.map((K, i) => PRICES.map((S) => count[i] * cashGamma(S, K, spread))) };
  },
  panels: ({ strikes, count, humps }, { gap }) => {
    const share = (i: number, t: number) => Math.min(Math.max(t * strikes.length - i, 0), 1);
    const h = Number(gap);
    return [
      chart({
        id: "numbers",
        label: "How many options are held at each strike",
        height: 330,
        span: 5,
        x: { min: 40, max: 160, ticks: [50, 100, 150], label: "Strike" },
        y: { min: 0, max: Math.max(5, 1.1 * count[0]), label: "Options held" },
        margin: { left: 30 },
        draw: (p, t, ink) => {
          p.bars(strikes.map((K) => K - 0.4 * h), 0.8 * h, count.map((c, i) => c * share(i, t)), ink.drift, { alpha: 0.75 });
        },
      }),
      chart({
        id: "light",
        label: "Weight of a squared move, for each share price",
        height: 330,
        span: 7,
        x: { min: LOW, max: HIGH, ticks: [50, 75, 100, 125, 150], label: "Share price S" },
        y: { min: 0, max: 2250, ticks: [0, 500, 1000, 1500, 2000], label: "Weight S²Γ of the whole row", format: (v) => num(v, 0) },
        margin: { left: 46 },
        draw: (p, t, ink) => {
          const sum = new Float64Array(PRICES.length);
          humps.forEach((y, i) => {
            const f = share(i, t);
            if (!f) return;
            for (let j = 0; j < y.length; j++) sum[j] += f * y[j];
            p.line(PRICES, y.map((v) => v * f), { color: ink.drift, width: 1.25, alpha: 0.6 });
          });
          p.line(PRICES, sum, { color: ink.random, width: 3 });
        },
      }),
    ];
  },
  readouts: ({ strikes, count, spread }, _, t) => {
    const at = (S: number) => strikes.reduce((s, K, i) => s + Math.min(Math.max(t * strikes.length - i, 0), 1) * count[i] * cashGamma(S, K, spread), 0);
    return [60, 100, 120].map((S) => ({ label: `Weight at ${S}`, value: num(at(S), 0), ink: "random" as const }));
  },
  legend: [
    { mark: "line", ink: "drift", label: "The options of one strike" },
    { mark: "line", ink: "random", label: "The whole row" },
  ],
});

/* ------------------------------------------------------------------ squares against the hedge */
const QUIET = 0.04 / 12;
const dayOf = (t: number) => Math.min(Math.round(t * DAYS), DAYS);
const MOVES = [
  { value: "0", label: "no jump" },
  { value: "-0.2", label: "−20% on day 12" },
  { value: "-0.1", label: "−10% on day 12" },
  { value: "0.2", label: "+20% on day 12" },
];

const squares = scene<{ jump: string; seed: number }, ReturnType<typeof month>>({
  title: "The squares, and the hedge that pays them",
  description:
    "On the left, the price of a share over 21 trading days. On the right, two running totals, measured in quiet months. The first adds up the squares of the daily log moves, which a variance swap pays. The second is the result of the hedge: futures for a constant amount of money, less the logarithm of the price. In a month without a jump the two lines cannot be told apart and end at 1. If the share falls by 20 percent on one day, both leap up by about 15 quiet months, and the hedge stays one quiet month below. If the share rises by 20 percent, the hedge stands above.",
  initial: { jump: "-0.2", seed: 14 },
  seconds: 8,
  controls: [{ choice: "jump", label: "One day of the month", options: MOVES }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "On twenty days of a month a share moves as it should at a volatility of 20% a year. On the one remaining day it falls by 20%. How large is the realised volatility of the month, in percent a year?",
        min: 0,
        max: 200,
        step: 1,
        start: 40,
        truth: 80,
        format: (v) => `${num(v, 0)}%`,
        why: "Squares are added, not sizes. The one bad day has a square as large as 15 whole months at 20%. Sixteen times the variance makes four times the volatility.",
      },
      caption: "On the right, 1 stands for the squares of a month at 20%. Look at day 12. The swap must pay the orange line. The hedge brings the teal one, and **after the fall it stands lower**. The seller is short by one whole quiet month.",
    },
    { from: 0, to: 1, params: { jump: "0" }, caption: "The same share without the bad day. The two lines cannot be told apart. **Without jumps the hedge pays the squares**, wherever the share goes. No option model was used." },
    {
      from: 0,
      to: 1,
      params: { jump: "0.2" },
      predict: {
        question: "Now the share *rises* by 20% on day 12. Where does the hedge stand after that?",
        options: ["Below the squares again", "On the squares", "Above the squares"],
        answer: 2,
        reveal: "The gap is about a third of the cubed log move. A cube has a sign, and so the hedge is too good after a rise.",
      },
      caption: "The square is smaller this time, because the *logarithm* of a rise of 20% is only 0.18. The hedge earns more than the swap costs. The mistake has the sign of the jump.",
    },
  ],
  time: { name: "Time", text: (t) => `trading day ${dayOf(t)}` },
  world: ({ jump, seed }) => month(Number(jump), seed),
  panels: ({ price, swap, hedge }, { jump }) => {
    const days = range(0, DAYS, DAYS);
    const x = { min: 0, max: DAYS, ticks: [0, 5, 10, 15, 20], label: "Trading day" };
    const [low, high] = [Math.min(...price), Math.max(...price)];
    const top = Math.max(swap[DAYS], hedge[DAYS]) / QUIET;
    return [
      chart({
        id: "share",
        label: "The share",
        height: 320,
        span: 5,
        scrub: true,
        x,
        y: { min: Math.min(low - 4, 86), max: Math.max(high + 4, 112), label: "Share price" },
        margin: { left: 34 },
        draw: (p, t, ink) => {
          if (jump !== "0" && dayOf(t) >= JUMP_DAY) p.rule("x", JUMP_DAY, { color: ink.ink3, width: 1.25, dash: [4, 4] });
          p.line(days, price, { color: ink.ink2, width: 2.25, count: dayOf(t) + 1 });
        },
        over: (p, t, ink) => p.dot(dayOf(t), price[dayOf(t)], ink.ink2),
      }),
      chart({
        id: "totals",
        label: "Two running totals, in quiet months",
        height: 320,
        span: 7,
        scrub: true,
        x,
        y: { min: 0, max: top * 1.12, label: "Total so far (1 = a month at 20%)" },
        margin: { left: 34 },
        draw: (p, t, ink) => {
          const count = dayOf(t) + 1;
          p.line(days, swap.map((v) => v / QUIET), { color: ink.random, width: 4, count });
          p.line(days, hedge.map((v) => v / QUIET), { color: ink.theory, width: 2.25, dash: [7, 5], count });
        },
        over: (p, t, ink) => {
          const i = dayOf(t);
          p.dot(i, swap[i] / QUIET, ink.random);
          p.dot(i, hedge[i] / QUIET, ink.theory);
        },
      }),
    ];
  },
  readouts: ({ swap, hedge }, _, t) => {
    const i = dayOf(t);
    return [
      { label: "Realised volatility so far, as a month", value: pct(asVol(swap[i]), 1) },
      { label: "The swap pays", value: num(swap[i] / QUIET, 2), ink: "random" },
      { label: "The hedge brings", value: num(hedge[i] / QUIET, 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Squares of the log moves" },
    { mark: "dash", ink: "theory", label: "Futures less logarithm" },
  ],
});

/* ------------------------------------------------------------------ an index from a price list */
interface List {
  strikes: number[];
  part: number[];
  order: number[];
}
const FAIR = 100 * Math.sqrt(fairVariance);

const fromList = scene<{ below: number; above: number; gap: string }, List>({
  title: "A volatility index, strike by strike",
  description:
    "On the left, one bar for each strike shows its share of the variance: the price of the option divided by the square of the strike. The bars are highest at the forward price of 25,000 and fall on both sides. They light up from the middle outwards. On the right, the index computed from the strikes used so far rises towards 15.2, the volatility that belongs to the expected variance. With strikes up to 5 percent away it stops at 13.9. With strikes up to 20 percent away it arrives. With strikes 1,000 points apart it ends too high, at 16.2.",
  initial: { below: 0.05, above: 0.05, gap: "100" },
  seconds: 7,
  controls: [
    { slider: "below", label: "Lowest strike, below the forward", min: 0.04, max: 0.2, step: 0.01, text: (v) => pct(v, 0) },
    { slider: "above", label: "Highest strike, above the forward", min: 0.04, max: 0.2, step: 0.01, text: (v) => pct(v, 0) },
    { choice: "gap", label: "Distance between strikes", options: ["100", "250", "500", "1000"].map((value) => ({ value, label: num(Number(value), 0) })) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The expected variance of a made-up index belongs to a volatility of 15.2%. Somebody computes it from options, but only from strikes up to 5% away from the forward. By how many points is their number too low?",
        min: 0,
        max: 5,
        step: 0.1,
        start: 0,
        truth: 1.3,
        format: (v) => num(v, 1),
        why: "The options further out are cheap, but they hold the months in which the index goes far. Without them 16% of the variance is missing.",
      },
      caption: "The bars light up from the forward outwards. On the right, the index grows with each strike. At 5% the list ends, and the line stops at **13.9**.",
    },
    { from: 0, to: 1, params: { below: 0.2, above: 0.2 }, caption: "Strikes up to 20% away. The line bends over and arrives at 15.2. The last few percent add nothing that you can see." },
    {
      from: 0,
      to: 1,
      params: { below: 0.05, above: 0.2 },
      predict: {
        question: "The next day, nobody quotes puts more than 5% below the forward. All other prices are the same as before. What does the index do?",
        options: ["It rises, because protection is missing", "It stays at 15.2, because no price has changed", "It falls to 14.6"],
        answer: 2,
        reveal: "The sum has fewer terms. Nothing has happened to the market except that a part of the list is empty.",
      },
      caption: "A fall of 0.6 points without any news. **Before you compare two days, compare the lists of strikes behind them.**",
    },
    { from: 0, to: 1, params: { below: 0.2, above: 0.2, gap: "1000" }, caption: "All strikes are back, but they stand 1,000 points apart. Now the index is too **high**, at 16.2. A curve that is replaced by straight pieces lies above itself between two strikes." },
  ],
  time: { name: "Strikes used", text: (t, { strikes }) => `${used(t, strikes.length)} of ${strikes.length}` },
  world: ({ below, above, gap }) => {
    const strikes = strikesWithin(below, above, Number(gap));
    const part = parts(strikes);
    const order = strikes.map((_, i) => i).sort((a, b) => Math.abs(strikes[a] - INDEX.F) - Math.abs(strikes[b] - INDEX.F));
    return { strikes, part, order };
  },
  panels: ({ strikes, part, order }, { gap }) => {
    const h = Number(gap);
    const height = strikes.map((K) => (((200 / INDEX.T) * quote(K)) / (K * K * INDEX.D)) / fairVariance);
    const soFar: number[] = [];
    order.reduce((s, i, k) => (soFar[k] = s + part[i]), 0);
    const far = order.map((i) => Math.abs(strikes[i] / INDEX.F - 1));
    return [
      chart({
        id: "bars",
        label: "Share of the variance held by each strike",
        height: 320,
        span: 7,
        x: { min: 19_900, max: 30_100, ticks: [20_000, 22_500, 25_000, 27_500, 30_000], label: "Strike", format: (v) => num(v, 0) },
        y: { min: 0, max: 0.08, ticks: [0, 0.02, 0.04, 0.06, 0.08], label: "Share of the variance, per 100 points", format: (v) => pct(v, 0) },
        margin: { left: 36 },
        draw: (p, t, ink) => {
          const on = new Set(order.slice(0, used(t, strikes.length)));
          strikes.forEach((K, i) => p.bars([K - h / 2], h, [height[i]], K <= INDEX.F ? ink.drift : ink.theory, { alpha: on.has(i) ? 0.85 : 0.15, gap: h > 150 ? 2 : 0.6 }));
        },
      }),
      chart({
        id: "index",
        label: "The index from the strikes used so far",
        height: 320,
        span: 5,
        x: { min: 0, max: 0.2, ticks: [0, 0.05, 0.1, 0.15, 0.2], label: "Distance reached", format: (v) => pct(v, 0) },
        y: { min: 0, max: 18, ticks: [0, 5, 10, 15], label: "Index so far" },
        margin: { left: 28 },
        draw: (p, t, ink) => {
          p.rule("y", FAIR, { color: ink.theory });
          p.line(far, soFar.map((v) => 100 * Math.sqrt(v)), { color: ink.random, width: 3, count: used(t, strikes.length) });
        },
        over: (p, t, ink) => {
          const k = used(t, strikes.length) - 1;
          p.dot(far[k], 100 * Math.sqrt(soFar[k]), ink.random);
        },
      }),
    ];
  },
  readouts: ({ strikes, part, order }, _, t) => {
    const sum = order.slice(0, used(t, strikes.length)).reduce((s, i) => s + part[i], 0);
    return [
      { label: "Index so far", value: num(100 * Math.sqrt(sum), 1), theory: num(FAIR, 1), ink: "random" },
      { label: "Strikes used", value: int(used(t, strikes.length)) },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Puts" },
    { mark: "bar", ink: "theory", label: "Calls" },
    { mark: "line", ink: "random", label: "Index so far" },
    { mark: "dash", ink: "theory", label: "From the expected variance" },
  ],
});
function used(t: number, n: number) {
  return Math.min(Math.max(Math.round(t * n), 1), n);
}

export const scenes = { "a-row-of-lamps": lamps, "squares-against-the-hedge": squares, "index-from-a-price-list": fromList };
