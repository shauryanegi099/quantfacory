/** The neighbour rule for the heat equation, and its exact answers. */
import { normCdf, normPdf } from "@/lib/quant/normal";

/** One step: every point moves by `lambda` times its bend. The two ends stand still. */
export function step(u: Float64Array, lambda: number): Float64Array {
  const next = u.slice();
  for (let i = 1; i < u.length - 1; i++) next[i] = u[i] + lambda * (u[i - 1] - 2 * u[i] + u[i + 1]);
  return next;
}

export const D = 0.5;
export const DX = 0.25;
export const EDGE = 12;
export const MINUTES = 9;
export type Shape = "point" | "block";

/** The bar after every step, from minute 0 to minute 9. */
export function bar(shape: Shape, lambda: number): { x: Float64Array; frames: Float64Array[]; dt: number } {
  const n = Math.round((2 * EDGE) / DX);
  const x = Float64Array.from({ length: n + 1 }, (_, i) => -EDGE + i * DX);
  let u: Float64Array = x.map((v) => (shape === "point" ? (Math.abs(v) < 1e-9 ? 1 / DX : 0) : Math.abs(v) < 2 - 1e-9 ? 0.5 : Math.abs(v) < 2 + 1e-9 ? 0.25 : 0));
  const steps = Math.round((MINUTES * D) / (lambda * DX * DX));
  const frames: Float64Array[] = [u];
  for (let k = 0; k < steps; k++) frames.push((u = step(u, lambda)));
  return { x, frames, dt: MINUTES / steps };
}

/** The exact temperature, as an average of the start with bell-shaped weights. */
export function exact(shape: Shape, x: number, t: number): number {
  const s = Math.sqrt(2 * D * t);
  return shape === "point" ? normPdf(x / s) / s : 0.5 * (normCdf((x + 2) / s) - normCdf((x - 2) / s));
}

/** Standard deviation of where the heat is. */
export function width(x: Float64Array, u: Float64Array): number {
  let total = 0;
  let squares = 0;
  for (let i = 0; i < x.length; i++) {
    total += u[i];
    squares += u[i] * x[i] * x[i];
  }
  return Math.sqrt(Math.max(squares / total, 0));
}

/** Follow dT/dt = −k (T − room) in steps of h minutes. */
export function euler(start: number, room: number, k: number, h: number, n: number): number {
  let T = start;
  for (let i = 0; i < n; i++) T -= k * (T - room) * h;
  return T;
}

/** Average payout of an option on a grid: price today = strike = 100, typical yearly move 20, one year. */
export function gridValue(dx: number, steps: number): number {
  let u: Float64Array = Float64Array.from({ length: Math.round(200 / dx) + 1 }, (_, i) => Math.max(i * dx - 100, 0));
  for (let k = 0; k < steps; k++) u = step(u, 200 / steps / (dx * dx));
  return u[Math.round(100 / dx)];
}
