import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { bestTrades, DAYS, errorOf, estimates, feesOf, hedgeByHand, HOUSE, OFF, RHYTHMS, sellers, totalError } from "./maths";

const PEOPLE = 60;
const boxes = scene<{ split: string; seed: number }, Float64Array[]>({
  title: "One look, or each box",
  description:
    "Sixty people estimate the weight of the same household. Each of them splits it into parts and guesses every part, and each guess is off by about a fifth, too high or too low. The lines show how far the running total is from the truth. With a hundred parts the lines wander up and down close to zero and end about eighty kilograms from it. With one part they would end about eight hundred kilograms away.",
  initial: { split: "100", seed: 8 },
  seconds: 8,
  controls: [
    { choice: "split", label: "The household is split into", options: ["1", "4", "25", "100", "400"].map((n) => ({ value: n, label: n === "1" ? "1 part" : `${n} parts` })) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "A mover estimates a household of 4,000 kg at a glance and is typically 20% off: 800 kg too high or too low. A second one looks at 100 boxes of 40 kg, one after the other, and is typically 20% off on each box as well, 8 kg. How far off is the total of the second one, typically?",
        min: 0,
        max: 800,
        step: 5,
        start: 800,
        truth: 80,
        format: (v) => `${num(v, 0)} kg`,
        why: "A hundred errors, some up and some down. They cancel for the most part. The sum of 100 independent errors is typically 10 times as large as one of them, and not 100 times.",
      },
      caption: "Each line is one mover who goes from box to box. The dashed curves show how far off the total typically is.",
    },
    {
      from: 0,
      to: 1,
      params: { split: "400" },
      predict: {
        question: "Now 400 parts of 10 kg instead of 100 parts of 40 kg. Four times the work. What does it do to the typical error of 80 kg?",
        options: ["It becomes 20 kg", "It becomes 40 kg", "It stays the same, because each guess is as bad as before"],
        answer: 1,
        reveal: "Each error is a quarter as large, and there are four times as many. Together $\\frac14 \\times \\sqrt4 = \\frac12$. Half the error costs four times the work.",
      },
      caption: "The cone is half as wide. **And its middle has never moved.** More parts make the total more exact. They do not make it larger or smaller on average.",
    },
    { from: 0, to: 1, params: { split: "4" }, caption: "Four parts, one for each room. The typical error is 400 kg. This mover saved a lot of time." },
  ],
  time: { name: "Part of the household seen", text: (t) => pct(t, 0) },
  world: ({ split, seed }) => estimates(Number(split), PEOPLE, seed),
  panels: (paths, { split }) => {
    const parts = Number(split);
    const top = Math.max(200, 2.6 * totalError(parts));
    const x = range(0, 100, parts);
    const ends = paths.map((p) => p[parts]);
    return [
      chart({
        id: "totals",
        label: "Error of the running total",
        height: 340,
        span: 12,
        x: { min: 0, max: 100, format: (v) => `${v}%`, label: "Part of the household seen" },
        y: { min: -top, max: top, label: "Error of the total so far, in kg", format: (v) => int(v) },
        margin: { left: 50 },
        reveal: true,
        still: (p, ink) => {
          for (const path of paths) p.line(x, path, { color: ink.random, width: 1, alpha: 0.45 });
        },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.drift, width: 1.75, dash: [] });
          for (const side of [-1, 1]) p.curve((v) => side * totalError(parts) * Math.sqrt(v / 100), { color: ink.theory, width: 2, dash: [6, 5], to: 100 * t });
        },
        over: (p, t, ink) => {
          if (t > 0.999) for (const e of ends) p.dot(100, e, ink.random, 2.5);
        },
      }),
    ];
  },
  readouts: (paths, { split }, t) => {
    const parts = Number(split);
    const ends = paths.map((p) => p[parts]);
    const size = Math.sqrt(ends.reduce((s, e) => s + e * e, 0) / PEOPLE);
    return [
      { label: "One part weighs", value: `${num(HOUSE / parts, 0)} kg` },
      { label: "Typical error of one guess", value: `${num((OFF * HOUSE) / parts, 0)} kg`, ink: "random" },
      { label: "Typical error of these 60 totals", value: t > 0.999 ? `${num(size, 0)} kg` : "not yet", ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "One person" },
    { mark: "dash", ink: "theory", label: "Typical size of the error" },
    { mark: "line", ink: "drift", label: "The true weight" },
  ],
});

const days = range(0, 12, DAYS);
type Hand = ReturnType<typeof hedgeByHand>;
const byHand = scene<{ a: number; b: number; c: number; d: number; seed: number }, Hand>({
  title: "Hedge by hand",
  description:
    "A game. You have sold a hundred calls with strike 100 and one year to go. On the left, the share price through the year and, on the same scale, the shares that are held: yours as orange stairs, those of the rule on the same four dates as blue stairs, and those of the rule every day as a thin line. On the right, the result so far of all three. The daily rule stays close to zero. The rule with four dates drifts away from it a little between two dates and does not come back. Your own line depends on how well your shares followed the delta.",
  initial: { a: 64, b: 64, c: 64, d: 64, seed: 31 },
  seconds: 12,
  controls: [
    { slider: "a", label: "Your shares, months 0 to 3", min: 0, max: 100, step: 1, text: (v) => String(v) },
    { slider: "b", label: "Your shares, months 3 to 6", min: 0, max: 100, step: 1, text: (v) => String(v) },
    { slider: "c", label: "Your shares, months 6 to 9", min: 0, max: 100, step: 1, text: (v) => String(v) },
    { slider: "d", label: "Your shares, months 9 to 12", min: 0, max: 100, step: 1, text: (v) => String(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.246,
      caption: "You have sold 100 calls with strike 100 for 1,045. The delta is 0.64, so everybody starts with 64 shares. Here are the first three months.",
    },
    {
      from: 0.246,
      to: 0.497,
      predict: {
        question: "Three months are over. A day later, on the first date, the share stands at 91. What does the rule do with its 64 shares?",
        options: ["It buys more, because they are cheap now", "It keeps them until the price recovers", "It sells some of them"],
        answer: 2,
        reveal: "The calls are further out of the money, so their delta is only 0.41. The rule sells 23 shares, after the price has fallen. It does this without any opinion on what comes next.",
      },
      caption: "You kept your 64 shares, and the share fell further. The orange line on the right shows what that costs.",
    },
    {
      from: 0.497,
      to: 1,
      caption: "At the end the share stands at 60. Keeping 64 shares has cost 1,765. The rule on four dates lost 409, nearly all of it in the second quarter: it held 41 shares while the price fell from 91 to 73. **The rule on every day lost 23.** We picked this year. Fewer than one in a hundred ends so low.",
    },
  ],
  time: { name: "Time", text: (t) => `month ${num(12 * t, 1)}` },
  world: ({ a, b, c, d, seed }) => hedgeByHand([a, b, c, d], seed),
  panels: ({ price, byHand: me, byQuarter, byDay }) => {
    const wide = Math.max(300, ...[me, byQuarter, byDay].flatMap((x) => [Math.max(...x.result), -Math.min(...x.result)])) * 1.1;
    const upto = (t: number) => Math.round(t * DAYS) + 1;
    return [
      chart({
        id: "price",
        label: "Share price, and shares held against 100 sold calls",
        height: 340,
        span: 7,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: 0, max: 175, ticks: [0, 25, 50, 75, 100, 125, 150], label: "Share price, and shares held" },
        margin: { left: 36 },
        scrub: true,
        draw: (p, t, ink) => {
          for (const m of [3, 6, 9]) p.rule("x", m, { color: ink.ink3, width: 1, alpha: 0.6 });
          p.line(days, byDay.held, { color: ink.theory, width: 1.5, count: Math.min(upto(t), DAYS) });
          p.line(days, byQuarter.held, { color: ink.drift, width: 2.5, count: upto(t) });
          p.line(days, me.held, { color: ink.random, width: 2.75, count: upto(t) });
          p.line(days, price, { color: ink.ink, width: 2.25, count: upto(t) });
          p.note("share price", 0.15, 122, { color: ink.ink });
        },
        over: (p, t, ink) => p.dot(12 * t, price[upto(t) - 1], ink.ink, 5),
      }),
      chart({
        id: "result",
        label: "Result so far",
        height: 340,
        span: 5,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: -wide, max: wide, label: "Result so far, for 100 calls", format: (v) => int(v) },
        margin: { left: 46 },
        scrub: true,
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          p.line(days, byDay.result, { color: ink.theory, width: 1.75, count: upto(t) });
          p.line(days, byQuarter.result, { color: ink.drift, width: 2.25, count: upto(t) });
          p.line(days, me.result, { color: ink.random, width: 2.75, count: upto(t) });
        },
        over: (p, t, ink) => p.dot(12 * t, me.result[upto(t) - 1], ink.random, 5),
      }),
    ];
  },
  readouts: ({ price, byHand: me, byQuarter, byDay }, _, t) => {
    const i = Math.round(t * DAYS);
    return [
      { label: "Share price", value: num(price[i], 1) },
      { label: "Your result", value: int(me.result[i]), ink: "random" },
      { label: "The rule, on the same dates", value: int(byQuarter.result[i]), ink: "drift" },
      { label: "The rule, every day", value: int(byDay.result[i]), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Your hand" },
    { mark: "line", ink: "drift", label: "The rule, four dates" },
    { mark: "line", ink: "theory", label: "The rule, every day" },
  ],
});

const CROWD = 50;
const LOW = 3;
const HIGH = 700;
const cache = new Map<number, ReturnType<typeof sellers>[]>();
const crowd = (seed: number) => {
  if (!cache.has(seed)) cache.set(seed, RHYTHMS.map((n, i) => sellers(n, CROWD, 100 * seed + i)));
  return cache.get(seed)!;
};
const tradesAt = (t: number) => 4 * (504 / 4) ** t;
const rhythm = (n: number) => `${num(n, 0)} trades a year`;

const valley = scene<{ fee: number; k: number; seed: number }, { results: Float64Array[] }>({
  title: "Fees against error",
  description:
    "On the left, fifty sellers for each of seven trading rhythms, from four times a year to twice a day. Each dot is the result of one seller after fees. With rare trading the dots are far apart and centred near zero. With frequent trading they are close together, and the whole group has sunk by the fees. On the right, the average fees rise with the root of the number of trades, the typical error falls with it, and their sum has the shape of a wide valley. A higher fee moves the lowest point towards fewer trades.",
  initial: { fee: 0.5, k: 1, seed: 6 },
  seconds: 8,
  controls: [
    { slider: "fee", label: "Fee on each amount traded", min: 0.05, max: 0.5, step: 0.05, text: (v) => `${num(v, 2)}%` },
    { slider: "k", label: "Typical errors to cover", min: 1, max: 3, step: 0.5, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "You have sold the call of this module and hedge it for a year. Each trade costs 0.5% of the amount. You want the sum of the average fees and one typical error to be as small as possible. How many times in the year should you trade?",
        min: 4,
        max: 504,
        step: 1,
        start: 252,
        truth: 44,
        format: (v) => `${num(v, 0)} times`,
        why: "Trading daily costs 2.4 in fees to save an error that is small already. At the lowest point the two parts are equal, and that is at about 44 trades, a little less than one a week.",
      },
      caption: "Left, single sellers. Right, what they pay on average (blue), how far they typically are from that average (orange), and the sum.",
    },
    {
      from: 0,
      to: 1,
      params: { fee: 0.1 },
      predict: {
        question: "Now the fee is 0.1%, a fifth of what it was. How many trades are best now?",
        options: ["Five times as many", "The same number", "Twenty-five times as many"],
        answer: 0,
        reveal: "The best number is in proportion to one over the fee: about 222 trades. With small fees the fees start to hurt only later.",
      },
      caption: "Look at the bottom of the valley. Between 100 and 500 trades the sum changes by less than a tenth. **The exact number does not matter. The order of magnitude does.**",
    },
    { from: 0, to: 1, params: { fee: 0.1, k: 2 }, caption: "Somebody more careful wants to cover two typical errors. The best number doubles, and the money to set aside grows by the root of two." },
  ],
  time: { name: "Rhythm", text: (t) => rhythm(tradesAt(t)) },
  world: ({ fee, seed }) => ({ results: crowd(seed).map(({ error, traded }) => error.map((e, i) => e - (fee / 100) * traded[i])) }),
  panels: ({ results }, { fee, k }) => {
    const c = fee / 100;
    const sum = (n: number) => feesOf(n, c) + k * errorOf(n);
    const ticks = [4, 12, 52, 252];
    const axis = { min: LOW, max: HIGH, log: true, ticks, format: (v: number) => num(v, 0), label: "Trades in a year" };
    const top = Math.max(4, 1.12 * Math.max(sum(4), sum(504)));
    return [
      chart({
        id: "dots",
        label: "Result of each seller after fees",
        height: 340,
        span: 6,
        x: axis,
        y: { min: -10, max: 7, ticks: [-9, -6, -3, 0, 3, 6], label: "Result after fees, one call" },
        margin: { left: 34 },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          results.forEach((group, i) => {
            if (RHYTHMS[i] > tradesAt(t) * 1.001) return;
            group.forEach((y, j) => p.dot(RHYTHMS[i] * (1 + 0.16 * ((j % 7) / 3 - 1)), Math.max(-9.8, y), ink.random, 1.8));
          });
          const n = range(Math.log(4), Math.log(Math.max(4.05, tradesAt(t))), 60).map(Math.exp);
          p.line(n, n.map((m) => -feesOf(m, c)), { color: ink.drift, width: 2.75 });
        },
      }),
      chart({
        id: "valley",
        label: "Average fees, typical error and their sum",
        height: 340,
        span: 6,
        x: axis,
        y: { min: 0, max: top, label: "Money, for one call" },
        margin: { left: 32 },
        draw: (p, t, ink) => {
          const n = range(Math.log(4), Math.log(Math.max(4.05, tradesAt(t))), 80).map(Math.exp);
          p.line(n, n.map((m) => feesOf(m, c)), { color: ink.drift, width: 2.25 });
          p.line(n, n.map((m) => k * errorOf(m)), { color: ink.random, width: 2.25 });
          p.line(n, n.map(sum), { color: ink.theory, width: 3 });
          const best = bestTrades(c, k);
          if (tradesAt(t) >= best) {
            p.rule("x", best, { color: ink.theory, width: 1.25 });
            p.dot(best, sum(best), ink.theory, 5.5);
          }
        },
      }),
    ];
  },
  readouts: (_, { fee, k }, t) => {
    const n = tradesAt(t);
    const c = fee / 100;
    return [
      { label: "Trades in the year", value: num(n, 0) },
      { label: "Fees, on average", value: num(feesOf(n, c), 2), ink: "drift" },
      { label: k === 1 ? "Typical error" : `${num(k, 1)} typical errors`, value: num(k * errorOf(n), 2), ink: "random" },
      { label: "Sum", value: num(feesOf(n, c) + k * errorOf(n), 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Fees, on average" },
    { mark: "line", ink: "random", label: "Typical error of the hedge" },
    { mark: "line", ink: "theory", label: "The sum" },
  ],
});

export const scenes = { "one-look-or-each-box": boxes, "hedge-by-hand": byHand, "fees-against-error": valley };
