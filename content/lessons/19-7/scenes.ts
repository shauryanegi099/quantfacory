import { chart, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { aheadOnAverage, bounceCorrelation, countRatio, liveBook, selfExciting, waitTime, LEVELS, type LiveBook } from "./maths";

const SECONDS = 40;
const FRAMES = 400;
const HITS = 0.5;
const cents = (level: number) => num(99.9 + level / 100, 2);
const grid = Float64Array.from({ length: FRAMES + 1 }, (_, i) => (i * SECONDS) / FRAMES);

/** A small market of single orders, and your place in one of its queues. */
const live = scene<{ ahead: number; leave: string; buyers: string; seed: number }, LiveBook & { mean: Float64Array }>({
  title: "A live order book",
  description:
    "Left: bars for the orders that wait at each price, blue for buyers on the left and orange for sellers on the right. Orders arrive, trade and are withdrawn, so the bars grow and shrink. A green mark shows your own order in the queue of the best bid. Right: the number of orders ahead of yours falls step by step to zero, close to the dashed average curve. When buyers are in a hurry, the orange bars at the best price vanish, the best prices move up, and your order stays behind unfilled.",
  initial: { ahead: 10, leave: "20", buyers: "calm", seed: 179 },
  seconds: 13,
  controls: [
    { slider: "ahead", label: "Orders ahead of yours", min: 0, max: 20, step: 1, text: (v) => int(v) },
    {
      choice: "leave",
      label: "A waiting order is withdrawn",
      options: [
        { value: "20", label: "after 20 seconds on average" },
        { value: "60", label: "after 60 seconds on average" },
        { value: "never", label: "never" },
      ],
    },
    {
      choice: "buyers",
      label: "Buyers",
      options: [
        { value: "calm", label: "as calm as the sellers" },
        { value: "hurry", label: "in a hurry" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You offer to buy at the best bid. Ten orders of the same size stand before yours. A seller in a hurry comes every 2 seconds on average and takes the first order in the queue. Each waiting order is withdrawn after 20 seconds on average. After how many seconds is it your turn, if the price stays?",
        min: 0,
        max: 40,
        start: 22,
        truth: 15,
        format: (v) => int(v),
        why: "With $k$ orders ahead the queue moves at the rate $\\frac12 + \\frac{k}{20}$ per second. Add the average waits for $k = 10, 9, \\dots, 0$. The longer the queue, the faster it moves.",
      },
      caption: "The green mark is your order. The queue behind it may grow, and that does not matter to you. **Only what stands ahead counts, and it can only shrink.**",
    },
    { from: 0, to: 0.4, params: { ahead: 0 }, caption: "The same price, but you came first. Now the average wait is 2 seconds in place of 15. **At the same price, the place in the queue is worth money.**" },
    {
      from: 0,
      to: 1,
      params: { buyers: "hurry" },
      predict: { question: "Ten orders ahead again. This time five buyers in a hurry come for each seller in a hurry. How many of 100 such orders to buy are filled within 40 seconds?", options: ["About 99, as before", "About 60", "About 19"], answer: 2, reveal: "In the calm market it was 99. Now the sellers' queue is used up first, the prices move up, and your order waits at a price that nobody wants any more." },
      caption: "Watch the orange bars at the best price disappear. The market moves up without you. **You are filled when the price stays or falls, and left behind when it rises.**",
    },
  ],
  time: { name: "Time", text: (t) => `${num(t * SECONDS, 0)} seconds` },
  world: ({ ahead, leave, buyers, seed }) => {
    const rate = leave === "never" ? 0 : 1 / Number(leave);
    const book = liveBook({ ahead, hits: HITS, buys: buyers === "hurry" ? 5 * HITS : HITS, limits: 0.5, leave: rate, seconds: SECONDS, frames: FRAMES }, createRng(seed));
    return { ...book, mean: aheadOnAverage(ahead, HITS, rate, SECONDS, FRAMES) };
  },
  panels: ({ bids, asks, ahead, place, mean }) => {
    const now = (t: number) => Math.min(FRAMES, Math.round(t * FRAMES));
    const left = Array.from({ length: LEVELS }, (_, i) => i);
    return [
      chart({
        id: "book",
        label: "Orders waiting at each price",
        height: 340,
        span: 7,
        x: { min: 0, max: LEVELS, label: "Price", ticks: [0.5, 5.5, 10.5, 15.5, 20.5, 25.5], format: (v) => cents(v - 0.5) },
        y: { min: 0, max: 26, label: "Orders waiting" },
        draw: (p, t, ink) => {
          const k = now(t);
          p.bars(left, 1, bids[k], ink.drift, { gap: 3, alpha: 0.85 });
          p.bars(left, 1, asks[k], ink.random, { gap: 3, alpha: 0.85 });
          if (ahead[k] >= 0) p.bars([place], 1, [ahead[k] + 1], ink.theory, { gap: 3, base: ahead[k] });
        },
      }),
      chart({
        id: "queue",
        label: "Orders ahead of yours",
        height: 340,
        span: 5,
        scrub: true,
        reveal: true,
        x: { min: 0, max: SECONDS, label: "Seconds" },
        y: { min: 0, max: Math.max(6, ahead[0] + 2), label: "Orders ahead of yours" },
        still: (p, ink) => {
          p.line(grid, mean, { color: ink.theory, width: 2.25, dash: [6, 4] });
          const end = ahead.findIndex((v) => v < 0);
          const n = end < 0 ? FRAMES + 1 : Math.max(1, end);
          p.line(grid.subarray(0, n), ahead.subarray(0, n), { color: ink.random, width: 2.5 });
          if (end >= 0) p.dot(grid[n - 1], ahead[n - 1], ink.random, 5);
        },
        draw: () => {},
      }),
    ];
  },
  readouts: ({ bids, asks, ahead, filled }, { ahead: first, leave }, t) => {
    const k = Math.min(FRAMES, Math.round(t * FRAMES));
    const top = Math.max(0, bids[k].findLastIndex((v) => v > 0));
    const low = asks[k].findIndex((v) => v > 0);
    const done = ahead[k] < 0;
    return [
      { label: "Best bid and best ask", value: `${cents(top)} and ${low < 0 ? "none" : cents(low)}` },
      { label: "Orders ahead of yours", value: done ? "filled" : int(ahead[k]), ink: "random" },
      { label: "Filled after, seconds", value: done ? num(filled, 0) : "not yet", theory: num(waitTime(first, HITS, leave === "never" ? 0 : 1 / Number(leave)), 0) },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Buyers waiting" },
    { mark: "bar", ink: "random", label: "Sellers waiting" },
    { mark: "bar", ink: "theory", label: "Your order" },
    { mark: "dash", ink: "theory", label: "Average, if the price stays" },
  ],
});

const TRADES = 1000;
const SHOWN = 50;
const HALF = 2;

/** Trades alternate between bid and ask. What do the price changes give away? */
const bounce = scene<{ news: number; follow: number; seed: number }, { value: Float64Array; price: Float64Array; side: Int8Array; guess: Float64Array; corr: number }>({
  title: "The price that jumps on the spot",
  description:
    "Left: the last fifty trades as dots. Blue ones were bought at the ask, two cents above the fair value, and orange ones sold at the bid, two cents below it. A grey line is the fair value. Right: the spread that Roll's formula reads from the prices alone, against the number of trades. Without order-following it settles near the true four cents. When each order tends to follow the last one it settles near two. With much news it wanders and sometimes has no answer.",
  initial: { news: 0, follow: 0, seed: 79 },
  seconds: 11,
  controls: [
    { slider: "news", label: "News per trade, cents", min: 0, max: 10, step: 1, text: (v) => int(v) },
    { slider: "follow", label: "Buy follows buy, correlation", min: 0, max: 0.9, step: 0.1, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The fair value never changes. A coin decides whether the next trade is a purchase at the ask or a sale at the bid. What is the correlation of two price changes in a row?",
        min: -1,
        max: 1,
        step: 0.05,
        start: 0,
        truth: -0.5,
        format: (v) => num(v, 2),
        why: "After a jump up the price is at the ask. From there it can only stay or fall. So a rise is never followed by a rise, although nothing has happened and nobody knows anything.",
      },
      caption: "Nothing happens in this market, and its price never rests. **A test for mean reversion on these prices finds a strong effect, and nobody can earn it:** to buy low you would have to buy at the bid.",
    },
    { from: 0, to: 1, params: { news: 3 }, caption: "Now news moves the fair value by 3 cents per trade. The correlation shrinks to about −0.24. **The covariance is still −4,** and the spread that it gives is still 4 cents. That is why Roll used the covariance." },
    {
      from: 0,
      to: 1,
      params: { follow: 0.5 },
      predict: { question: "Now a purchase tends to be followed by a purchase, correlation 0.5. The spread is still 4 cents. What does the formula report?", options: ["4 cents", "2 cents", "8 cents"], answer: 1, reveal: "With followers the price stays longer on one side and bounces less often. The formula takes this for a smaller spread." },
      caption: "The formula assumes that a coin decides who comes next. With order-following it reads $4 \\times (1 - 0.5) = 2$ cents. **No longer sample repairs that.**",
    },
    { from: 0, to: 1, params: { news: 10, seed: 199 }, caption: "Much news and the same spread. The estimate wanders for hundreds of trades. Where the line lies at zero, the covariance is positive and the formula has no answer at all." },
  ],
  time: { name: "Trades", text: (t) => `${int(Math.max(2, t * TRADES))} trades` },
  world: ({ news, follow, seed }) => {
    const rng = createRng(seed);
    const value = new Float64Array(TRADES + 1);
    const price = new Float64Array(TRADES + 1);
    const side = new Int8Array(TRADES + 1);
    const guess = new Float64Array(TRADES + 1);
    side[0] = rng.uniform() < 0.5 ? 1 : -1;
    price[0] = HALF * side[0];
    let sum = 0;
    let square = 0;
    let last = 0;
    for (let i = 1; i <= TRADES; i++) {
      value[i] = value[i - 1] + news * rng.normal();
      side[i] = rng.uniform() < (1 + follow) / 2 ? side[i - 1] : -side[i - 1];
      price[i] = value[i] + HALF * side[i];
      const change = price[i] - price[i - 1];
      sum += change * last;
      square += change * change;
      last = change;
      guess[i] = 2 * Math.sqrt(Math.max(0, -sum / Math.max(1, i - 1)));
    }
    return { value, price, side, guess, corr: sum / square };
  },
  panels: ({ value, price, side, guess }, { news, follow }) => {
    const room = 6 + 14 * news;
    const n = Float64Array.from({ length: TRADES - 18 }, (_, i) => i + 19);
    return [
      chart({
        id: "trades",
        label: "The last fifty trades",
        height: 320,
        span: 7,
        x: { min: 0, max: SHOWN, label: "Trades, latest on the right", ticks: [0, 10, 20, 30, 40, 50], format: (v) => (v === SHOWN ? "now" : int(v - SHOWN)) },
        y: { min: -room / 2, max: room / 2, label: "Price, cents from the middle of the picture" },
        draw: (p, t, ink) => {
          const end = Math.max(SHOWN, Math.round(t * TRADES));
          const from = end - SHOWN;
          let mid = 0;
          for (let i = from; i <= end; i++) mid += value[i] / (SHOWN + 1);
          const xs = Array.from({ length: SHOWN + 1 }, (_, i) => i);
          p.line(xs, xs.map((i) => value[from + i] - mid), { color: ink.ink3, width: 2.5 });
          p.line(xs, xs.map((i) => price[from + i] - mid), { color: ink.ink3, width: 1, alpha: 0.6 });
          for (const i of xs) p.dot(i, price[from + i] - mid, side[from + i] > 0 ? ink.drift : ink.random, 3.5);
        },
      }),
      chart({
        id: "roll",
        label: "Spread read from the prices",
        height: 320,
        span: 5,
        scrub: true,
        reveal: true,
        x: { min: 0, max: TRADES, label: "Trades" },
        y: { min: 0, max: 12, label: "Spread by Roll's formula, cents" },
        still: (p, ink) => {
          p.line([0, TRADES], [2 * HALF, 2 * HALF], { color: ink.ink3, width: 2, dash: [6, 4] });
          p.line([0, TRADES], [2 * HALF * (1 - follow), 2 * HALF * (1 - follow)], { color: ink.theory, width: 2.25, dash: [6, 4] });
          p.line(n, guess.subarray(19), { color: ink.random, width: 2.5 });
        },
        draw: () => {},
      }),
    ];
  },
  readouts: ({ guess, corr }, { news, follow }, t) => {
    const i = Math.round(t * TRADES);
    return [
      { label: "Spread by Roll's formula, cents", value: i < 100 ? "too early" : guess[i] > 0 ? num(guess[i], 1) : "no answer", theory: num(2 * HALF * (1 - follow), 1), ink: "random" },
      { label: "True spread, cents", value: num(2 * HALF, 1) },
      { label: "Correlation of two changes in a row", value: t > 0.99 ? num(corr, 2) : "at the end", theory: num(bounceCorrelation(2 * HALF, news, follow), 2) },
    ];
  },
  legend: [
    { mark: "dot", ink: "drift", label: "Bought at the ask" },
    { mark: "dot", ink: "random", label: "Sold at the bid" },
    { mark: "line", ink: "ink3", label: "Fair value; true spread" },
    { mark: "dash", ink: "theory", label: "What the formula tends to" },
  ],
});

const MINUTES = 40;
const PER_MINUTE = 5;
const FADE = 3;

/** The same number of orders on average, one by one or in groups. */
const calls = scene<{ branch: number; seed: number }, { rate: Float64Array; outside: Float64Array; all: Float64Array; times: number[]; called: boolean[] }>({
  title: "One order calls the next",
  description:
    "Top: the rate at which orders arrive. Every order lifts it by the same step, and then it fades, to about a third in twenty seconds. Dots along the bottom mark the orders, blue for those that came from outside and orange for those called by an earlier order. Below: the number of orders in each minute. For the steady stream the bars are of similar height. With calling, quiet minutes stand next to bursts, although the average is the same.",
  initial: { branch: 0.6, seed: 284 },
  seconds: 12,
  controls: [{ slider: "branch", label: "Orders that one order calls", min: 0, max: 0.9, step: 0.1, text: (v) => num(v, 1) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "An order comes from outside. Each order calls 0.6 further orders on average, and each of these calls 0.6 again. How many orders does the first one bring in all, itself included?",
        min: 1,
        max: 12,
        step: 0.1,
        start: 1.6,
        truth: 2.5,
        format: (v) => num(v, 1),
        why: "$1 + 0.6 + 0.6^2 + \\dots = 1/(1 - 0.6)$. More than half of all orders are answers to other orders.",
      },
      caption: "Blue orders come from outside, orange ones were called. **One order lifts the rate, the next one comes sooner and lifts it again.** So a burst needs no news.",
    },
    { from: 0, to: 1, params: { branch: 0 }, caption: "The steady stream of lesson 4.4, with the same 5 orders a minute on average. The rate is a flat line, and no order knows of another." },
    {
      from: 0,
      to: 1,
      params: { branch: 0.9 },
      predict: { question: "Now each order calls 0.9 others, and the average is still 5 a minute. How many orders does one from outside bring?", options: ["1.9", "5", "10"], answer: 2, reveal: "$1/(1 - 0.9) = 10$. At 1 the sum has no end, and the stream explodes." },
      caption: "Nine of ten orders are answers. Long silences, then avalanches. **Near 1 a market mostly talks to itself.**",
    },
  ],
  time: { name: "Minutes", text: (t) => `minute ${num(t * MINUTES, 0)}` },
  world: ({ branch, seed }) => {
    const { times, called } = selfExciting(PER_MINUTE * (1 - branch), branch, FADE, MINUTES, createRng(seed), 20);
    const outside = new Float64Array(MINUTES);
    const all = new Float64Array(MINUTES);
    times.forEach((v, i) => {
      const m = Math.min(MINUTES - 1, Math.floor(v));
      all[m]++;
      if (!called[i]) outside[m]++;
    });
    const rate = new Float64Array(MINUTES * 30 + 1);
    let extra = 0;
    let k = 0;
    for (let i = 0; i < rate.length; i++) {
      const at = i / 30;
      if (i) extra *= Math.exp(-FADE / 30);
      for (; k < times.length && times[k] <= at; k++) extra += branch * FADE * Math.exp(-FADE * (at - times[k]));
      rate[i] = PER_MINUTE * (1 - branch) + extra;
    }
    return { rate, outside, all, times, called };
  },
  panels: ({ rate, outside, all, times, called }, { branch }) => {
    const top = branch > 0.6 ? 40 : 20;
    const at = Float64Array.from(rate, (_, i) => i / 30);
    const minute = Array.from({ length: MINUTES }, (_, i) => i);
    return [
      chart({
        id: "rate",
        label: "Rate of arrival",
        height: 230,
        span: 12,
        scrub: true,
        reveal: true,
        x: { min: 0, max: MINUTES, label: "Minutes" },
        y: { min: -top / 14, max: top * 1.05, label: "Orders per minute, rate of the moment", ticks: [0, top / 2, top] },
        still: (p, ink) => {
          p.line([0, MINUTES], [PER_MINUTE, PER_MINUTE], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(at, rate.map((v) => Math.min(top * 1.05, v)), { color: ink.ink, width: 1.5 });
          times.forEach((v, i) => p.dot(v, -top / 28, called[i] ? ink.random : ink.drift, 2.5));
        },
        draw: () => {},
      }),
      chart({
        id: "counts",
        label: "Orders in each minute",
        height: 200,
        span: 12,
        scrub: true,
        reveal: true,
        x: { min: 0, max: MINUTES, label: "Minutes" },
        y: { min: 0, max: top * 0.9, label: "Orders in the minute" },
        still: (p, ink) => {
          p.bars(minute, 1, all.map((v) => Math.min(top * 0.9, v)), ink.random, { gap: 2 });
          p.bars(minute, 1, outside, ink.drift, { gap: 2 });
        },
        draw: () => {},
      }),
    ];
  },
  readouts: ({ outside, all }, { branch }, t) => {
    const end = t > 0.99;
    const total = all.reduce((s, v) => s + v, 0);
    const mean = total / MINUTES;
    const first = outside.reduce((s, v) => s + v, 0);
    const spread = all.reduce((s, v) => s + (v - mean) ** 2 / (MINUTES - 1), 0);
    return [
      { label: "Orders for each one from outside", value: end ? num(total / Math.max(1, first), 1) : "at the end", theory: num(1 / (1 - branch), 1), ink: "random" },
      { label: "Orders per minute", value: end ? num(mean, 1) : "at the end", theory: num(PER_MINUTE, 1) },
      { label: "Variance of a minute, divided by the average", value: end ? num(spread / mean, 1) : "at the end", theory: num(countRatio(branch, FADE, 1), 1) },
    ];
  },
  legend: [
    { mark: "dot", ink: "drift", label: "Came from outside" },
    { mark: "dot", ink: "random", label: "Called by an earlier order" },
    { mark: "line", ink: "ink", label: "Rate of the moment" },
    { mark: "dash", ink: "theory", label: "Average rate" },
  ],
});

export const scenes = { "a-live-order-book": live, "price-jumps-on-the-spot": bounce, "one-order-calls-the-next": calls };
