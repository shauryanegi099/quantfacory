import type { Plot } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { callRange, D, HIGH, LARGEST, LOW, middleFrom, ORDER, OUTCOMES, price, QUOTES, weights } from "./maths";

const FALL = 90;
const [HIGHEST, LOWEST] = [130, 100];
const upper = (t: number) => HIGHEST + t * (LOWEST - HIGHEST);
/** Gain of one share bought with borrowed money, in today's money, after a fall and after a rise. */
const gains = (t: number, rate: number) => {
  const d = Math.exp(-rate / 100);
  const [fall, rise] = [d * FALL - 100, d * upper(t) - 100];
  const q = -fall / (rise - fall);
  return { fall, rise, q, free: rise <= 1e-9 };
};

const missTheCorner = scene<{ rate: number }, null>({
  title: "A line that must miss a corner",
  description:
    "Two axes that cross at zero. To the right: the gain of a trade if the share falls. Upwards: its gain if the share rises. All trades in share and bank together give a straight line through zero. The corner at the top right is shaded: there no outcome loses. A second line stands at a right angle to the first, and its two coordinates are the weights of the two outcomes. While the better outcome of the share sinks from 130 to 100, the line of trades turns. As long as it misses the corner, both weights are above zero. When it enters the corner, one weight is below zero.",
  initial: { rate: 5 },
  seconds: 10,
  controls: [{ slider: "rate", label: "Interest rate, a year", min: 0, max: 15, step: 1, text: (v) => `${v}%` }],
  steps: [
    {
      from: 0,
      to: 0.5,
      caption: "Buy any number of shares on credit, or sell them short. All possible gains lie on the orange line. It **misses** the shaded corner, so no trade is free of risk. The arrow at a right angle to it has two positive coordinates: the weights.",
    },
    {
      from: 0.5,
      to: 1,
      predict: {
        question: "The better outcome sinks further, and the orange line turns into the corner. What happens to the two weights?",
        options: ["Both stay above zero", "One of them falls below zero", "Both become a half"],
        answer: 1,
        reveal: "The arrow turns with the line. When the line enters the corner, the arrow leaves it.",
      },
      caption: "Below 105.13 the share does worse than the bank in both outcomes. Sell it short, and you never lose. **Free money and a negative weight arrive in the same moment.**",
    },
    {
      from: 0,
      to: 1,
      params: { rate: 10 },
      caption: "With 10% interest the bank turns 100 into 110.52. Now the corner is reached as soon as the better outcome is no longer above that.",
    },
  ],
  time: { name: "Share after a rise", text: (t) => num(upper(t), 1) },
  world: () => null,
  panels: (_, { rate }) => {
    /** The picture needs the same scale on both axes, or the right angle is not one. */
    const across = (p: Plot) => ((p.box.bottom - p.box.top) / 50 / ((p.box.right - p.box.left) / 2)) as number;
    return [
      chart({
        id: "gains",
        label: "Gains after a fall and after a rise, with the weights",
        height: 400,
        span: 12,
        x: { min: -1, max: 1, ticks: [] },
        y: { min: -25, max: 25, ticks: [], label: "Gain if the share rises" },
        draw: (p, t, ink) => {
          const k = across(p);
          const { fall, rise, q } = gains(t, rate);
          const far = 250 / Math.hypot(fall, rise);
          p.band([0, 1], [0, 0], [25, 25], ink.drift, 0.16);
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          p.rule("x", 0, { color: ink.ink3, width: 1, dash: [] });
          p.line([0, 12 * k], [12, 0], { color: ink.theory, width: 1.5, dash: [4, 4], alpha: 0.8 });
          p.line([-far * fall * k, far * fall * k], [-far * rise, far * rise], { color: ink.random, width: 3 });
          p.line([0, 12 * (1 - q) * k], [0, 12 * q], { color: ink.theory, width: 3.5 });
        },
        over: (p, t, ink) => {
          const k = across(p);
          const { q } = gains(t, rate);
          p.dot(12 * (1 - q) * k, 12 * q, ink.theory, 7);
          p.note("never loses", 1, 25, { dx: -8, dy: 18, align: "right", color: ink.drift });
          p.note("gain if it falls", 1, 0, { dx: -8, dy: 18, align: "right", color: ink.ink2 });
        },
      }),
    ];
  },
  readouts: (_, { rate }, t) => {
    const { q, free } = gains(t, rate);
    return [
      { label: "Weight of a fall", value: num(1 - q, 3), ink: "theory" },
      { label: "Weight of a rise", value: num(q, 3), ink: "theory" },
      { label: "Free money", value: free ? "yes" : "none", ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Gains of all trades" },
    { mark: "line", ink: "theory", label: "The weights. Dashed: all pairs that add up to 1" },
    { mark: "band", ink: "drift", label: "No loss in either outcome" },
  ],
});

/** Places in the triangle: the corners are the outcomes 90 (left), 120 (right) and 105 (top). */
const place = (w: readonly number[]): [number, number] => [w[2] + w[1] / 2, w[1]];

const inATriangle = scene<{ second: boolean; quote: number }, { crossing: number }>({
  title: "All weights in one triangle",
  description:
    "A triangle whose corners are the three outcomes 90, 105 and 120. Each point inside stands for three positive weights that add up to 1. The price of the share allows only the points on one upright line. A dot slides along it, and on the right the price of the call with strike 100 falls from 9.59 to 4.88. If a second option has a price too, it allows only the points on another line. The two lines cross in one point, which leaves one price. If the second price is too high, they cross outside the triangle, and no weights are left.",
  initial: { second: false, quote: 3.8 },
  seconds: 8,
  controls: [
    { toggle: "second", label: "The call with strike 110 is traded too" },
    { slider: "quote", label: "Its price", min: 0.2, max: 6, step: 0.1, text: (v) => num(v, 2), when: (p) => p.second },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      caption: "Every point on the upright line prices share and bank correctly. So every one is a Q. On the way up, the call with strike 100 costs less and less: from 9.59 down to 4.88.",
    },
    {
      from: 0,
      to: 1,
      params: { second: true },
      predict: {
        question: "Now the call with strike 110 is traded as well, at 3.80. How many points of the triangle fit all prices?",
        options: ["Still a whole line", "One", "None"],
        answer: 1,
        reveal: "Its price allows only the points on a second line, and two lines cross once.",
      },
      caption: "One point is left: weights of 0.391, 0.210 and 0.399. With them **every** claim has one price. The call with strike 100 costs 8.60.",
    },
    {
      from: 0,
      to: 1,
      params: { second: true, quote: 5.2 },
      predict: {
        question: "Suppose the call with strike 110 cost 5.20. The two lines now cross outside the triangle. What does that mean?",
        options: ["The market is incomplete", "There is free money", "The model needs a fourth outcome"],
        answer: 1,
        reveal: "At the crossing the middle outcome has a weight below zero. So no Q fits, and by the first theorem there is an arbitrage.",
      },
      caption: "Sell that call for 5.20. A third of a share, bought partly on credit for 4.80, covers it in all three outcomes. The rest is yours.",
    },
  ],
  time: { name: "Place on the line", text: (t) => pct(t, 0) },
  world: ({ quote }) => ({ crossing: middleFrom(quote) }),
  panels: ({ crossing }, { second, quote }) => {
    const fits = crossing > 0 && crossing < LARGEST;
    const at = (t: number) => (second ? Math.min(t * LARGEST, Math.max(crossing, 0)) : t * LARGEST);
    const up = quote / (10 * D);
    return [
      chart({
        id: "triangle",
        label: "The triangle of all weights for three outcomes",
        height: 370,
        span: 6,
        margin: { left: 30, right: 30 },
        x: { min: -0.06, max: 1.06, ticks: [] },
        y: { min: -0.2, max: 1.12, ticks: [] },
        draw: (p, _, ink) => {
          p.line([0, 1, 0.5, 0], [0, 0, 1, 0], { color: ink.ink2, width: 1.5 });
          const [[x0], [x1]] = [place(weights(0)), place(weights(LARGEST))];
          p.line([x0, x1], [0, LARGEST], { color: ink.drift, width: 3 });
          if (second) p.line([up - 0.1, up + 0.5], [-0.2, 1], { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => {
          p.note(`share ends at ${OUTCOMES[0]}`, 0, 0, { dx: -20, dy: 20, align: "left", color: ink.ink2 });
          p.note(String(OUTCOMES[2]), 1, 0, { dx: 8, dy: 20, align: "right", color: ink.ink2 });
          p.note(String(OUTCOMES[1]), 0.5, 1, { dy: -10, align: "center", color: ink.ink2 });
          if (second && !fits) return p.dot(...place(weights(crossing)), ink.random, 6);
          p.dot(...place(weights(at(t))), ink.theory, 8);
        },
      }),
      chart({
        id: "price",
        label: "Price of the call with strike 100, against the weight of the middle outcome",
        height: 370,
        span: 6,
        x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => num(v, 2), label: "Weight of the outcome 105" },
        y: { min: 0, max: 12, label: "Price of the 100 call" },
        draw: (p, _, ink) => p.line([0, LARGEST], [price(weights(0)), price(weights(LARGEST))], { color: ink.drift, width: 3, alpha: second ? 0.35 : 1 }),
        over: (p, t, ink) => {
          if (!second || fits) p.dot(at(t), price(weights(at(t))), ink.theory, 8);
        },
      }),
    ];
  },
  readouts: ({ crossing }, { second }, t) => {
    const fits = crossing > 0 && crossing < LARGEST;
    const w = weights(second ? Math.min(t * LARGEST, Math.max(crossing, 0)) : t * LARGEST);
    const shown = second && !fits ? weights(crossing) : w;
    return [
      { label: "Weights of 90, 105, 120", value: shown.map((v) => num(v, 2)).join(", "), ink: "theory" },
      { label: "Price of the 100 call", value: second && !fits ? "no Q" : num(price(w), 2), ink: "drift" },
      { label: "Points that fit all prices", value: !second ? "a whole line" : fits ? "one" : "none", ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Fits share and bank" },
    { mark: "line", ink: "random", label: "Fits the second option" },
    { mark: "dot", ink: "theory", label: "One Q" },
  ],
});

const STRIKES = range(LOW, HIGH, (HIGH - LOW) / 10);
const known = (t: number) => Math.round(t * ORDER.length);
const COUNTS = ORDER.map((_, i) => i).concat(ORDER.length);

const everyQuote = scene<{ strike: number }, { all: { low: number; high: number }[][] }>({
  title: "Every quote rules out some worlds",
  description:
    "The share can end at sixteen prices from 50 to 200. On the left, for every strike, a band between the lowest and the highest price that a call can have without free money. At first only share and bank are traded, and the band is wide. Then six calls get a price, one after the other. Each one pins the band to a point and pulls it together on both sides. On the right, the range for the call with strike 100 shrinks from 30 to 2.5.",
  initial: { strike: 100 },
  seconds: 10,
  controls: [{ slider: "strike", label: "Which call do you ask about?", min: 60, max: 160, step: 10, text: (v) => `strike ${int(v)}` }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Share and bank alone leave the call with strike 100 a range from 4.88 to 34.96. Now six other calls get a price, with strikes 70, 80, 90, 110, 120 and 150. How wide is the range that is left for the 100 call?",
        min: 0,
        max: 30,
        step: 0.5,
        start: 15,
        truth: 2.5,
        format: (v) => num(v, 1),
        why: "Call prices are convex in the strike. The quotes for 90 and 110 alone cap it at 11.37, and the slopes on both sides hold it above 8.83.",
      },
      caption: "Every new quote removes all sets of weights that disagree with it. The range shrinks, but a range it remains. **Six quotes for sixteen outcomes do not make the market complete.**",
    },
    {
      from: 0,
      to: 1,
      params: { strike: 130 },
      caption: "Between 120 and 150 there is no quote. The call with strike 130 can still cost anything between 0.50 and 2.29. The highest price is more than four times the lowest.",
    },
    {
      from: 0,
      to: 1,
      params: { strike: 120 },
      predict: {
        question: "The third call to get a quote has strike 120. What happens to the range for exactly this call?",
        options: ["It shrinks to one price", "It becomes about half as wide", "Nothing, a quote is only an opinion"],
        answer: 0,
        reveal: "Two prices for the same payoff would be free money.",
      },
      caption: "From the third quote on, the 120 call has one price: its quote, 3.25.",
    },
  ],
  time: { name: "Calls with a quote", text: (t) => `${known(t)} of ${ORDER.length}` },
  world: ({ strike }) => ({ all: COUNTS.map((n) => [...Array.from(STRIKES, (K) => callRange(Math.round(K), n)), callRange(strike, n)]) }),
  panels: ({ all }, { strike }) => {
    const mine = all.map((row) => row[row.length - 1]);
    return [
      chart({
        id: "band",
        label: "Lowest and highest call price for every strike",
        height: 360,
        span: 7,
        x: { min: LOW, max: HIGH, ticks: [50, 100, 150, 200], label: "Strike" },
        y: { min: 0, max: 55, label: "Price of a call" },
        draw: (p, t, ink) => {
          const row = all[known(t)];
          p.band(STRIKES, row.map((r) => r.low), row.map((r) => r.high), ink.drift, 0.25);
          p.line(STRIKES, Array.from(STRIKES, (_, i) => row[i].high), { color: ink.drift, width: 2 });
          p.line(STRIKES, Array.from(STRIKES, (_, i) => row[i].low), { color: ink.random, width: 2 });
          p.rule("x", strike, { color: ink.ink3, width: 1 });
        },
        over: (p, t, ink) => {
          for (const K of ORDER.slice(0, known(t))) p.dot(K, QUOTES[K], ink.theory, 5);
        },
      }),
      chart({
        id: "range",
        label: "Range for one call, against the number of quotes",
        height: 360,
        span: 5,
        x: { min: -0.2, max: 6.2, ticks: [0, 1, 2, 3, 4, 5, 6], format: int, label: "Calls with a quote" },
        y: { min: 0, max: Math.max(6, 1.1 * mine[0].high), label: `Price of the ${strike} call` },
        draw: (p, t, ink) => {
          const n = known(t);
          p.band(COUNTS.slice(0, n + 1), mine.slice(0, n + 1).map((r) => r.low), mine.slice(0, n + 1).map((r) => r.high), ink.drift, 0.22);
          p.line(COUNTS.slice(0, n + 1), mine.slice(0, n + 1).map((r) => r.high), { color: ink.drift, width: 2.5 });
          p.line(COUNTS.slice(0, n + 1), mine.slice(0, n + 1).map((r) => r.low), { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => {
          const n = known(t);
          p.dot(n, mine[n].high, ink.drift, 5);
          p.dot(n, mine[n].low, ink.random, 5);
        },
      }),
    ];
  },
  readouts: ({ all }, _, t) => {
    const row = all[known(t)];
    const { low, high } = row[row.length - 1];
    return [
      { label: "Lowest price", value: num(low, 2), ink: "random" },
      { label: "Highest price", value: num(high, 2), ink: "drift" },
      { label: "Width of the range", value: num(high - low, 2) },
    ];
  },
  legend: [
    { mark: "dot", ink: "theory", label: "Quotes" },
    { mark: "line", ink: "drift", label: "Highest price without free money" },
    { mark: "line", ink: "random", label: "Lowest" },
  ],
});

export const scenes = { "miss-the-corner": missTheCorner, "weights-in-a-triangle": inATriangle, "every-quote": everyQuote };
