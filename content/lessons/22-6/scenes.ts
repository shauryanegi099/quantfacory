import { chart, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { againstHolding, COINS, DAYS, MONEY, PAYMENTS, perpetualYear, poolPays, poolYear, START, type PerpetualYear, type PoolYear } from "./maths";

const signed = (v: number, digits = 1) => `${v < 0 ? "−" : "+"}${num(Math.abs(v), digits)}%`;
const days = range(0, 365, PAYMENTS);
const YEAR = { min: 0, max: 365, ticks: [0, 90, 180, 270, 365], label: "Days" };

const future = scene<{ funding: number; own: number; seed: number }, PerpetualYear>({
  title: "A future without an end",
  description:
    "A perpetual future is held for a year. The coin starts at 2,000 and ends 27 percent higher. The long side pays 0.01 percent of the size every eight hours. Over the year this adds up to 12.8 percent, so the result is 13.8 percent. With payments of 0.03 percent the result is a loss, although the coin has risen. And if the buyer puts in only 10 percent of the size, the exchange closes the position on day 13, long before the rise.",
  initial: { funding: 0.01, own: 100, seed: 47 },
  seconds: 8,
  controls: [
    { slider: "funding", label: "Payment every eight hours", min: 0, max: 0.05, step: 0.005, text: (v) => `${num(v, 3)}%` },
    { slider: "own", label: "Your own money, share of the size", min: 5, max: 100, step: 5, text: (v) => `${num(v, 0)}%` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You buy a contract that follows the price of a coin and never ends. For this you pay 0.01% of its size every eight hours. How much is that in a year, if the price stays the same?",
        min: 0,
        max: 20,
        step: 0.05,
        start: 1,
        truth: 10.95,
        format: (v) => `${num(v, 2)}%`,
        why: "There are three payments a day and 1,095 in a year. In the picture the coin rises, so the payments grow with it, to 12.8%.",
      },
      caption: "The coin ends the year 27% higher. The buyer has paid 12.8% on the way and keeps 13.8%.",
    },
    { from: 0, to: 1, params: { funding: 0.03 }, caption: "When everybody wants to be long, the payments rise. At 0.03% the same year ends with a loss of 11.8%. **You were right about the coin, and lost.**" },
    {
      from: 0,
      to: 1,
      params: { own: 10 },
      predict: {
        question: "The same coin, and again 0.01%. But now you put in only 10% of the size, as the exchange allows. What is your result at the end of the year?",
        options: ["The same gain, ten times as large for your money", "All of your money is lost", "A small gain"],
        answer: 1,
        reveal: "On day 13 the coin was about 10% below its start, and the exchange closed the position.",
      },
      caption: "The rise came without you. **With borrowed size, the path matters and not only the end.** What you hold is a knock-out contract, as in lesson 13.2.",
    },
  ],
  time: { name: "Time", text: (t) => `day ${num(Math.round(t * 365), 0)}` },
  world: ({ funding, own, seed }) => perpetualYear(0.8, funding / 100, own / 100, seed),
  panels: ({ coin, paid, result, closed }, { own }) => {
    const at = (t: number) => Math.round(t * PAYMENTS);
    const low = Math.min(...result, -0.3);
    const high = Math.max(...result, ...paid, 0.3);
    const hundred = (v: Float64Array) => v.map((r) => 100 * r);
    return [
      chart({
        id: "coin",
        label: "Price of the coin over a year",
        height: 320,
        span: 6,
        scrub: true,
        reveal: true,
        x: YEAR,
        y: { min: 0, max: Math.max(...coin) * 1.08, label: "Price of the coin", format: (v) => num(v, 0) },
        still: (p, ink) => {
          p.rule("y", START, { color: ink.ink3 });
          p.line(days, coin, { color: ink.random, width: 2 });
          if (closed !== undefined) p.rule("x", closed / 3, { color: ink.theory, dash: [5, 4] });
        },
        over: (p, t, ink) => p.dot(days[at(t)], coin[at(t)], ink.random),
      }),
      chart({
        id: "result",
        label: "Payments and result of the buyer",
        height: 320,
        span: 6,
        scrub: true,
        reveal: true,
        x: YEAR,
        y: { min: 110 * low, max: 110 * high, label: "% of the first size" },
        still: (p, ink) => {
          p.rule("y", 0, { color: ink.ink3 });
          p.rule("y", -own, { color: ink.theory, dash: [5, 4] });
          p.line(days, hundred(paid), { color: ink.theory, width: 2 });
          p.line(days, hundred(result), { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => p.dot(days[at(t)], 100 * result[at(t)], ink.drift),
      }),
    ];
  },
  readouts: ({ coin, paid, result, closed }, _, t) => {
    const i = Math.round(t * PAYMENTS);
    return [
      { label: "The coin", value: signed(100 * (coin[i] / START - 1)), ink: "random" },
      { label: "Paid so far", value: pct(paid[i], 1), ink: "theory" },
      { label: closed !== undefined && i >= closed ? `Closed on day ${num(closed / 3, 0)}` : "Your result, % of the size", value: signed(100 * result[i]), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The coin" },
    { mark: "line", ink: "drift", label: "Your result" },
    { mark: "line", ink: "theory", label: "Payments" },
    { mark: "dash", ink: "theory", label: "Your money is gone" },
  ],
});

const MOST = 25;
const pool = scene<{ depth: number; side: string }, null>({
  title: "A pool with no dealer",
  description:
    "A pool holds 100 coins and 200,000 in money, so its price is 2,000 per coin. A trader sells coins to it, one after the other. The product of coins and money stays the same, so the point slides down along a curve. For 10 coins the pool pays 18,182 and not 20,000. For 25 coins it pays 40,000, which is 1,600 per coin. A pool of four times the size pays 47,059 for the same 25 coins.",
  initial: { depth: 1, side: "sell" },
  seconds: 7,
  controls: [
    { slider: "depth", label: "Size of the pool", min: 0.5, max: 8, step: 0.5, text: (v) => `${num(v * COINS, 0)} coins` },
    { choice: "side", label: "The trader", options: [{ value: "sell", label: "sells coins" }, { value: "buy", label: "buys coins" }] },
  ],
  steps: [
    { from: 0, to: 1, caption: "The pool holds two heaps. You add coins and may take out as much money as keeps the **product** of the two heaps the same. The point slides along the curve, and each coin brings less than the one before." },
    {
      from: 0,
      to: 1,
      params: { depth: 4 },
      predict: {
        question: "You sold 25 coins to a pool of 100 coins and got 1,600 per coin. Now the pool is four times as large. What do you get per coin?",
        options: ["Again 1,600, the formula is the same", "About 1,880", "2,000, the pool is large enough"],
        answer: 1,
        reveal: "What counts is your trade as a share of the pool. The average price is 2,000 divided by 1 + 25/400.",
      },
      caption: "In a large pool the same trade moves the point only a little. **Depth is what a trader pays for.**",
    },
    { from: 0, to: 1, params: { side: "buy" }, caption: "Buying goes the other way, and the price rises. The last coins would cost more than any sum: the curve never touches the axis, so **the pool is never sold out**." },
  ],
  time: { name: "Traded", text: (t) => `${num(t * MOST, 0)} coins` },
  world: () => null,
  panels: (_, { depth, side }) => {
    const [x0, y0] = [COINS * depth, MONEY * depth];
    const sign = side === "sell" ? 1 : -1;
    const width = 2.6 * x0;
    const xs = range(0.4 * x0, width, 160);
    const amounts = range(0, MOST, 100);
    const price = (q: number) => (q === 0 ? START : poolPays(sign * q, x0, y0) / (sign * q));
    return [
      chart({
        id: "curve",
        label: "Coins and money in the pool",
        height: 330,
        span: 6,
        x: { min: 0, max: width, label: "Coins in the pool", format: (v) => num(v, 0) },
        y: { min: 0, max: (2.6 * y0) / 1000, label: "Money, thousands", format: (v) => num(v, 0) },
        still: (p, ink) => {
          p.line(xs, xs.map((x) => (x0 * y0) / x / 1000), { color: ink.drift, width: 2.5 });
          p.dot(x0, y0 / 1000, ink.ink3, 4);
        },
        over: (p, t, ink) => {
          const x = x0 + sign * t * MOST;
          const y = (x0 * y0) / x;
          p.line([x0, x, x], [y0 / 1000, y0 / 1000, y / 1000], { color: ink.random, width: 1.5, dash: [4, 3] });
          p.dot(x, y / 1000, ink.drift, 6);
        },
      }),
      chart({
        id: "price",
        label: "Average price per coin by the size of the trade",
        height: 330,
        span: 6,
        x: { min: 0, max: MOST, ticks: [0, 5, 10, 15, 20, 25], label: "Coins traded" },
        y: side === "sell" ? { min: 1000, max: 2100, label: "Average price per coin", format: (v) => num(v, 0) } : { min: 1900, max: 4200, label: "Average price per coin", format: (v) => num(v, 0) },
        still: (p, ink) => p.rule("y", START, { color: ink.theory, dash: [6, 4] }),
        draw: (p, t, ink) => p.line(amounts, amounts.map(price), { color: ink.drift, width: 3, count: Math.round(t * 100) + 1 }),
        over: (p, t, ink) => p.dot(t * MOST, price(t * MOST), ink.drift),
      }),
    ];
  },
  readouts: (_, { depth, side }, t) => {
    const [x0, y0] = [COINS * depth, MONEY * depth];
    const q = (side === "sell" ? 1 : -1) * t * MOST;
    const total = Math.abs(poolPays(q, x0, y0));
    return [
      { label: side === "sell" ? "You get" : "You pay", value: num(total, 0), ink: "drift" },
      { label: "Average per coin", value: num(q === 0 ? START : total / Math.abs(q), 0), ink: "drift" },
      { label: "Price in the pool now", value: num((x0 * y0) / (x0 + q) ** 2, 0) },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "The pool" },
    { mark: "dash", ink: "random", label: "Coins in, money out" },
    { mark: "dash", ink: "theory", label: "Price before the trade" },
  ],
});

const g = range(0.25, 2.75, 150);
const dates = range(0, DAYS, DAYS);
const race = scene<{ vol: number; daily: number; seed: number }, PoolYear>({
  title: "A race for the lender",
  description:
    "On the left, a share in the pool is compared with the same coins and money left alone. The pool is behind whenever the price is away from its start, and level when the price is back. On the right, two sums grow over the year: the fees, and the loss against a portfolio that always holds the same coins as the pool but trades at the market price. With a volatility of 50 percent the loss is 3.1 percent of the pool and the fees are 6.8 percent. With 120 percent the loss is 18.1 and the fees are 14.9 percent, although the coin ends the year at its first price.",
  initial: { vol: 50, daily: 4, seed: 1 },
  seconds: 9,
  controls: [
    { slider: "vol", label: "Volatility of the coin", min: 20, max: 150, step: 10, text: (v) => `${num(v, 0)}%` },
    { slider: "daily", label: "Customers trade each day", min: 0, max: 12, step: 1, text: (v) => `${num(v, 0)}% of the pool` },
    { seed: true, label: "New year" },
  ],
  steps: [
    { from: 0, to: 1, caption: "The coin wanders and ends where it began. On the left the dot returns to zero: against plain holding, nothing is lost. On the right a loss grows with every move and stays. It goes to traders who come whenever the pool's price is old. Here the fees are ahead." },
    {
      from: 0,
      to: 1,
      params: { vol: 120 },
      predict: {
        question: "Now the coin moves more than twice as much, and ends again where it began. More traders come, and the fees more than double. How does the lender do?",
        options: ["Better: the fees more than double", "About the same", "Worse: the loss grows faster than the fees"],
        answer: 2,
        reveal: "The loss goes with the square of the volatility. The fees are 14.9% of the pool, and the loss is 18.1%.",
      },
      caption: "**A pool that shows high fees may be a pool that loses.** On the left you cannot see it: the dot is back at zero.",
    },
    { from: 0, to: 1, params: { vol: 120, daily: 10 }, caption: "Only customers who do not know a better price can save the lender. If they trade 10% of the pool each day and not 4%, the fees win again. The dealer of lesson 19.8 lives on the same thing." },
  ],
  time: { name: "Time", text: (t) => `day ${num(Math.round(t * DAYS), 0)}` },
  world: ({ vol, daily, seed }) => poolYear(vol / 100, daily / 100, seed),
  panels: ({ price, lost, fees }) => {
    const at = (t: number) => Math.round(t * DAYS);
    return [
      chart({
        id: "holding",
        label: "The pool against plain holding, by the price of the coin",
        height: 320,
        span: 5,
        x: { min: 0.25, max: 2.75, ticks: [0.5, 1, 1.5, 2, 2.5], label: "Price, in units of the first one" },
        y: { min: -22, max: 4, ticks: [-20, -10, 0], label: "Pool against holding, %" },
        still: (p, ink) => {
          p.rule("y", 0, { color: ink.ink3 });
          p.line(g, g.map((v) => 100 * againstHolding(v)), { color: ink.ink3, width: 2 });
        },
        over: (p, t, ink) => p.dot(price[at(t)], 100 * againstHolding(price[at(t)]), ink.drift, 6),
      }),
      chart({
        id: "race",
        label: "Fees and loss of the pool over the year",
        height: 320,
        span: 7,
        scrub: true,
        reveal: true,
        x: YEAR,
        y: { min: 0, max: Math.max(8, 110 * lost[DAYS], 110 * fees[DAYS]), label: "% of the pool" },
        still: (p, ink) => {
          p.line(dates, lost.map((v) => 100 * v), { color: ink.random, width: 3 });
          p.line(dates, fees.map((v) => 100 * v), { color: ink.theory, width: 3 });
        },
        over: (p, t, ink) => {
          p.dot(at(t), 100 * lost[at(t)], ink.random);
          p.dot(at(t), 100 * fees[at(t)], ink.theory);
        },
      }),
    ];
  },
  readouts: ({ lost, fees }, _, t) => {
    const i = Math.round(t * DAYS);
    return [
      { label: "Fees", value: pct(fees[i], 1), ink: "theory" },
      { label: "Loss against rebalancing", value: pct(lost[i], 1), ink: "random" },
      { label: "Left for the lender", value: signed(100 * (fees[i] - lost[i])) },
    ];
  },
  legend: [
    { mark: "dot", ink: "drift", label: "Where the price is now" },
    { mark: "line", ink: "theory", label: "Fees" },
    { mark: "line", ink: "random", label: "Loss against rebalancing" },
  ],
});

export const scenes = { "a-future-without-an-end": future, "a-pool-with-no-dealer": pool, "a-race-for-the-lender": race };
