import { brownianPath } from "@/lib/engine/sims";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

export const WIND = 8;
export const HOURS = 8;
export const TICKS = 160;

/** Power as a function of the wind speed. All three give 512 at 8 m/s. */
export const CURVES: Record<string, { label: string; f: (v: number) => number }> = {
  cube: { label: "the cube of the speed", f: (v) => v ** 3 },
  line: { label: "64 times the speed", f: (v) => 64 * v },
  root: { label: "181 times the root of the speed", f: (v) => (512 / Math.sqrt(WIND)) * Math.sqrt(Math.max(v, 0)) },
};

/** Wind speeds that wander from 8 m/s, by 1 m/s per root of an hour. Every path has a mirror image. */
export function winds(pairs: number, seed: number): Float64Array[] {
  const rng = createRng(seed);
  const s = Math.sqrt(HOURS / TICKS);
  const out: Float64Array[] = [];
  for (let k = 0; k < pairs; k++) {
    const up = new Float64Array(TICKS + 1);
    const down = new Float64Array(TICKS + 1);
    up[0] = down[0] = WIND;
    for (let i = 1; i <= TICKS; i++) {
      const move = s * rng.normal();
      up[i] = up[i - 1] + move;
      down[i] = down[i - 1] - move;
    }
    out.push(up, down);
  }
  return out;
}

/** Exact average of f after some hours: f averaged over the normal distribution of the wind. */
export function averagePower(f: (v: number) => number, hours: number): number {
  if (hours <= 0) return f(WIND);
  const n = 400;
  let sum = 0;
  for (let i = 0; i <= n; i++) {
    const z = -7 + (14 * i) / n;
    sum += f(WIND + Math.sqrt(hours) * z) * normPdf(z);
  }
  return (sum * 14) / n;
}

export const AMOUNT = 1000;
export const STEPS = 1024;

/** A price from 100 to `end` in one year, with the volatility given: a straight trend of the logarithm plus a bridge. */
export function pricePath(end: number, vol: number, seed: number): Float64Array {
  const B = brownianPath(STEPS, 1, seed);
  const L = Math.log(end / 100);
  return B.map((b, i) => 100 * Math.exp((L * i) / STEPS + vol * (b - (B[STEPS] * i) / STEPS)));
}

/** Gain of always keeping the same amount in the stock, and the amount times the growth of the logarithm. */
export function keepAmount(S: Float64Array): { gain: Float64Array; growth: Float64Array; gap: Float64Array } {
  const gain = new Float64Array(S.length);
  for (let i = 1; i < S.length; i++) gain[i] = gain[i - 1] + (AMOUNT * (S[i] - S[i - 1])) / S[i - 1];
  const growth = S.map((s) => AMOUNT * Math.log(s / S[0]));
  return { gain, growth, gap: gain.map((g, i) => g - growth[i]) };
}
