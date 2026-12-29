import { normCdf, normPdf } from "@/lib/quant/normal";
import { blackScholes, greeks } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

type Rng = ReturnType<typeof createRng>;

/** The made-up share of the lesson: volatility between jumps, jumps a year, mean and spread of a log jump. */
export const SIGMA = 0.2;
export const RATE = 0.5;
export const MEAN = -0.1;
export const SPREAD = 0.15;

/** Average relative change of the price at a jump. */
export const averageJump = (m: number, s: number) => Math.exp(m + (s * s) / 2) - 1;
/** Volatility with the jumps counted in. */
export const wholeVol = (rate: number, m: number, s: number, sigma = SIGMA) => Math.sqrt(sigma * sigma + rate * (m * m + s * s));

function poisson(rng: Rng, mean: number): number {
  let n = 0;
  for (let p = rng.uniform(), limit = Math.exp(-mean); p > limit; p *= rng.uniform()) n++;
  return n;
}

export const YEARS = 10;
export const WEEKS = 48;
export const STEPS = YEARS * WEEKS;
export const MONTHS = YEARS * 12;

export interface Share {
  /** log price, one point a week */
  x: Float64Array;
  /** number of jumps so far */
  count: Int32Array;
}

/** Log prices with jumps, average growth of the price zero. Twelve months of four weeks a year. */
export function shares(rate: number, m: number, s: number, seed: number, howMany: number): Share[] {
  const rng = createRng(seed);
  const h = 1 / WEEKS;
  const drift = (-(SIGMA * SIGMA) / 2 - rate * averageJump(m, s)) * h;
  return Array.from({ length: howMany }, () => {
    const x = new Float64Array(STEPS + 1);
    const count = new Int32Array(STEPS + 1);
    for (let i = 1; i <= STEPS; i++) {
      const n = poisson(rng, rate * h);
      let move = drift + SIGMA * Math.sqrt(h) * rng.normal();
      for (let k = 0; k < n; k++) move += m + s * rng.normal();
      x[i] = x[i - 1] + move;
      count[i] = count[i - 1] + n;
    }
    return { x, count };
  });
}

/** Mean and standard deviation of the log return of one month. */
export function monthly(rate: number, m: number, s: number): { mean: number; sd: number } {
  return { mean: (-(SIGMA * SIGMA) / 2 - rate * averageJump(m, s) + rate * m) / 12, sd: wholeVol(rate, m, s) / Math.sqrt(12) };
}

/** Sums over the number of jumps in a month: exact for the return, normal once the number is known. */
function overJumps(rate: number, m: number, s: number, f: (mean: number, sd: number) => number): number {
  const drift = (-(SIGMA * SIGMA) / 2 - rate * averageJump(m, s)) / 12;
  let weight = Math.exp(-rate / 12);
  let sum = 0;
  for (let n = 0; n < 12; n++) {
    sum += weight * f(drift + n * m, Math.sqrt((SIGMA * SIGMA) / 12 + n * s * s));
    weight *= rate / 12 / (n + 1);
  }
  return sum;
}
export const monthDensity = (r: number, rate: number, m: number, s: number) => overJumps(rate, m, s, (a, b) => normPdf((r - a) / b) / b);
export const monthBelow = (r: number, rate: number, m: number, s: number) => overJumps(rate, m, s, (a, b) => normCdf((r - a) / b));

/** The guitar case: ten givers an hour, and what they give. */
export const GIVERS = 10;
export const GIFTS = [
  [1, 0.7],
  [2, 0.2],
  [5, 0.1],
] as const;
export const giftMean = GIFTS.reduce((s, [g, p]) => s + g * p, 0);
export const giftSquare = GIFTS.reduce((s, [g, p]) => s + g * g * p, 0);
export const HOURS = 4;

export interface Evening {
  /** hour of each gift, and the takings after it */
  when: number[];
  after: number[];
}

export function evenings(seed: number, count: number): Evening[] {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => {
    const [when, after] = [[] as number[], [] as number[]];
    let [t, sum] = [0, 0];
    for (;;) {
      t -= Math.log(rng.uniform()) / GIVERS;
      if (t > HOURS) return { when, after };
      const u = rng.uniform();
      sum += u < 0.7 ? 1 : u < 0.9 ? 2 : 5;
      when.push(t);
      after.push(sum);
    }
  });
}
/** Takings up to an hour. */
export function takings({ when, after }: Evening, hour: number): number {
  let k = when.length - 1;
  while (k >= 0 && when[k] > hour) k--;
  return k < 0 ? 0 : after[k];
}

/** The option of the lesson: a call with strike 100, one year left, 5% interest, priced without jumps. */
const terms = { K: 100, T: 1, r: 0.05, sigma: SIGMA };
export const call = (S: number) => blackScholes({ ...terms, S });
export const DELTA = greeks({ ...terms, S: 100 }).delta;
export const GAMMA = greeks({ ...terms, S: 100 }).gamma;
/** What the seller of the call earns or loses at a jump from 100, with DELTA shares held against it. */
export const sellerAtJump = (jump: number) => DELTA * 100 * jump - (call(100 * (1 + jump)) - call(100));
