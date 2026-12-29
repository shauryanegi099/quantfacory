/** The curve of lesson 9.8, and a floating rate that pays something extra. All contracts pay once a year. */

export const OVERNIGHT = [0.02, 0.03, 0.04, 0.05];
export const YEARS = OVERNIGHT.length;
export const EXTRA = 0.003;
export const NOTIONAL = 1e8;

/** Discount factors from forward rates with interest once a year. */
export function factors(forward: readonly number[]): number[] {
  let d = 1;
  return forward.map((f) => (d /= 1 + f));
}
const sum = (x: readonly number[]) => x.reduce((a, b) => a + b, 0);
export const D = factors(OVERNIGHT);
export const A = sum(D);
/** The short cut that holds for the overnight swap. */
export const overnightSwap = (1 - D[YEARS - 1]) / A;

/** Fair fixed rates for 1, 2, ... years when the floating side pays `floating`, discounted with `d`. */
export function parRates(floating: readonly number[], d: readonly number[] = D): number[] {
  let top = 0;
  let bottom = 0;
  return floating.map((l, i) => {
    top += l * d[i];
    bottom += d[i];
    return top / bottom;
  });
}

/** One curve for both jobs: the discount factors that would turn these fair rates into overnight swap rates. */
export function oneCurve(par: readonly number[]): number[] {
  const out: number[] = [];
  for (const k of par) out.push((1 - k * sum(out)) / (1 + k));
  return out;
}

export const term = (extra: number, overnight: readonly number[] = OVERNIGHT) => overnight.map((f) => f + extra);

/** Value to the side that pays the fixed rate. */
export const payer = (fixed: number, floating: readonly number[], d: readonly number[]) => NOTIONAL * sum(floating.map((l, i) => (l - fixed) * d[i]));

/** The three ways to value the same swap. */
export function threeWays(fixed: number, extra: number) {
  const floating = term(extra);
  const single = oneCurve(parRates(floating));
  const both = payer(fixed, floating, D);
  return {
    both,
    /** the overnight curve for both jobs */
    overnight: NOTIONAL * (1 - D[YEARS - 1] - fixed * A),
    /** the curve from the term swaps for both jobs */
    termOnly: NOTIONAL * (1 - single[YEARS - 1] - fixed * sum(single)),
    annuity: sum(single),
    fair: parRates(floating)[YEARS - 1],
  };
}

/** 250 days of made-up rates: the overnight curve moves in parallel, and the extra is calm at first and then climbs. */
export function days(normal: () => number, end: number) {
  const n = 250;
  const shift = new Float64Array(n + 1);
  for (let i = 1; i <= n; i++) shift[i] = shift[i - 1] + 0.0004 * normal();
  const bridge = (from: number, to: number, step: number) => {
    const walk = new Float64Array(to - from + 1);
    for (let i = 1; i < walk.length; i++) walk[i] = walk[i - 1] + step * normal();
    const last = walk[walk.length - 1];
    return walk.map((v, i) => v - (last * i) / (walk.length - 1));
  };
  const calm = bridge(0, n / 2, 0.00003);
  const wild = bridge(0, n / 2, 0.0004);
  const extra = Float64Array.from({ length: n + 1 }, (_, i) => {
    if (i <= n / 2) return START + calm[i];
    const u = (i - n / 2) / (n / 2);
    return Math.max(0, START + (end - START) * (1 - (1 - u) ** 2.2) + wild[i - n / 2]);
  });
  return { shift, extra };
}
export const START = 0.0008;

/** Results of a desk that receives the fixed rate in a term swap and pays it in an overnight swap, both fair on the first day. */
export function desk(shift: number, extra: number) {
  const overnight = OVERNIGHT.map((f) => f + shift);
  const d = factors(overnight);
  const fixed = parRates(term(START))[YEARS - 1];
  const swap = -payer(fixed, term(extra, overnight), d);
  const hedge = payer(overnightSwap, overnight, d);
  return { swap, hedge, both: swap + hedge };
}
