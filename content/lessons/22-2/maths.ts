import { createRng, mixSeed } from "@/lib/quant/rng";

/** The one-factor model of the example. Prices per unit, rates per year. */
export const SPOT = 60;
export const LEVEL = Math.log(80);
export const PULL = 1.2;
export const VOL = 0.45;

/** Futures price for delivery in T years, if the spot price is s today. */
export const future = (T: number, s = SPOT, pull = PULL, vol = VOL) =>
  Math.exp(Math.exp(-pull * T) * Math.log(s) + (1 - Math.exp(-pull * T)) * LEVEL + ((vol * vol) / (4 * pull)) * (1 - Math.exp(-2 * pull * T)));

/** Seven points and weights that stand for a normal number. */
const NODES = [-3.7504397, -2.3667594, -1.1544054, 0, 1.1544054, 2.3667594, 3.7504397];
const WEIGHTS = [0.00054827, 0.03075712, 0.24012318, 0.45714286, 0.24012318, 0.03075712, 0.00054827];

const price = (sold: number) => 100 / (sold * sold);
const demand = (p: number) => Math.sqrt(100 / p);
const LOW = 0.4;
const STEP = 0.015;
const GRID = 241;

export interface Store {
  amount: Float64Array;
  price: Float64Array;
}

function read(table: Float64Array, x: number) {
  const i = Math.min(Math.max((x - LOW) / STEP, 0), GRID - 1.000001);
  const k = Math.floor(i);
  return table[k] + (i - k) * (table[k + 1] - table[k]);
}

/** The price for each amount on offer, if anybody may store at `cost` a month and nobody can expect a gain from it. */
export function storePrice(sd: number, cost: number): Store {
  const amount = Float64Array.from({ length: GRID }, (_, i) => LOW + i * STEP);
  let now = amount.map(price);
  for (let round = 0; round < 400; round++) {
    let change = 0;
    const next = now.map((p, i) => {
      const kept = Math.max(amount[i] - demand(p), 0);
      let later = 0;
      for (let k = 0; k < 7; k++) later += WEIGHTS[k] * read(now, Math.max(1 + sd * NODES[k], LOW) + kept);
      const better = (p + Math.max(price(amount[i]), later / (1 + cost))) / 2;
      change = Math.max(change, Math.abs(better - p));
      return better;
    });
    now = next;
    if (change < 1e-4) break;
  }
  return { amount, price: now };
}

export interface Market {
  price: Float64Array;
  without: Float64Array;
  tank: Float64Array;
  offer: Float64Array;
  next: Float64Array;
}

/** Months of harvests with and without a store. */
export function market(store: Store, sd: number, cost: number, months: number, seed: number): Market {
  const rng = createRng(seed);
  const out: Market = { price: new Float64Array(months), without: new Float64Array(months), tank: new Float64Array(months), offer: new Float64Array(months), next: new Float64Array(months) };
  let kept = 0;
  for (let i = 0; i < months; i++) {
    const harvest = Math.max(1 + sd * rng.normal(), LOW);
    out.without[i] = price(harvest);
    out.offer[i] = kept + harvest;
    out.price[i] = read(store.price, out.offer[i]);
    kept = Math.max(out.offer[i] - demand(out.price[i]), 0);
    out.tank[i] = kept;
    for (let k = 0; k < 7; k++) out.next[i] += WEIGHTS[k] * read(store.price, Math.max(1 + sd * NODES[k], LOW) + kept);
  }
  return out;
}

export const HOURS = 8760;

/** Power prices for one year, hour by hour: a daily pattern, small luck with a pull, and spikes. */
export function powerYear(spikes: number, seed: number): Float64Array {
  const rng = createRng(seed);
  const out = new Float64Array(HOURS);
  let small = 0;
  let spike = 0;
  for (let h = 0; h < HOURS; h++) {
    small = 0.9 * small + 3 * rng.normal();
    spike *= 0.6;
    if (rng.uniform() < spikes / HOURS) spike -= 250 * Math.log(1 - rng.uniform());
    out[h] = 50 + 10 * Math.sin((2 * Math.PI * ((h % 24) - 9)) / 24) + small + spike;
  }
  return out;
}

/** What a plant of size 1 with these running costs has earned by the end of each hour. */
export function earned(prices: Float64Array, cost: number): Float64Array {
  let sum = 0;
  return prices.map((p) => (sum += Math.max(p - cost, 0)));
}

export const otherYears = (n: number, spikes: number, cost: number, seed: number) => Array.from({ length: n }, (_, i) => earned(powerYear(spikes, mixSeed(seed, i + 1)), cost));
