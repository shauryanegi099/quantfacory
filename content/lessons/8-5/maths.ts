import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

/** Rates of moving one cell up and one cell down, on cells whose ends are closed. */
export function rates(a: (x: number) => number, b: (x: number) => number, x: Float64Array) {
  const dx = x[1] - x[0];
  const up = x.map((v) => Math.max(0, b(v) ** 2 / (2 * dx * dx) + a(v) / (2 * dx)));
  const down = x.map((v) => Math.max(0, b(v) ** 2 / (2 * dx * dx) - a(v) / (2 * dx)));
  up[x.length - 1] = 0;
  down[0] = 0;
  return { up, down };
}

/** The forward equation on cells: the density at equal times from 0 to T, one row per time. */
export function forward(a: (x: number) => number, b: (x: number) => number, x: Float64Array, start: Float64Array, T: number, frames: number): Float64Array[] {
  const { up, down } = rates(a, b, x);
  const n = x.length;
  let fastest = 0;
  for (let i = 0; i < n; i++) fastest = Math.max(fastest, up[i] + down[i]);
  const inner = Math.ceil((1.1 * T * fastest) / frames);
  const h = T / frames / inner;
  let p = start.slice();
  let q = new Float64Array(n);
  const out = [p.slice()];
  for (let f = 0; f < frames; f++) {
    for (let k = 0; k < inner; k++) {
      for (let i = 0; i < n; i++) q[i] = p[i] * (1 - h * (up[i] + down[i])) + (i ? h * p[i - 1] * up[i - 1] : 0) + (i < n - 1 ? h * p[i + 1] * down[i + 1] : 0);
      [p, q] = [q, p];
    }
    out.push(p.slice());
  }
  return out;
}

export const cells = (from: number, to: number, n: number) => Float64Array.from({ length: n }, (_, i) => from + ((i + 0.5) * (to - from)) / n);

/** The tray. */
export const SECONDS = 12;
export const FRAMES = 150;
export const EDGE = 2.4;
export const DEEP = 0.5;
export type Tray = "two" | "one";
export const height = (tray: Tray, x: number) => (tray === "two" ? DEEP * (x * x - 1) ** 2 : x * x);
export const slope = (tray: Tray) => (tray === "two" ? (x: number) => -4 * DEEP * x * (x * x - 1) : (x: number) => -2 * x);

export function shaken(tray: Tray, shake: number, seed: number, count: number, inner = 3): Float64Array[] {
  const rng = createRng(seed);
  const a = slope(tray);
  const h = SECONDS / FRAMES / inner;
  const root = shake * Math.sqrt(h);
  let x = Float64Array.from({ length: count }, () => -1 + 0.15 * rng.normal());
  const out = [x];
  for (let f = 0; f < FRAMES; f++) {
    x = x.slice();
    for (let k = 0; k < inner; k++) for (let i = 0; i < count; i++) x[i] = Math.max(-EDGE, Math.min(EDGE, x[i] + a(x[i]) * h + root * rng.normal()));
    out.push(x);
  }
  return out;
}

export function heap(tray: Tray, shake: number) {
  const x = cells(-EDGE, EDGE, 120);
  const start = x.map((v) => Math.exp(-((v + 1) ** 2) / (2 * 0.15 ** 2)));
  const total = start.reduce((s, v) => s + v, 0) * (x[1] - x[0]);
  return { x, p: forward(slope(tray), () => shake, x, start.map((v) => v / total), SECONDS, FRAMES) };
}

/** Share of a density to the right of a place that is an edge between two cells. */
export const beyond = (x: Float64Array, p: Float64Array, place: number) => {
  let s = 0;
  for (let i = 0; i < x.length; i++) if (x[i] > place) s += p[i];
  return s * (x[1] - x[0]);
};

/** The hall: 20 metres, steps of 1 metre per root of a second on the left and `ratio` on the right. */
export const HALL = 20;
export const MINUTES = 200;

export function walkers(ratio: number, seed: number, count: number, inner = 3): { x: Float64Array[]; right: Float64Array; left: Float64Array } {
  const rng = createRng(seed);
  const h = MINUTES / FRAMES / inner;
  const reach = Math.sqrt(3 * h); // uniform steps between -reach and reach have variance h
  let x = Float64Array.from({ length: count }, (_, i) => ((i + 0.5) * HALL) / count);
  const out = [x];
  const right = new Float64Array(FRAMES + 1);
  const left = new Float64Array(FRAMES + 1);
  for (let f = 1; f <= FRAMES; f++) {
    x = x.slice();
    for (let i = 0; i < count; i++)
      for (let k = 0; k < inner; k++) {
        const was = x[i] < HALL / 2;
        let v = x[i] + (was ? 1 : ratio) * reach * (2 * rng.uniform() - 1);
        if (v < 0) v = -v;
        if (v > HALL) v = 2 * HALL - v;
        x[i] = v;
        if (was && v >= HALL / 2) right[f]++;
        if (!was && v < HALL / 2) left[f]++;
      }
    out.push(x);
  }
  return { x: out, right, left };
}

export function crowd(ratio: number) {
  const x = cells(0, HALL, 80);
  return { x, p: forward(() => 0, (v) => (v < HALL / 2 ? 1 : ratio), x, x.map(() => 1 / HALL), MINUTES, FRAMES) };
}

/** A gap that is pulled back to 0: average, spread and chances after a time. */
export const spread = (pull: number, luck: number, t: number) => luck * Math.sqrt((1 - Math.exp(-2 * pull * t)) / (2 * pull));
export const above = (level: number, start: number, pull: number, luck: number, t: number) =>
  t > 0 ? normCdf((start * Math.exp(-pull * t) - level) / spread(pull, luck, t)) : start > level ? 1 : 0;
