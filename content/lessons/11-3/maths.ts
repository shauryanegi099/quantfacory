import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { CALL } from "../11-1/maths";

/** Growth of the share in the real world of this lesson. */
export const MU = 0.12;
export const theta = (mu: number) => (mu - CALL.r) / CALL.sigma;
/** Weight of a year in which the share ends at `end`: dQ/dP for one year. */
export function weightOf(end: number, mu = MU): number {
  const B = (Math.log(end / CALL.S) - (mu - CALL.sigma ** 2 / 2)) / CALL.sigma;
  return Math.exp(-theta(mu) * B - theta(mu) ** 2 / 2);
}

/** Ride times in minutes: without wind 33 on average, give or take 2. The wind takes off the same time from every ride. */
export const CALM = { mean: 33, sd: 2, coffee: 30 };
export const RIDES = 600;
export function rides(wind: number, seed: number): Float64Array {
  const rng = createRng(seed);
  return Float64Array.from({ length: RIDES }, () => CALM.mean - wind + CALM.sd * rng.normal());
}
/** Weight that takes `off` minutes of a wind of `wind` minutes out of a ride. */
export const rideWeight = (time: number, wind: number, off: number) => Math.exp((off * (time - (CALM.mean - wind))) / CALM.sd ** 2 - off ** 2 / (2 * CALM.sd ** 2));
export const under30 = (mean: number) => normCdf((CALM.coffee - mean) / CALM.sd);

export const WEEKS = 52;
export const YEARS_DRAWN = 1000;
/** Real years of the share, in mirrored pairs so that the averages settle quickly. B is kept, because the weights need it. */
export function futures(mu: number, seed: number) {
  const rng = createRng(seed);
  const dt = CALL.T / WEEKS;
  const B: Float64Array[] = [];
  for (let k = 0; k < YEARS_DRAWN / 2; k++) {
    const b = new Float64Array(WEEKS + 1);
    for (let i = 0; i < WEEKS; i++) b[i + 1] = b[i] + Math.sqrt(dt) * rng.normal();
    B.push(b, b.map((x) => -x));
  }
  const S = B.map((b) => b.map((x, i) => CALL.S * Math.exp((mu - CALL.sigma ** 2 / 2) * i * dt + CALL.sigma * x)));
  const L = B.map((b) => b.map((x, i) => Math.exp(-theta(mu) * x - (theta(mu) ** 2 * i * dt) / 2)));
  const plain = new Float64Array(WEEKS + 1);
  const weighted = new Float64Array(WEEKS + 1);
  for (let j = 0; j < YEARS_DRAWN; j++)
    for (let i = 0; i <= WEEKS; i++) {
      plain[i] += S[j][i] / YEARS_DRAWN;
      weighted[i] += (S[j][i] * L[j][i]) / YEARS_DRAWN;
    }
  const pays = (f: (j: number) => number) => (Math.exp(-CALL.r) * S.reduce((a, s, j) => a + Math.max(s[WEEKS] - CALL.K, 0) * f(j), 0)) / YEARS_DRAWN;
  return { S, L, plain, weighted, callPlain: pays(() => 1), callWeighted: pays((j) => L[j][WEEKS]) };
}

/** The two bells of the formula. The call ends above the strike for z > cut, and `slide` is how far the bell moves. */
export function bells(K: number, sigma: number) {
  const slide = sigma * Math.sqrt(CALL.T);
  const cut = (Math.log(K / CALL.S) - (CALL.r - sigma ** 2 / 2) * CALL.T) / slide;
  return { slide, cut, paid: K * Math.exp(-CALL.r * CALL.T), below: normCdf(-cut), above: normCdf(slide - cut) };
}
