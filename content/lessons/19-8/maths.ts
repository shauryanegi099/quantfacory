import type { createRng } from "@/lib/quant/rng";

type Rng = ReturnType<typeof createRng>;

/** Belief that the value is the high one, after `lead` more purchases than sales, starting from one half. */
export const beliefAfter = (lead: number, informed: number) => 1 / (1 + ((1 - informed) / (1 + informed)) ** lead);

/** Bid and ask at which an average trade earns nothing, for a value of `low` or `high`. */
export function fairQuotes(belief: number, informed: number, low: number, high: number) {
  const buy = belief * (1 + informed) + (1 - belief) * (1 - informed);
  const sell = belief * (1 - informed) + (1 - belief) * (1 + informed);
  return { ask: low + ((high - low) * belief * (1 + informed)) / buy, bid: low + ((high - low) * belief * (1 - informed)) / sell };
}

/** What the customers without knowledge have paid on average after each trade, exactly. Values are 99 and 101. */
export function paidByTheRest(informed: number, trades: number) {
  let chance = new Float64Array(2 * trades + 3);
  chance[trades + 1] = 1;
  const out = new Float64Array(trades + 1);
  for (let n = 1; n <= trades; n++) {
    const next = new Float64Array(2 * trades + 3);
    let gain = 0;
    for (let i = 1; i < chance.length - 1; i++) {
      if (!chance[i]) continue;
      const belief = beliefAfter(i - trades - 1, informed);
      const { ask, bid } = fairQuotes(belief, informed, 99, 101);
      gain += (chance[i] * (1 - informed) * (ask - bid)) / 2;
      const buy = (1 + informed * (2 * belief - 1)) / 2;
      next[i + 1] += chance[i] * buy;
      next[i - 1] += chance[i] * (1 - buy);
    }
    chance = next;
    out[n] = out[n - 1] + gain;
  }
  return out;
}

export type Market = { a: number; k: number; sigma: number; gamma: number };
/** The numbers of the simulation in Avellaneda and Stoikov (2008). */
export const PAPER: Market = { a: 140, k: 1.5, sigma: 2, gamma: 0.1 };

/** Half the spread that one side asks for when inventory plays no part. */
export const plainHalf = ({ gamma, k }: Market) => Math.log(1 + gamma / k) / gamma;

/** Approximate quotes: distance of bid and ask from the middle, with `left` of the day to go. */
export function leanQuotes(q: number, left: number, m: Market) {
  const risk = m.gamma * m.sigma ** 2 * left;
  return { bid: plainHalf(m) + risk * (q + 0.5), ask: plainHalf(m) - risk * (q - 0.5) };
}

/**
 * Exact quotes for an inventory between -most and +most (Gueant, Lehalle and Fernandez-Tapia).
 * Returns the logarithm of v for `steps` + 1 times to go from 0 to `end`, with q + most as the index.
 */
export function exactTable(m: Market, most: number, end: number, steps: number) {
  const n = 2 * most + 1;
  const alpha = (m.k / 2) * m.gamma * m.sigma ** 2;
  const eta = m.a * (1 + m.gamma / m.k) ** -(1 + m.k / m.gamma);
  const parts = Math.max(1, Math.ceil(((alpha * most * most + 2 * eta) * end) / steps / 1.5));
  const h = end / steps / parts;
  let v = new Float64Array(n).fill(1);
  let scale = 0;
  const slope = (x: Float64Array) => x.map((c, i) => -alpha * (i - most) ** 2 * c + eta * ((i ? x[i - 1] : 0) + (i < n - 1 ? x[i + 1] : 0)));
  const table = [new Float64Array(n)];
  for (let s = 1; s <= steps; s++) {
    for (let j = 0; j < parts; j++) {
      const k1 = slope(v);
      const k2 = slope(v.map((c, i) => c + (h / 2) * k1[i]));
      const k3 = slope(v.map((c, i) => c + (h / 2) * k2[i]));
      const k4 = slope(v.map((c, i) => c + h * k3[i]));
      v = v.map((c, i) => c + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    }
    const top = v[most];
    v = v.map((c) => c / top);
    scale += Math.log(top);
    table.push(v.map((c) => Math.log(c) + scale));
  }
  return table;
}

/** Distances of the exact quotes. Infinity on the side that is closed at the limit. */
export function exactQuotes(row: Float64Array, q: number, most: number, m: Market) {
  const i = q + most;
  return {
    bid: q >= most ? Infinity : (row[i] - row[i + 1]) / m.k + plainHalf(m),
    ask: q <= -most ? Infinity : (row[i] - row[i - 1]) / m.k + plainHalf(m),
  };
}

/** Certainty equivalent of a day with one fixed distance on both sides, holdings kept between -most and +most. */
export function fixedWorth(m: Market, most: number, distance: number) {
  const n = 2 * most + 1;
  const rate = m.a * Math.exp(-m.k * distance);
  const keep = Math.exp(-m.gamma * distance);
  // u is the average of exp(-gamma * money) for each holding, as a function of the time to go
  const slope = (u: Float64Array) =>
    u.map((c, i) => 0.5 * (m.gamma * m.sigma * (i - most)) ** 2 * c + rate * ((i ? keep * u[i - 1] - c : 0) + (i < n - 1 ? keep * u[i + 1] - c : 0)));
  const steps = 1000;
  let u = new Float64Array(n).fill(1);
  for (let j = 0; j < steps; j++) {
    const k1 = slope(u);
    const k2 = slope(u.map((c, i) => c + k1[i] / steps / 2));
    const k3 = slope(u.map((c, i) => c + k2[i] / steps / 2));
    const k4 = slope(u.map((c, i) => c + k3[i] / steps));
    u = u.map((c, i) => c + (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / steps / 6);
  }
  return -Math.log(u[most]) / m.gamma;
}

export type Day = { mid: Float64Array; q: Int16Array; money: Float64Array; bid: Float64Array; ask: Float64Array; trades: number };

/** One day of a market maker, in `steps` small steps. `quote` gives the distances for inventory and time to go. */
export function makerDay(m: Market, steps: number, drift: number, rng: Rng, quote: (q: number, left: number) => { bid: number; ask: number }): Day {
  const dt = 1 / steps;
  const out: Day = { mid: new Float64Array(steps + 1), q: new Int16Array(steps + 1), money: new Float64Array(steps + 1), bid: new Float64Array(steps + 1), ask: new Float64Array(steps + 1), trades: 0 };
  let s = 100;
  let q = 0;
  let cash = 0;
  for (let i = 0; i <= steps; i++) {
    const d = quote(q, 1 - i * dt);
    out.mid[i] = s;
    out.q[i] = q;
    out.money[i] = cash + q * s;
    out.bid[i] = s - d.bid;
    out.ask[i] = s + d.ask;
    // The chance of a hit in a short step is the rate times the step, and the rate falls with the distance
    const [u, w, z] = [rng.uniform(), rng.uniform(), rng.normal()];
    if (i === steps) break;
    if (u < m.a * dt * Math.exp(-m.k * d.bid)) {
      q++;
      cash -= s - d.bid;
      out.trades++;
    }
    if (w < m.a * dt * Math.exp(-m.k * d.ask)) {
      q--;
      cash += s + d.ask;
      out.trades++;
    }
    s += drift * dt + m.sigma * Math.sqrt(dt) * z;
  }
  return out;
}
