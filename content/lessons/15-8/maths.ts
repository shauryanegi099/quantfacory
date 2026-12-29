import { heston76, type HestonParams } from "@/lib/quant/heston";
import { createRng } from "@/lib/quant/rng";

/** The share of lesson 14.7. Forward price 100, nothing is discounted, expiries in years. */
export const SHARE: HestonParams = { v0: 0.04, kappa: 2, theta: 0.04, volOfVol: 0.6, rho: -0.7 };
/** A typical move until T: 20% times the root of the time. */
export const typical = (T: number) => 0.2 * Math.sqrt(T);

/** Characteristic function of log(price at expiry / forward price) at the complex point u - i h. */
export function phi(u: number, h: number, T: number, { v0, kappa, theta, volOfVol: xi, rho }: HestonParams = SHARE): [number, number] {
  // i (u - i h) = h + i u
  const [bRe, bIm] = [kappa - rho * xi * h, -rho * xi * u];
  // (u - ih)^2 + i (u - ih) = u^2 - h^2 + h + i u (1 - 2h)
  const [qRe, qIm] = [u * u - h * h + h, u * (1 - 2 * h)];
  const [sRe, sIm] = [bRe * bRe - bIm * bIm + xi * xi * qRe, 2 * bRe * bIm + xi * xi * qIm];
  const size = Math.hypot(sRe, sIm);
  const dRe = Math.sqrt(Math.max(size + sRe, 0) / 2);
  const dIm = (sIm >= 0 ? 1 : -1) * Math.sqrt(Math.max(size - sRe, 0) / 2);
  const [mRe, mIm, pRe, pIm] = [bRe - dRe, bIm - dIm, bRe + dRe, bIm + dIm];
  const p2 = pRe * pRe + pIm * pIm;
  const [gRe, gIm] = [(mRe * pRe + mIm * pIm) / p2, (mIm * pRe - mRe * pIm) / p2];
  const shrink = Math.exp(-dRe * T);
  const [eRe, eIm] = [shrink * Math.cos(dIm * T), -shrink * Math.sin(dIm * T)];
  const [hRe, hIm] = [1 - (gRe * eRe - gIm * eIm), -(gRe * eIm + gIm * eRe)];
  const [kRe, kIm] = [1 - gRe, -gIm];
  const k2 = kRe * kRe + kIm * kIm;
  const [lRe, lIm] = [(hRe * kRe + hIm * kIm) / k2, (hIm * kRe - hRe * kIm) / k2];
  const [logRe, logIm] = [0.5 * Math.log(lRe * lRe + lIm * lIm), Math.atan2(lIm, lRe)];
  const h2 = hRe * hRe + hIm * hIm;
  const [rRe, rIm] = [((1 - eRe) * hRe - eIm * hIm) / h2, (-eIm * hRe - (1 - eRe) * hIm) / h2];
  const [c, w] = [(kappa * theta) / (xi * xi), v0 / (xi * xi)];
  const re = Math.exp(c * (mRe * T - 2 * logRe) + w * (mRe * rRe - mIm * rIm));
  const im = c * (mIm * T - 2 * logIm) + w * (mRe * rIm + mIm * rRe);
  return [re * Math.cos(im), re * Math.sin(im)];
}

/** Heights of the first N standing waves of the density on [a, b]. The first one is already halved. */
export function heights(a: number, b: number, N: number, T: number, p: HestonParams = SHARE): Float64Array {
  return Float64Array.from({ length: N }, (_, j) => {
    const u = (j * Math.PI) / (b - a);
    const [re, im] = phi(u, 0, T, p);
    return ((j ? 2 : 1) / (b - a)) * (re * Math.cos(u * a) + im * Math.sin(u * a));
  });
}

/** The sum of the first n waves at x. */
export function wave(A: Float64Array, a: number, b: number, x: number, n = A.length): number {
  let sum = 0;
  for (let j = 0; j < n; j++) sum += A[j] * Math.cos((j * Math.PI * (x - a)) / (b - a));
  return sum;
}

/** What each wave of height 1 pays in a put with strike K on a forward price of 100. */
export function payoffs(a: number, b: number, N: number, K: number): Float64Array {
  const k = Math.min(Math.max(Math.log(K / 100), a), b);
  return Float64Array.from({ length: N }, (_, j) => {
    const u = (j * Math.PI) / (b - a);
    const psi = j ? Math.sin(u * (k - a)) / u : k - a;
    const chi = (Math.exp(k) * (Math.cos(u * (k - a)) + u * Math.sin(u * (k - a))) - Math.exp(a)) / (1 + u * u);
    return K * psi - 100 * chi;
  });
}

/** Prices of the put with 1, 2, ..., N waves, on a range of `half` typical moves to each side. */
export function putByWaves(K: number, T: number, half: number, N: number, p: HestonParams = SHARE): Float64Array {
  const b = half * typical(T);
  const A = heights(-b, b, N, T, p);
  const V = payoffs(-b, b, N, K);
  let sum = 0;
  return A.map((height, j) => (sum += height * V[j]));
}

export const exactPut = (K: number, T: number, p: HestonParams = SHARE) => heston76(100, K, T, 1, "put", p);
export const exactCall = (K: number, T: number, p: HestonParams = SHARE) => heston76(100, K, T, 1, "call", p);

/** Call by Carr and Madan's integral with damping alpha, by the midpoint rule. It gives a number even where alpha is not allowed. */
export function damped(K: number, T: number, alpha: number, p: HestonParams = SHARE, reach = 200, n = 4000): number {
  const k = Math.log(K / 100);
  const du = reach / n;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * du;
    const [re, im] = phi(u, alpha + 1, T, p);
    // divided by (alpha + iu)(alpha + 1 + iu)
    const [xRe, xIm] = [alpha * (alpha + 1) - u * u, u * (2 * alpha + 1)];
    const x2 = xRe * xRe + xIm * xIm;
    const [qRe, qIm] = [(re * xRe + im * xIm) / x2, (im * xRe - re * xIm) / x2];
    sum += Math.cos(u * k) * qRe + Math.sin(u * k) * qIm;
  }
  return (100 * Math.exp(-alpha * k) * sum * du) / Math.PI;
}

/** The time at which the average of (price)^p becomes infinite. */
export function explosion(power: number, { kappa, volOfVol: xi, rho }: HestonParams = SHARE): number {
  const c = rho * xi * power - kappa;
  const D = c * c - xi * xi * (power * power - power);
  if (D >= 0) return c < 0 ? Infinity : Math.log((c + Math.sqrt(D)) / (c - Math.sqrt(D))) / Math.sqrt(D);
  const r = Math.sqrt(-D);
  return (2 / r) * ((c < 0 ? Math.PI : 0) + Math.atan(r / c));
}
/** The smallest power whose average is infinite at T. */
export function largestPower(T: number, p: HestonParams = SHARE): number {
  let [low, high] = [1, 400];
  for (let i = 0; i < 60; i++) {
    const middle = (low + high) / 2;
    if (explosion(middle, p) <= T) high = middle;
    else low = middle;
  }
  return high;
}

/** End prices of n futures by small steps under Q. */
export function futures(seed: number, n: number, T: number, steps: number, p: HestonParams = SHARE): Float64Array {
  const rng = createRng(seed);
  const dt = T / steps;
  const other = Math.sqrt(1 - p.rho * p.rho);
  return Float64Array.from({ length: n }, () => {
    let [x, v] = [0, p.v0];
    for (let s = 0; s < steps; s++) {
      const up = Math.max(v, 0);
      const root = Math.sqrt(up * dt);
      const z = rng.normal();
      x += -0.5 * up * dt + root * z;
      v += p.kappa * (p.theta - up) * dt + p.volOfVol * root * (p.rho * z + other * rng.normal());
    }
    return 100 * Math.exp(x);
  });
}

/** Standard deviation of one payoff of the put, from the density. */
export function payoffSpread(K: number, T: number, p: HestonParams = SHARE): number {
  const b = 20 * typical(T);
  const A = heights(-b, b, 512, T, p);
  const n = 3000;
  const k = Math.log(K / 100);
  const dx = (k + b) / n;
  let [first, second] = [0, 0];
  for (let i = 0; i < n; i++) {
    const x = -b + (i + 0.5) * dx;
    const pay = K - 100 * Math.exp(x);
    const f = wave(A, -b, b, x) * dx;
    first += pay * f;
    second += pay * pay * f;
  }
  return Math.sqrt(second - first * first);
}
