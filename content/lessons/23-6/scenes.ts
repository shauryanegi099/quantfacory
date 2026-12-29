import { chart, range, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { buyer, hedge, LEND, LEVELS, PAYS, read, seller, solve, type Contract, type Hedge, type Solution } from "./maths";

const percent = (v: number, digits: number) => `${num(100 * v, digits)}%`;
const SEEN = range(60, 140, 160);
const level = (t: number) => Math.min(LEVELS, Math.round(t * LEVELS));
const CONTRACTS = [
  { value: "call", label: "call, strike 100" },
  { value: "put", label: "put, strike 100" },
  { value: "both", label: "call and put" },
  { value: "spread", label: "spread, 95 and 105" },
];

const back = scene<{ contract: string; ask: number }, { two: Solution; one: Solution }>({
  title: "Back from the end",
  description:
    "The value of a sold call, solved backwards from the day of payment to today. At the end the value is the payoff, a line with a kink at 100. Step by step the curve becomes smooth and rises. If the copy could borrow at 2 percent, the price today would be 8.9. The bank asks 6 percent, and the copy of a call always owes money, so the seller needs 11.0. The right panel shows how much the copy owes at each share price. For a put the copy owes nothing, and the price stays at 6.9.",
  initial: { contract: "call", ask: 0.06 },
  seconds: 9,
  controls: [
    { choice: "contract", label: "You sold a", options: CONTRACTS },
    { slider: "ask", label: "The bank asks (it pays 2%)", min: 0.02, max: 0.1, step: 0.01, text: (v) => percent(v, 0) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A one-year call at the money costs 8.9 if everybody borrows and lends at 2%. But your bank pays 2% and asks 6%. You sell the call and copy it with shares. How much do you need?",
        min: 5,
        max: 15,
        step: 0.1,
        start: 8.9,
        truth: 11,
        format: (v) => num(v, 1),
        why: "The copy of a call holds more in shares than it is worth. The rest is borrowed, about 55 at the start, and this debt costs 4% a year more than in the usual formula.",
      },
      caption: "We know the value only at the end, so we start there and go back. In each small step two things are found: **the value, and the money in shares.** What is missing is borrowed, and its cost is added.",
    },
    {
      from: 0,
      to: 1,
      params: { contract: "put" },
      predict: {
        question: "Now you sold a put. To copy it you sell shares short and put the money into the bank. What does the 6% do to your price?",
        options: ["It rises too", "It does not change", "It falls"],
        answer: 1,
        reveal: "The copy of a put never owes money. It lends, and for lending the rate is still 2%.",
      },
      caption: "The curves lie on each other. **The higher rate matters only where money is borrowed.**",
    },
    { from: 0, to: 1, params: { contract: "spread" }, caption: "A spread pays 10 at most. Near 100 its copy borrows, and far above it lends. **So neither rate alone gives the right price.** The equation has to decide at every point." },
  ],
  time: { name: "Months before the end", text: (t) => num((12 * level(t)) / LEVELS, 1) },
  world: ({ contract, ask }) => ({ two: solve(contract as Contract, LEND, ask), one: solve(contract as Contract, LEND, LEND) }),
  panels: ({ two, one }, { contract }) => {
    const pays = SEEN.map(PAYS[contract as Contract]);
    const owed = two.money.map((m, i) => SEEN.map((S) => Math.max(read(m, S) - read(two.value[i], S), 0)));
    const top = Math.max(...pays);
    return [
      chart({
        id: "value",
        label: "Value of the copy, by share price",
        height: 340,
        span: 7,
        x: { min: 60, max: 140, ticks: [60, 80, 100, 120, 140], label: "Share price" },
        y: { min: 0, max: top * 1.12, label: "Value" },
        still: (p, ink) => p.line(SEEN, pays, { color: ink.ink3, width: 1.5, dash: [2, 4] }),
        draw: (p, t, ink) => {
          p.line(SEEN, SEEN.map((S) => read(one.value[level(t)], S)), { color: ink.theory, width: 2.5, dash: [6, 4] });
          p.line(SEEN, SEEN.map((S) => read(two.value[level(t)], S)), { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => p.dot(100, read(two.value[level(t)], 100), ink.drift),
      }),
      chart({
        id: "owed",
        label: "What the copy owes the bank",
        height: 340,
        span: 5,
        x: { min: 60, max: 140, ticks: [60, 80, 100, 120, 140], label: "Share price" },
        y: { min: 0, max: Math.max(20, 1.1 * Math.max(...owed.flatMap((o, i) => (i > 2 ? Array.from(o) : [0])))), label: "Money owed" },
        draw: (p, t, ink) => p.line(SEEN, owed[level(t)], { color: ink.random, width: 3 }),
        over: (p, t, ink) => p.dot(100, owed[level(t)][80], ink.random),
      }),
    ];
  },
  readouts: ({ two, one }, _, t) => {
    const i = level(t);
    return [
      { label: "Needed at 100", value: num(read(two.value[i], 100), 2), ink: "drift" },
      { label: "With 2% for all", value: num(read(one.value[i], 100), 2), ink: "theory" },
      { label: "Owed at 100", value: num(Math.max(0, read(two.money[i], 100) - read(two.value[i], 100)), 0), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Lend at 2%, borrow at the higher rate" },
    { mark: "dash", ink: "theory", label: "2% for everything" },
    { mark: "line", ink: "random", label: "Owed" },
    { mark: "dash", ink: "ink3", label: "Payoff" },
  ],
});

const ASKS = range(LEND, 0.1, 16);
const ask = (t: number) => Math.min(16, Math.round(16 * t));

interface Gap {
  sell: Float64Array;
  buy: Float64Array;
  apart: Float64Array;
  joint: Float64Array;
}

const gap = scene<{ contract: string }, Gap>({
  title: "Two prices for one contract",
  description:
    "The bank pays 2 percent, and the rate it asks rises from 2 to 10 percent. For a call, the seller needs more and more, 11.0 at 6 percent, while a buyer who hedges can pay 8.9 at any rate. Between the two prices nobody can earn anything for sure. The right panel compares a spread made of two calls. As two separate deals it costs 7.2 at 6 percent. Hedged as one position it costs 5.5.",
  initial: { contract: "call" },
  seconds: 8,
  controls: [{ choice: "contract", label: "Left: price of a", options: CONTRACTS }],
  steps: [
    {
      from: 0,
      to: 0.5,
      predict: {
        question: "The bank raises the rate it asks. The seller of a call needs a higher price. What can a buyer pay who hedges the call by selling shares short?",
        options: ["More, too", "The same as before", "Less"],
        answer: 1,
        reveal: "The buyer's hedge is short of shares and has money in the bank. The rate for borrowing does not touch it.",
      },
      caption: "The lines open like a wedge. At 6% the seller needs 11.0, and the buyer pays 8.9. **In between is a range of prices, not one price.**",
    },
    { from: 0.5, to: 1, caption: "On the right, a spread. Two separate deals cost 7.2 at 6%, and one common deal 5.5. **Debts and savings of the two hedges cancel each other, but only if they are hedged together.**" },
    { from: 0, to: 1, params: { contract: "both" }, caption: "A call and a put together. Now both prices move away from the old one. The gap is still smaller than the two gaps added up." },
  ],
  time: { name: "The bank asks", text: (t) => percent(ASKS[ask(t)], 1) },
  world: ({ contract }) => {
    const c = contract as Contract;
    const sell = ASKS.map((R) => seller(c, R));
    const buy = ASKS.map((R) => buyer(c, R));
    return { sell, buy, apart: ASKS.map((R) => seller("call95", R) - buyer("call105", R)), joint: ASKS.map((R) => seller("spread", R)) };
  },
  panels: ({ sell, buy, apart, joint }) => {
    const x = ASKS.map((v) => 100 * v);
    const low = Math.min(...buy);
    const high = Math.max(...sell);
    return [
      chart({
        id: "wedge",
        label: "Price of the contract",
        height: 340,
        span: 7,
        x: { min: 2, max: 10, ticks: [2, 4, 6, 8, 10], format: (v) => `${num(v, 0)}%`, label: "Rate for borrowing" },
        y: { min: low - 0.25 * (high - low), max: high + 0.15 * (high - low), label: "Price" },
        draw: (p, t, ink) => {
          const n = ask(t) + 1;
          if (n > 1) p.band(x.slice(0, n), buy.slice(0, n), sell.slice(0, n), ink.drift, 0.15);
          p.line(x, sell, { color: ink.random, width: 3, count: n });
          p.line(x, buy, { color: ink.drift, width: 3, count: n });
        },
        over: (p, t, ink) => {
          p.dot(x[ask(t)], sell[ask(t)], ink.random);
          p.dot(x[ask(t)], buy[ask(t)], ink.drift);
        },
      }),
      chart({
        id: "together",
        label: "A spread: two deals or one",
        height: 340,
        span: 5,
        x: { min: 2, max: 10, ticks: [2, 4, 6, 8, 10], format: (v) => `${num(v, 0)}%`, label: "Rate for borrowing" },
        y: { min: 0, max: 1.1 * apart[16], label: "Price of the spread" },
        still: (p, ink) => {
          p.line(x, apart, { color: ink.ink3, width: 2.5, dash: [6, 4] });
          p.line(x, joint, { color: ink.theory, width: 3 });
        },
        over: (p, t, ink) => {
          p.dot(x[ask(t)], apart[ask(t)], ink.ink3);
          p.dot(x[ask(t)], joint[ask(t)], ink.theory);
        },
      }),
    ];
  },
  readouts: ({ sell, buy, apart, joint }, _, t) => [
    { label: "Seller needs", value: num(sell[ask(t)], 2), ink: "random" },
    { label: "Buyer can pay", value: num(buy[ask(t)], 2), ink: "drift" },
    { label: "Spread: two deals, one deal", value: `${num(apart[ask(t)], 1)}, ${num(joint[ask(t)], 1)}`, ink: "theory" },
  ],
  legend: [
    { mark: "line", ink: "random", label: "Seller" },
    { mark: "line", ink: "drift", label: "Buyer" },
    { mark: "dash", ink: "ink3", label: "Two deals" },
    { mark: "line", ink: "theory", label: "One deal" },
  ],
});

const day = (t: number) => Math.max(1, Math.round(t * 252));
const short = scene<{ seed: number }, Hedge>({
  title: "Start with too little",
  description:
    "A year with a sold call, hedged once a day. The bank pays 2 percent and asks 6. One seller charged 11.0, the other one 8.9, the price from the usual formula. Both hold the same shares. The first one ends within a few tenths of what must be paid. The second one is behind from the start, and the gap grows to 2.2. The right panel shows what the first seller owes the bank on each day.",
  initial: { seed: 9 },
  seconds: 9,
  controls: [{ seed: true }],
  steps: [
    {
      from: 0,
      to: 0.5,
      predict: {
        question: "Two sellers hold the same shares on every day. One charged 11.0 for the call, the other 8.9. Both borrow at 6%. Can the second one catch up?",
        options: ["Yes, if the share rises", "Yes, if the share falls", "No, on no path"],
        answer: 2,
        reveal: "Both win and lose the same on the shares. The difference is only a debt of 2.1, and on it the bank asks interest.",
      },
      caption: "The two lines run side by side. The share price moves both in the same way.",
    },
    { from: 0.5, to: 1, caption: "At the end the first seller has what must be paid, up to a few tenths. The second one lacks about 2.2. **It is not bad luck. It is the cost of the debt, which the usual formula left out.**" },
    { from: 0, to: 1, params: { seed: 7 }, caption: "Another year, in which the share falls and nothing must be paid. The second seller is behind by the same amount." },
  ],
  time: { name: "Day", text: (t) => num(day(t), 0) },
  world: ({ seed }) => hedge(seed),
  panels: (h) => {
    const all = [...h.enough, ...h.little, h.pays];
    const owe = Math.max(...h.owed);
    return [
      chart({
        id: "copies",
        label: "Value of the two copies",
        height: 340,
        span: 7,
        x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Year" },
        y: { min: Math.min(-3, ...all) - 1, max: 1.1 * Math.max(...all), label: "Value" },
        still: (p, ink) => p.rule("y", h.pays, { color: ink.theory, width: 2, dash: [6, 4] }),
        draw: (p, t, ink) => {
          p.line(h.time, h.little, { color: ink.random, width: 2.5, count: day(t) + 1 });
          p.line(h.time, h.enough, { color: ink.drift, width: 2.5, count: day(t) + 1 });
        },
        over: (p, t, ink) => {
          p.dot(h.time[day(t)], h.little[day(t)], ink.random);
          p.dot(h.time[day(t)], h.enough[day(t)], ink.drift);
        },
      }),
      chart({
        id: "debt",
        label: "Owed to the bank",
        height: 340,
        span: 5,
        x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Year" },
        y: { min: 0, max: 1.1 * owe, label: "Money owed" },
        draw: (p, t, ink) => p.line(h.time, h.owed, { color: ink.ink3, width: 2.5, count: day(t) + 1 }),
        over: (p, t, ink) => p.dot(h.time[day(t)], h.owed[day(t)], ink.ink3),
      }),
    ];
  },
  readouts: (h, _, t) => [
    { label: "Charged 11.0, has now", value: num(h.enough[day(t)], 1), ink: "drift" },
    { label: "Charged 8.9, has now", value: num(h.little[day(t)], 1), ink: "random" },
    { label: "Must be paid at the end", value: num(h.pays, 1), ink: "theory" },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Charged 11.0" },
    { mark: "line", ink: "random", label: "Charged 8.9" },
    { mark: "dash", ink: "theory", label: "Payoff at the end" },
    { mark: "line", ink: "ink3", label: "Owed" },
  ],
});

export const scenes = { "back-from-the-end": back, "two-prices-for-one-contract": gap, "start-with-too-little": short };
