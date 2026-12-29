import { normCdf, normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

/** One loan in twenty fails. */
export const P = 0.05;
/** the normal number with 5% below it, and the same for a t with 4 degrees of freedom */
export const CUT = -1.6448536269514729;
export const CUT_T = -2.13184678133629;
export const NU = 4;

/** Share of a very large pool that fails, given the common factor m. */
export const poolLoss = (rho: number, m: number, cut = CUT) => normCdf((cut - Math.sqrt(rho) * m) / Math.sqrt(1 - rho));

/** Grid of the common factor with its probabilities. */
function nodes(n: number, reach = 7): { m: Float64Array; w: Float64Array } {
  const m = Float64Array.from({ length: n }, (_, i) => -reach + ((i + 0.5) * 2 * reach) / n);
  const w = m.map((x) => normPdf(x));
  const sum = w.reduce((a, b) => a + b, 0);
  return { m, w: w.map((x) => x / sum) };
}
const FINE = nodes(700);
const COARSE = nodes(90, 5.5);
/** the shared shock of the t link: chi-square with 4 degrees of freedom, divided by 4 */
const SHOCK = (() => {
  const n = 45;
  const root = Float64Array.from({ length: n }, (_, i) => ((i + 0.5) * 2.4) / n); // square root of the shock
  const w = root.map((s) => {
    const x = NU * s * s;
    return x * Math.exp(-x / 2) * s;
  });
  const sum = w.reduce((a, b) => a + b, 0);
  return { root, w: w.map((x) => x / sum) };
})();

export type Link = "normal" | "t";

/** Sums f(loss) over all outcomes, weighted with their probabilities. */
function average(rho: number, link: Link, f: (loss: number) => number): number {
  let sum = 0;
  if (link === "normal") {
    for (let i = 0; i < FINE.m.length; i++) sum += FINE.w[i] * f(poolLoss(rho, FINE.m[i]));
    return sum;
  }
  for (let k = 0; k < SHOCK.root.length; k++) {
    let row = 0;
    for (let i = 0; i < COARSE.m.length; i++) row += COARSE.w[i] * f(poolLoss(rho, COARSE.m[i], CUT_T * SHOCK.root[k]));
    sum += SHOCK.w[k] * row;
  }
  return sum;
}

/** Average loss of the slice from a to b, as a share of the slice. */
export const sliceLoss = (rho: number, a: number, b: number, link: Link = "normal") => average(rho, link, (x) => Math.min(Math.max(x - a, 0), b - a) / (b - a));

/** Chance of each box of losses, `size` wide. */
export function lossBoxes(rho: number, size: number, link: Link): Float64Array {
  const n = Math.round(1 / size);
  const out = new Float64Array(n);
  if (link === "normal") {
    // P(L <= x), from the formula of the lesson
    const inverse = (x: number) => {
      let low = -9;
      let high = 9;
      for (let i = 0; i < 50; i++) {
        const mid = (low + high) / 2;
        if (normCdf(mid) < x) low = mid;
        else high = mid;
      }
      return (low + high) / 2;
    };
    const below = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : normCdf((Math.sqrt(1 - rho) * inverse(x) - CUT) / Math.sqrt(rho)));
    for (let i = 0; i < n; i++) out[i] = below((i + 1) * size) - below(i * size);
    return out;
  }
  for (let k = 0; k < SHOCK.root.length; k++)
    for (let i = 0; i < COARSE.m.length; i++) {
      const x = poolLoss(rho, COARSE.m[i], CUT_T * SHOCK.root[k]);
      out[Math.min(Math.floor(x / size), n - 1)] += SHOCK.w[k] * COARSE.w[i];
    }
  return out;
}

export const POOLS = 80;
export const LOANS = 100;
export const HORIZON = 5;
const HAZARD = -Math.log(1 - P) / HORIZON;

/** Default times of 100 loans in each pool. The normal numbers stay the same when rho changes. */
export function pools(rho: number, seed: number): Float64Array[] {
  const rng = createRng(seed);
  return Array.from({ length: POOLS }, () => {
    const m = rng.normal();
    return Float64Array.from({ length: LOANS }, () => {
      const x = Math.sqrt(rho) * m + Math.sqrt(1 - rho) * rng.normal();
      // the chance to have failed by the default time is the chance of a smaller x
      return -Math.log(1 - normCdf(x)) / HAZARD;
    });
  });
}

/** Teachers: weeks with and without a wave of flu. */
export const TEACHERS = 100;
export const WEEKS = 200;
export const LIMIT = 15;
export const CALM = 0.02;
export const WAVE = 0.17;
export const WAVE_SHARE = 0.2;

function binomial(n: number, q: number): Float64Array {
  const out = new Float64Array(n + 1);
  out[0] = (1 - q) ** n;
  for (let k = 1; k <= n; k++) out[k] = (out[k - 1] * (n - k + 1) * q) / (k * (1 - q));
  return out;
}
/** Average of f(number absent) over all weeks. */
export function absent(waves: boolean, f: (k: number) => number): number {
  const mean = (q: number) => binomial(TEACHERS, q).reduce((sum, x, k) => sum + x * f(k), 0);
  return waves ? (1 - WAVE_SHARE) * mean(CALM) + WAVE_SHARE * mean(WAVE) : mean(P);
}
export function schoolWeeks(waves: boolean, seed: number): { ill: boolean[][]; count: number[]; wave: boolean[] } {
  const rng = createRng(seed);
  const wave = Array.from({ length: WEEKS }, () => rng.uniform() < WAVE_SHARE);
  const ill = wave.map((w) => Array.from({ length: TEACHERS }, () => rng.uniform() < (waves ? (w ? WAVE : CALM) : P)));
  return { ill, count: ill.map((row) => row.filter(Boolean).length), wave: waves ? wave : wave.map(() => false) };
}
