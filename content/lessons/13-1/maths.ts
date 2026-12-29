import { normCdf, normPdf } from "@/lib/quant/normal";
import { blackScholes, digital, greeks } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

export const BASE = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };
/** What the claim of the lesson pays above the strike. */
export const PAYS = 1_000_000;
export const DAY = 1 / 252;

export interface Point {
  value: number;
  delta: number;
  gamma: number;
}

/** A claim that pays 1 above the strike: value, slope and bend. */
export function cliff(S: number, T = BASE.T, sigma = BASE.sigma, K = BASE.K): Point {
  const s = sigma * Math.sqrt(T);
  const d2 = (Math.log(S / K) + BASE.r * T) / s - s / 2;
  const top = (Math.exp(-BASE.r * T) * normPdf(d2)) / (S * s);
  return { value: digital({ ...BASE, S, K, T, sigma }), delta: top, gamma: (-top * (d2 + s)) / (S * s) };
}

/** 1/h call spreads from K - h to K: they pay on a ramp of width h, and 1 above the strike. */
export function ramp(S: number, T: number, h: number, sigma = BASE.sigma, K = BASE.K): Point {
  const [low, high] = [K - h, K].map((k) => ({ value: blackScholes({ ...BASE, S, K: k, T, sigma }), ...greeks({ ...BASE, S, K: k, T, sigma }) }));
  return { value: (low.value - high.value) / h, delta: (low.delta - high.delta) / h, gamma: (low.gamma - high.gamma) / h };
}

export const onRamp = (S: number, h: number, K = BASE.K) => Math.min(Math.max((S - K + h) / h, 0), 1);
/** What the ramp costs more than the claim today, for 1 paid. */
export const extra = (h: number, T = BASE.T) => ramp(BASE.S, T, h).value - cliff(BASE.S, T).value;
/** Under Q, the chance to end between K - h and K. */
export const chanceOnRamp = (h: number) => Math.exp(BASE.r) * (digital({ ...BASE, K: BASE.K - h }) - digital(BASE));
/** Discounted density of the final price at the strike, which is also the bend of the call price in the strike. */
export const bendInStrike = (T = BASE.T) => {
  const s = BASE.sigma * Math.sqrt(T);
  return (Math.exp(-BASE.r * T) * normPdf((BASE.r * T) / s - s / 2)) / (BASE.K * s);
};

export const STEPS = 400;
/** The share on the last trading day, and the shares that hedge 1,000,000 of the claim and of the ramp. */
export function lastDay(seed: number, start: number, h: number) {
  const rng = createRng(seed);
  const dt = DAY / STEPS;
  const S = new Float64Array(STEPS + 1).fill(start);
  const claim = new Float64Array(STEPS + 1);
  const cover = new Float64Array(STEPS + 1);
  for (let k = 0; k <= STEPS; k++) {
    if (k) S[k] = S[k - 1] * Math.exp((BASE.r - BASE.sigma ** 2 / 2) * dt + BASE.sigma * Math.sqrt(dt) * rng.normal());
    // At the end nothing is left to hedge, so the last holding is kept for the picture.
    const left = Math.max(DAY - k * dt, dt);
    claim[k] = k < STEPS ? PAYS * cliff(S[k], left).delta : claim[k - 1];
    cover[k] = k < STEPS ? PAYS * ramp(S[k], left, h).delta : cover[k - 1];
  }
  return { S, claim, cover };
}

/** Final prices under Q, and the discounted extra that the ramp pays in each. */
export function futures(seed: number, n: number, h: number) {
  const rng = createRng(seed);
  const end = Float64Array.from({ length: n }, () => BASE.S * Math.exp(BASE.r - BASE.sigma ** 2 / 2 + BASE.sigma * rng.normal()));
  const mean = new Float64Array(n + 1);
  const spread = new Float64Array(n + 1);
  let [sum, squares] = [0, 0];
  end.forEach((s, i) => {
    const more = s <= BASE.K ? Math.exp(-BASE.r) * PAYS * onRamp(s, h) : 0;
    sum += more;
    squares += more * more;
    mean[i + 1] = sum / (i + 1);
    spread[i + 1] = Math.sqrt(Math.max(squares / (i + 1) - mean[i + 1] ** 2, 0) / (i + 1));
  });
  return { end, mean, spread };
}

/** Typical error of a seller who hedges with shares on n dates over one month, for 1 paid. h = 0 is the claim itself. */
export function hedgeError(n: number, h: number, paths = 4000, T = 1 / 12) {
  const rng = createRng(1310 + n);
  const dt = T / n;
  const grow = Math.exp(BASE.r * dt);
  const at = (S: number, left: number) => (h ? ramp(S, left, h) : cliff(S, left));
  const start = at(BASE.S, T).value;
  let squares = 0;
  for (let i = 0; i < paths; i++) {
    let S = BASE.S;
    let money = start;
    for (let k = 0; k < n; k++) {
      const hold = at(S, T - k * dt).delta;
      const next = S * Math.exp((BASE.r - BASE.sigma ** 2 / 2) * dt + BASE.sigma * Math.sqrt(dt) * rng.normal());
      money = (money - hold * S) * grow + hold * next;
      S = next;
    }
    squares += (money - (h ? onRamp(S, h) : S > BASE.K ? 1 : 0)) ** 2 / paths;
  }
  return Math.sqrt(squares);
}

/** Share on which a farmer's grapes land on the ramp, for a harvest that is normal around the limit. */
export const grapeExtra = (width: number) => (normPdf(width) - normPdf(0) + width * (0.5 - normCdf(-width))) / width;
