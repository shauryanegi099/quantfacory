import { createRng } from "@/lib/quant/rng";

/** Four yearly periods and the forward rate of each, compounded once a year. */
export const N = 10_000_000;
export const FORWARDS = [0.02, 0.03, 0.04, 0.05];
export const YEARS = FORWARDS.length;
export const PER_YEAR = 100;
export const STEPS = YEARS * PER_YEAR;

/** Discount factors for the end of each year, with D[0] = 1 for today. */
export function discounts(forwards: number[]): number[] {
  const D = [1];
  for (const f of forwards) D.push(D[D.length - 1] / (1 + f));
  return D;
}
export const annuity = (D: number[]) => D.slice(1).reduce((a, b) => a + b, 0);
export const swapRate = (D: number[]) => (1 - D[D.length - 1]) / annuity(D);
/** Value for the side that pays the fixed rate, on a payment date. */
export const payerValue = (D: number[], fixed: number, notional = N) => notional * (1 - D[D.length - 1] - fixed * annuity(D));

export const D0 = discounts(FORWARDS);
export const FAIR = swapRate(D0);

/** The same forwards as continuous rates, one for each year. */
const G = FORWARDS.map((f) => Math.log(1 + f));

export interface Run {
  /** overnight rate on each step, as a yearly rate with continuous interest */
  rate: Float64Array;
  /** interest built up so far in the current year, per 1 borrowed. At a payment date: the full year */
  built: Float64Array;
  /** floating rate of each year, known at its end */
  floating: number[];
  /** value for the fixed payer, per notional N, at each step: before and after a payment on that day */
  before: Float64Array;
  after: Float64Array;
}

/**
 * One possible future. The overnight rate is today's forward for that day plus a shift x that moves at random.
 * The whole curve moves with it, so the swap can be valued at every step.
 */
export function run(shocks: ArrayLike<number>, vol: number, lean: number, fixed = FAIR): Run {
  const rate = new Float64Array(STEPS + 1);
  const built = new Float64Array(STEPS + 1);
  const before = new Float64Array(STEPS + 1);
  const after = new Float64Array(STEPS + 1);
  const floating: number[] = [];
  const dt = 1 / PER_YEAR;
  let x = 0;
  let grown = 1;
  for (let k = 0; k <= STEPS; k++) {
    const year = Math.min(Math.floor(k / PER_YEAR), YEARS - 1);
    const u = k * dt;
    const value = (growth: number, from: number) => {
      // Payments at the ends of the years from + 1 to 4 are still to come.
      let log = 0;
      let at = u;
      let sum = 0;
      let last = 1;
      for (let j = from; j < YEARS; j++) {
        log += (G[j] + x) * (j + 1 - at);
        at = j + 1;
        last = Math.exp(-log);
        sum += last;
      }
      return N * (growth - last - fixed * sum);
    };
    rate[k] = G[year] + x;
    built[k] = grown - 1;
    if (k && k % PER_YEAR === 0) {
      floating.push(grown - 1);
      const paid = N * (grown - 1 - fixed);
      after[k] = k === STEPS ? 0 : value(1, k / PER_YEAR);
      before[k] = after[k] + paid;
      grown = 1;
    } else {
      before[k] = value(grown, year);
      after[k] = before[k];
    }
    grown *= Math.exp(rate[k] * dt);
    x += lean * dt + vol * Math.sqrt(dt) * (shocks[k] ?? 0);
  }
  return { rate, built, floating, before, after };
}

export function shocksOf(seed: number, stream = 0): Float64Array {
  const rng = createRng(seed * 1000 + stream);
  return Float64Array.from({ length: STEPS }, () => rng.normal());
}
