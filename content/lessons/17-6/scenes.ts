import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { breakEven, carry, DATES, DELAY, exposures, fairRate, FOOD, futures, gains, interest, MONTHS, STEP, stuck, swapValue } from "./maths";

const SAVER = 0.03;

const caterer = scene<{ rate: number }, { own: number[]; safe: number[] }>({
  title: "Paid three months later",
  description:
    "A caterer buys food for 10,000 at the start of each month. The guests pay the same amount three months later. Left: money spent and money received, as two staircases. The gap between them grows to 30,000 and then stays. Right: the interest on this gap. A lower line shows what it would be at a safe rate of 3 percent, and the upper one what this caterer pays. At 8 percent the first year costs 2,200, and 1,375 of it is more than the safe rate.",
  initial: { rate: 0.08 },
  seconds: 9,
  controls: [{ slider: "rate", label: "The caterer borrows at", min: 0.03, max: 0.12, step: 0.01, text: (v) => pct(v, 0) }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Each month a caterer spends 10,000 on food. The guests pay the same amount, but three months later. How much has the caterer borrowed after a year?",
        min: 0,
        max: 120000,
        step: 1000,
        start: 10000,
        truth: 30000,
        format: (v) => int(v),
        why: "Three months of food are always out: paid for, and not yet paid back. The gap stops growing after the third month, but it never closes while the business runs.",
      },
      caption: "The distance between the two staircases is money that somebody has to lend. **Nobody here loses money on a bill, and still the waiting costs something.**",
    },
    {
      from: 0,
      to: 1,
      params: { rate: 0.03 },
      predict: { question: "A second caterer has the same guests and borrows at the safe rate of 3%. What is different?", options: ["Less money is stuck", "The guests pay sooner", "Only the interest"], answer: 2, reveal: "The same 30,000 are out. The first caterer pays more for them, because lenders fear that this caterer may fail, or simply lend less gladly." },
      caption: "Same guests, same bills, same gap. **Does the first caterer's expensive bank belong on the guests' bill?** That is the question of this lesson.",
    },
    { from: 0, to: 1, params: { rate: 0.12 }, caption: "At 12% the first year costs 3,300. If the bill leaves this out, the caterer pays it alone. If it contains it, the guests may go to the other one." },
  ],
  time: { name: "Months", text: (t) => `month ${int(t * MONTHS)}` },
  world: ({ rate }) => ({
    own: Array.from({ length: MONTHS + 1 }, (_, m) => interest(m, rate)),
    safe: Array.from({ length: MONTHS + 1 }, (_, m) => interest(m, SAVER)),
  }),
  panels: ({ own, safe }) => {
    const months = Array.from({ length: MONTHS + 1 }, (_, m) => m);
    const stairs = (late: number, t: number) => {
      const x = [0];
      const y = [0];
      for (let m = 0; m < MONTHS && m <= t * MONTHS; m++) {
        const total = FOOD * Math.max(0, m + 1 - late);
        x.push(m, Math.min(m + 1, t * MONTHS));
        y.push(total, total);
      }
      return [x, y] as const;
    };
    return [
      chart({
        id: "gap",
        label: "Money spent, and money received",
        height: 320,
        span: 7,
        x: { min: 0, max: MONTHS, label: "Months" },
        y: { min: 0, max: 130000, label: "Total so far, in thousands", format: (v) => int(v / 1000) },
        draw: (p, t, ink) => {
          const [x, spent] = stairs(0, t);
          const [, back] = stairs(DELAY, t);
          p.band(x, back, spent, ink.random, 0.25);
          p.line(x, spent, { color: ink.random, width: 2.5 });
          p.line(x, back, { color: ink.drift, width: 2.5 });
        },
      }),
      chart({
        id: "interest",
        label: "Interest paid so far",
        height: 320,
        span: 5,
        x: { min: 0, max: MONTHS, label: "Months" },
        y: { min: 0, max: 3500, label: "Interest", format: (v) => int(v) },
        draw: (p, t, ink) => {
          const count = Math.floor(t * MONTHS) + 1;
          p.band(months.slice(0, count), safe.slice(0, count), own.slice(0, count), ink.random, 0.25);
          p.line(months, own, { color: ink.random, width: 2.5, count });
          p.line(months, safe, { color: ink.theory, width: 2, dash: [6, 4], count });
        },
      }),
    ];
  },
  readouts: ({ own, safe }, _, t) => {
    const m = Math.min(MONTHS, Math.floor(t * MONTHS));
    return [
      { label: "Money that is out", value: int(stuck(Math.min(MONTHS, m + 1))), ink: "random" },
      { label: "Interest paid", value: int(own[m]), ink: "random" },
      { label: "At the safe rate", value: int(safe[m]), ink: "theory" },
      { label: "Difference", value: int(own[m] - safe[m]) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Spent (left), interest of this caterer (right)" },
    { mark: "line", ink: "drift", label: "Received" },
    { mark: "dash", ink: "theory", label: "Interest at the safe rate" },
  ],
});

const LOW = 96;
const HIGH = 102;
const at = (t: number) => LOW + (HIGH - LOW) * t;

const whose = scene<{ q: string }, { q: number }>({
  title: "One price, two answers",
  description:
    "A client promises to pay 102 in one year for certain. The safe rate is 2 percent, so this promise is worth 100. A bank borrows money at a fair rate, pays the client, and waits. Three lines show who gains, for every price that the bank pays today. All together break even at 100. The shareholders break even at 98.50 if the bank fails with a chance of 2.5 percent, because their loan costs 3.55 percent. The difference goes to the old creditors of the bank. If the bank cannot fail, all lines meet at 100.",
  initial: { q: "0.025" },
  seconds: 8,
  controls: [
    {
      choice: "q",
      label: "Chance that the bank fails",
      options: [
        { value: "0", label: "0%" },
        { value: "0.025", label: "2.5%" },
        { value: "0.05", label: "5%" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A client will pay 102 in one year, for certain. The safe rate is 2%, so the promise is worth 100. Your bank must borrow the money, and pays 3.55%, because it may fail itself. What is the highest price at which the bank's shareholders do not lose?",
        min: 95,
        max: 102,
        step: 0.1,
        start: 100,
        truth: 98.5,
        format: (v) => num(v, 1),
        why: "They get 102 and pay back the loan with 3.55%: 102 / 1.0355 = 98.50. In the case of a failure they get nothing either way.",
      },
      caption: "Follow the blue line: it crosses zero at 98.50. **The teal line, for everybody with a claim on the bank together, crosses at 100.**",
    },
    {
      from: 0,
      to: (98.5 - LOW) / (HIGH - LOW),
      predict: { question: "The bank pays 98.50 for something worth 100. The shareholders gain nothing. Who has the 1.50?", options: ["The new lenders", "The old creditors", "Nobody, it is a cost"], answer: 1, reveal: "If the bank fails, the 102 still arrive, and the new lenders get only 40% of their claim. What is left goes to the old creditors." },
      caption: "At 98.50 the orange line stands at 1.50. **The extra interest is not lost. It moves from the owners to the creditors.**",
    },
    { from: 0, to: 1, params: { q: "0.05" }, caption: "With a chance of 5% the bank borrows at 5.15%, and its owners would pay only 97. The promise of the client is the same as before." },
  ],
  time: { name: "Price paid today", text: (t) => `price ${num(at(t), 2)}` },
  world: ({ q }) => ({ q: Number(q) }),
  panels: ({ q }) => {
    const x = Array.from(range(LOW, HIGH, 60));
    const count = (t: number) => Math.round(t * 60) + 1;
    const line = (pick: (g: ReturnType<typeof gains>) => number) => x.map((k) => pick(gains(k, q)));
    return [
      chart({
        id: "gains",
        label: "Gain today, by the price that the bank pays",
        height: 340,
        span: 12,
        scrub: true,
        x: { min: LOW, max: HIGH, label: "Price paid to the client today" },
        y: { min: -5, max: 5, label: "Gain, in today's money" },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          p.line(x, line((g) => g.together), { color: ink.theory, width: 2.75, count: count(t) });
          p.line(x, line((g) => g.creditors), { color: ink.random, width: 2.75, count: count(t) });
          p.line(x, line((g) => g.owners), { color: ink.drift, width: 2.75, count: count(t) });
        },
        over: (p, t, ink) => {
          const g = gains(at(t), q);
          p.dot(at(t), g.together, ink.theory, 5);
          p.dot(at(t), g.creditors, ink.random, 5);
          p.dot(at(t), g.owners, ink.drift, 5);
        },
      }),
    ];
  },
  readouts: ({ q }, _, t) => {
    const g = gains(at(t), q);
    return [
      { label: "Shareholders", value: num(g.owners, 2), ink: "drift" },
      { label: "Old creditors", value: num(g.creditors, 2), ink: "random" },
      { label: "All together", value: num(g.together, 2), ink: "theory" },
      { label: "Shareholders break even at", value: num(breakEven(q), 2) },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Shareholders" },
    { mark: "line", ink: "random", label: "Old creditors" },
    { mark: "line", ink: "theory", label: "All together" },
  ],
});

const PATHS = 50;
const YEARS = DATES * STEP;
const RATES: Record<string, number> = { low: 0.02, fair: fairRate(), high: 0.04 };

const swap = scene<{ fixed: string; seed: number }, { paths: Float64Array[]; cost: Float64Array; saved: Float64Array; start: number }>({
  title: "Money for a swap",
  description:
    "A bank has a ten year swap with a client who gives no margin, and an opposite swap with a dealer that is margined every day. When the client owes the bank, the bank has paid the same amount to the dealer and must borrow it. When the bank owes the client, it holds the dealer's money and saves interest. Left: the value of the client's swap in many futures. Right: extra interest paid and saved, added up in today's money, at one percent above the overnight rate. With a fixed rate of 2 percent the client owes 8.10 at the start, and the adjustment is 0.37. At the fair rate cost and saving nearly cancel. At 4 percent the bank saves money.",
  initial: { fixed: "low", seed: 3 },
  seconds: 10,
  controls: [
    {
      choice: "fixed",
      label: "The bank pays a fixed rate of",
      options: [
        { value: "low", label: "2%" },
        { value: "fair", label: "2.94%, the fair rate" },
        { value: "high", label: "4%" },
      ],
    },
    { seed: true, label: "Other futures" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A client owes your bank 8.10 on a ten year swap and gives no margin. You have paid the 8.10 to the dealer with whom you hedged, and you borrow at 1% above the overnight rate. How much extra interest is this over the ten years, in today's money?",
        min: 0,
        max: 1.5,
        step: 0.01,
        start: 0.81,
        truth: 0.37,
        format: (v) => num(v, 2),
        why: "8.10 for ten years at 1% would be 0.81. But the debt of the client shrinks with every payment, and money of later years is worth less today.",
      },
      caption: "Each thin line is one future. While it is above zero, the bank borrows. **The extra interest follows the average height of the lines, not the size of the contract.**",
    },
    {
      from: 0,
      to: 1,
      params: { fixed: "fair" },
      predict: { question: "Now the swap is worth nothing at the start. How large are cost and saving?", options: ["Both are zero", "Both about 0.17, and they nearly cancel", "Only the cost counts"], answer: 1, reveal: "In half of the futures the client comes to owe the bank, and in the other half the bank owes the client. The bank borrows in one case and saves interest in the other." },
      caption: "**This is why banks add up the funding of all their contracts first.** A contract that brings money in lowers the need of the others.",
    },
    { from: 0, to: 1, params: { fixed: "high" }, caption: "Here the bank owes the client from the start, and works with the money that the dealer has deposited. Funding is a benefit. **A contract without margin is also a loan,** in one direction or the other." },
  ],
  time: { name: "Years", text: (t) => `year ${num(t * YEARS, 1)}` },
  world: ({ fixed, seed }) => {
    const rate = RATES[fixed];
    const { get, owe } = exposures(rate);
    return { paths: futures(PATHS, rate, seed), cost: carry(get, 0.01), saved: carry(owe, 0.01), start: swapValue(0.03, 0, rate) };
  },
  panels: ({ paths, cost, saved }) => {
    const years = Array.from({ length: DATES + 1 }, (_, k) => k * STEP);
    const count = (t: number) => Math.floor(t * DATES) + 1;
    return [
      chart({
        id: "value",
        label: "Value of the swap to the bank",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: YEARS, label: "Years" },
        y: { min: -25, max: 25, label: "What the client owes, of 100" },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          for (const path of paths) p.line(years, path, { color: ink.random, width: 1.25, alpha: 0.4, count: count(t) });
        },
      }),
      chart({
        id: "sum",
        label: "Extra interest so far, in today's money",
        height: 330,
        span: 5,
        x: { min: 0, max: YEARS, label: "Years" },
        y: { min: -0.55, max: 0.55, label: "Paid above, saved below" },
        draw: (p, t, ink) => {
          const n = count(t);
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          p.line(years, cost, { color: ink.random, width: 2.5, count: n });
          p.line(years, saved.map((v) => -v), { color: ink.drift, width: 2.5, count: n });
          p.line(years, cost.map((v, k) => v - saved[k]), { color: ink.theory, width: 2.75, count: n });
        },
      }),
    ];
  },
  readouts: ({ cost, saved, start }, _, t) => {
    const k = Math.floor(t * DATES);
    return [
      { label: "The client owes today", value: num(start, 2) },
      { label: "Interest paid", value: num(cost[k], 2), ink: "random" },
      { label: "Interest saved", value: num(saved[k], 2), ink: "drift" },
      { label: "Funding adjustment", value: num(cost[k] - saved[k], 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Futures (left), interest paid (right)" },
    { mark: "line", ink: "drift", label: "Interest saved" },
    { mark: "line", ink: "theory", label: "Both together" },
  ],
});

export const scenes = { "paid-three-months-later": caterer, "one-price-two-answers": whose, "money-for-a-swap": swap };
