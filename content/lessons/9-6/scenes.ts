import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { chordGap, losing, QUARTER, QUOTED, SHARE, STRATEGIES, total, worth, type Leg } from "./maths";

const LOW = 80;
const HIGH = 120;
const signed = (v: number, digits = 2) => (v > 0 && Number(v.toFixed(digits)) !== 0 ? `+${num(v, digits)}` : num(v, digits));
const NAMES = Object.entries(STRATEGIES).map(([value, { name }]) => ({ value, label: name }));

/** One leg's profit at expiry, with what it cost already taken off. */
const gain = (leg: Leg, S: number, sigma: number) => leg.n * (worth(leg, S, sigma, 0) - worth(leg, SHARE, sigma));

/** Thin lines for the legs, one thick line for their sum. */
const stackTheLegs = scene<{ strategy: string; sigma: number }, { legs: Leg[]; cost: number; prices: Float64Array; each: Float64Array[]; sum: Float64Array }>({
  title: "Stack the legs",
  description:
    "Along the bottom runs the share price on the last day of the options, from 80 to 120. Thin lines show the profit of each option alone, blue if it was bought and orange if it was sold. A thick teal line is drawn point by point as the price moves from left to right: it is the sum of the thin lines. On the right, bars show the profit of each option at the current price, and a last bar their sum. The straddle makes a V, the call spread a step, the butterfly a tent, and the collar a ramp between two flat ends.",
  initial: { strategy: "straddle", sigma: QUOTED },
  seconds: 8,
  controls: [
    { choice: "strategy", label: "Strategy", options: NAMES },
    { slider: "sigma", label: "Volatility in the quotes", min: 0.1, max: 0.4, step: 0.01, text: (v) => pct(v, 0) },
  ],
  steps: [
    {
      from: 0,
      to: 0.625,
      guess: {
        question: "A share stands at 100. You buy a call and a put on it, both with strike 100, for 7.98 together. You were right: the share moves, and ends at 105. What is your profit?",
        min: -10,
        max: 10,
        step: 0.02,
        start: 5,
        truth: -2.98,
        format: (v) => num(v, 2),
        why: "The call pays 5 and the put pays nothing. Together they cost 7.98. You were right about the move, but the move was too small for the price.",
      },
      caption: "Follow the thick line. It is the sum of the two thin ones at every price, and at 105 it is still **below zero**.",
    },
    { from: 0.625, to: 1, caption: "The V touches zero at $100 - 7.98$ and at $100 + 7.98$. Outside these two prices the buyer gains. Between them, the buyer was too optimistic about how far the share would go." },
    { from: 0, to: 1, params: { strategy: "spread" }, caption: "Buy the call at 100 and sell the one at 110. Above 110 the two cancel, and the line goes flat. You gave up what lies beyond, and paid 3.03 in place of 3.99." },
    { from: 0, to: 1, params: { strategy: "butterfly" }, caption: "Two calls sold in the middle, one bought on each side. The result is a tent. It gains if the share **stays** near 100, and it can never lose more than the 3.69 it cost." },
    { from: 0, to: 1, params: { strategy: "collar" }, caption: "You own the share. A put stops the loss at 95, and a sold call pays for the put. The price is the flat piece on the right: every rise above 105.62 belongs to somebody else." },
  ],
  time: { name: "Share price on the last day", text: (t) => num(LOW + t * (HIGH - LOW), 1) },
  world: ({ strategy, sigma }) => {
    const { legs } = STRATEGIES[strategy];
    const prices = range(LOW, HIGH, 160);
    const each = legs.map((leg) => prices.map((S) => gain(leg, S, sigma)));
    return { legs, cost: total(legs, SHARE, sigma), prices, each, sum: prices.map((_, i) => each.reduce((s, line) => s + line[i], 0)) };
  },
  panels: ({ legs, prices, each, sum }, { sigma }) => {
    const all = [...each, sum].flatMap((line) => [...line]);
    const y = { min: Math.floor(Math.min(...all) / 5) * 5 - 2, max: Math.ceil(Math.max(...all) / 5) * 5 + 2 };
    const now = (t: number) => LOW + t * (HIGH - LOW);
    return [
      chart({
        id: "profit",
        label: "Profit of each leg and of the whole strategy, by final share price",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: LOW, max: HIGH, label: "Share price on the last day" },
        y: { ...y, label: "Profit" },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          legs.forEach((leg, i) => p.line(prices, each[i], { color: leg.n > 0 ? ink.drift : ink.random, width: 1.5, alpha: 0.75 }));
          p.line(prices, sum, { color: ink.theory, width: 1.5, alpha: 0.35, dash: [4, 4] });
          p.line(prices, sum, { color: ink.theory, width: 4, count: Math.round(t * 160) + 1 });
        },
        over: (p, t, ink) => {
          const S = now(t);
          legs.forEach((leg) => p.dot(S, gain(leg, S, sigma), leg.n > 0 ? ink.drift : ink.random, 4));
          p.dot(S, legs.reduce((s, leg) => s + gain(leg, S, sigma), 0), ink.theory, 6);
        },
      }),
      chart({
        id: "now",
        label: "Profit of each leg at the current price, and their sum",
        height: 340,
        span: 5,
        x: { min: 0, max: legs.length + 1, ticks: [] },
        y: { ...y, label: "Profit at this price" },
        margin: { bottom: 44 },
        draw: (p, t, ink) => {
          const parts = legs.map((leg) => gain(leg, now(t), sigma));
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          parts.forEach((v, i) => p.bars([i + 0.18], 0.64, [v], legs[i].n > 0 ? ink.drift : ink.random, { alpha: 0.75, gap: 0 }));
          p.bars([legs.length + 0.18], 0.64, [parts.reduce((a, b) => a + b, 0)], ink.theory, { gap: 0 });
        },
        over: (p, t, ink) => {
          const foot = p.box.bottom;
          const middle = (i: number) => p.x(i + 0.5);
          const parts = legs.map((leg) => gain(leg, now(t), sigma));
          const say = (v: number, i: number, color: string) => p.text(signed(v, 1), middle(i), p.y(Math.max(v, 0)) - 6, { align: "center", color });
          legs.forEach((leg, i) => {
            const share = leg.kind === "share";
            p.text(share ? "share" : `${leg.n > 0 ? "+" : "−"}${Math.abs(leg.n)} ${leg.kind}`, middle(i), foot + 17, { align: "center", color: ink.ink2, weight: 500 });
            if (!share) p.text(num(leg.K, leg.K % 1 ? 1 : 0), middle(i), foot + 33, { align: "center", color: ink.ink2, weight: 500 });
            say(parts[i], i, leg.n > 0 ? ink.drift : ink.random);
          });
          p.text("sum", middle(legs.length), foot + 17, { align: "center", color: ink.theory });
          say(parts.reduce((a, b) => a + b, 0), legs.length, ink.theory);
        },
      }),
    ];
  },
  readouts: ({ legs, cost }, { strategy, sigma }, t) => [
    { label: strategy === "collar" ? "Cost of the two options" : "Cost today", value: num(strategy === "collar" ? cost - SHARE : cost, 2), ink: "drift" },
    { label: "Profit at this price", value: signed(legs.reduce((s, leg) => s + gain(leg, LOW + t * (HIGH - LOW), sigma), 0)), ink: "theory" },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "An option bought, or the share" },
    { mark: "line", ink: "random", label: "An option sold" },
    { mark: "line", ink: "theory", label: "The sum" },
  ],
});

const PATHS = 260;
const STEPS = 63;
const SHOWN = 90;

/** Buyers of the same strategy at a fair price, in many futures. */
const fairStraddle = scene<{ strategy: string; sigma: number; seed: number }, { cost: number; price: Float64Array[]; profit: Float64Array[]; mean: Float64Array }>({
  title: "A fair price, and most buyers lose",
  description:
    "On the left, many possible paths of a share price over three months, all starting at 100. On the right, the profit of a buyer of the strategy along each path. Paths that end with a loss are grey, paths that end with a gain are orange. While the price stands still, the profit sinks, because time runs out. The blue line is the average over all paths. If the share swings as much as the quotes assume, the average stays close to zero, although more than half of the buyers lose.",
  initial: { strategy: "straddle", sigma: QUOTED, seed: 5 },
  seconds: 10,
  controls: [
    { choice: "strategy", label: "Strategy", options: NAMES.filter(({ value }) => ["straddle", "strangle", "butterfly"].includes(value)) },
    { slider: "sigma", label: "How much the share really swings", min: 0.08, max: 0.4, step: 0.01, text: (v) => `${pct(v, 0)} volatility` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The straddle costs 7.98, and that is exactly what it pays on average. Out of 100 buyers in 100 different futures, how many lose money?",
        min: 0,
        max: 100,
        start: 50,
        truth: 58,
        format: (v) => num(v, 0),
        why: "Small moves are more common than large ones. So more than half of the buyers lose, but never more than 7.98 each. A winner gains more on average than a loser loses, and the two sides balance to zero.",
      },
      caption: "Grey paths end with a loss, orange ones with a gain. The blue average stays near **zero**. A fair price does not mean that you win half of the time.",
    },
    { from: 0, to: 1, params: { sigma: 0.3 }, caption: "Now the share swings by 30% and the quotes still say 20%. The average buyer gains about 4. Buying a straddle is a bet that the share will move **more than the price says**." },
    { from: 0, to: 1, params: { sigma: 0.12 }, caption: "A quiet quarter with 12%. The average buyer loses about 3.2. That money goes to the seller, who bet on calm." },
    { from: 0, to: 1, params: { strategy: "butterfly", sigma: 0.12 }, caption: "The same quiet quarter with a butterfly. Watch how late the gain arrives. For weeks almost nothing happens, and the tent only takes shape as the last day comes near." },
  ],
  time: { name: "Trading days", text: (t) => `day ${Math.round(t * STEPS)}` },
  world: ({ strategy, sigma, seed }) => {
    const rng = createRng(seed);
    const { legs } = STRATEGIES[strategy];
    const cost = total(legs);
    const dt = QUARTER / STEPS;
    const price: Float64Array[] = [];
    const profit: Float64Array[] = [];
    const mean = new Float64Array(STEPS + 1);
    for (let i = 0; i < PATHS; i++) {
      const s = new Float64Array(STEPS + 1).fill(SHARE);
      const v = new Float64Array(STEPS + 1);
      for (let k = 1; k <= STEPS; k++) {
        s[k] = s[k - 1] * Math.exp((-sigma * sigma * dt) / 2 + sigma * Math.sqrt(dt) * rng.normal());
        v[k] = total(legs, s[k], QUOTED, k === STEPS ? 0 : QUARTER - k * dt) - cost;
        mean[k] += v[k] / PATHS;
      }
      price.push(s);
      profit.push(v);
    }
    return { cost, price, profit, mean };
  },
  panels: ({ cost, price, profit, mean }, { strategy }) => {
    const days = range(0, STEPS, STEPS);
    const x = { min: 0, max: STEPS, label: "Trading days" };
    const [lowK, highK] = strategy === "strangle" ? [95 - cost, 105 + cost] : strategy === "butterfly" ? [90 + cost, 110 - cost] : [100 - cost, 100 + cost];
    const wins = profit.map((line) => line[STEPS] > 0);
    return [
      chart({
        id: "share",
        label: "The share price in many futures",
        height: 340,
        span: 5,
        scrub: true,
        x,
        y: { min: 65, max: 140, label: "Share price" },
        reveal: true,
        still: (p, ink) => {
          for (let i = 0; i < SHOWN; i++) p.line(days, price[i], { color: wins[i] ? ink.random : ink.ink3, width: 1, alpha: wins[i] ? 0.55 : 0.4 });
        },
        draw: (p, _, ink) => {
          p.rule("y", lowK, { color: ink.theory });
          p.rule("y", highK, { color: ink.theory });
        },
      }),
      chart({
        id: "profit",
        label: "Profit of the buyer in the same futures",
        height: 340,
        span: 7,
        scrub: true,
        x,
        y: { min: -10, max: strategy === "butterfly" ? 10 : 30, label: "Profit of the buyer so far" },
        reveal: true,
        still: (p, ink) => {
          for (let i = 0; i < SHOWN; i++) p.line(days, profit[i], { color: wins[i] ? ink.random : ink.ink3, width: 1, alpha: wins[i] ? 0.55 : 0.4 });
          p.line(days, mean, { color: ink.drift, width: 3.5 });
        },
        draw: (p, _, ink) => p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 }),
        over: (p, t, ink) => p.dot(Math.round(t * STEPS), mean[Math.round(t * STEPS)], ink.drift, 5.5),
      }),
    ];
  },
  readouts: ({ profit, mean, cost }, { strategy, sigma }, t) => {
    const k = Math.round(t * STEPS);
    return [
      { label: "Average profit so far", value: signed(mean[k]), theory: k === STEPS ? signed(total(STRATEGIES[strategy].legs, SHARE, sigma) - cost) : undefined, ink: "drift" },
      { label: "Buyers with a loss now", value: pct(profit.filter((line) => line[k] < 0).length / PATHS, 0), theory: k === STEPS ? pct(losing(strategy, sigma), 0) : undefined },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Ends with a gain" },
    { mark: "line", ink: "ink", label: "Ends with a loss (grey)" },
    { mark: "line", ink: "drift", label: "Average of all 260" },
    { mark: "dash", ink: "theory", label: "Break-even prices" },
  ],
});

const TARGETS: Record<string, { label: string; f: (S: number) => number; corners?: number[]; bend?: number }> = {
  note: { label: "Bank note: half the rise, at most 10", f: (S) => Math.min(Math.max(S - 100, 0) / 2, 10), corners: [100, 120] },
  valley: { label: "Valley: flat between 90 and 110", f: (S) => Math.max(90 - S, 0) + Math.max(S - 110, 0), corners: [90, 110] },
  parabola: { label: "Parabola: the squared move", f: (S) => (S - 100) ** 2 / 40, bend: 0.05 },
};
const A = 70;
const B = 130;

/** Any payoff out of cash, shares and calls. */
const bendTheLine = scene<{ target: string; width: string }, { corners: Float64Array; counts: Float64Array; slope: number; start: number; f: (S: number) => number; gap: number }>({
  title: "Bend a line into any shape",
  description:
    "A dashed teal curve is the payoff somebody wants. A blue line starts at the left with some cash and some shares, and runs straight. One after another, calls are added. Each call starts to count at its own strike and bends the line there, up if calls are bought and down if they are sold. In the end the line follows the wanted payoff. On the right, bars show how many calls were needed at each strike. A payoff made of straight pieces is matched exactly. A curve is matched better and better as the strikes come closer together.",
  initial: { target: "note", width: "10" },
  seconds: 8,
  controls: [
    { choice: "target", label: "The payoff to build", options: Object.entries(TARGETS).map(([value, { label }]) => ({ value, label })) },
    { choice: "width", label: "Distance between strikes", when: (p) => p.target === "parabola", options: [{ value: "20", label: "20" }, { value: "10", label: "10" }, { value: "5", label: "5" }] },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A bank offers: nothing if the share falls, half of any rise, but at most 10. How many different options does it need to build this?",
        min: 0,
        max: 20,
        start: 10,
        truth: 2,
        format: (v) => num(v, 0),
        why: "One for each corner: half a call bought at 100, and half a call sold at 120. Between the corners the line runs by itself.",
      },
      caption: "Each call does nothing below its strike and bends the line at it. **One corner, one strike.** The size of the bend is the number of calls.",
    },
    { from: 0, to: 1, params: { target: "valley" }, caption: "This one starts high on the left: 90 in cash and one share sold. The call at 90 stops the fall, and the call at 110 starts the climb. It is a strangle, built without a single put." },
    { from: 0, to: 1, params: { target: "parabola", width: "20" }, caption: "A curve has no corners, so straight pieces can only come close. With strikes 20 apart, the largest gap is 2.5." },
    {
      from: 0,
      to: 1,
      params: { target: "parabola", width: "10" },
      predict: { question: "Now the strikes are twice as close. What happens to the largest gap of 2.5?", options: ["It falls to about 1.25", "It falls to about 0.6", "It stays, a curve is a curve"], answer: 1, reveal: "Half the distance, a quarter of the gap: 0.625." },
      caption: "The same bend everywhere needs the **same number of calls at every strike**. That is why a trader who wants to earn on squared moves buys options at all strikes at once.",
    },
  ],
  time: { name: "Instruments added", text: (t, { corners }) => `${Math.floor(t * (corners.length + 1) + 1e-9)} of ${corners.length + 1}` },
  world: ({ target, width }) => {
    const { f, corners: given, bend } = TARGETS[target];
    const h = Number(width);
    const corners = given ? Float64Array.from(given) : range(A + h, B - h, (B - A) / h - 2);
    const knots = [A, ...corners, B];
    const slopes = knots.slice(1).map((k, i) => (f(k) - f(knots[i])) / (k - knots[i]));
    return { corners, counts: corners.map((_, i) => slopes[i + 1] - slopes[i]), slope: slopes[0], start: f(A), f, gap: bend ? chordGap(bend, h) : 0 };
  },
  panels: ({ corners, counts, slope, start, f }, { target }) => {
    const top = target === "note" ? 16 : 26;
    const biggest = Math.max(...counts.map(Math.abs));
    /** how much of instrument k is in: 0 is the cash with the shares, then one strike after another */
    const part = (t: number, k: number) => ease(phase(t * (corners.length + 1), k, k + 0.9));
    return [
      chart({
        id: "shape",
        label: "The wanted payoff and what has been built so far",
        height: 340,
        span: 7,
        x: { min: A, max: B, label: "Share price on the last day" },
        y: { min: target === "note" ? -4 : -6, max: top, label: "Payoff" },
        draw: (p, t, ink) => {
          const S = range(A, B, 240);
          const built = (s: number) => start + slope * part(t, 0) * (s - A) + corners.reduce((sum, K, i) => sum + part(t, i + 1) * counts[i] * Math.max(s - K, 0), 0);
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          p.line(S, S.map(f), { color: ink.theory, width: 2.5, dash: [6, 4] });
          p.line(S, S.map(built), { color: ink.drift, width: 3 });
          corners.forEach((K, i) => part(t, i + 1) > 0 && p.dot(K, built(K), ink.drift, 4.5));
        },
      }),
      chart({
        id: "counts",
        label: "Number of calls at each strike",
        height: 340,
        span: 5,
        x: { min: A, max: B, label: "Strike" },
        y: { min: Math.min(0, ...counts) * 1.25, max: biggest * 1.25, label: "Calls bought (+) or sold (−)", format: (v) => num(v, 2) },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          corners.forEach((K, i) => p.bars([K - 1.5], 3, [counts[i] * part(t, i + 1)], counts[i] > 0 ? ink.drift : ink.random, { gap: 0 }));
        },
      }),
    ];
  },
  readouts: ({ corners, counts, slope, start, f, gap }, _, t) => {
    const done = Math.floor(t * (corners.length + 1) + 1e-9);
    let worst = 0;
    if (done > corners.length) for (const S of range(A, B, 480)) worst = Math.max(worst, Math.abs(start + slope * (S - A) + corners.reduce((sum, K, i) => sum + counts[i] * Math.max(S - K, 0), 0) - f(S)));
    return [
      { label: "Strikes used", value: String(Math.max(done - 1, 0)), ink: "drift" },
      done > corners.length ? { label: "Largest gap to the wanted payoff", value: num(worst, 3), theory: num(gap, 3), ink: "theory" } : { label: "Largest gap to the wanted payoff", value: "still building" },
    ];
  },
  legend: [
    { mark: "dash", ink: "theory", label: "The wanted payoff" },
    { mark: "line", ink: "drift", label: "Built so far, calls bought" },
    { mark: "bar", ink: "random", label: "Calls sold" },
  ],
});

export const scenes = { "stack-the-legs": stackTheLegs, "fair-straddle": fairStraddle, "bend-the-line": bendTheLine };
