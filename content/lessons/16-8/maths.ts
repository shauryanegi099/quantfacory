import { normInv } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

/** The ski lift: on average 1,000 skiers a day and a price of 40. Both vary from day to day. */
export const SKIERS = 1000;
export const PRICE = 40;
export const SPREAD = { skiers: 0.5, price: 0.25 };
/** Average price paid by a skier. Known exactly, since both numbers are lognormal. */
export const perSkier = (rho: number) => PRICE * Math.exp(rho * SPREAD.skiers * SPREAD.price);

export const DAYS = 300;
/** Two independent sets of evenly spread normal numbers, so that the averages have no noise worth speaking of. */
export function season(seed: number) {
  const rng = createRng(seed);
  const spread = () => {
    const z = Array.from({ length: DAYS }, (_, i) => normInv((i + 0.5) / DAYS));
    for (let i = DAYS - 1; i > 0; i--) {
      const j = Math.floor(rng.uniform() * (i + 1));
      [z[i], z[j]] = [z[j], z[i]];
    }
    return z;
  };
  const a = spread();
  const raw = spread();
  // Take out what is left of a chance link between the two.
  const dot = (x: number[], y: number[]) => x.reduce((s, v, i) => s + v * y[i], 0);
  const link = dot(a, raw) / dot(a, a);
  const rest = raw.map((v, i) => v - link * a[i]);
  const size = Math.sqrt(DAYS / dot(rest, rest));
  return { a, b: rest.map((v) => v * size) };
}
export function lift({ a, b }: ReturnType<typeof season>, rho: number) {
  const skiers = a.map((z) => SKIERS * Math.exp(SPREAD.skiers * z - SPREAD.skiers ** 2 / 2));
  const price = a.map((z, i) => PRICE * Math.exp(SPREAD.price * (rho * z + Math.sqrt(1 - rho * rho) * b[i]) - SPREAD.price ** 2 / 2));
  const sum = (x: number[]) => x.reduce((s, v) => s + v, 0);
  return { skiers, price, perDay: sum(price) / DAYS, perHead: sum(price.map((p, i) => p * skiers[i])) / sum(skiers) };
}

/** Ten yearly rates, for years 6 to 15. All start at 5% and have the same volatility. */
export const RATES = 10;
export const START = 0.05;
export const VOL = 0.25;
export const YEARS = 5;
export const STEPS = 20;
export const FUTURES = 2000;

export interface Worlds {
  /** average of each rate at each step */
  average: Float64Array[];
  /** value of the contract "receive the rate, pay 5%" for each rate at each step, in basis points of bonds that end with it today */
  value: Float64Array[];
  error: Float64Array;
}

/** All ten rates, counted in the bond that ends with rate k (0: the bond that ends when the first begins). */
export function worlds(k: number, beta: number, fair: boolean, seed: number): Worlds {
  const rng = createRng(seed);
  const n = RATES;
  const dt = YEARS / STEPS;
  const keep = Math.exp(-beta);
  const rest = Math.sqrt(1 - keep * keep);
  const average = Array.from({ length: n }, () => new Float64Array(STEPS + 1));
  const value = Array.from({ length: n }, () => new Float64Array(STEPS + 1));
  const error = new Float64Array(n);
  average.forEach((a) => (a[0] = START));
  const log = Array.from({ length: FUTURES }, () => new Float64Array(n).fill(Math.log(START)));
  const pull = new Float64Array(n);
  const drift = new Float64Array(n);
  const bond = new Float64Array(n + 1);
  const pair = new Float64Array(n);
  const z = new Float64Array(n);
  /** Bond that ends with rate k today, counted in the bond that ends with rate i. */
  const now = (i: number) => (1 + START) ** (i - k);
  for (let s = 1; s <= STEPS; s++) {
    const squares = new Float64Array(n);
    for (let m = 0; m < FUTURES; m += 2) {
      // Rates next to each other are linked by e^(-beta), and so on along the chain. Futures come in pairs.
      z[0] = rng.normal();
      for (let i = 1; i < n; i++) z[i] = keep * z[i - 1] + rest * rng.normal();
      pair.fill(0);
      for (const [j, sign] of [
        [m, 1],
        [m + 1, -1],
      ]) {
        const x = log[j];
        if (fair) {
          for (let i = 0; i < n; i++) {
            const f = Math.exp(x[i]);
            pull[i] = (VOL * f) / (1 + f);
          }
          // Rates after bond k: plus the pull of the rates from k + 1 up to their own. Before it: minus the pull of the later ones up to k.
          for (let i = k, sum = 0; i < n; i++) drift[i] = VOL * (sum = keep * sum + pull[i]);
          for (let i = k - 1, sum = 0; i >= 0; i--) {
            drift[i] = -VOL * sum;
            sum = keep * (sum + pull[i]);
          }
        }
        bond[0] = 1;
        for (let i = 0; i < n; i++) {
          x[i] += (drift[i] - VOL ** 2 / 2) * dt + VOL * Math.sqrt(dt) * sign * z[i];
          bond[i + 1] = bond[i] * (1 + Math.exp(x[i]));
        }
        for (let i = 0; i < n; i++) {
          const f = Math.exp(x[i]);
          average[i][s] += f / FUTURES;
          pair[i] += ((f - START) * bond[k]) / bond[i + 1] / 2;
        }
      }
      for (let i = 0; i < n; i++) {
        value[i][s] += pair[i] / (FUTURES / 2);
        squares[i] += pair[i] ** 2 / (FUTURES / 2);
      }
    }
    for (let i = 0; i < n; i++) {
      if (s === STEPS) error[i] = 1e4 * now(i + 1) * Math.sqrt((squares[i] - value[i][s] ** 2) / (FUTURES / 2));
      value[i][s] *= 1e4 * now(i + 1);
    }
  }
  return { average, value, error };
}

/** Average of a rate counted in the bond that ends when the rate begins. Exact, for a lognormal rate. */
export const early = (F: number, tau: number, sigma: number, t: number) => (F * (1 + tau * F * Math.exp(sigma ** 2 * t))) / (1 + tau * F);

/** Spread, in points, of the rate for the period [begin, begin + length], seen from time 0 and counted up to time t. The rate moves by `move` points a year. */
export function spreadOf(t: number, begin: number, length: number, move: number) {
  const before = Math.min(t, begin);
  const inside = Math.min(Math.max(t - begin, 0), length) / length;
  return { early: move * Math.sqrt(before), late: move * Math.sqrt(before + (length / 3) * (1 - (1 - inside) ** 3)) };
}
export const MANY = 1000;
export const FINE = 60;
/** What the period will pay, as it is known at each moment: the part that has passed, and today's overnight rate for the rest. */
export function period(begin: number, length: number, move: number, seed: number) {
  const rng = createRng(seed);
  const end = begin + length;
  const first = Math.round((FINE * begin) / end);
  const dt = end / FINE;
  const level = 4;
  const known: Float64Array[] = [];
  for (let m = 0; m < MANY; m++) {
    const path = new Float64Array(FINE + 1);
    let r = level;
    let earned = 0;
    path[0] = level;
    for (let i = 1; i <= FINE; i++) {
      const next = r + move * Math.sqrt(dt) * rng.normal();
      if (i > first) earned += ((r + next) / 2) * dt;
      r = next;
      const left = Math.min(length, end - i * dt);
      path[i] = (earned + left * r) / length;
    }
    known.push(path);
  }
  const spread = Float64Array.from({ length: FINE + 1 }, (_, i) => Math.sqrt(known.reduce((s, p) => s + (p[i] - level) ** 2, 0) / MANY));
  return { known, first, end, spread, level };
}
