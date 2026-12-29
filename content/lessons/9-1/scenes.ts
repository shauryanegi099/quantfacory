import type { Ink, Painter } from "@/lib/engine/draw";
import { chart, ease, phase, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { ASKS, BIDS, debts, deeper, gross, MEMBERS, money, net, netted, owedBy, randomFlow, runBook, STORY, type Debt, type Level, type Moment, type Order } from "./maths";

/** The title of a panel that has no axes, in the same place as the title of a chart. */
function heading({ ctx, ink }: Painter, text: string) {
  ctx.globalAlpha = 1;
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = ink.ink2;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, 2, 13);
}
const cents = (p: number) => num(p / 100, 2);
const shade = (ink: Ink, side: "buy" | "sell") => (side === "buy" ? ink.drift : ink.random);

interface Queues {
  moments: Moment[];
  low: number;
  high: number;
  widest: number;
  named: boolean;
}
/** How many events have happened, with a fraction for the one under way. The story lingers on its last two orders. */
const clock = (t: number, { moments, named }: Queues) => (named ? (t < 0.5 ? 18 * t : 9 + 4 * (t - 0.5)) : t * moments.length);

/** Orders arrive, wait in line and trade. */
const firstInLine = scene<{ flow: string; seed: number }, Queues>({
  title: "Orders meet in a queue",
  description: "Each row is a price. Orders that wait at a price stand in a row, first come first. Blue rows are buyers, orange rows are sellers above them. New orders slide in from the right and join the end of their row. When an order can trade, the first block in the best row turns teal and disappears. A second chart shows the best buying price, the best selling price and the last trade as orders keep coming.",
  initial: { flow: "story", seed: 1 },
  seconds: 14,
  controls: [
    {
      choice: "flow",
      label: "Orders",
      options: [
        { value: "story", label: "Eleven orders" },
        { value: "many", label: "300 random orders" },
      ],
    },
    { seed: true, when: (p) => p.flow === "many" },
  ],
  steps: [
    { from: 0, to: 0.5, caption: "Nine people arrive, each with a size and a **worst price** they accept. The best buyer offers 99.99 and the best seller asks 100.01. Nobody trades, so everybody waits in line." },
    {
      from: 0.5,
      to: 0.75,
      predict: { question: "Two sellers wait at 100.01. D came first with 100 shares. F came later with 300. Now somebody buys 100 at the best price. Who sells?", options: ["F, whose order is larger", "D, who came first", "Both, each a part"], answer: 1, reveal: "Best price first. At the same price, whoever came first." },
      caption: "D was first in line at the best price. F moves to the front and waits on. Some markets share a trade between everybody at the best price, but first come, first served is the most common rule.",
    },
    {
      from: 0.75,
      to: 1,
      predict: { question: "A new seller has 300 shares and accepts anything from 99.97 upwards. E and H are waiting to buy at 99.99. At what price do they trade?", options: ["99.97, the seller's price", "99.98, in the middle", "99.99, the price of those who waited"], answer: 2, reveal: "The price was there first. The seller gets more than they asked for." },
      caption: "The waiting order sets the price. 99.97 was only the seller's limit, and they receive 99.99. E and H are filled, and the best buyer is now C at 99.98.",
    },
    { from: 0, to: 1, params: { flow: "many" }, caption: "300 random orders, some of them only to withdraw an earlier one. No news arrives and nobody knows anything, yet the price moves, because one side of the queue runs out and then the other. **The last price is only the last place where two orders met.**" },
  ],
  time: { name: "Orders so far", text: (t, w) => `${Math.min(Math.ceil(clock(t, w) - 1e-9), w.moments.length)} of ${w.moments.length} orders` },
  world: ({ flow, seed }) => {
    const named = flow === "story";
    const moments = named ? runBook(STORY, { last: 10000 }) : randomFlow(300, seed);
    let widest = 0;
    for (const { book } of moments) {
      const rows = new Map<number, number>();
      for (const o of book) rows.set(o.price, (rows.get(o.price) ?? 0) + o.size);
      for (const v of rows.values()) widest = Math.max(widest, v);
    }
    const prices = moments.map((m) => m.last);
    return { moments, named, widest, low: named ? 9994.5 : Math.min(...prices) - 7.5, high: named ? 10004.5 : Math.max(...prices) + 7.5 };
  },
  panels: (w) => {
    const { moments, low, high, widest, named } = w;
    const n = moments.length;
    return [
      {
        id: "queues",
        label: "Waiting orders in rows, one row for each price",
        height: 340,
        span: 7,
        draw(p, t) {
          heading(p, "Waiting orders, first come first");
          const { ctx, ink } = p;
          const [left, right, top, bottom] = [54, p.w - 8, 28, p.h - 42];
          const row = (bottom - top) / (high - low);
          const y = (price: number) => bottom - (price - low) * row;
          // At a whole number of orders the last one has just been dealt with, and the next has not begun.
          const now = clock(t, w);
          const k = Math.max(Math.ceil(now - 1e-9) - 1, 0);
          const part = now - k;
          const before: Order[] = k ? moments[k - 1].book : [];
          const { book, trades, rests } = moments[k];
          const settled = part >= (named ? 0.8 : 0.5);
          const shown = settled ? book : trades.length ? before : rests !== undefined ? book : before;
          ctx.textBaseline = "middle";
          const every = row > 18 ? 1 : 5;
          for (let price = Math.ceil(low); price <= high; price++) {
            if (Math.round(price) % every) continue;
            ctx.fillStyle = ink.ink3;
            ctx.textAlign = "right";
            ctx.font = `500 12px ${ink.font}`;
            ctx.fillText(cents(price), left - 8, y(price));
            ctx.strokeStyle = ink.line;
            ctx.beginPath();
            ctx.moveTo(left, y(price) + (named ? row / 2 : 0));
            ctx.lineTo(right, y(price) + (named ? row / 2 : 0));
            ctx.stroke();
          }
          const unit = (right - left) / widest;
          const queue = new Map<number, number>();
          const high_ = Math.max(row - (named ? 6 : 2), 3);
          for (const o of shown) {
            const at = queue.get(o.price) ?? 0;
            queue.set(o.price, at + o.size);
            const coming = !settled && o.id === rests;
            const slide = coming ? (1 - ease(phase(part, 0, named ? 0.7 : 0.5))) * (right - left - at * unit) : 0;
            const hit = !settled && trades.find((x) => x.maker === o.id);
            const x = left + at * unit + slide;
            if (x > right) continue;
            const width = Math.min(o.size * unit - 2, right - x);
            ctx.globalAlpha = hit ? 1 : 0.75;
            ctx.fillStyle = hit ? ink.theory : shade(ink, o.side);
            ctx.fillRect(x, y(o.price) - high_ / 2, Math.max(width, 1), high_);
            ctx.globalAlpha = 1;
            if (named && width > 30) {
              ctx.fillStyle = ink.sheet;
              ctx.textAlign = "center";
              ctx.font = `700 12px ${ink.font}`;
              ctx.fillText(`${String.fromCharCode(64 + o.id)} ${o.size}`, x + width / 2, y(o.price) + 0.5);
            }
          }
          if (named && trades.length) {
            ctx.fillStyle = ink.theory;
            ctx.textAlign = "right";
            ctx.font = `600 12.5px ${ink.font}`;
            const sold = trades.reduce((s, x) => s + x.size, 0);
            ctx.fillText(`${sold} traded at ${cents(trades[0].price)}`, right, bottom + 22);
          }
          ctx.textBaseline = "alphabetic";
          ctx.textAlign = "left";
        },
      },
      chart({
        id: "price",
        label: "Best buying price, best selling price and last trade, order by order",
        height: 340,
        span: 5,
        x: { min: 0, max: named ? n + 0.5 : n, label: "Orders so far", format: int, ticks: named ? [0, 3, 6, 9] : undefined },
        y: { min: low, max: high, label: "Price", format: cents, ticks: named ? [9995, 9997, 9999, 10001, 10003] : undefined },
        margin: { left: 54 },
        draw: (p, t, ink) => {
          const until = clock(t, w);
          const stair = (value: (m: Moment) => number, color: string, width: number) => {
            const xs: number[] = [];
            const ys: number[] = [];
            for (let i = 0; i < n && i + 1 <= until + 1e-9; i++) {
              const v = value(moments[i]);
              if (!Number.isFinite(v)) continue;
              if (ys.length) {
                xs.push(i + 1);
                ys.push(ys[ys.length - 1]);
              }
              xs.push(i + 1);
              ys.push(v);
            }
            if (xs.length) {
              xs.push(Math.max(until, xs[xs.length - 1]));
              ys.push(ys[ys.length - 1]);
            }
            p.line(xs, ys, { color, width });
          };
          stair((m) => m.ask, ink.random, 1.5);
          stair((m) => m.bid, ink.drift, 1.5);
          const { ctx } = p.p;
          ctx.fillStyle = ink.theory;
          for (let i = 0; i < n && i + 1 <= until + 1e-9; i++)
            for (const trade of moments[i].trades) {
              ctx.beginPath();
              ctx.arc(p.x(i + 1), p.y(trade.price), named ? 5 : 2.6, 0, 7);
              ctx.fill();
            }
        },
      }),
    ];
  },
  readouts: (w, _, t) => {
    const k = Math.floor(clock(t, w) + 1e-9) - 1;
    const m = w.moments[Math.max(k, 0)];
    const traded = w.moments.slice(0, k + 1).some((x) => x.trades.length);
    const seen = k >= 0;
    return [
      { label: "Best buyer pays", value: seen && Number.isFinite(m.bid) ? cents(m.bid) : "nobody yet", ink: "drift" },
      { label: "Best seller asks", value: seen && Number.isFinite(m.ask) ? cents(m.ask) : "nobody yet", ink: "random" },
      { label: "Last trade", value: traded ? cents(m.last) : "none yet", ink: "theory" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Buyers" },
    { mark: "bar", ink: "random", label: "Sellers" },
    { mark: "bar", ink: "theory", label: "Trades" },
  ],
});

/** Price of the next share when u shares are done. */
const priceAt = (levels: Level[], u: number) => {
  let before = 0;
  for (const l of levels) {
    before += l.size;
    if (u < before - 1e-9) return l.price;
  }
  return levels[levels.length - 1].price;
};

/** Buy a number of shares at once, then sell them again. */
const walkTheBook = scene<{ size: number; depth: number }, { asks: Level[]; bids: Level[] }>({
  title: "Buy, and sell again a second later",
  description: "On the left, waiting sellers stand above 100 and waiting buyers below it, as bars with a length equal to the number of shares. A large buying order empties the seller bars from the best price upwards, and then a selling order empties the buyer bars downwards. On the right, two staircases show the price of each share bought and sold. The area between them is the money lost.",
  initial: { size: 1000, depth: 1 },
  seconds: 9,
  controls: [
    { slider: "size", label: "Shares you trade", min: 100, max: 1800, step: 100 },
    { slider: "depth", label: "Shares waiting, against the start", min: 1, max: 5, text: (v) => (v === 1 ? "the same" : `${v} times`) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Best buyer 99.99, best seller 100.01, last price 100.00. You buy 1,000 shares at once and sell them again a second later. How much money have you lost?",
        min: 0,
        max: 200,
        start: 10,
        truth: 68,
        format: int,
        why: "The spread explains only $0.02 \\times 1{,}000 = 20$. The best seller had just 200 shares. The rest came from sellers who asked for more, and on the way out the same happened again.",
      },
      caption: "The order works its way up the queue of sellers, and then down the queue of buyers. The area between the two staircases is what you lost.",
    },
    { from: 0, to: 1, params: { size: 200 }, caption: "200 shares. The first row is enough, on both sides, so you pay the spread and nothing more: $0.02 \\times 200 = 4$." },
    {
      from: 0,
      to: 1,
      params: { size: 1800 },
      predict: { question: "1,000 shares cost 68. What do 1,800 shares cost?", options: ["68 × 1.8, about 122", "About 240", "Still 68"], answer: 1, reveal: "The last shares are bought at the worst prices, so the cost grows faster than the order." },
      caption: "1.8 times the order and 3.5 times the cost. The 800 extra shares trade at the two worst prices in the book.",
    },
    { from: 0, to: 1, params: { depth: 3 }, caption: "1,000 shares again, with three times as many orders waiting. The loss falls from 68 to 28. The spread is the same. **The depth behind it is what changed.**" },
  ],
  time: { name: "Your orders", text: (t, _, { size }) => (t <= 0.5 ? `bought ${int(2 * t * size)}` : `sold ${int((2 * t - 1) * size)}`) },
  world: ({ depth }) => ({ asks: deeper(ASKS, depth), bids: deeper(BIDS, depth) }),
  panels: ({ asks, bids }, { size, depth }) => {
    const y = { min: 99.86, max: 100.14, ticks: [99.9, 99.95, 100, 100.05, 100.1], format: (v: number) => num(v, 2) };
    const parts = (t: number) => [Math.min(2 * t, 1) * size, Math.max(2 * t - 1, 0) * size];
    return [
      chart({
        id: "levels",
        label: "Shares waiting at each price",
        height: 330,
        span: 5,
        x: { min: 0, max: 600 * depth, label: "Shares waiting", format: int, ticks: [0, 300 * depth, 600 * depth] },
        y: { ...y, label: "Price" },
        margin: { left: 54 },
        draw: (p, t, ink) => {
          const { ctx } = p.p;
          const [bought, sold] = parts(t);
          for (const [levels, done, color] of [
            [asks, bought, ink.random],
            [bids, sold, ink.drift],
          ] as const) {
            let before = 0;
            for (const l of levels) {
              const eaten = Math.min(l.size, Math.max(done - before, 0));
              before += l.size;
              const top = p.y(l.price) - 4;
              ctx.globalAlpha = 0.22;
              ctx.fillStyle = color;
              ctx.fillRect(p.x(0), top, p.x(l.size) - p.x(0), 8);
              ctx.globalAlpha = 0.95;
              ctx.fillRect(p.x(eaten), top, p.x(l.size) - p.x(eaten), 8);
              ctx.globalAlpha = 1;
            }
          }
          p.rule("y", 100, { color: ink.ink3, dash: [3, 4] });
        },
        over: (p, _, ink) => {
          p.note("sellers", p.xs.max, 100.135, { align: "right", dy: 4, color: ink.random });
          p.note("buyers", p.xs.max, 99.865, { align: "right", dy: 4, color: ink.drift });
        },
      }),
      chart({
        id: "stairs",
        label: "Price of each share bought and sold",
        height: 330,
        span: 7,
        x: { min: 0, max: size, label: "Shares, one after another", format: int },
        y: { ...y, label: "Price of each share" },
        margin: { left: 54, right: 18 },
        draw: (p, t, ink) => {
          const [bought, sold] = parts(t);
          for (const [levels, done, color] of [
            [asks, bought, ink.random],
            [bids, sold, ink.drift],
          ] as const) {
            const xs: number[] = [];
            const ys: number[] = [];
            let before = 0;
            for (const l of levels) {
              if (before >= done) break;
              xs.push(before, Math.min(before + l.size, done));
              ys.push(l.price, l.price);
              before += l.size;
            }
            if (xs.length > 1) {
              p.area(xs, ys, color, 0.22, 100);
              p.line(xs, ys, { color, width: 2.5 });
            }
          }
          p.rule("y", 100, { color: ink.ink3, dash: [3, 4] });
        },
        over: (p, t, ink) => {
          const [bought, sold] = parts(t);
          if (t < 0.5) p.dot(bought, priceAt(asks, bought), ink.random);
          else {
            p.dot(sold, priceAt(bids, sold), ink.drift);
            if (t > 0.8) p.note("shaded area: the money you lost", 0, 100.13, { dx: 6 });
          }
        },
      }),
    ];
  },
  readouts: ({ asks, bids }, { size }, t) => {
    const bought = Math.min(2 * t, 1) * size;
    const sold = Math.max(2 * t - 1, 0) * size;
    const lost = money(asks, bought) - 100 * bought + 100 * sold - money(bids, sold);
    return [
      { label: "Average price paid", value: bought >= 1 ? num(money(asks, bought) / bought, 3) : "nothing bought", ink: "random" },
      { label: "Average price received", value: sold >= 1 ? num(money(bids, sold) / sold, 3) : "nothing sold", ink: "drift" },
      { label: "Lost so far", value: num(lost, 1), theory: `${num(0.02 * size, 0)} from the spread alone` },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Sellers, and what you paid" },
    { mark: "bar", ink: "drift", label: "Buyers, and what you received" },
  ],
});

const TRADES = 60;
const tradesAt = (t: number) => Math.round(TRADES * phase(t, 0, 0.5));

/** Many debts between banks turn into one payment for each. */
const clearing = scene<{ fails: boolean; seed: number }, { list: Debt[]; totals: number[]; total: number; after: number; owed: number[] }>({
  title: "From a web of debts to one payment each",
  description: "Eight banks stand in a circle. Sixty trades appear one after another as lines between two banks, each a debt. Then a clearing house appears in the middle, all lines collapse into one line for each bank, and the total that has to be paid shrinks to less than a fifth. When one bank fails, the lines to all its creditors light up. With the clearing house only one thin line is left.",
  initial: { fails: false, seed: 6 },
  seconds: 12,
  controls: [{ toggle: "fails", label: "Bank 1 fails" }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Eight banks trade 60 times in a day and owe each other 601 million in total. If one clearing house stands in the middle of every trade, how many million still have to be paid?",
        min: 0,
        max: 601,
        start: 400,
        truth: 109,
        format: int,
        why: "Most of what a bank owes, it is also owed by somebody else. The clearing house adds everything up, and each bank pays or receives one number.",
      },
      caption: "Every line is a debt from one trade. Then the clearing house takes the other side of each trade, and what a bank owes is set against what it is owed.",
    },
    {
      from: 0.5,
      to: 0.68,
      params: { fails: true },
      predict: { question: "No clearing house yet. Bank 1 fails. Over all its trades it is only 2 million short. How much could the other banks lose?", options: ["At most 2 million", "Up to 56 million", "All 601 million"], answer: 1, reveal: "Each creditor has a claim of its own. That others owe money to Bank 1 does not help them." },
      caption: "Set off pair by pair, Bank 1 owes 56 million to five banks, and two others owe it 54 million. Its creditors cannot take that money for themselves. They wait, and they stop paying others while they wait.",
    },
    { from: 0.68, to: 1, params: { fails: true }, caption: "With a clearing house, Bank 1 has one debt of 2 million. The clearing house holds a deposit from every member, called **margin**, for exactly this case. The other seven pay and receive as if nothing had happened." },
  ],
  time: { name: "Trades", text: (t) => (t < 0.5 ? `${tradesAt(t)} trades` : t < 0.7 ? "all 60 trades" : "netted in the middle") },
  world: ({ seed }) => {
    const list = debts(TRADES, seed);
    return { list, totals: net(list), total: gross(list), after: netted(list), owed: owedBy(list, 0) };
  },
  panels: ({ list, totals, owed }, { fails }) => {
    const most = Math.max(...totals.map(Math.abs));
    return [
      {
        id: "web",
        label: "Eight banks in a circle with their debts as lines, then one clearing house in the middle",
        height: 350,
        span: 7,
        draw(p, t) {
          heading(p, t < 0.7 ? "A line is a debt" : "One line for each bank");
          const { ctx, ink } = p;
          const [cx, cy] = [p.w / 2, 20 + (p.h - 20) / 2];
          const R = Math.min(p.w, p.h - 20) / 2 - 42;
          const at = (i: number) => [cx + R * Math.cos((2 * Math.PI * i) / MEMBERS - Math.PI / 2), cy + R * Math.sin((2 * Math.PI * i) / MEMBERS - Math.PI / 2)] as const;
          const pull = ease(phase(t, 0.7, 0.92));
          const alarm = fails ? ease(phase(t, 0.5, 0.6)) : 0;
          ctx.lineCap = "round";
          const seen = tradesAt(t);
          if (pull < 1)
            for (let k = 0; k < seen; k++) {
              const { from, to, amount } = list[k];
              const [x, y] = at(from);
              const [u, v] = at(to);
              // Every debt bends a little differently, so that several between the same two banks can be told apart.
              const bend = ((k % 5) - 2) * 9;
              const [mx, my] = [(x + u) / 2 + (bend * (y - v)) / R, (y + v) / 2 + (bend * (u - x)) / R];
              ctx.globalAlpha = 0.5 * (1 - pull) * (1 - 0.85 * alarm);
              ctx.strokeStyle = ink.random;
              ctx.lineWidth = 0.6 + amount / 7;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.quadraticCurveTo(mx + 2 * pull * (cx - mx), my + 2 * pull * (cy - my), u, v);
              ctx.stroke();
            }
          if (alarm && pull < 1)
            owed.forEach((amount, i) => {
              if (!amount) return;
              const [x, y] = at(0);
              const [u, v] = at(i);
              ctx.globalAlpha = alarm * (1 - pull);
              ctx.strokeStyle = ink.random;
              ctx.lineWidth = 1 + amount / 3;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x + alarm * (u - x), y + alarm * (v - y));
              ctx.stroke();
            });
          if (pull > 0)
            for (let i = 0; i < MEMBERS; i++) {
              if (!totals[i]) continue;
              const [x, y] = at(i);
              ctx.globalAlpha = pull * (fails && i ? 0.35 : 1);
              ctx.strokeStyle = totals[i] < 0 ? ink.random : ink.drift;
              ctx.lineWidth = 1.5 + Math.abs(totals[i]) / 8;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x + pull * (cx - x), y + pull * (cy - y));
              ctx.stroke();
            }
          ctx.globalAlpha = 1;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          for (let i = 0; i < MEMBERS; i++) {
            const [x, y] = at(i);
            const hurt = alarm > 0.9 && pull < 0.5 && owed[i] > 0;
            ctx.beginPath();
            ctx.arc(x, y, 16, 0, 7);
            ctx.fillStyle = fails && i === 0 && t >= 0.5 ? ink.sheet : ink.wash;
            ctx.fill();
            ctx.lineWidth = hurt || (fails && i === 0 && t >= 0.5) ? 3 : 1.5;
            ctx.strokeStyle = hurt || (fails && i === 0 && t >= 0.5) ? ink.random : ink.ink3;
            ctx.stroke();
            ctx.fillStyle = ink.ink;
            ctx.font = `700 13px ${ink.font}`;
            ctx.fillText(fails && i === 0 && t >= 0.5 ? "✕" : String(i + 1), x, y + 0.5);
            if (hurt) {
              ctx.fillStyle = ink.random;
              ctx.font = `700 13px ${ink.font}`;
              ctx.fillText(`−${owed[i]}`, x + (31 * (x - cx)) / R, y + (28 * (y - cy)) / R);
            }
          }
          if (pull > 0) {
            ctx.globalAlpha = pull;
            ctx.beginPath();
            ctx.arc(cx, cy, 34, 0, 7);
            ctx.fillStyle = ink.theory;
            ctx.fill();
            ctx.fillStyle = ink.sheet;
            ctx.font = `700 12px ${ink.font}`;
            ctx.fillText("Clearing", cx, cy - 7);
            ctx.fillText("house", cx, cy + 8);
            ctx.globalAlpha = 1;
          }
          ctx.textAlign = "left";
          ctx.textBaseline = "alphabetic";
        },
      },
      chart({
        id: "totals",
        label: "What each bank receives or pays over all its trades",
        height: 350,
        span: 5,
        x: { min: 0.4, max: MEMBERS + 0.6, ticks: Array.from({ length: MEMBERS }, (_, i) => i + 1), format: int, label: "Bank" },
        y: { min: -1.15 * most, max: 1.15 * most, label: "To receive (+) or pay (−), million", format: int },
        draw: (p, t, ink) => {
          const now = net(list.slice(0, tradesAt(t)));
          now.forEach((v, i) => p.bars([i + 0.65], 0.7, [v], v < 0 ? ink.random : ink.drift, { alpha: fails && i && t > 0.5 ? 0.3 : 0.85 }));
          p.rule("y", 0, { color: ink.ink3, dash: [] });
        },
      }),
    ];
  },
  readouts: ({ list, total, after, totals, owed }, { fails }, t) => {
    const now = gross(list.slice(0, tradesAt(t)));
    const cleared = t >= 0.9;
    return [
      { label: "To be paid, million", value: cleared ? `${int(after)} of ${int(total)}` : int(now), ink: "random" },
      { label: "Number of payments", value: int(cleared ? totals.filter((v) => v).length : tradesAt(t)), ink: "theory" },
      fails ? { label: "Bank 1 owes", value: int(cleared ? Math.max(-totals[0], 0) : owed.reduce((s, v) => s + v, 0)), ink: "random" } : { label: "Largest single payment", value: int(cleared ? Math.max(...totals.map(Math.abs)) : Math.max(0, ...list.slice(0, tradesAt(t)).map((d) => d.amount))), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Has to pay" },
    { mark: "line", ink: "drift", label: "Receives" },
  ],
});

export const scenes = { "first-in-line": firstInLine, "walk-the-book": walkTheBook, "clearing-house": clearing };
