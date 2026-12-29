import { heston76, type HestonParams } from "@/lib/quant/heston";
import { merton76 } from "@/lib/quant/jumps";
import { impliedVol76 } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/** Expiries are in years, the forward price is 100 and nothing is discounted. */
export const SHARE: HestonParams = { v0: 0.04, kappa: 2, theta: 0.04, volOfVol: 0.6, rho: -0.7 };

const side = (K: number) => (K < 100 ? ("put" as const) : ("call" as const));

/** Price of the option that is out of the money at strike K. */
export const price = (K: number, T: number, p: HestonParams = SHARE) => Math.max(heston76(100, K, T, 1, side(K), p), 0);

/** Its implied volatility. */
export const vol = (K: number, T: number, p: HestonParams = SHARE) => impliedVol76(price(K, T, p), 100, K, T, 1, side(K));

/** Average variance until T. */
export const averageVariance = (T: number, { v0, theta, kappa }: HestonParams = SHARE) => theta + ((v0 - theta) * (1 - Math.exp(-kappa * T))) / (kappa * T);

/** Slope of the smile at the forward price for very short expiries. */
export const tilt = ({ v0, volOfVol, rho }: HestonParams = SHARE) => (rho * volOfVol) / (4 * Math.sqrt(v0));

/** Log prices and variances of `n` futures at `frames` + 1 moments up to T, by small steps under Q. */
export function futures(seed: number, n: number, T: number, frames: number, perFrame: number, p: HestonParams) {
  const rng = createRng(seed);
  const dt = T / frames / perFrame;
  const other = Math.sqrt(1 - p.rho * p.rho);
  const x = Array.from({ length: frames + 1 }, () => new Float64Array(n));
  const v = Array.from({ length: frames + 1 }, () => new Float64Array(n).fill(p.v0));
  for (let i = 0; i < n; i++) {
    let [a, b] = [0, p.v0];
    for (let f = 1; f <= frames; f++) {
      for (let s = 0; s < perFrame; s++) {
        const up = Math.max(b, 0);
        const root = Math.sqrt(up * dt);
        const z = rng.normal();
        a += -0.5 * up * dt + root * z;
        b += p.kappa * (p.theta - up) * dt + p.volOfVol * root * (p.rho * z + other * rng.normal());
      }
      x[f][i] = a;
      v[f][i] = Math.max(b, 0);
    }
  }
  return { x, v };
}

/** Found by a search: this Heston share has nearly the three-month smile of the jumping share of lesson 14.9. */
export const TWIN: HestonParams = { v0: 0.0547, kappa: 2, theta: 0.0547, volOfVol: 0.574, rho: -0.211 };

/** Implied volatility of the jumping share of lesson 14.9. */
export const jumpVol = (K: number, T: number) =>
  impliedVol76(merton76(100, K, T, 1, side(K), { sigma: 0.2, jumpRate: 0.5, jumpMean: -0.1, jumpStd: 0.15 }), 100, K, T, 1, side(K));

// Eight-point Gauss-Legendre rule on [-1, 1], positive half.
const NODES = [0.1834346424956498, 0.525532409916329, 0.7966664774136267, 0.9602898564975363];
const WEIGHTS = [0.362683783378362, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];

/**
 * Implied volatilities in % for many strikes at once, forward price 100. The same integral as in lib/quant/heston.ts,
 * but the characteristic function is worked out once for all strikes. Where a price is too small to have a volatility,
 * the line takes the value of its neighbour.
 */
export function smileOf(strikes: Float64Array, T: number, { v0, kappa, theta, volOfVol: xi, rho }: HestonParams): Float64Array {
  const x = strikes.map((K) => Math.log(100 / K));
  const sums = new Float64Array(strikes.length);
  /** Adds the point u with its weight, and gives back the size of the characteristic function at u - i/2. */
  const add = (u: number, weight: number) => {
    const [bRe, bIm] = [kappa - 0.5 * rho * xi, -rho * xi * u];
    const q = u * u + 0.25;
    const [sRe, sIm] = [bRe * bRe - bIm * bIm + xi * xi * q, 2 * bRe * bIm];
    const size = Math.hypot(sRe, sIm);
    const dRe = Math.sqrt((size + sRe) / 2);
    const dIm = (sIm >= 0 ? 1 : -1) * Math.sqrt(Math.max(size - sRe, 0) / 2);
    const [mRe, mIm, pRe, pIm] = [bRe - dRe, bIm - dIm, bRe + dRe, bIm + dIm];
    const p2 = pRe * pRe + pIm * pIm;
    const [gRe, gIm] = [(mRe * pRe + mIm * pIm) / p2, (mIm * pRe - mRe * pIm) / p2];
    const shrink = Math.exp(-dRe * T);
    const [eRe, eIm] = [shrink * Math.cos(dIm * T), -shrink * Math.sin(dIm * T)];
    const [hRe, hIm] = [1 - (gRe * eRe - gIm * eIm), -(gRe * eIm + gIm * eRe)];
    const [kRe, kIm] = [1 - gRe, -gIm];
    const logRe = 0.5 * Math.log((hRe * hRe + hIm * hIm) / (kRe * kRe + kIm * kIm));
    const logIm = Math.atan2(hIm, hRe) - Math.atan2(kIm, kRe);
    const h2 = hRe * hRe + hIm * hIm;
    const [rRe, rIm] = [((1 - eRe) * hRe - eIm * hIm) / h2, (-eIm * hRe - (1 - eRe) * hIm) / h2];
    const [c, w] = [(kappa * theta) / (xi * xi), v0 / (xi * xi)];
    const re = c * (mRe * T - 2 * logRe) + w * (mRe * rRe - mIm * rIm);
    const im = c * (mIm * T - 2 * logIm) + w * (mRe * rIm + mIm * rRe);
    const magnitude = Math.exp(re);
    for (let j = 0; j < x.length; j++) sums[j] += (weight * magnitude * Math.cos(im + u * x[j])) / q;
    return magnitude;
  };
  let a = 0;
  let width = 0.75;
  for (let panel = 0; panel < 120; panel++) {
    let last = 0;
    for (let i = 0; i < 4; i++) {
      add(a + (width / 2) * (1 - NODES[i]), (WEIGHTS[i] * width) / 2);
      last = add(a + (width / 2) * (1 + NODES[i]), (WEIGHTS[i] * width) / 2);
    }
    a += width;
    if (last / a < 1e-12) break;
    if (width < 12) width *= 1.35;
  }
  const line = strikes.map((K, j) => {
    const call = 100 - (Math.sqrt(100 * K) / Math.PI) * sums[j];
    const value = K < 100 ? call - 100 + K : call;
    return value > 1e-9 ? 100 * impliedVol76(value, 100, K, T, 1, side(K)) : NaN;
  });
  const middle = strikes.findIndex((K) => K >= 100);
  for (let i = middle + 1; i < line.length; i++) if (!Number.isFinite(line[i])) line[i] = line[i - 1];
  for (let i = middle - 1; i >= 0; i--) if (!Number.isFinite(line[i])) line[i] = line[i + 1];
  return line;
}
