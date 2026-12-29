import { normCdf } from "@/lib/quant/normal";
import { blackScholes, greeks, type Contract } from "@/lib/quant/options";
import { createRng, type Rng } from "@/lib/quant/rng";

/** The call that every lesson of this module comes back to. */
export const CALL: Contract = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };
/** A put 10% below the price with one week to go. */
export const WEEK_PUT: Contract = { ...CALL, K: 90, T: 1 / 52, kind: "put" };

/** Crashes that keep the yearly volatility at 20%: one a year on average, about 8% down. */
export const CRASH = { rate: 1, mean: -0.08, sd: 0.06 };
/** What is left for the small moves, so that both together have a variance of 0.04 a year. */
export const QUIET = Math.sqrt(0.04 - CRASH.rate * (CRASH.mean ** 2 + CRASH.sd ** 2));

const crashes = (rng: Rng, dt: number) => (rng.uniform() < CRASH.rate * dt ? CRASH.mean + CRASH.sd * rng.normal() : 0);

/** Chance that one day of the model brings a simple return of `move` or worse. */
export const dayBelow = (move: number, mu: number, sigma: number) => normCdf((Math.log(1 + move) - (mu - sigma ** 2 / 2) / 252) / (sigma / Math.sqrt(252)));

export const YEARS = 4;
const DAYS = YEARS * 252;

/** Daily log returns of three shares. Each series is rescaled so that its volatility over the four years is exactly 20%. */
export function threeShares(seed: number): Float64Array[] {
  const rng = createRng(seed);
  const model = Float64Array.from({ length: DAYS }, () => rng.normal());
  let wild = false;
  const waves = Float64Array.from({ length: DAYS }, () => {
    if (rng.uniform() < (wild ? 1 / 35 : 1 / 140)) wild = !wild;
    return (wild ? 2.8 : 1) * rng.normal();
  });
  const step = QUIET / Math.sqrt(252);
  const jumps = Float64Array.from({ length: DAYS }, () => step * rng.normal() + crashes(rng, 1 / 252));
  return [jumps, model, waves].map((x) => {
    const mean = x.reduce((a, b) => a + b, 0) / DAYS;
    const sd = Math.sqrt(x.reduce((a, b) => a + (b - mean) ** 2, 0) / (DAYS - 1));
    return x.map((v) => ((v - mean) / sd) * (0.2 / Math.sqrt(252)) + 0.06 / 252);
  });
}

export type World = "drift" | "volatility" | "monthly" | "crashes" | "costs";
export const SELLERS = 300;
const STEPS = 252;
const EVERY = 4;
export const MARKS = STEPS / EVERY;
/** Fee on every trade of the copy, as a share of the amount traded. */
export const FEE = 0.001;

/**
 * Sellers get 10.45 for the call and hold the copy that the model prescribes at 20% volatility.
 * One thing in the market differs from the model. Gives each seller's result over the year, in today's money.
 */
export function sellers(world: World, seed: number, count = SELLERS): Float64Array[] {
  const rng = createRng(seed);
  const { S, K, T, r, sigma } = CALL;
  const dt = T / STEPS;
  const mu = world === "drift" ? 0.25 : 0.08;
  const real = world === "volatility" ? 0.26 : world === "crashes" ? QUIET : sigma;
  const every = world === "monthly" ? 21 : 1;
  const premium = blackScholes(CALL);
  const first = greeks(CALL).delta;
  const fee = world === "costs" ? FEE : 0;
  // The average push of the crashes is taken out of the drift, so that the share still grows at mu.
  const extra = world === "crashes" ? CRASH.rate * (Math.exp(CRASH.mean + CRASH.sd ** 2 / 2) - 1) : 0;
  return Array.from({ length: count }, () => {
    let s = S;
    let shares = first;
    let cash = premium - shares * s - fee * shares * s;
    const line = new Float64Array(MARKS + 1);
    line[0] = cash + shares * s - premium;
    for (let j = 1; j <= STEPS; j++) {
      s *= Math.exp((mu - extra - real ** 2 / 2) * dt + real * Math.sqrt(dt) * rng.normal() + (world === "crashes" ? crashes(rng, dt) : 0));
      cash *= Math.exp(r * dt);
      const left = T - j * dt;
      if (j < STEPS && j % every === 0) {
        const next = greeks({ S: s, K, T: left, r, sigma }).delta;
        cash -= (next - shares) * s + fee * Math.abs(next - shares) * s;
        shares = next;
      }
      if (j % EVERY === 0) {
        const owed = j < STEPS ? blackScholes({ S: s, K, T: left, r, sigma }) : Math.max(s - K, 0);
        line[j / EVERY] = Math.exp(-r * j * dt) * (cash + shares * s - owed);
      }
    }
    return line;
  });
}

/** Average payout of the call in today's money when the share grows at mu: what a seller without the copy loses, before the premium. */
export const uncovered = (mu: number) => Math.exp((mu - CALL.r) * CALL.T) * blackScholes({ ...CALL, r: mu });

/** The settings of the animation, with the average and spread that 20,000 sellers would have. facts.ts computes them again. */
export const EVERY_WORLD: Record<World, { label: string; mean: number; sd: number }> = {
  drift: { label: "The share grows by 25% a year", mean: -0.01, sd: 0.35 },
  volatility: { label: "The volatility is 26%", mean: -2.25, sd: 1.12 },
  monthly: { label: "The copy is adjusted once a month", mean: -0.01, sd: 1.8 },
  crashes: { label: "There are crashes", mean: 0.04, sd: 1.5 },
  costs: { label: "Each trade costs 0.1%", mean: -0.53, sd: 0.46 },
};

const CROWDS: Record<string, { means: number[]; sd: number }> = {
  mixed: { means: [75], sd: 14 },
  two: { means: [65, 85], sd: 14 },
  team: { means: [100], sd: 10 },
};
/** Total weights of many rides with a given crowd, and the weights in the first ride. */
export function liftLoad(crowd: string, rides: number, people: number, seed: number) {
  const { means, sd } = CROWDS[crowd];
  const rng = createRng(seed);
  const all = Array.from({ length: rides }, () => Array.from({ length: people }, (_, i) => means[i % means.length] + sd * rng.normal()));
  return { rides: Float64Array.from(all, (r) => r.reduce((a, b) => a + b, 0)), first: all[0] };
}
