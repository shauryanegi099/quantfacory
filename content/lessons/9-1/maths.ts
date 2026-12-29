/** An order book that matches by price and then by time, the cost of walking through one, and netting. Used by the animations and by facts.ts. */
import { createRng } from "@/lib/quant/rng";

export type Side = "buy" | "sell";
export interface Order {
  id: number;
  side: Side;
  /** in cents */
  price: number;
  size: number;
}
export type Event = { side: Side; size: number; /** the worst price accepted. Left out for a market order */ limit?: number } | { cancel: number };
export interface Trade {
  price: number;
  size: number;
  /** the waiting order that was filled */
  maker: number;
}
export interface Moment {
  event: Event;
  /** the waiting orders after the event, first come first */
  book: Order[];
  trades: Trade[];
  /** the order that stayed behind in the book, if any */
  rests?: number;
  bid: number;
  ask: number;
  last: number;
}

const better = (side: Side, a: number, b: number) => (side === "buy" ? a < b : a > b);

/** Sends events to the book one by one. A new order trades with the best waiting price first, and at one price with whoever came first. */
export function runBook(events: Event[], start: { book?: Order[]; last: number; firstId?: number }): Moment[] {
  let book = [...(start.book ?? [])];
  let last = start.last;
  let id = (start.firstId ?? 1) - 1;
  return events.map((event) => {
    const trades: Trade[] = [];
    let rests: number | undefined;
    if ("cancel" in event) book = book.filter((o) => o.id !== event.cancel);
    else {
      id++;
      let left = event.size;
      while (left > 0) {
        let best: Order | undefined;
        for (const o of book) if (o.side !== event.side && (!best || better(event.side, o.price, best.price))) best = o;
        if (!best || (event.limit !== undefined && better(event.side, event.limit, best.price))) break;
        const size = Math.min(left, best.size);
        trades.push({ price: best.price, size, maker: best.id });
        last = best.price;
        left -= size;
        const hit = best;
        book = size === hit.size ? book.filter((o) => o !== hit) : book.map((o) => (o === hit ? { ...o, size: o.size - size } : o));
      }
      if (left > 0 && event.limit !== undefined) {
        rests = id;
        book = [...book, { id, side: event.side, price: event.limit, size: left }];
      }
    }
    const bid = book.reduce((m, o) => (o.side === "buy" ? Math.max(m, o.price) : m), -Infinity);
    const ask = book.reduce((m, o) => (o.side === "sell" ? Math.min(m, o.price) : m), Infinity);
    return { event, book, trades, rests, bid, ask, last };
  });
}

/** The first eleven orders of the story: nine that wait, one that takes, and one seller who asks for less than a buyer offers. */
export const STORY: Event[] = [
  { side: "buy", size: 200, limit: 9997 },
  { side: "sell", size: 300, limit: 10003 },
  { side: "buy", size: 300, limit: 9998 },
  { side: "sell", size: 100, limit: 10001 },
  { side: "buy", size: 100, limit: 9999 },
  { side: "sell", size: 300, limit: 10001 },
  { side: "sell", size: 200, limit: 10002 },
  { side: "buy", size: 200, limit: 9999 },
  { side: "buy", size: 200, limit: 9996 },
  { side: "buy", size: 100 },
  { side: "sell", size: 300, limit: 9997 },
];

/** A made-up stream of orders: half wait, a fifth trade at once, the rest are withdrawn. */
export function randomFlow(n: number, seed: number): Moment[] {
  const rng = createRng(seed);
  const book: Order[] = [];
  let id = 0;
  for (let k = 1; k <= 6; k++) for (const side of ["buy", "sell"] as const) for (let j = 0; j < 2; j++) book.push({ id: ++id, side, price: side === "buy" ? 10000 - k : 10000 + k, size: 100 * (1 + Math.floor(3 * rng.uniform())) });
  const out: Moment[] = [];
  let now: { book: Order[]; last: number; bid: number; ask: number } = { book, last: 10000, bid: 9999, ask: 10001 };
  for (let i = 0; i < n; i++) {
    const u = rng.uniform();
    const side: Side = rng.uniform() < 0.5 ? "buy" : "sell";
    const size = 100 * (1 + Math.floor(3 * rng.uniform()));
    const depth = (s: Side) => now.book.reduce((t, o) => (o.side === s ? t + 1 : t), 0);
    let event: Event;
    if (u < 0.24 && depth(side === "buy" ? "sell" : "buy") > 6) event = { side, size: size + 100 };
    else if (u < 0.48 && depth("buy") > 9 && depth("sell") > 9) event = { cancel: now.book[Math.floor(now.book.length * rng.uniform())].id };
    else {
      const away = 1 + Math.floor(-2.2 * Math.log(rng.uniform()));
      event = { side, size, limit: side === "buy" ? now.ask - Math.min(away, 8) : now.bid + Math.min(away, 8) };
    }
    const [moment] = runBook([event], { book: now.book, last: now.last, firstId: id + 1 + i });
    out.push(moment);
    now = moment;
  }
  return out;
}

export interface Level {
  price: number;
  size: number;
}
/** The invented book of the lesson, in units of money. */
export const ASKS: Level[] = [
  { price: 100.01, size: 200 },
  { price: 100.02, size: 300 },
  { price: 100.04, size: 300 },
  { price: 100.07, size: 400 },
  { price: 100.12, size: 600 },
];
export const BIDS: Level[] = ASKS.map(({ price, size }) => ({ price: Number((200 - price).toFixed(2)), size }));

/** How much is taken from each level by an order of size q. */
export function fills(levels: Level[], q: number): number[] {
  let before = 0;
  return levels.map(({ size }) => {
    const x = Math.min(size, Math.max(q - before, 0));
    before += size;
    return x;
  });
}
export const money = (levels: Level[], q: number) => fills(levels, q).reduce((s, x, i) => s + x * levels[i].price, 0);
export const deeper = (levels: Level[], factor: number) => levels.map((l) => ({ ...l, size: l.size * factor }));
export const roundTrip = (q: number, factor = 1) => money(deeper(ASKS, factor), q) - money(deeper(BIDS, factor), q);

/** The strawberry market: price per crate and crates per stall. */
export const STALLS: Level[] = [
  { price: 4, size: 30 },
  { price: 4.1, size: 40 },
  { price: 4.3, size: 50 },
];

export interface Debt {
  from: number;
  to: number;
  amount: number;
}
export const MEMBERS = 8;
/** Debts between banks after a day of trading, one for each trade. */
export function debts(count: number, seed: number, members = MEMBERS): Debt[] {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => {
    const from = Math.floor(members * rng.uniform());
    const to = (from + 1 + Math.floor((members - 1) * rng.uniform())) % members;
    return { from, to, amount: 1 + Math.floor(20 * rng.uniform()) };
  });
}
/** What each member receives (plus) or pays (minus) once everything is netted. */
export function net(list: Debt[], members = MEMBERS): number[] {
  const out = new Array<number>(members).fill(0);
  for (const { from, to, amount } of list) {
    out[from] -= amount;
    out[to] += amount;
  }
  return out;
}
export const gross = (list: Debt[]) => list.reduce((s, d) => s + d.amount, 0);
export const netted = (list: Debt[], members = MEMBERS) => net(list, members).reduce((s, v) => s + Math.max(v, 0), 0);
/** What member i owes to each of the others, after netting pair by pair. */
export const owedBy = (list: Debt[], i: number, members = MEMBERS) =>
  Array.from({ length: members }, (_, j) => Math.max(list.reduce((s, d) => s + (d.from === i && d.to === j ? d.amount : 0) - (d.from === j && d.to === i ? d.amount : 0), 0), 0));
