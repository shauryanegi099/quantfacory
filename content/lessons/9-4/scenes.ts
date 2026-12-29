import { chart, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { account, carry, DAYS, DRIFT, forward, gap, LEVEL, SIZE, TERM, type Account, type Carry, type Gap } from "./maths";

/** The last index whose time is not after x. */
function seen(time: Float64Array, x: number): number {
  let i = 0;
  while (i + 1 < time.length && time[i + 1] <= x + 1e-9) i++;
  return i;
}
const signed = (v: number, digits = 2) => `${v > 0 ? "+" : ""}${num(v, digits)}`;

/** Buy now with borrowed money, sell forward. The price may go anywhere. */
const cashAndCarry = scene<{ agreed: number; r: number; q: number; seed: number }, Carry>({
  title: "Sell later, buy now",
  description: "Forty possible paths of a share spread out from 100 over one year. Their average, a dashed line, climbs to 112. A second chart follows the thickest of the paths through the books of somebody who sold the share forward and bought one with a loan on the same day. One line goes up and down with the share, the other is its mirror image, and the sum of the two is an almost flat line.",
  initial: { agreed: 112, r: 0.05, q: 0, seed: 3 },
  seconds: 9,
  controls: [
    { slider: "agreed", label: "Price agreed for next year", min: 95, max: 115, step: 0.01, text: (v) => num(v, 2) },
    { slider: "r", label: "Interest rate", min: 0, max: 0.1, step: 0.005, text: (v) => pct(v, 1) },
    { slider: "q", label: "Dividend yield", min: 0, max: 0.06, step: 0.005, text: (v) => pct(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share costs 100. Everybody expects it to stand at 112 in a year. Money costs 5% a year, and the share pays nothing until then. You agree today to sell one in a year. How much more than 100 is the fair price?",
        min: 0,
        max: 20,
        step: 0.1,
        start: 12,
        truth: 5.1,
        format: (v) => num(v, 1),
        why: "Suppose you agree on 112. Sell at 112 for next year, borrow 100 and **buy a share today**. In a year you hand it over, receive 112 and repay 105.13. The 6.87 is yours on every one of the paths. Everybody would do this, until the price is 105.13.",
      },
      caption: "The two lines on the right mirror each other. Their sum does not care about the share.",
    },
    { from: 0, to: 1, params: { agreed: 105.13 }, caption: "At 105.13 the sum stays at zero all year. This is the **forward price**: today's price plus the cost of holding the share until then. The 112 that everybody expects appears nowhere." },
    {
      from: 0,
      to: 1,
      params: { agreed: 102 },
      predict: { question: "Now the agreed price is 102. Whoever sells and holds a share loses 3.13. Is that a reason to stay away?", options: ["Yes, nobody can earn anything here", "No, do everything the other way round", "It depends on where the share will go"], answer: 1, reveal: "Buy at 102 for next year, sell a borrowed share today, and lend out the 100." },
      caption: "In a year the loan brings back 105.13. Pay 102 for a share and return it. That leaves 3.13, again on every path. So 102 is too low, and only one price survives.",
    },
    { from: 0, to: 1, params: { agreed: 101.01, q: 0.04 }, caption: "The share now pays 4% a year. Whoever holds it while waiting collects that, so waiting costs only $5\\% - 4\\% = 1\\%$. The fair price falls to 101.01." },
  ],
  time: { name: "Months since the deal", text: (t) => `${num(12 * t, 1)} months` },
  world: ({ agreed, r, q, seed }) => carry(agreed, r, q, seed),
  panels: ({ time, prices, held, sold, both }, { r, q }) => {
    const low = Math.min(...prices.map((p) => Math.min(...p)));
    const high = Math.max(...prices.map((p) => Math.max(...p)));
    const reach = 1.1 * Math.max(...held.map(Math.abs), ...sold.map(Math.abs));
    const x = { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v: number) => int(12 * v), label: "Months since the deal" };
    return [
      chart({
        id: "paths",
        label: "Forty paths of the share",
        height: 330,
        span: 6,
        scrub: true,
        x,
        y: { min: low - 4, max: high + 4, label: "Price of the share", format: int },
        reveal: true,
        still: (p, ink) => {
          prices.forEach((path, k) => k && p.line(time, path, { color: ink.random, width: 1, alpha: 0.3 }));
          p.line(time, prices[0], { color: ink.random, width: 2.75 });
        },
        draw: (p, _, ink) => {
          p.curve((v) => 100 * Math.exp((DRIFT - q) * v), { color: ink.drift, dash: [6, 4], width: 2 });
          p.curve((v) => forward(100, r, q, v), { color: ink.theory, width: 2.5 });
        },
        over: (p, t, ink) => {
          p.dot(t, prices[0][seen(time, t)], ink.random, 6);
          p.note("expected", 1, 100 * Math.exp(DRIFT - q), { align: "right", dy: -8, color: ink.drift });
          p.note("price plus carry", 1, forward(100, r, q, 1), { align: "right", dy: 17, color: ink.theory });
        },
      }),
      chart({
        id: "books",
        label: "The books of the seller, along the thick path",
        height: 330,
        span: 6,
        scrub: true,
        x,
        y: { min: -reach, max: reach, label: "Gain or loss so far", format: int },
        reveal: true,
        still: (p, ink) => {
          p.line(time, held, { color: ink.random, width: 2.25 });
          p.line(time, sold, { color: ink.drift, width: 2.25 });
          p.line(time, both, { color: ink.theory, width: 3.5 });
        },
        draw: (p, _, ink) => p.rule("y", 0, { color: ink.ink3, dash: [3, 4] }),
        over: (p, t, ink) => {
          const i = seen(time, t);
          p.dot(time[i], held[i], ink.random);
          p.dot(time[i], sold[i], ink.drift);
          p.dot(time[i], both[i], ink.theory, 6);
          p.note(signed(both[i]), time[i], both[i], { dx: t > 0.75 ? -10 : 10, dy: both[i] < 0 ? 18 : -9, align: t > 0.75 ? "right" : "left", color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ time, held, sold, both }, { r, q }, t) => {
    const i = seen(time, t);
    return [
      { label: "Fair price for next year", value: num(forward(100, r, q, 1), 2), ink: "theory" },
      { label: "Share and loan", value: signed(held[i]), ink: "random" },
      { label: "Both together", value: `${signed(sold[i])} on the sale, ${signed(both[i])} in all`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The share, and what it earns after the loan" },
    { mark: "line", ink: "drift", label: "The sale agreed for next year" },
    { mark: "line", ink: "theory", label: "Price plus carry, and the sum of both" },
  ],
});

/** A future is settled every day, out of a deposit. */
const dailySettlement = scene<{ part: number; topUp: string; seed: number }, Account>({
  title: "Paid every evening",
  description: "The price of an index future wanders over sixty days, at first downwards. Beside it, day by day, the money in the account of a buyer moves by fifty times as much as the price. When it falls under a dashed line, the broker asks for more money. A bar marks the payment, and the account jumps back up. With the other setting there is no more money, the position is closed on that day, and the account stays flat while the price recovers.",
  initial: { part: 0.1, topUp: "yes", seed: 420 },
  seconds: 12,
  controls: [
    { slider: "part", label: "Deposit, part of the contract", min: 0.05, max: 0.5, step: 0.01, text: (v) => pct(v, 0) },
    {
      choice: "topUp",
      label: "When the broker calls",
      options: [
        { value: "yes", label: "You pay" },
        { value: "no", label: "You have no more money" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 20 / DAYS,
      guess: {
        question: "You buy an index future. The contract is worth 100,000 and you leave a deposit of 10,000. The future falls by 4%. What part of your deposit is gone, in percent?",
        min: 0,
        max: 100,
        start: 4,
        truth: 40,
        format: (v) => `${int(v)}%`,
        why: "4% of 100,000 is 4,000, and that is 40% of 10,000. **The deposit is not the price of the contract.** You carry the whole 100,000. Here, on day 20, the future is down by 2.7%, more than a quarter of the deposit is gone, and the broker calls.",
      },
      caption: "On day 20 the account is below the dashed line, and the broker calls.",
    },
    { from: 20 / DAYS, to: 1, caption: "You pay twice, on days 20 and 25, 5,565 in all. The future ends 75.6 points above the start. The account holds 19,345, and you have paid in 15,565. The gain is 3,780, exactly 50 times the 75.6 points." },
    {
      from: 0,
      to: 1,
      params: { topUp: "no" },
      predict: { question: "The same future, the same 60 days. This time you cannot pay when the broker calls on day 20. The future still ends higher than it began. What is your result?", options: ["A gain of 3,780, as before", "Zero", "A loss of 2,740"], answer: 2, reveal: "The broker closes the position the same evening. The recovery belongs to somebody else." },
      caption: "You were right about the direction and lost more than a quarter of your money. **With a future it is not enough to be right at the end.** You must be able to pay on every day until then.",
    },
    { from: 0, to: 1, params: { part: 0.4 }, caption: "With a deposit of 40,000 for the same contract, no call comes. The gain is the same 3,780. What you have bought with the larger deposit is time." },
  ],
  time: { name: "Day", text: (t) => `day ${int(Math.floor(t * DAYS + 1e-9))}` },
  world: ({ part, topUp, seed }) => account(part, topUp === "yes", seed),
  panels: ({ price, balance, calls, closed, deposit, minimum }) => {
    const days = price.map((_, i) => i);
    const low = Math.min(...price);
    const high = Math.max(...price);
    const top = 1.1 * Math.max(...balance);
    const floor = Math.min(0, 1.1 * Math.min(...balance));
    return [
      chart({
        id: "price",
        label: "Price of the future",
        height: 330,
        span: 5,
        scrub: true,
        x: { min: 0, max: DAYS, ticks: [0, 20, 40, 60], label: "Day", format: int },
        y: { min: low - 0.15 * (high - low), max: high + 0.15 * (high - low), label: "Price of the future", format: int },
        margin: { left: 58 },
        reveal: true,
        still: (p, ink) => p.line(days, price, { color: ink.random, width: 2.25 }),
        draw: (p, t, ink) => {
          p.rule("y", LEVEL, { color: ink.ink3, dash: [3, 4] });
          if (closed > 0 && t * DAYS >= closed) p.rule("x", closed, { color: ink.ink2, dash: [2, 3] });
        },
        over: (p, t, ink) => {
          const i = Math.floor(t * DAYS + 1e-9);
          p.dot(i, price[i], ink.random);
          if (closed > 0 && i >= closed) p.note("closed", closed, high, { dx: 6, color: ink.ink2 });
        },
      }),
      chart({
        id: "account",
        label: "Money in the account after each day",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: DAYS, ticks: [0, 20, 40, 60], label: "Day", format: int },
        y: { min: floor, max: top, label: "Money in the account", format: int },
        margin: { left: 58 },
        draw: (p, t, ink) => {
          const i = Math.floor(t * DAYS + 1e-9);
          for (let k = 0; k <= i; k++) {
            const own = balance[k] - calls[k];
            p.bars([k - 0.4], 0.8, [own], ink.drift, { alpha: closed > 0 && k > closed ? 0.3 : 0.75 });
            if (calls[k] > 0) {
              const { ctx } = p.p;
              ctx.fillStyle = ink.random;
              ctx.fillRect(p.x(k - 0.4), p.y(balance[k]), p.x(k + 0.4) - p.x(k - 0.4), p.y(own) - p.y(balance[k]));
            }
          }
          p.rule("y", minimum, { color: ink.ink2 });
          p.rule("y", deposit, { color: ink.ink3, dash: [2, 4] });
        },
        over: (p, t, ink) => {
          const i = Math.floor(t * DAYS + 1e-9);
          p.note("the broker calls below this", DAYS, minimum, { align: "right", dy: 15, color: ink.ink });
          let shown = 0;
          for (let k = 1; k <= i; k++) if (calls[k] > 0) p.note(`+${int(calls[k])}`, k, balance[k], { align: "center", dy: -10 - 15 * (shown++ % 3), color: ink.random });
        },
      }),
    ];
  },
  readouts: ({ price, balance, calls, closed, deposit }, _, t) => {
    const i = Math.floor(t * DAYS + 1e-9);
    const paid = deposit + calls.slice(0, i + 1).reduce((s, v) => s + v, 0);
    return [
      { label: "Move of the future", value: pct(price[i] / LEVEL - 1, 1), ink: "random" },
      { label: "Paid in by you", value: int(paid) },
      { label: "Gain or loss", value: signed(balance[i] - paid, 0), theory: closed > 0 && i > closed ? undefined : signed(SIZE * (price[i] - LEVEL), 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Price of the future" },
    { mark: "bar", ink: "drift", label: "Money in the account" },
    { mark: "bar", ink: "random", label: "Paid in after a call" },
  ],
});

/** The gap between a future and its index closes, and dividends move only the index. */
const closingGap = scene<{ rate: number; scale: number; seed: number }, Gap>({
  title: "The gap closes on the last day",
  description: "Two lines run side by side for three months: an index and its future. The index drops on three days, when large dividends go out. The future does not move on those days. A second chart shows the future minus the index. It starts below zero, steps up at each dividend, and then shrinks to exactly zero on the last day.",
  initial: { rate: 0.065, scale: 1, seed: 4 },
  seconds: 10,
  controls: [
    { slider: "rate", label: "Interest rate", min: 0, max: 0.12, step: 0.005, text: (v) => pct(v, 1) },
    { slider: "scale", label: "Dividends", min: 0, max: 2, step: 0.1, text: (v) => `${int(60 * v)} points` },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 0.31, caption: "The future starts at 1,972, 28 points **below** the index. Three months of interest would put it 33 points above. But 60 points of dividends are still to come, and whoever buys the future does not get them." },
    {
      from: 0.31,
      to: 0.325,
      predict: { question: "For weeks everybody has known that a dividend will take 36 points off the index tonight. There is no other news. What does the future do in the morning?", options: ["It falls by 36 points as well", "Nothing", "It rises by 36 points"], answer: 1, reveal: "The future is about the last day. It has been 36 points lower from the beginning, because the dividend was known." },
      caption: "The orange index drops, and the blue future runs on as if nothing had happened. The gap jumps from −37.7 to −1.7.",
    },
    { from: 0.325, to: 1, caption: "After the last dividend only interest is left, and the future is 8 points above the index. That melts day by day. At the end both are the same number, because the last settlement of the future is made **against the index**." },
    { from: 0, to: 1, params: { scale: 0 }, caption: "Without dividends the future starts 33 points above the index: three months of interest on 2,000. This does not mean that anybody expects the index to rise by 33 points." },
  ],
  time: { name: "Days since the start", text: (t) => `${num((t * TERM * 365), 0)} days` },
  world: ({ rate, scale, seed }) => gap(rate, scale, seed),
  panels: ({ time, index, future }) => {
    const all = [...index, ...future];
    const low = Math.min(...all);
    const high = Math.max(...all);
    const apart = future.map((v, i) => v - index[i]);
    const reach = Math.max(...apart.map(Math.abs), 5);
    const ticks = [0, 0.0625, 0.125, 0.1875, 0.25];
    const x = { min: 0, max: TERM, ticks, format: (v: number) => num(12 * v, v % 0.25 && (12 * v) % 1 ? 2 : 0), label: "Months since the start" };
    return [
      chart({
        id: "both",
        label: "The index and its future",
        height: 330,
        span: 6,
        scrub: true,
        x,
        y: { min: low - 0.08 * (high - low), max: high + 0.08 * (high - low), label: "Points", format: int },
        reveal: true,
        still: (p, ink) => {
          p.line(time, index, { color: ink.random, width: 2.25 });
          p.line(time, future, { color: ink.drift, width: 2.25 });
        },
        over: (p, t, ink) => {
          const i = seen(time, t * TERM);
          p.dot(time[i], index[i], ink.random);
          p.dot(time[i], future[i], ink.drift);
        },
      }),
      chart({
        id: "gap",
        label: "The future minus the index",
        height: 330,
        span: 6,
        scrub: true,
        x,
        y: { min: -1.15 * reach, max: 1.15 * reach, label: "Future minus index, in points", format: int },
        reveal: true,
        still: (p, ink) => {
          p.area(time, apart, ink.theory, 0.18);
          p.line(time, apart, { color: ink.theory, width: 2.5 });
        },
        draw: (p, _, ink) => p.rule("y", 0, { color: ink.ink3, dash: [3, 4] }),
        over: (p, t, ink) => {
          const i = seen(time, t * TERM);
          p.dot(time[i], apart[i], ink.theory);
          p.note(signed(apart[i], 1), time[i], apart[i], { dx: t > 0.75 ? -10 : 10, dy: apart[i] < 0 ? 18 : -9, align: t > 0.75 ? "right" : "left", color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ time, index, future }, _, t) => {
    const i = seen(time, t * TERM);
    return [
      { label: "Index", value: num(index[i], 1), ink: "random" },
      { label: "Future", value: num(future[i], 1), ink: "drift" },
      { label: "Future minus index", value: signed(future[i] - index[i], 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Index" },
    { mark: "line", ink: "drift", label: "Future" },
    { mark: "line", ink: "theory", label: "Future minus index" },
  ],
});

export const scenes = { "cash-and-carry": cashAndCarry, "daily-settlement": dailySettlement, "closing-gap": closingGap };
