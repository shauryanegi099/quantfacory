import { chart, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { beliefAfter, exactQuotes, exactTable, fairQuotes, leanQuotes, makerDay, paidByTheRest, PAPER, plainHalf, type Day, type Market } from "./maths";

const signed = (v: number, digits: number) => (Math.abs(v) * 10 ** digits < 0.5 ? num(0, digits) : `${v > 0 ? "+" : ""}${num(v, digits)}`);
const TRADES = 100;
const MARKETS = 400;
const LOW = 99;
const HIGH = 101;

type Learning = { bid: Float64Array; ask: Float64Array; price: Float64Array; knew: boolean[]; belief: Float64Array; rest: Float64Array; lost: Float64Array; exact: Float64Array };

/** The maker learns from every order, and earns nothing on average. */
const learn = scene<{ informed: number; seed: number }, Learning>({
  title: "Prices that learn from orders",
  description:
    "Left: bid and ask of one market, trade by trade. They start around 100 and climb towards the true value of 101, while the gap between them closes. Dots mark the trades, orange for customers who know the value and blue for all others. Right: money of the maker, averaged over 400 markets. A blue line rises, what the customers without knowledge pay. An orange line falls by the same amount, what the informed take. Their sum stays at zero.",
  initial: { informed: 0.2, seed: 21 },
  seconds: 12,
  controls: [{ slider: "informed", label: "Share of customers who know", min: 0.05, max: 0.6, step: 0.05, text: (v) => pct(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share is worth 99 or 101, and you think both are equally likely. One customer in five knows which. The others buy or sell by the toss of a coin. How far apart must your first bid and ask be, so that you lose nothing on average?",
        min: 0,
        max: 2,
        step: 0.05,
        start: 0.05,
        truth: 0.4,
        format: (v) => num(v, 2),
        why: "A buyer makes 101 more likely: 60% and not 50%. So a share that somebody wants to buy is worth 100.20, and one that somebody wants to sell 99.80.",
      },
      caption: "The value is 101, and nobody tells the maker. **Each purchase lifts both quotes, each sale lowers them.** In the end the price knows what the informed knew.",
    },
    { from: 0, to: 1, params: { informed: 0.5 }, caption: "Now every second customer knows. The first spread is 1.00, and a handful of trades is enough to find the value. **Informed customers make a market expensive and its prices right.**" },
    {
      from: 0,
      to: 1,
      params: { informed: 0.1 },
      predict: { question: "One in ten knows. The informed gain on every trade, and the maker earns nothing and loses nothing. Who pays the informed?", options: ["The maker", "The customers who know nothing", "Nobody, the money comes from the rising price"], answer: 1, reveal: "The blue and the orange line are mirror images. The spread collects from the many what the few take away." },
      caption: "The spread is only 0.20, but the market learns slowly. So the others pay a little for a long time. **The spread is not the profit of the maker. It is a fee for being wrong.**",
    },
  ],
  time: { name: "Trades", text: (t) => `${int(t * TRADES)} trades` },
  world: ({ informed, seed }) => {
    const rng = createRng(seed);
    const out: Learning = {
      bid: new Float64Array(TRADES + 1),
      ask: new Float64Array(TRADES + 1),
      price: new Float64Array(TRADES + 1),
      knew: [],
      belief: new Float64Array(TRADES + 1),
      rest: new Float64Array(TRADES + 1),
      lost: new Float64Array(TRADES + 1),
      exact: paidByTheRest(informed, TRADES),
    };
    for (let m = 0; m < MARKETS; m++) {
      const value = m && rng.uniform() < 0.5 ? LOW : HIGH;
      let lead = 0;
      let rest = 0;
      let lost = 0;
      for (let n = 0; n <= TRADES; n++) {
        const belief = beliefAfter(lead, informed);
        const { bid, ask } = fairQuotes(belief, informed, LOW, HIGH);
        out.rest[n] += rest / MARKETS;
        out.lost[n] += lost / MARKETS;
        const knows = rng.uniform() < informed;
        const buys = knows ? value === HIGH : rng.uniform() < 0.5;
        const price = buys ? ask : bid;
        if (!m) {
          out.bid[n] = bid;
          out.ask[n] = ask;
          out.price[n] = price;
          out.knew.push(knows);
          out.belief[n] = belief;
        }
        const gain = buys ? price - value : value - price;
        if (knows) lost += gain;
        else rest += gain;
        lead += buys ? 1 : -1;
      }
    }
    return out;
  },
  panels: ({ bid, ask, price, knew, rest, lost, exact }, { informed }) => {
    const n = Float64Array.from({ length: TRADES + 1 }, (_, i) => i);
    const top = informed < 0.15 ? 8 : 6;
    return [
      chart({
        id: "quotes",
        label: "Bid and ask of one market",
        height: 330,
        span: 7,
        scrub: true,
        reveal: true,
        x: { min: 0, max: TRADES, label: "Trades" },
        y: { min: 98.8, max: 101.2, label: "Price", format: (v) => num(v, 1) },
        still: (p, ink) => {
          p.line([0, TRADES], [HIGH, HIGH], { color: ink.theory, width: 2, dash: [6, 4] });
          p.band(n, bid, ask, ink.drift, 0.2);
          p.line(n, bid, { color: ink.drift, width: 1.5 });
          p.line(n, ask, { color: ink.drift, width: 1.5 });
          for (let i = 0; i < TRADES; i++) p.dot(n[i], price[i], knew[i] ? ink.random : ink.drift, 3);
        },
        draw: () => {},
      }),
      chart({
        id: "money",
        label: "Money of the maker, average of 400 markets",
        height: 330,
        span: 5,
        scrub: true,
        reveal: true,
        x: { min: 0, max: TRADES, label: "Trades" },
        y: { min: -top, max: top, label: "Money so far, average" },
        still: (p, ink) => {
          p.line(n, exact, { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(n, exact.map((v) => -v), { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(n, rest, { color: ink.drift, width: 2.5 });
          p.line(n, lost, { color: ink.random, width: 2.5 });
          p.line(n, rest.map((v, i) => v + lost[i]), { color: ink.ink, width: 2.5 });
        },
        draw: () => {},
      }),
    ];
  },
  readouts: ({ bid, ask, belief, rest, lost, exact }, _, t) => {
    const i = Math.round(t * TRADES);
    return [
      { label: "Bid and ask", value: `${num(bid[i], 2)} and ${num(ask[i], 2)}` },
      { label: "Belief of the maker in 101", value: pct(belief[i], 0) },
      { label: "Paid by customers who do not know", value: num(rest[i], 2), theory: num(exact[i], 2), ink: "drift" },
      { label: "Maker, all together", value: signed(rest[i] + lost[i], 2), theory: "0.00" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Bid and ask; paid by the others" },
    { mark: "line", ink: "random", label: "Trades and gains of the informed" },
    { mark: "line", ink: "ink", label: "The maker, sum" },
    { mark: "dash", ink: "theory", label: "True value; exact averages" },
  ],
});

const STEPS = 500;
const DAYS = 200;
const MOST = 20;
const FIXED = plainHalf(PAPER) + (PAPER.gamma * PAPER.sigma ** 2) / 4;
const tables = new Map<string, Float64Array[]>();
const table = (m: Market) => {
  const key = `${m.a} ${m.sigma} ${m.gamma}`;
  if (!tables.has(key)) tables.set(key, exactTable(m, MOST, 1, 100));
  return tables.get(key)!;
};
const RULES: Record<string, (q: number, left: number) => { bid: number; ask: number }> = {
  fixed: () => ({ bid: FIXED, ask: FIXED }),
  lean: (q, left) => leanQuotes(q, left, PAPER),
  exact: (q, left) => exactQuotes(table(PAPER)[Math.round(left * 100)], Math.max(-MOST, Math.min(MOST, q)), MOST, PAPER),
};

/** One day with quotes that stay, quotes that lean, and the best ones. */
const manage = scene<{ rule: string; seed: number }, { day: Day; profits: Float64Array; mean: number; spread: number; held: number }>({
  title: "A market maker managing inventory",
  description:
    "Left: the middle price of one day as a grey line, with the bid of the maker below and the ask above. With leaning quotes, both move down when the maker holds many shares and up when shares are owed. Right: the shares held during the day. With fixed quotes they wander like a random walk, often to ten or more. With leaning quotes they stay near zero.",
  initial: { rule: "fixed", seed: 9 },
  seconds: 12,
  controls: [
    {
      choice: "rule",
      label: "The quotes",
      options: [
        { value: "fixed", label: "stay at the same distance" },
        { value: "lean", label: "lean, by the approximate formula" },
        { value: "exact", label: "lean, by the exact solution" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You quote the same distance on both sides all day. About 46 customers sell you one share each and about 46 buy one, all independently, and nobody knows anything. How many shares, long or short, do you typically hold in the evening?",
        min: 0,
        max: 30,
        start: 1,
        truth: 10,
        format: (v) => int(v),
        why: "Purchases and sales balance on average and not on a day. 92 independent steps of one share have a spread of $\\sqrt{92} = 9.6$.",
      },
      caption: "Every customer is harmless, and still the inventory wanders. **With ten shares on the shelf you are no longer a shopkeeper. You are betting on the price.**",
    },
    { from: 0, to: 1, params: { rule: "lean" }, caption: "Now both quotes move down when you hold shares: nobody sells to you so easily, and buyers find you cheap. **The profit of a day is a little lower on average, and its spread is halved.**" },
    {
      from: 0,
      to: 1,
      params: { rule: "exact" },
      predict: { question: "The formula of the last step is an approximation. Does the exact solution of the same model lean more or less for each share held?", options: ["More", "The same, to two digits", "Much less"], answer: 2, reveal: "In the morning the approximation leans by 0.40 for each share, the exact solution by 0.05. It knows that other customers will come and take the shares." },
      caption: "Small steps in the quotes are enough, because nearly a hundred customers come by. The average profit is higher than with the approximation, and the risk is nearly as small.",
    },
  ],
  time: { name: "Day", text: (t) => `${pct(t, 0)} of the day` },
  world: ({ rule, seed }) => {
    const rng = createRng(seed);
    const day = makerDay(PAPER, STEPS, 0, rng, RULES[rule]);
    const profits = new Float64Array(DAYS);
    let held = 0;
    for (let i = 0; i < DAYS; i++) {
      const other = makerDay(PAPER, STEPS, 0, rng, RULES[rule]);
      profits[i] = other.money[STEPS];
      held += other.q[STEPS] ** 2 / DAYS;
    }
    const mean = profits.reduce((s, v) => s + v / DAYS, 0);
    return { day, profits, mean, spread: Math.sqrt(profits.reduce((s, v) => s + (v - mean) ** 2 / (DAYS - 1), 0)), held: Math.sqrt(held) };
  },
  panels: ({ day }) => {
    const at = Float64Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
    const all = [...day.mid];
    const mid = (Math.min(...all) + Math.max(...all)) / 2;
    const room = Math.max(3.4, (Math.max(...all) - Math.min(...all)) / 2 + 1.6);
    return [
      chart({
        id: "quotes",
        label: "Middle price and your quotes",
        height: 330,
        span: 7,
        scrub: true,
        reveal: true,
        x: { min: 0, max: 1, label: "Part of the day", format: (v) => pct(v, 0) },
        y: { min: mid - room, max: mid + room, label: "Price" },
        still: (p, ink) => {
          p.line(at, day.mid, { color: ink.ink3, width: 1.75 });
          p.line(at, day.bid, { color: ink.drift, width: 1.25 });
          p.line(at, day.ask, { color: ink.random, width: 1.25 });
        },
        draw: () => {},
      }),
      chart({
        id: "held",
        label: "Shares held",
        height: 330,
        span: 5,
        scrub: true,
        reveal: true,
        x: { min: 0, max: 1, label: "Part of the day", format: (v) => pct(v, 0) },
        y: { min: -24, max: 24, label: "Shares held" },
        still: (p, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          p.line(at, Float64Array.from(day.q), { color: ink.ink, width: 2 });
        },
        draw: () => {},
      }),
    ];
  },
  readouts: ({ day, mean, spread, held }, _, t) => {
    const i = Math.round(t * STEPS);
    return [
      { label: "Shares held now", value: signed(day.q[i], 0) },
      { label: "Money of this day so far", value: signed(day.money[i], 1) },
      { label: "Shares in the evening, spread over 200 days", value: num(held, 1) },
      { label: "Money of a day, average and spread", value: `${num(mean, 0)} ± ${num(spread, 0)}` },
    ];
  },
  legend: [
    { mark: "line", ink: "ink3", label: "Middle price" },
    { mark: "line", ink: "drift", label: "Your bid" },
    { mark: "line", ink: "random", label: "Your ask" },
    { mark: "line", ink: "ink", label: "Shares held" },
  ],
});

const POINTS = 100;

/** How far to move the quotes for each share held: the approximation and the exact solution. */
const far = scene<{ customers: string; sigma: number }, { exact: Float64Array; rough: Float64Array; market: Market }>({
  title: "How far to lean",
  description:
    "Left: the lean for each share held against the time that is left. The approximate formula is a straight line up to 0.40 for a whole day. The exact solution starts along the same line, bends after about a tenth of a day and stays near 0.05. Right: bid and ask against the shares held, at the time shown. Both are lines that fall from left to right. The approximate ones become steeper and steeper with more time left, the exact ones do not.",
  initial: { customers: "many", sigma: 2 },
  seconds: 10,
  controls: [
    {
      choice: "customers",
      label: "Customers",
      options: [
        { value: "many", label: "many, as in the paper" },
        { value: "few", label: "ten times fewer" },
      ],
    },
    { slider: "sigma", label: "Spread of the price over a day", min: 1, max: 4, step: 0.5, text: (v) => num(v, 1) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You hold 5 shares, and the whole day lies ahead. The approximate formula lowers both quotes by 2.00, more than the whole spread. By how much does the exact solution lower them?",
        min: 0,
        max: 4,
        step: 0.02,
        start: 2,
        truth: 0.26,
        format: (v) => num(v, 2),
        why: "The approximation prices a share as if you had to keep it until the evening. In truth the next customers take it off your hands, and you carry its risk for a short time only.",
      },
      caption: "Time to go grows from left to right. Near the evening both agree. **After a tenth of a day the exact curve bends, and the straight line runs away from it.**",
    },
    { from: 0, to: 1, params: { sigma: 4 }, caption: "The price is twice as wild. The approximation leans four times as far, the exact solution twice as far." },
    {
      from: 0,
      to: 1,
      params: { customers: "few" },
      predict: { question: "Ten times fewer customers come by. How does the exact lean change?", options: ["It grows about threefold", "It grows tenfold", "It stays, as in the approximate formula"], answer: 0, reveal: "Shares now stay on the shelf longer, and their risk with them. The exact lean grows about like one over the root of the number of customers. The approximate formula does not contain that number at all." },
      caption: "Now the exact curve needs longer to bend. **Where shares are hard to get rid of, the quotes must lean further.**",
    },
  ],
  time: { name: "Time to go", text: (t) => `${pct(t, 0)} of a day to go` },
  world: ({ customers, sigma }) => {
    const market = { ...PAPER, sigma, a: customers === "few" ? 14 : 140 };
    const rows = table(market);
    const exact = Float64Array.from(rows, (row) => {
      const { bid, ask } = exactQuotes(row, 1, MOST, market);
      return (bid - ask) / 2;
    });
    return { exact, rough: Float64Array.from({ length: POINTS + 1 }, (_, i) => (market.gamma * sigma ** 2 * i) / POINTS), market };
  },
  panels: ({ exact, rough, market }) => {
    const at = Float64Array.from({ length: POINTS + 1 }, (_, i) => i / POINTS);
    const rows = table(market);
    const shares = Array.from({ length: 21 }, (_, i) => i - 10);
    return [
      chart({
        id: "lean",
        label: "Lean for each share held",
        height: 330,
        span: 6,
        scrub: true,
        reveal: true,
        x: { min: 0, max: 1, label: "Time to go, days", format: (v) => num(v, 1) },
        y: { min: 0, max: 0.45, label: "Lean for each share held" },
        still: (p, ink) => {
          p.line(at, rough.map((v) => Math.min(0.46, v)), { color: ink.random, width: 2.25, dash: [6, 4] });
          p.line(at, exact, { color: ink.drift, width: 3 });
        },
        draw: () => {},
      }),
      chart({
        id: "quotes",
        label: "Bid and ask by shares held",
        height: 330,
        span: 6,
        x: { min: -10, max: 10, label: "Shares held" },
        y: { min: -5, max: 5, label: "Quote minus middle price" },
        draw: (p, t, ink) => {
          const i = Math.round(t * POINTS);
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          const best = shares.map((q) => exactQuotes(rows[i], q, MOST, market));
          const easy = shares.map((q) => leanQuotes(q, i / POINTS, market));
          for (const side of [-1, 1]) {
            p.line(shares, easy.map((d) => (side < 0 ? -d.bid : d.ask)), { color: ink.random, width: 2, dash: [6, 4] });
            p.line(shares, best.map((d) => (side < 0 ? -d.bid : d.ask)), { color: ink.drift, width: 2.75 });
          }
        },
      }),
    ];
  },
  readouts: ({ exact, rough }, _, t) => {
    const i = Math.round(t * POINTS);
    return [
      { label: "Lean for each share, approximate", value: num(rough[i], 2), ink: "random" },
      { label: "Lean for each share, exact", value: num(exact[i], 3), ink: "drift" },
      { label: "Quotes with 5 shares: lower by", value: `${num(5 * rough[i], 2)} or ${num(5 * exact[i], 2)}` },
    ];
  },
  legend: [
    { mark: "dash", ink: "random", label: "Approximate formula" },
    { mark: "line", ink: "drift", label: "Exact solution" },
  ],
});

export const scenes = { "prices-that-learn": learn, "a-maker-managing-inventory": manage, "how-far-to-lean": far };
