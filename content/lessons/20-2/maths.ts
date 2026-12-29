import { normCdf, normPdf } from "@/lib/quant/normal";

/** Moves z towards 0 by the amount `cut`, and stops at 0. */
export const soft = (z: number, cut: number) => Math.sign(z) * Math.max(Math.abs(z) - cut, 0);

/** The best weight under a fee per kilo and a fee on half the square. */
export const taken = (wish: number, perKilo: number, onSquare: number) => soft(wish, perKilo) / (1 + onSquare);

export const DAYS = 2520;
export const SIGNALS = 20;
export const SHARE = 0.005;
/** The sum of the squared slopes, if the noise has variance 1. */
export const STRENGTH = SHARE / (1 - SHARE);

/** True slopes of the 20 signals, always with the same total strength. */
export function slopes(kind: string): Float64Array {
  const raw = Float64Array.from({ length: SIGNALS }, (_, j) => (kind === "fading" ? 0.8 ** j : kind === "three" ? Number(j < 3) : 1));
  const size = Math.sqrt(raw.reduce((s, v) => s + v * v, 0));
  return raw.map((v) => (v * Math.sqrt(STRENGTH)) / size);
}

/** Share explained on new days, from the squared distance between the slopes used and the true ones. */
export const score = (distance: number, strength = STRENGTH) => 1 - (1 + distance) / (1 + strength);

/** Ridge on unrelated columns: every slope times n / (n + penalty). */
export const keep = (penalty: number, n = DAYS) => n / (n + penalty);
export const ridgeScore = (penalty: number, n = DAYS, p = SIGNALS, strength = STRENGTH) => {
  const k = keep(penalty, n);
  return score((1 - k) ** 2 * strength + (k * k * p) / n, strength);
};

/** Average squared distance between soft(mu + Z, cut) and mu, for a standard normal Z. */
export function softLoss(mu: number, cut: number): number {
  const h = 0.02;
  let sum = 0;
  for (let z = -7 + h / 2; z < 7; z += h) sum += (soft(mu + z, cut) - mu) ** 2 * normPdf(z) * h;
  return sum;
}
/** Lasso on unrelated columns, with the cut counted in standard errors. */
export const lassoScore = (cut: number, beta: ArrayLike<number>, n = DAYS) =>
  score(Array.from(beta).reduce((s, b) => s + softLoss(b * Math.sqrt(n), cut) / n, 0));

/** Two signals with the correlation RHO and equal true slopes. */
export const RHO = 0.98;
export const TWIN = Math.sqrt(STRENGTH / (2 + 2 * RHO));
/** Standard error of each least-squares slope of the pair. */
export const TWIN_ERROR = 1 / Math.sqrt(DAYS * (1 - RHO * RHO));

/** Chance that the two least-squares slopes have different signs. The estimates are normal with the correlation −RHO. */
export function oppositeSigns(): number {
  const mu = TWIN / TWIN_ERROR;
  const rest = Math.sqrt(1 - RHO * RHO);
  const h = 0.002;
  let sum = 0;
  for (let z = -8 + h / 2; z < 8; z += h) {
    const second = normCdf((mu - RHO * z) / rest);
    sum += normPdf(z) * h * (mu + z > 0 ? 1 - second : second);
  }
  return sum;
}

/** Elastic net for two standardised columns with correlation RHO, from the links c with y (per day). Penalties are per day too. */
export function pair(c: [number, number], cut: number, onSquare: number, start: [number, number] = [0, 0]): [number, number] {
  let [a, b] = start;
  for (let k = 0; k < 400; k++) {
    const before = a;
    a = soft(c[0] - RHO * b, cut) / (1 + onSquare);
    b = soft(c[1] - RHO * a, cut) / (1 + onSquare);
    if (Math.abs(a - before) < 1e-9) break;
  }
  return [a, b];
}
export const twinDistance = (a: number, b: number) => (a - TWIN) ** 2 + (b - TWIN) ** 2 + 2 * RHO * (a - TWIN) * (b - TWIN);
