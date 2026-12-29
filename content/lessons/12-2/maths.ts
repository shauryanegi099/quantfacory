import { blackScholes, greeks, type Contract } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/** The call of module 11. */
export const CALL: Contract = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };

/** A stall that sells soup on cold days and ice on hot ones. It earns 4 for each squared degree away from normal. */
export const DAYS = 120;
export const RENT_DEGREES = 5;
export const perDay = (degrees: number) => 4 * degrees * degrees;
export const RENT = perDay(RENT_DEGREES);
export function stall(swing: number, seed: number) {
  const rng = createRng(seed);
  const degrees = Float64Array.from({ length: DAYS }, () => swing * rng.normal());
  const result = degrees.map((d) => perDay(d) - RENT);
  const total = new Float64Array(DAYS + 1);
  const losing = new Float64Array(DAYS + 1);
  result.forEach((x, i) => {
    total[i + 1] = total[i] + x;
    losing[i + 1] = losing[i] + (x < 0 ? 1 : 0);
  });
  return { degrees, result, total, losing };
}

/** What the clock takes and what the bend earns on average, per year, for one option with strike 100. */
export function clockAndBend(S: number, T: number, r: number, kind: "call" | "put") {
  const c = { ...CALL, S, T, r, kind };
  const g = greeks(c);
  return { value: blackScholes(c), clock: g.theta, bend: 0.5 * c.sigma ** 2 * S * S * g.gamma };
}

/** Two sellers of straddles, without interest: one contract for a year, or a new one each month. Both hedge every evening. */
export const MONTHS = 12;
export const MARK = 3;
export const POINTS = 252 / MARK;
const straddle = (S: number, K: number, T: number) => (T > 1e-9 ? blackScholes({ S, K, T, r: 0, sigma: 0.2 }) + blackScholes({ S, K, T, r: 0, sigma: 0.2, kind: "put" }) : Math.abs(S - K));
const slope = (S: number, K: number, T: number) => 2 * greeks({ S, K, T, r: 0, sigma: 0.2 }).delta - 1;
export const YEAR_PRICE = straddle(100, 100, 1);
export const MONTH_PRICE = straddle(100, 100, 1 / MONTHS);

export function straddleSellers(real: number, seed: number, count: number) {
  const rng = createRng(seed);
  const step = real / Math.sqrt(252);
  const year: Float64Array[] = [];
  const month: Float64Array[] = [];
  for (let k = 0; k < count; k++) {
    const [a, b] = [new Float64Array(POINTS + 1), new Float64Array(POINTS + 1)];
    let [S, K, sumA, sumB] = [100, 100, 0, 0];
    for (let i = 0; i < 252; i++) {
      if (i % 21 === 0) K = S;
      const [left, short] = [1 - i / 252, (21 - (i % 21)) / 252];
      const next = S * Math.exp(-(step * step) / 2 + step * rng.normal());
      // The seller owes the straddle and holds its slope in shares.
      sumA += slope(S, 100, left) * (next - S);
      sumB += slope(S, K, short) * (next - S) - (straddle(next, K, short - 1 / 252) - straddle(S, K, short));
      S = next;
      if ((i + 1) % MARK === 0) {
        const j = (i + 1) / MARK;
        a[j] = sumA + YEAR_PRICE - straddle(S, 100, left - 1 / 252);
        b[j] = sumB;
      }
    }
    year.push(a);
    month.push(b);
  }
  return { year, month };
}
/** Premium of the monthly seller so far, if the share stayed at 100. */
export const collected = (month: number) => MONTH_PRICE * Math.min(Math.floor(month) + 1, MONTHS);
