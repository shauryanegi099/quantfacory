import { normCdf, normPdf } from "@/lib/quant/normal";
import { black76, type Kind } from "@/lib/quant/options";
import { createRng, mixSeed } from "@/lib/quant/rng";

export const F = 25_000;
export const DAYS = 30;
const T = DAYS / 365;
export const D = Math.exp(-0.065 * T);

export interface Part {
  w: number;
  m: number;
  s: number;
}
const CALM = 0.032;
/** The made-up law of log(S/F) under Q: calm months, and a weight `bad` on bad ones. The mean of the calm part makes the average of S equal to F. */
export function lawUnderQ(bad: number): Part[] {
  const crash: Part = { w: bad, m: -0.085, s: 0.05 };
  return [{ w: 1 - bad, m: Math.log((1 - bad * Math.exp(crash.m + crash.s ** 2 / 2)) / (1 - bad)) - CALM ** 2 / 2, s: CALM }, crash];
}
export const Q = lawUnderQ(0.08);

/** A real world that fits the same prices: each outcome gets the weight (S/F)^g, and the weights are made to add up to 1. */
export function realWorld(g: number): Part[] {
  const raw = Q.map(({ w, m, s }) => ({ w: w * Math.exp(g * m + (g * s) ** 2 / 2), m: m + g * s * s, s }));
  const sum = raw.reduce((a, p) => a + p.w, 0);
  return raw.map((p) => ({ ...p, w: p.w / sum }));
}

const x = (S: number) => Math.log(S / F);
export const chanceBelow = (law: Part[], S: number) => law.reduce((a, { w, m, s }) => a + w * normCdf((x(S) - m) / s), 0);
export const density = (law: Part[], S: number) => law.reduce((a, { w, m, s }) => a + (w * normPdf((x(S) - m) / s)) / s, 0) / S;

export const price = (K: number, kind: Kind, law = Q) => law.reduce((a, { w, m, s }) => a + w * black76(F * Math.exp(m + (s * s) / 2), K, T, s / Math.sqrt(T), D, kind), 0);
/** Price of the butterfly around K, made from out-of-the-money options as far as they reach. It is the same with calls or with puts. */
export const butterfly = (K: number, h: number, law = Q) => {
  const kind = K < F ? "put" : "call";
  return price(K - h, kind, law) - 2 * price(K, kind, law) + price(K + h, kind, law);
};

/** The density read from call prices that are each off by a normal error of size `size`. Several spacings may share one row of 50-point errors. */
export function noisyDensity(from: number, to: number, h: number, size: number, errors: Float64Array) {
  const n = Math.floor((to - from) / h + 1e-9) + 1;
  const C = Float64Array.from({ length: n }, (_, i) => price(from + i * h, "call") + size * errors[Math.round((i * h) / 50)]);
  return {
    K: Float64Array.from({ length: n - 2 }, (_, i) => from + (i + 1) * h),
    q: Float64Array.from({ length: n - 2 }, (_, i) => (C[i] - 2 * C[i + 1] + C[i + 2]) / (D * h * h)),
  };
}
export function errorRow(n: number, seed: number): Float64Array {
  const rng = createRng(mixSeed(seed, 145));
  return Float64Array.from({ length: n }, () => rng.normal());
}
/** Average share of values below zero, over all noise. */
export function shareNegative(from: number, to: number, step: number, size: number): number {
  let sum = 0;
  let n = 0;
  for (let k = from + step; k < to; k += step, n++) sum += normCdf(-butterfly(k, step) / (Math.sqrt(6) * size));
  return sum / n;
}

/** Monthly log moves drawn from a law. */
export function draw(law: Part[], months: number, seed: number): Float64Array {
  const rng = createRng(seed);
  return Float64Array.from({ length: months }, () => {
    const p = rng.uniform() < law[0].w ? law[0] : law[1];
    return p.m + p.s * rng.normal();
  });
}
