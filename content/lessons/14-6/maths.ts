/** Numbers of lesson 14.6. The forward price is 100 today and at every start, and prices are not discounted. Volatilities per year. */
import { black76, impliedVol76 } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/** The made-up truth of the lesson: a volatility for each date t (years) and each price K. Its slope fades with time. */
export const local = (t: number, K: number) => 0.2 - 0.12 * Math.tanh((1.2 * Math.log(Math.max(K, 1e-9) / 100)) / Math.sqrt(t + 0.05));

const TOP = 300;
/** One forward run: calls for all strikes 0, 1, ..., 300 at each of the times. The explicit scheme needs vol² K² < perYear. */
export function forwardRun(vol: (t: number, K: number) => number, times: number[], start = 0, perYear = 1000): Float64Array[] {
  let c = Float64Array.from({ length: TOP + 1 }, (_, K) => Math.max(100 - K, 0));
  const out: Float64Array[] = [];
  let t = 0;
  for (const end of times) {
    const steps = Math.max(1, Math.round((end - t) * perYear));
    const dt = (end - t) / steps;
    for (let s = 0; s < steps; s++) {
      const now = start + t + (s + 0.5) * dt;
      const next = c.slice();
      for (let K = 1; K < TOP; K++) {
        const bend = c[K + 1] - 2 * c[K] + c[K - 1];
        if (bend > 1e-12) next[K] += 0.5 * dt * (vol(now, K) * K) ** 2 * bend;
      }
      c = next;
    }
    t = end;
    out.push(c);
  }
  return out;
}
/** Implied volatility of a call price. The option that is out of the money has the clearer price. */
export const impliedAt = (call: number, K: number, T: number) => (K >= 100 ? impliedVol76(call, 100, K, T, 1, "call") : impliedVol76(call - 100 + K, 100, K, T, 1, "put"));
export const smileOf = (c: ArrayLike<number>, T: number, strikes: ArrayLike<number>) => Array.from(strikes, (K) => impliedAt(c[K], K, T));
export const flat = (K: number, vol: number, T: number, kind: "call" | "put" = "call") => black76(100, K, T, vol, 1, kind);

/** For very short expiries the implied volatility at K is the harmonic average of the local volatility on the way from 100. Here local = a + b log(K/100). */
export const shortLocal = (K: number, a: number, b: number) => a + b * Math.log(K / 100);
export function shortImplied(K: number, a: number, b: number) {
  const k = Math.log(K / 100);
  return Math.abs(b * k) < 1e-9 ? a : (b * k) / Math.log(1 + (b * k) / a);
}

export const EXPIRIES = [5 / 12, 6 / 12, 7 / 12];
/** Dupire's formula from quotes with a tick size. Strikes `gap` apart, three expiries a month apart. The variance may come out negative. */
export function fromQuotes(prices: Float64Array[], K: number, gap: number, tick: number) {
  const q = (e: number, k: number) => (tick ? Math.round(prices[e][k] / tick) * tick : prices[e][k]);
  const perYear = (q(2, K) - q(0, K)) / (EXPIRIES[2] - EXPIRIES[0]);
  const butterfly = q(1, K - gap) - 2 * q(1, K) + q(1, K + gap);
  return { butterfly, variance: butterfly > 1e-9 ? (2 * perYear * gap * gap) / (K * K * butterfly) : NaN };
}
/** Paths that follow the local volatility, without a trend. */
export function paths(count: number, steps: number, years: number, seed: number) {
  const rng = createRng(seed);
  const dt = years / steps;
  return Array.from({ length: count }, () => {
    const x = new Float64Array(steps + 1).fill(100);
    for (let k = 1; k <= steps; k++) {
      const v = local((k - 0.5) * dt, x[k - 1]);
      x[k] = x[k - 1] * Math.exp(-0.5 * v * v * dt + v * Math.sqrt(dt) * rng.normal());
    }
    return x;
  });
}
