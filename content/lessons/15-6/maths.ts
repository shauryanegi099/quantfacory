/** The put of the course, and the grids of this lesson. */
export const BASE = { K: 100, r: 0.05, sigma: 0.2, T: 1 };
export const EXACT = 5.573526;

/* Petrol stations on a ring road ------------------------------------------- */

export const STATIONS = 24;
export const DAYS = 22;
export type Start = "zigzag" | "smooth";
/** Prices on the first day: 10 cents up and down in turn, or one smooth hill with a single station one cent off. */
export const firstDay = (start: Start) =>
  Float64Array.from({ length: STATIONS }, (_, i) =>
    start === "zigzag" ? 2 + (i % 2 ? -0.1 : 0.1) : 2 + 0.3 * Math.cos((2 * Math.PI * i) / STATIONS) + (i === 6 ? 0.01 : 0),
  );
/** Every evening each station goes the part `way` of the distance to the average of its two neighbours. */
export function ring(start: Start, way: number, days = DAYS): Float64Array[] {
  const out = [firstDay(start)];
  for (let d = 0; d < days; d++) {
    const p = out[d];
    out.push(p.map((v, i) => v + way * ((p[(i + STATIONS - 1) % STATIONS] + p[(i + 1) % STATIONS]) / 2 - v)));
  }
  return out;
}
/** Average distance between a station and the average of its neighbours. */
export const roughness = (p: Float64Array) =>
  p.reduce((s, v, i) => s + Math.abs(v - (p[(i + STATIONS - 1) % STATIONS] + p[(i + 1) % STATIONS]) / 2), 0) / STATIONS;

/* Waves on a grid ------------------------------------------------------------ */

/** What one explicit step of the heat equation does to a wave that turns by `angle` from node to node. */
export const factor = (lambda: number, angle: number) => 1 - 4 * lambda * Math.sin(angle / 2) ** 2;
/** What the heat equation itself does to it in the same time. */
export const heatFactor = (lambda: number, angle: number) => Math.exp(-lambda * angle ** 2);

/* The put on a grid ----------------------------------------------------------- */

const put = (S: number) => Math.max(BASE.K - S, 0);

export interface Run {
  S: Float64Array;
  /** values at evenly spaced moments, from expiry back */
  frames: Float64Array[];
  /** largest absolute value on the grid at the same moments */
  largest: number[];
}
/**
 * Explicit scheme on share prices 0 to 200 (M steps), or on log prices around the strike with the same number of nodes.
 * With shift = 0.5 the strike lies halfway between two nodes. With cliff the claim pays 1 from the strike on.
 */
export function explicit(
  M: number,
  N: number,
  { log = false, frames = 120, shift = 0, sigma = BASE.sigma, cliff = false } = {},
): Run {
  const { K, r, T } = BASE;
  const dt = T / N;
  const dx = 2.4 / M;
  const S = Float64Array.from({ length: M + 1 }, (_, j) => (log ? K * Math.exp((j - M / 2 + shift) * dx) : (200 * j) / M));
  const [down, stay, up] = [0, 1, 2].map(() => new Float64Array(M + 1));
  for (let j = 0; j <= M; j++) {
    const v = sigma ** 2;
    const spread = log ? (v * dt) / (2 * dx * dx) : (v * j * j * dt) / 2;
    const drift = log ? ((r - v / 2) * dt) / (2 * dx) : (r * j * dt) / 2;
    [down[j], stay[j], up[j]] = [spread - drift, 1 - 2 * spread - r * dt, spread + drift];
  }
  let V = S.map((s) => (cliff ? Number(s >= K - 1e-9) : put(s)));
  const out = [V];
  const largest = [100];
  let next = new Float64Array(M + 1);
  let top = 100;
  for (let n = 1; n <= N; n++) {
    const bond = Math.exp(-r * n * dt);
    next[0] = cliff ? 0 : K * bond - S[0];
    next[M] = cliff ? bond : 0;
    for (let j = 1; j < M; j++) next[j] = down[j] * V[j - 1] + stay[j] * V[j] + up[j] * V[j + 1];
    V = next;
    next = new Float64Array(M + 1);
    if (Math.floor((n * frames) / N) > Math.floor(((n - 1) * frames) / N)) {
      top = 0;
      for (const v of V) top = Math.max(top, Math.abs(v));
      out.push(V);
      largest.push(top);
    }
  }
  return { S, frames: out, largest };
}
/** Smallest number of time steps without a negative middle weight: share prices 0 to 200, or log prices. */
export const needed = (M: number, log = false) => {
  const { r, sigma, T } = BASE;
  return Math.ceil(T * ((log ? (sigma * M) / 2.4 : sigma * M) ** 2 + r) - 1e-9);
};
/** The price at S0, read off on a cubic in the log price through the four nearest nodes. */
export function read({ S, frames }: Run, S0 = 100): number {
  const V = frames[frames.length - 1];
  let i = S.findIndex((s) => s >= S0) - 2;
  i = Math.max(1, Math.min(i, S.length - 5));
  let sum = 0;
  for (let a = i; a < i + 4; a++) {
    let w = 1;
    for (let b = i; b < i + 4; b++) if (b !== a) w *= Math.log(S0 / S[b]) / Math.log(S[a] / S[b]);
    sum += w * V[a];
  }
  return sum;
}
/** A large number as a power of ten, for the live numbers under a picture. */
export function big(v: number): string {
  if (v < 1000) return v.toFixed(1);
  const e = Math.floor(Math.log10(v));
  return `10${[...String(e)].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]).join("")}`;
}
