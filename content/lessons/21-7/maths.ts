import { normCdf } from "@/lib/quant/normal";
import type { Rng } from "@/lib/quant/rng";

/** Visitors in one evening. */
export const VISITORS = 12;

export type Visitor = { knows: boolean; number: number };
export type Evening = { value: number; visitors: Visitor[] };

/** The number in the jar, and the numbers in the heads of the visitors. */
export function evening(rng: Rng, share: number): Evening {
  const value = 100 * rng.uniform();
  return {
    value,
    visitors: Array.from({ length: VISITORS }, () => {
      const knows = rng.uniform() < share;
      const own = 100 * rng.uniform();
      return { knows, number: knows ? value : own };
    }),
  };
}

export type Quote = { bid: number; ask: number };
export type State = { belief: Float64Array; middle: number; last: number; held: number; visitor: number };
export type Rule = (s: State, share: number) => Quote;

/** Quotes that stay at the same distance around 50, and follow each trade by `move`. */
export const follow =
  (distance: number, move: number): Rule =>
  (s) => {
    s.middle = Math.min(100, Math.max(0, s.middle + move * s.last));
    return { bid: Math.max(0, s.middle - distance), ask: Math.min(100, s.middle + distance) };
  };

/** Average gain from the next visitor at each whole number as an ask (and as a bid), for a belief in 100 boxes. */
export function gains(belief: Float64Array, share: number) {
  let mean = 0;
  for (let i = 0; i < 100; i++) mean += belief[i] * (i + 0.5);
  const ask = new Float64Array(101);
  const bid = new Float64Array(101);
  let above = 1;
  let sum = mean;
  for (let a = 0; a <= 100; a++) {
    ask[a] = share * (a * above - sum) + (1 - share) * (1 - a / 100) * (a - mean);
    bid[a] = share * (mean - sum - a * (1 - above)) + (1 - share) * (a / 100) * (mean - a);
    if (a < 100) {
      above -= belief[a];
      sum -= belief[a] * (a + 0.5);
    }
  }
  return { ask, bid, mean };
}

/** The quotes with the highest average gain from the next visitor. */
export const knowOdds: Rule = (s, share) => {
  const { ask, bid } = gains(s.belief, share);
  let a = 100;
  let b = 0;
  for (let i = 0; i <= 100; i++) {
    if (ask[100 - i] > ask[a] + 1e-12) a = 100 - i;
    if (bid[i] > bid[b] + 1e-12) b = i;
  }
  return { bid: b, ask: a };
};

/** Bayes' rule for one visitor: +1 bought, -1 sold, 0 walked on. */
export function learn(belief: Float64Array, { bid, ask }: Quote, trade: number, share: number) {
  let total = 0;
  const rest = trade > 0 ? 1 - ask / 100 : trade < 0 ? bid / 100 : (ask - bid) / 100;
  for (let i = 0; i < 100; i++) {
    const fits = trade > 0 ? i >= ask : trade < 0 ? i < bid : i >= bid && i < ask;
    belief[i] *= (fits ? share : 0) + (1 - share) * rest;
    total += belief[i];
  }
  for (let i = 0; i < 100; i++) belief[i] /= total;
}

export type Played = { quotes: Quote[]; trades: number[]; held: number[]; means: number[]; money: number };

/** One evening with one rule. Tickets are settled at the true number. */
export function play({ value, visitors }: Evening, rule: Rule, share: number, track = true): Played {
  const s: State = { belief: new Float64Array(100).fill(0.01), middle: 50, last: 0, held: 0, visitor: 0 };
  const out: Played = { quotes: [], trades: [], held: [], means: [], money: 0 };
  for (const v of visitors) {
    const q = rule(s, share);
    const trade = v.number > q.ask ? 1 : v.number < q.bid ? -1 : 0;
    out.money += trade > 0 ? q.ask - value : trade < 0 ? value - q.bid : 0;
    s.held -= trade;
    s.last = trade;
    s.visitor++;
    if (track) learn(s.belief, q, trade, share);
    out.quotes.push(q);
    out.trades.push(trade);
    out.held.push(s.held);
  }
  return out;
}

/** Average gain per visitor with fixed quotes at `distance` from 50, exactly. */
export function fixedGain(distance: number, share: number) {
  const ask = 50 + distance;
  return 2 * (1 - ask / 100) * (ask * (1 - share / 2) - 50);
}
export const breakEvenAsk = (share: number) => 100 / (2 - share);
export const bestAsk = (share: number) => (100 + breakEvenAsk(share)) / 2;

/** Average of the number after a purchase at `ask`, first visitor. */
export const afterPurchase = (ask: number, share: number) => (share * (100 + ask)) / 2 + (1 - share) * 50;

/** Call with the strike at the forward price, no interest. */
export const atTheMoney = (S: number, sigma: number, T: number) => S * (2 * normCdf((sigma * Math.sqrt(T)) / 2) - 1);
/** Years until money has doubled at `rate` a year. */
export const doubling = (rate: number) => Math.log(2) / Math.log(1 + rate);
