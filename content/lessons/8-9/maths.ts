import { createRng } from "@/lib/quant/rng";

/** Drones: start 6 m beside the mark, 5 seconds to land. A miss of m costs m². */
export const [BESIDE, SECONDS, TICKS, DRONES] = [6, 5, 100, 1500];
export type Rule = "look" | "plan" | "hit";

/** Best value from place x with s seconds left. Pushing costs k u² per second. */
export const value = (x: number, s: number, gust: number, k: number) => (x * x) / (1 + s / k) + gust ** 2 * k * Math.log(1 + s / k);
/** Expected total of a rule, where it is known. */
export function expected(rule: Rule, gust: number, k: number) {
  if (rule === "look") return value(BESIDE, SECONDS, gust, k);
  const u = BESIDE / (k + SECONDS);
  return k * u * u * SECONDS + (k * u) ** 2 + gust ** 2 * SECONDS;
}
/** Average landing place of the best rule and of the best plan. */
export const landing = (k: number) => (BESIDE * k) / (k + SECONDS);

export interface Flight {
  /** x[drone][tick] */
  x: Float64Array[];
  /** averages over all drones: battery so far, and battery so far plus the best that is still possible */
  battery: Float64Array;
  total: Float64Array;
  place: number;
}
export function fly(rule: Rule, gust: number, k: number, seed: number): Flight {
  const rng = createRng(seed);
  const h = SECONDS / TICKS;
  const [battery, total] = [new Float64Array(TICKS + 1), new Float64Array(TICKS + 1)];
  let place = 0;
  const x = Array.from({ length: DRONES }, () => {
    const path = new Float64Array(TICKS + 1);
    path[0] = BESIDE;
    let paid = 0;
    total[0] += value(BESIDE, SECONDS, gust, k) / DRONES;
    for (let i = 0; i < TICKS; i++) {
      const left = SECONDS - i * h;
      const u = rule === "look" ? -path[i] / (k + left) : rule === "plan" ? -BESIDE / (k + SECONDS) : -path[i] / left;
      paid += k * u * u * h;
      path[i + 1] = path[i] + u * h + gust * Math.sqrt(h) * rng.normal();
      battery[i + 1] += paid / DRONES;
      total[i + 1] += (paid + value(path[i + 1], left - h, gust, k)) / DRONES;
    }
    place += path[TICKS] / DRONES;
    return path;
  });
  return { x, battery, total, place };
}

/** A put without a last day, strike 100. */
export const STRIKE = 100;
export const power = (r: number, vol: number) => (2 * r) / vol ** 2;
export const bestLevel = (r: number, vol: number) => (power(r, vol) * STRIKE) / (1 + power(r, vol));
/** Value at S of the rule "act at the level L or below". */
export const byLevel = (S: number, L: number, r: number, vol: number) => (S <= L ? STRIKE - S : (STRIKE - L) * (S / L) ** -power(r, vol));

export interface Longer {
  S: Float64Array;
  years: number[];
  V: Float64Array[];
  level: number[];
}
/** The put with a last day, folded back on a tree whose nodes stay in place. */
export function longer(r: number, vol: number, most = 36, frames = 78): Longer {
  const dt = (0.0125 / vol) ** 2;
  const [up, M] = [Math.exp(0.0125), 200];
  const S = Float64Array.from({ length: 2 * M + 1 }, (_, i) => STRIKE * up ** (i - M));
  const q = (Math.exp(r * dt) - 1 / up) / (up - 1 / up);
  const [a, b] = [Math.exp(-r * dt) * q, Math.exp(-r * dt) * (1 - q)];
  const pay = S.map((s) => Math.max(STRIKE - s, 0));
  let v = pay.slice();
  let w = pay.slice();
  const [years, V, level]: [number[], Float64Array[], number[]] = [[0], [pay.slice()], [STRIKE]];
  let step = 0;
  for (let f = 1; f <= frames; f++) {
    // more pictures at the start, where most happens
    const until = Math.round((most * (f / frames) ** 2) / dt);
    for (; step < until; step++) {
      for (let i = 1; i < 2 * M; i++) w[i] = Math.max(pay[i], a * v[i + 1] + b * v[i - 1]);
      [v, w] = [w, v];
    }
    let at = 0;
    while (at < M && v[at + 1] <= pay[at + 1] + 1e-9) at++;
    // Above the level the value leaves the line like a square (smooth fit). Two nodes say where.
    const ratio = Math.sqrt((v[at + 2] - pay[at + 2]) / (v[at + 1] - pay[at + 1]));
    const L = (S[at + 1] * ratio - S[at + 2]) / (ratio - 1);
    years.push(step * dt);
    V.push(v.slice());
    level.push(at + 2 < M ? Math.min(Math.max(L, S[at]), S[at + 1]) : STRIKE);
  }
  return { S, years, V, level };
}
