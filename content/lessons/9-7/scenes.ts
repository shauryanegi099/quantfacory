import { chart, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { blackScholes, type Kind } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";
import { BASE, believed, COIN, coinVol, discount, DIVIDEND, fair, lockedIn } from "./maths";

const signed = (v: number, digits = 2) => (Number(v.toFixed(digits)) > 0 ? `+${num(v, digits)}` : num(v, digits));

const WEEKS = 52;

/** Coin and return certificate against savings and price lock. */
const twoBaskets = scene<{ seed: number }, { price: Float64Array; parts: { back: number; savings: number; lock: number }[] }>({
  title: "Two baskets, one content",
  description:
    "On the left, the price of a gold coin wanders for a year. On the right stand two stacks. The first is the coin and a certificate that lets you return it for 500. The second is money in savings and a certificate that lets you buy a coin for 500. When the coin falls, the return certificate grows and the price lock shrinks. When the coin rises, it is the other way round. The four parts change all the time, and the two stacks are equally high in every week.",
  initial: { seed: 4 },
  seconds: 10,
  controls: [{ seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A coin costs 500. A certificate that lets you **return** it for 500 in a year costs 20. Savings earn 5%. What must a certificate cost that lets you **buy** the coin for 500 in a year?",
        min: 0,
        max: 100,
        step: 0.1,
        start: 20,
        truth: 44.4,
        format: (v) => num(v, 1),
        why: "Coin and return certificate cost 520. Savings of 475.61 grow to 500 and, with the price lock, end with the same contents. So the lock must cost 520 − 475.61.",
      },
      caption: "Follow the four parts on the right. They grow and shrink against each other, and the two stacks stay **equally high**.",
    },
    {
      from: 0,
      to: 1,
      params: { seed: 68 },
      predict: { question: "In another year the coin becomes much dearer. Which basket ends higher?", options: ["The one that holds the coin", "The one with the price lock", "Neither"], answer: 2, reveal: "In the first you keep the coin. In the second you take 500 from your savings and buy one." },
      caption: "The coin runs away, the return certificate becomes worthless, and the price lock grows almost as fast as the coin. The stacks climb together.",
    },
    { from: 0, to: 1, params: { seed: 7 }, caption: "Another year. The right to return and the right to buy have different prices nearly all the time. But **one tells you the other**: the right to buy minus the right to return is always the coin minus what is in savings." },
  ],
  time: { name: "Weeks", text: (t) => `week ${Math.round(t * WEEKS)}` },
  world: ({ seed }) => {
    const rng = createRng(seed);
    const price = new Float64Array(WEEKS + 1).fill(COIN.S);
    const dt = COIN.T / WEEKS;
    for (let k = 1; k <= WEEKS; k++) price[k] = price[k - 1] * Math.exp((COIN.r - coinVol ** 2 / 2) * dt + coinVol * Math.sqrt(dt) * rng.normal());
    const parts = Array.from(price, (S, k) => {
      const c = { S, K: COIN.K, T: COIN.T - k * dt, r: COIN.r, sigma: coinVol };
      return k === WEEKS
        ? { back: Math.max(COIN.K - S, 0), savings: COIN.K, lock: Math.max(S - COIN.K, 0) }
        : { back: blackScholes({ ...c, kind: "put" }), savings: COIN.K * Math.exp(-COIN.r * c.T), lock: blackScholes({ ...c, kind: "call" }) };
    });
    return { price, parts };
  },
  panels: ({ price, parts }) => {
    const weeks = range(0, WEEKS, WEEKS);
    const top = Math.max(700, Math.max(...price) * 1.08);
    return [
      chart({
        id: "coin",
        label: "Price of the coin, by week",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: WEEKS, label: "Weeks" },
        y: { min: 300, max: top, label: "Price of the coin" },
        reveal: true,
        still: (p, ink) => p.line(weeks, price, { color: ink.random, width: 2.5 }),
        draw: (p, _, ink) => p.rule("y", COIN.K, { color: ink.ink3 }),
        over: (p, t, ink) => p.dot(Math.round(t * WEEKS), price[Math.round(t * WEEKS)], ink.random, 5.5),
      }),
      chart({
        id: "stacks",
        label: "Value of the two baskets, part by part",
        height: 340,
        span: 6,
        x: { min: 0, max: 2, ticks: [] },
        y: { min: 0, max: top, label: "Value of each basket" },
        margin: { bottom: 44 },
        draw: (p, t, ink) => {
          const k = Math.round(t * WEEKS);
          const { back, savings, lock } = parts[k];
          p.bars([0.16], 0.68, [price[k]], ink.random, { gap: 0, alpha: 0.85 });
          p.bars([0.16], 0.68, [price[k] + back], ink.theory, { gap: 0, base: price[k] });
          p.bars([1.16], 0.68, [savings], ink.drift, { gap: 0, alpha: 0.85 });
          p.bars([1.16], 0.68, [savings + lock], ink.theory, { gap: 0, base: savings });
          p.rule("y", savings + lock, { color: ink.ink2, width: 1.25 });
        },
        over: (p, t, ink) => {
          const k = Math.round(t * WEEKS);
          const { back, savings, lock } = parts[k];
          const foot = p.box.bottom;
          p.text("coin +", p.x(0.5), foot + 17, { align: "center", color: ink.ink2, weight: 500 });
          p.text("right to return", p.x(0.5), foot + 33, { align: "center", color: ink.ink2, weight: 500 });
          p.text("savings +", p.x(1.5), foot + 17, { align: "center", color: ink.ink2, weight: 500 });
          p.text("right to buy", p.x(1.5), foot + 33, { align: "center", color: ink.ink2, weight: 500 });
          p.note(num(price[k], 0), 0.5, price[k] / 2, { align: "center" });
          p.note(num(savings, 0), 1.5, savings / 2, { align: "center" });
          if (back > 40) p.note(num(back, 0), 0.5, price[k] + back / 2, { align: "center", dy: 4 });
          if (lock > 40) p.note(num(lock, 0), 1.5, savings + lock / 2, { align: "center", dy: 4 });
        },
      }),
    ];
  },
  readouts: ({ price, parts }, _, t) => {
    const k = Math.round(t * WEEKS);
    const { back, savings, lock } = parts[k];
    return [
      { label: "Coin + right to return", value: num(price[k] + back, 2), ink: "random" },
      { label: "Savings + right to buy", value: num(savings + lock, 2), ink: "drift" },
      { label: "Right to buy − right to return", value: num(lock - back, 2), theory: num(price[k] - savings, 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "The coin" },
    { mark: "bar", ink: "drift", label: "Money in savings" },
    { mark: "bar", ink: "theory", label: "The certificates" },
  ],
});

const FUTURES = 70;
const DAYS = 60;
const HALF = 0.6;
const QUOTE = 12;

type Trade = { title: string; today: number; end: (S: number) => number };
/** Money left today, and what the position pays on the last day. */
const TRADES: Record<string, Trade> = {
  all: { title: "Sell the call, build it yourself", today: lockedIn(QUOTE), end: () => 0 },
  alone: { title: "Sell the call, do nothing else", today: QUOTE, end: (S) => -Math.max(S - 100, 0) },
  spread: { title: "Build it, and pay half a spread of 0.60 on each trade", today: lockedIn(QUOTE, HALF), end: () => 0 },
  dividend: { title: "Forget that the share pays a dividend of 3", today: believed, end: () => -DIVIDEND },
};

/** One dot for each future: what the trader has in the end. */
const sameProfit = scene<{ trade: string; seed: number }, { paths: Float64Array[]; result: Float64Array }>({
  title: "The same profit in every future",
  description:
    "On the left, possible paths of a share over one year appear one after another. On the right, each finished path leaves a dot: across is the final share price, upwards is what the trader has made. If the trader only sold a call, the dots fall along a line that bends down, with unlimited losses. If the trader also bought the put and the share and borrowed the strike, every dot lands at the same height, whatever the share did. With trading costs that height is below zero. If a dividend was forgotten, the profit that was seen at the start is gone in every future.",
  initial: { trade: "all", seed: 3 },
  seconds: 9,
  controls: [
    { choice: "trade", label: "What the trader does", options: Object.entries(TRADES).map(([value, { title }]) => ({ value, label: title })) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A call is worth 10.45, and somebody pays you 12 for it. You sell it, buy the put and the share, and borrow 95.12. The share may double or crash. How far apart are your best and your worst result?",
        min: 0,
        max: 40,
        start: 20,
        truth: 0,
        format: (v) => num(v, 0),
        why: "Put, share and debt together *are* the call you sold. They pay it in every future. What is left is the difference in price, 1.55 today or 1.63 in a year.",
      },
      caption: "The paths go everywhere, the dots do not. **Every future leaves the same profit**, and nothing was paid for it today. This is an arbitrage.",
    },
    { from: 0, to: 1, params: { trade: "alone" }, caption: "The same call at the same good price, but without the other three trades. Most dots lie high, and some lie far below zero. This is a bet, and a good price does not change that." },
    { from: 0, to: 1, params: { trade: "spread" }, caption: "Now each of the three trades costs half a spread of 0.60. The dots are still in line, and the line is **below zero**. A quote can be wrong by 1.55, and with these costs nobody can earn on it." },
    { from: 0, to: 1, params: { trade: "dividend" }, caption: "The call looks 2.85 too cheap against the put, so the trader buys it, sells the put and sells the share short. Then the share pays 3, and the trader owes it to the lender. The free money was the dividend." },
  ],
  time: { name: "Futures seen", text: (t) => String(Math.max(1, Math.round(t * FUTURES))) },
  world: ({ trade, seed }) => {
    const rng = createRng(seed);
    const { today, end } = TRADES[trade];
    const dt = BASE.T / DAYS;
    const paths = Array.from({ length: FUTURES }, () => {
      const s = new Float64Array(DAYS + 1).fill(100);
      for (let k = 1; k <= DAYS; k++) s[k] = s[k - 1] * Math.exp((BASE.r - BASE.sigma ** 2 / 2) * dt + BASE.sigma * Math.sqrt(dt) * rng.normal());
      return s;
    });
    return { paths, result: Float64Array.from(paths, (s) => today / discount() + end(s[DAYS])) };
  },
  panels: ({ paths, result }, { trade }) => {
    const days = range(0, 12, DAYS);
    const seen = (t: number) => Math.max(1, Math.round(t * FUTURES));
    const alone = trade === "alone";
    return [
      chart({
        id: "paths",
        label: "The share price, one future after another",
        height: 340,
        span: 6,
        x: { min: 0, max: 12, label: "Months" },
        y: { min: 40, max: 180, label: "Share price" },
        draw: (p, t, ink) => {
          const n = seen(t);
          for (let i = 0; i < n - 1; i++) p.line(days, paths[i], { color: ink.random, width: 1, alpha: 0.3 });
          p.line(days, paths[n - 1], { color: ink.random, width: 2.75 });
        },
        over: (p, t, ink) => p.dot(12, paths[seen(t) - 1][DAYS], ink.random, 5),
      }),
      chart({
        id: "result",
        label: "Profit after a year, by final share price",
        height: 340,
        span: 6,
        x: { min: 40, max: 180, label: "Final share price" },
        y: { min: alone ? -70 : -8, max: alone ? 30 : 8, label: "Profit after a year" },
        draw: (p, _, ink) => p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 }),
        over: (p, t, ink) => {
          const n = seen(t);
          for (let i = 0; i < n - 1; i++) p.dot(paths[i][DAYS], result[i], result[i] > 0.005 ? ink.theory : ink.random, 3.5);
          p.dot(paths[n - 1][DAYS], result[n - 1], result[n - 1] > 0.005 ? ink.theory : ink.random, 6);
        },
      }),
    ];
  },
  readouts: ({ result }, { trade }, t) => {
    const so = result.slice(0, Math.max(1, Math.round(t * FUTURES)));
    return [
      { label: "Money left today", value: signed(TRADES[trade].today), ink: "drift" },
      { label: "Best result so far", value: signed(Math.max(...so)), ink: "theory" },
      { label: "Worst result so far", value: signed(Math.min(...so)), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The share" },
    { mark: "dot", ink: "theory", label: "A future with a profit" },
    { mark: "dot", ink: "random", label: "A future without one" },
  ],
});

const STRIKES = [80, 85, 90, 95, 100, 105, 110, 115, 120];
const TICKS = 80;
const TOP_RATE = 0.065;
const SPREAD = 0.15;

type Day = { share: Float64Array; noise: Float64Array };
/** call − put − (share − discounted strike) at strike number i, with one thing wrong. */
function gapAt({ share, noise }: Day, fault: string, asleep: string, t: number, i: number): number {
  const K = STRIKES[i];
  const k = Math.round(t * TICKS);
  if (fault === "stale") return Number(asleep) === K ? fair("call", K) - fair("call", K, { S: share[k] }) : 0;
  if (fault === "rate") return K * (discount(1, BASE.r + t * (TOP_RATE - BASE.r)) - discount());
  if (fault === "dividend") return -t * DIVIDEND * discount();
  if (k === 0) return 0;
  const block = Math.floor(k / 8) * 2 * STRIKES.length;
  return noise[block + 2 * i] - noise[block + 2 * i + 1];
}

/** Where parity does not hold, and what the pattern says about the reason. */
const gapsTell = scene<{ fault: string; asleep: string; seed: number }, Day>({
  title: "The gaps tell you what is wrong",
  description:
    "Nine bars, one for each strike, show how far call minus put is away from the share minus the discounted strike. With perfect quotes all bars are zero. In the first case one call has not traded since the morning while the share moves on, and one single bar grows. In the second case the person who checks uses a wrong interest rate, and all bars grow, those of high strikes a little more. In the third case a dividend was forgotten, and all bars have the same height. In the last case the quotes are only rounded to the bid or ask side, and small bars point in random directions.",
  initial: { fault: "stale", asleep: "100", seed: 9 },
  seconds: 9,
  controls: [
    {
      choice: "fault",
      label: "What is wrong",
      options: [
        { value: "stale", label: "One call has not traded since the morning" },
        { value: "rate", label: "You use too high an interest rate" },
        { value: "dividend", label: "You forgot a dividend" },
        { value: "spread", label: "Prices jump between bid and ask" },
      ],
    },
    { choice: "asleep", label: "Strike of the sleeping call", when: (p) => p.fault === "stale", options: ["80", "90", "100", "110", "120"].map((value) => ({ value, label: value })) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "This morning, with the share at 100, a call with strike 100 traded at 10.45. Nobody has traded it since. Now the share stands at 102, and every other price has moved along. By how much does put-call parity fail at this strike?",
        min: 0,
        max: 4,
        step: 0.01,
        start: 2,
        truth: 1.31,
        format: (v) => num(v, 2),
        why: "The call would now be worth 11.76. A call follows only a part of the share's move, here about 65%. So the hole is 1.31 and not 2.",
      },
      caption: "The share moves, and eight strikes move with it. **One bar grows alone.** That is what an old price looks like.",
    },
    { from: 0, to: 1, params: { fault: "rate" }, caption: "The market uses 5%. You raise your own rate from 5% to 6.5%. Every bar grows, and those on the right a little more, because the error is a share of the **strike**." },
    { from: 0, to: 1, params: { fault: "dividend" }, caption: "The share will pay up to 3 before the options end, and you did not know. All bars hang at **the same height**: the discounted dividend, at every strike." },
    {
      from: 0,
      to: 1,
      params: { fault: "spread" },
      predict: { question: "Now every price is right, but the last trade was sometimes at the bid and sometimes at the ask. What will the bars look like?", options: ["All a little too high", "Small, up and down without a pattern", "Larger at high strikes"], answer: 1, reveal: "Each quote is off by half a spread, in a direction of its own." },
      caption: "Small bars in both directions. None of them is an error, and none is free money. A gap only means something if it is **larger than these**.",
    },
  ],
  time: { name: "Progress", text: (t, { share }, { fault }) => (fault === "rate" ? `your rate ${pct(BASE.r + t * (TOP_RATE - BASE.r), 1)}` : fault === "dividend" ? `dividend ${num(t * DIVIDEND, 1)}` : fault === "stale" ? `share ${num(share[Math.round(t * TICKS)], 1)}` : `trade ${Math.round(t * TICKS)}`) },
  world: ({ seed }) => {
    const rng = createRng(seed);
    const raw = new Float64Array(TICKS + 1);
    for (let k = 1; k <= TICKS; k++) raw[k] = raw[k - 1] + 0.2 * rng.normal();
    // A random day that is made to end at 102.
    const share = raw.map((v, k) => 100 + v - (k / TICKS) * (raw[TICKS] - 2));
    return { share, noise: Float64Array.from({ length: 2 * STRIKES.length * (TICKS + 1) }, () => (rng.uniform() < 0.5 ? -SPREAD : SPREAD)) };
  },
  panels: (day, { fault, asleep }) => {
    const { share } = day;
    const quotes = (kind: Kind, t: number, K: number) => (fault === "stale" && kind === "call" && Number(asleep) === K ? fair(kind, K) : fair(kind, K, { S: fault === "stale" ? share[Math.round(t * TICKS)] : fault === "dividend" ? 100 - t * DIVIDEND * discount() : 100 }));
    const label = { min: 76, max: 124, ticks: [80, 90, 100, 110, 120], label: "Strike" };
    return [
      chart({
        id: "quotes",
        label: "Quotes of calls and puts by strike",
        height: 340,
        span: 5,
        x: label,
        y: { min: 0, max: 26, label: "Prices of calls and puts" },
        draw: (p, t, ink) => {
          for (const kind of ["call", "put"] as const) {
            const color = kind === "call" ? ink.drift : ink.random;
            p.line(STRIKES, STRIKES.map((K) => quotes(kind, t, K)), { color, width: 1.5, alpha: 0.45 });
          }
        },
        over: (p, t, ink) => {
          for (const kind of ["call", "put"] as const) for (const K of STRIKES) p.dot(K, quotes(kind, t, K), kind === "call" ? ink.drift : ink.random, fault === "stale" && kind === "call" && Number(asleep) === K ? 6.5 : 3.5);
        },
      }),
      chart({
        id: "gaps",
        label: "Gap in put-call parity at each strike",
        height: 340,
        span: 7,
        x: label,
        y: { min: -3.4, max: 1.6, label: "Gap: call − put − (share − discounted strike)" },
        draw: (p, t, ink) => {
          p.band([76, 124], [-2 * SPREAD, -2 * SPREAD], [2 * SPREAD, 2 * SPREAD], ink.theory, 0.18);
          p.rule("y", 0, { color: ink.theory, dash: [], width: 1.5 });
          p.bars(STRIKES.map((K) => K - 1.6), 3.2, STRIKES.map((_, i) => gapAt(day, fault, asleep, t, i)), ink.random, { gap: 0 });
        },
      }),
    ];
  },
  readouts: (day, { fault, asleep }, t) =>
    [0, 4, 8].map((i) => ({ label: `Gap at strike ${STRIKES[i]}`, value: num(gapAt(day, fault, asleep, t, i), 2), ink: "random" as const })),
  legend: [
    { mark: "line", ink: "drift", label: "Calls" },
    { mark: "line", ink: "random", label: "Puts, and the gaps" },
    { mark: "band", ink: "theory", label: "What a spread can explain" },
  ],
});

export const scenes = { "two-baskets": twoBaskets, "same-profit": sameProfit, "gaps-tell": gapsTell };
