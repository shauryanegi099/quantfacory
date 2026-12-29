import { normCdf, normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

export const [S0, K, RATE, PAID] = [100, 100, 0.05, 0.2];

/** Value, delta and gamma of the call at one volatility. */
export function call(S: number, left: number, vol: number) {
  if (left < 1e-9) return { value: Math.max(S - K, 0), delta: S > K ? 1 : 0, gamma: 0 };
  const spread = vol * Math.sqrt(left);
  const d1 = (Math.log(S / K) + (RATE + (vol * vol) / 2) * left) / spread;
  return {
    value: S * normCdf(d1) - K * Math.exp(-RATE * left) * normCdf(d1 - spread),
    delta: normCdf(d1),
    gamma: normPdf(d1) / (S * spread),
  };
}
/** The cash gamma alone, for loops. */
export function cashGamma(S: number, left: number, vol: number) {
  const spread = vol * Math.sqrt(left);
  return (S * normPdf((Math.log(S / K) + (RATE + (vol * vol) / 2) * left) / spread)) / spread;
}
export const gap = (real: number, paid = PAID) => call(S0, 1, real).value - call(S0, 1, paid).value;

/** Two rented solar panels under the same sun. Each day brings power times (hours of sun − 5). */
export const SUNNY = 100;
export const FORECAST = 5;
export function panels(shade: number, seed: number) {
  const rng = createRng(seed);
  const noise = Array.from({ length: SUNNY }, () => 1.1 * rng.normal());
  const half = SUNNY / 2;
  const middle = [0, 1].map((h) => noise.slice(h * half, (h + 1) * half).reduce((s, x) => s + x, 0) / half);
  // The noise adds up to zero in each half, so the average hours are exactly 7 and 3.
  const sun = Float64Array.from(noise, (x, i) => (i < half ? 7 : 3) + x - middle[i < half ? 0 : 1]);
  const total = (power: (day: number) => number) => {
    const sum = new Float64Array(SUNNY + 1);
    sun.forEach((h, i) => (sum[i + 1] = sum[i] + power(i) * (h - FORECAST)));
    return sum;
  };
  return { sun, a: total((i) => (i < half ? 1 : shade)), b: total((i) => (i < half ? shade : 1)) };
}

export const STEPS = 252;
export type Timing = "even" | "early" | "late";
/** The volatility at time t, if the average variance of the year is that of `real`. */
export function volAt(t: number, real: number, timing: Timing) {
  if (timing === "even") return real;
  return real * Math.sqrt((t < 0.5) === (timing === "early") ? 1.5625 : 0.4375);
}
/** A share path whose squared moves add up to exactly the variance that belongs to `real`. */
export function sharePath(real: number, timing: Timing, rng: ReturnType<typeof createRng>) {
  const dt = 1 / STEPS;
  const z = Float64Array.from({ length: STEPS }, () => rng.normal());
  const half = STEPS / 2;
  for (const from of [0, half]) {
    let squares = 0;
    for (let i = from; i < from + half; i++) squares += z[i] * z[i];
    for (let i = from; i < from + half; i++) z[i] *= Math.sqrt(half / squares);
  }
  const S = new Float64Array(STEPS + 1).fill(S0);
  for (let i = 0; i < STEPS; i++) {
    const v = volAt(i * dt, real, timing);
    S[i + 1] = S[i] * Math.exp((RATE - (v * v) / 2) * dt + v * Math.sqrt(dt) * z[i]);
  }
  return S;
}

/**
 * The owner of one call, bought at PAID and hedged all the time with the delta at `hedge`, marked at PAID.
 * In today's money, by the formula of the lesson for trading at every moment.
 */
export function ownerPath(S: Float64Array, real: number, timing: Timing, hedge = PAID, marks = STEPS) {
  const dt = 1 / STEPS;
  const out = new Float64Array(marks + 1);
  let sum = gap(hedge);
  for (let i = 0; i < STEPS; i++) {
    const v = volAt(i * dt, real, timing);
    if (v !== hedge) sum += 0.5 * Math.exp(-RATE * (i + 0.5) * dt) * cashGamma(S[i], 1 - (i + 0.5) * dt, hedge) * (v * v - hedge * hedge) * dt;
    if ((i + 1) % (STEPS / marks) === 0) {
      const left = 1 - (i + 1) * dt;
      const shift = hedge === PAID ? 0 : call(S[i + 1], left, PAID).value - call(S[i + 1], left, hedge).value;
      out[(i + 1) / (STEPS / marks)] = sum + Math.exp(-RATE * (i + 1) * dt) * shift;
    }
  }
  return out;
}
export function owners(real: number, timing: Timing, hedge: number, count: number, seed: number, marks = STEPS) {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => {
    const share = sharePath(real, timing, rng);
    return { share, result: ownerPath(share, real, timing, hedge, marks) };
  });
}
