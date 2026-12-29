import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { MONTH, result, second, shares, VOL } from "./maths";

const signed = (v: number, digits = 0) => `${v > 0 ? "+" : ""}${num(v, digits)}`;

/* ------------------------------------------------------------------ deltas lean to the middle */
const STRIKES = range(75, 130, 110);
const leaning = scene<{ end: number; months: number; strike: number }, { start: Float64Array; first: Float64Array; end: number }>({
  title: "Deltas that lean to the middle",
  description:
    "On the left, the delta of calls at strikes from 75 to 130, with the share at 100 and one month left. While the volatility rises from 20 to 30 percent, the curve becomes flatter: deltas near one fall and deltas near zero rise, and the one at the share price hardly moves. A pale curve shows where it started. On the right, the change of each delta so far. It has a valley below the share price and a hill above it. A dashed line shows the prediction from vanna, the slope at the start.",
  initial: { end: 30, months: 1, strike: 110 },
  seconds: 7,
  controls: [
    { slider: "end", label: "The volatility goes from 20% to", min: 10, max: 40, step: 1, text: (v) => `${v}%` },
    { slider: "months", label: "Months until expiry", min: 1, max: 12, step: 1, text: (v) => `${v}` },
    { slider: "strike", label: "Strike of your calls", min: 80, max: 125, step: 1, text: (v) => `${v}` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You sold 1,000 one-month calls with strike 110. The share is at 100 and the volatility at 20%, so you hold 61 shares. The volatility rises to 30%. The share does not move. How many shares do you need now?",
        min: 0,
        max: 500,
        step: 1,
        start: 61,
        truth: 156,
        format: (v) => int(v),
        why: "With larger moves ahead, the strike 110 is no longer far away. The call behaves more like the share, and you need more than twice as many.",
      },
      caption: "Every delta leans towards the middle. Far calls get **more** share-like, safe ones **less**. Your hedge is wrong, and the share has not moved at all.",
    },
    {
      from: 0,
      to: 1,
      params: { strike: 92 },
      predict: {
        question: "Now calls with strike 92. Their delta is 0.94, nearly a share. The volatility rises again to 30%. What do you do with the hedge?",
        options: ["Buy shares, as before", "Sell shares", "Nothing, this option is already a share"],
        answer: 1,
        reveal: "At 20% a fall below 92 was unlikely. At 30% it is not. The call is less certain to end in the money.",
      },
      caption: "Strikes below the price go the other way. The change on the right has a **valley and a hill**, and near the share price it crosses zero. This curve is vanna, times the change of the volatility.",
    },
    { from: 0, to: 1, params: { end: 12, strike: 110 }, caption: "The volatility falls to 12%. Everything runs backwards: the far call dies, the safe one becomes a share. The dashed line, drawn with the slope at 20%, is good for a few points and too large here." },
  ],
  time: { name: "Volatility", text: (t, { end }) => pct(VOL + t * (end - VOL), 1) },
  world: ({ end, months }) => {
    const all = STRIKES.map((K) => second(100, K, months * MONTH, VOL).delta);
    return { start: all, first: STRIKES.map((K) => second(100, K, months * MONTH, VOL).vanna), end: end / 100 };
  },
  panels: ({ start, first, end }, { months, strike }) => {
    const vol = (t: number) => VOL + t * (end - VOL);
    const now = (t: number) => STRIKES.map((K) => second(100, K, months * MONTH, vol(t)).delta);
    return [
      chart({
        id: "delta",
        label: "Delta of a call, for each strike",
        height: 330,
        span: 6,
        x: { min: 75, max: 130, ticks: [80, 90, 100, 110, 120], label: "Strike" },
        y: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Delta" },
        margin: { left: 36 },
        draw: (p, t, ink) => {
          p.rule("x", strike, { color: ink.ink3, width: 1.25, dash: [4, 4] });
          p.line(STRIKES, start, { color: ink.ink3, width: 1.75 });
          p.line(STRIKES, now(t), { color: ink.drift, width: 3 });
          p.dot(strike, second(100, strike, months * MONTH, vol(t)).delta, ink.drift);
        },
      }),
      chart({
        id: "change",
        label: "Change of the delta so far",
        height: 330,
        span: 6,
        x: { min: 75, max: 130, ticks: [80, 90, 100, 110, 120], label: "Strike" },
        y: { min: -0.25, max: 0.25, ticks: [-0.2, -0.1, 0, 0.1, 0.2], label: "Change of the delta" },
        margin: { left: 40 },
        draw: (p, t, ink) => {
          p.rule("x", strike, { color: ink.ink3, width: 1.25, dash: [4, 4] });
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          p.line(STRIKES, first.map((v) => v * (vol(t) - VOL)), { color: ink.theory, width: 2, dash: [6, 5] });
          p.line(STRIKES, now(t).map((v, i) => v - start[i]), { color: ink.random, width: 3 });
        },
      }),
    ];
  },
  readouts: ({ end }, { months, strike }, t) => {
    const now = second(100, strike, months * MONTH, VOL + t * (end - VOL)).delta;
    return [
      { label: "Shares for 1,000 calls", value: int(1000 * now), ink: "drift" },
      { label: "At the start", value: int(1000 * second(100, strike, months * MONTH, VOL).delta) },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Delta now" },
    { mark: "line", ink: "ink3", label: "Delta at 20%" },
    { mark: "line", ink: "random", label: "Change" },
    { mark: "dash", ink: "theory", label: "Vanna × change of the volatility" },
  ],
});

/* ------------------------------------------------------------------ a hole between two Greeks */
const MOVES = range(-6, 6, 96);
const hole = scene<{ along: number; move: number }, { alone: Float64Array; both: Float64Array; low: number }>({
  title: "A hole between two Greeks",
  description:
    "The result of a position in money, for moves of the share between minus 6 and plus 6. It consists of 808 calls with strike 105 that were bought and 1,000 puts with strike 95 that were sold, with shares against the delta. The gamma and the vega are zero. If the volatility stays, the curve is flat in the middle: a fall of 3 costs 59. If the volatility rises by one point for each point that the share falls, the same fall costs 229, and a rise of 3 costs 130. The curve bends downwards on both sides.",
  initial: { along: 1, move: -3 },
  seconds: 7,
  controls: [
    { slider: "along", label: "Points of volatility for each −1 of the share", min: -1, max: 1.5, step: 0.1, text: (v) => signed(v, 1) },
    { slider: "move", label: "Move of the share", min: -6, max: 6, step: 0.5, text: (v) => signed(v, 1) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A position has no delta, no gamma and no vega. If the share falls by 3 and the volatility stays, it loses 59. If the volatility rises by 3 points and the share stays, it loses 5. What is the result if both happen on the same day?",
        min: -500,
        max: 100,
        step: 1,
        start: -64,
        truth: -229,
        format: (v) => int(v),
        why: "On the way down the sold puts come closer, and with them comes vega: the position is short volatility just when it rises. 165 of the loss belong to neither move alone.",
      },
      caption: "Blue: only the share moves. Orange: the volatility rises by one point for each point of the fall. **The gap between the curves has its own name, vanna.** It is a loss on both sides.",
    },
    {
      from: 0,
      to: 1,
      params: { along: -1 },
      predict: {
        question: "Suppose the volatility did the opposite and fell when the share falls. What would this position do?",
        options: ["Lose again, a hole is a hole", "Gain, on both sides", "Nothing"],
        answer: 1,
        reveal: "The cross part is vanna times both moves. If their product changes its sign, the loss becomes a gain.",
      },
      caption: "The same position, the same Greeks, a gain on both sides. So vanna is not good or bad. It is a bet on **how two things move together**.",
    },
    { from: 0, to: 1, params: { along: 1, move: 5 }, caption: "Back to the usual direction, and a *rise* of 5. The volatility falls while the position has become long volatility. That costs money, too." },
  ],
  time: { name: "Share", text: (t, _, { move }) => num(100 + t * move, 1) },
  world: ({ along }) => {
    const both = MOVES.map((m) => result(m, -along * m));
    return { alone: MOVES.map((m) => result(m, 0)), both, low: Math.min(...both) };
  },
  panels: ({ alone, both, low }, { along, move }) => [
    chart({
      id: "result",
      label: "Result of the hedged position",
      height: 360,
      x: { min: -6, max: 6, ticks: [-6, -3, 0, 3, 6], label: "Move of the share", format: (v) => signed(v) },
      y: { min: Math.min(-420, 1.1 * low), max: Math.max(420, 1.1 * Math.max(...both)), label: "Result, money" },
      margin: { left: 46 },
      draw: (p, t, ink) => {
        const now = t * move;
        const seen = (i: number) => (move < 0 ? MOVES[i] <= 0 && MOVES[i] >= now - 1e-9 : MOVES[i] >= 0 && MOVES[i] <= now + 1e-9);
        const on = Array.from(MOVES.keys()).filter(seen);
        p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
        p.line(MOVES, alone, { color: ink.drift, width: 1.5, alpha: 0.35 });
        if (t >= 1) p.line(MOVES, both, { color: ink.random, width: 1.5, alpha: 0.45 });
        p.line(on.map((i) => MOVES[i]), on.map((i) => alone[i]), { color: ink.drift, width: 3 });
        p.line(on.map((i) => MOVES[i]), on.map((i) => both[i]), { color: ink.random, width: 3 });
        p.dot(now, result(now, 0), ink.drift);
        p.dot(now, result(now, -along * now), ink.random);
      },
    }),
  ],
  readouts: (_, { along, move }, t) => {
    const m = t * move;
    return [
      { label: "Only the share", value: int(result(m, 0)), ink: "drift" },
      { label: "Only the volatility", value: int(result(0, -along * m)) },
      { label: "Both", value: int(result(m, -along * m)), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "The volatility stays" },
    { mark: "line", ink: "random", label: "The volatility moves along" },
  ],
});

/* ------------------------------------------------------------------ the weekend */
const CHAINS = [98, 100, 102, 105];
const SPAN = 7;
const weekend = scene<{ strike: number; vol: number }, { days: Float64Array; lines: Float64Array[] }>({
  title: "The hedge over the weekend",
  description:
    "The number of shares that hedge 10,000 calls, from Friday evening with seven days left until expiry. The share price stays at 100 all the time. For the strike 102 the number falls from 2,525 to 1,816 on Monday morning, and to zero at the end. For the strike 98 it climbs from 7,817 to 8,417 and then to 10,000. For the strike 100 it hardly moves. Thin lines show the other strikes.",
  initial: { strike: 102, vol: 20 },
  seconds: 7,
  controls: [
    { slider: "strike", label: "Strike of the calls", min: 95, max: 106, step: 1, text: (v) => `${v}` },
    { slider: "vol", label: "Volatility", min: 10, max: 40, step: 1, text: (v) => `${v}%` },
  ],
  steps: [
    {
      from: 0,
      to: 3 / SPAN,
      guess: {
        question: "On Friday evening you are short 10,000 calls with strike 102 and one week left. The share closes at 100 and you hold 2,525 shares against them. On Monday it opens at 100. How many shares do you need now?",
        min: 0,
        max: 5000,
        step: 10,
        start: 2525,
        truth: 1820,
        format: (v) => int(v),
        why: "Three of seven days are gone. The same distance of 2 has become a longer way, and the call is less likely to end in the money.",
      },
      caption: "The markets were closed, the share did not move, and you hold 709 shares too many. **Time alone has moved the delta.** This is charm.",
    },
    {
      from: 0,
      to: 1,
      params: { strike: 98 },
      predict: {
        question: "And with the strike 98, two *below* the share? You hold 7,817 on Friday.",
        options: ["You need fewer, as before", "You need more", "Exactly as many"],
        answer: 1,
        reveal: "Less time makes a safe option safer. Its delta goes to 1, and you must buy.",
      },
      caption: "Every line runs to 0 or to 10,000. The nearer to expiry, the faster. Less time does to a delta what **less volatility** does: it takes away the doubt.",
    },
    { from: 0, to: 1, params: { strike: 100 }, caption: "At the share price itself the line is nearly flat until the last hour. Charm is a matter of the strikes on both sides." },
  ],
  time: { name: "Days left", text: (t) => num(SPAN * (1 - t), 1) },
  world: ({ vol }) => {
    const days = range(0, SPAN - 0.02, 180);
    return { days, lines: CHAINS.map((K) => days.map((d) => shares(K, SPAN - d, vol / 100))) };
  },
  panels: ({ days, lines }, { strike, vol }) => [
    chart({
      id: "shares",
      label: "Shares that hedge 10,000 calls",
      height: 360,
      scrub: true,
      x: { min: 0, max: SPAN, ticks: [0, 1, 2, 3, 4, 5, 6, 7], label: "Days since Friday evening" },
      y: { min: 0, max: 10_000, ticks: [0, 2500, 5000, 7500, 10_000], label: "Shares", format: (v) => num(v, 0) },
      margin: { left: 50 },
      draw: (p, t, ink) => {
        p.band([0, 3], [0, 0], [10_000, 10_000], ink.ink3, 0.1);
        lines.forEach((y) => p.line(days, y, { color: ink.ink3, width: 1.25, alpha: 0.6 }));
        const count = Math.max(Math.round(t * days.length), 1);
        p.line(days, days.map((d) => shares(strike, SPAN - d, vol / 100)), { color: ink.drift, width: 3, count });
      },
      over: (p, t, ink) => {
        const d = Math.min(t * SPAN, SPAN - 0.02);
        p.dot(d, shares(strike, SPAN - d, vol / 100), ink.drift);
      },
    }),
  ],
  readouts: (_, { strike, vol }, t) => {
    const now = shares(strike, SPAN - Math.min(t * SPAN, SPAN - 0.02), vol / 100);
    return [
      { label: "Shares needed", value: int(now), ink: "drift" },
      { label: "Held since Friday", value: int(shares(strike, SPAN, vol / 100)) },
      { label: "Too many", value: int(shares(strike, SPAN, vol / 100) - now) },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Your strike" },
    { mark: "line", ink: "ink3", label: "Strikes 98, 100, 102, 105" },
    { mark: "band", ink: "ink3", label: "No trading, Friday to Monday" },
  ],
});

export const scenes = { "deltas-lean-to-the-middle": leaning, "hole-between-two-greeks": hole, "hedge-over-the-weekend": weekend };
