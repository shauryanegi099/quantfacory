import { createRng } from "@/lib/quant/rng";

/** The window is 1 wide and 1 high. The grain has this radius, and water particles have mass 1 and average speed 1.25. */
export const GRAIN = 0.1;
export const WATER = 750;
export const STEPS = 200;
const DT = 0.008;

export interface Glass {
  /** position of the grain after each step */
  x: Float64Array;
  y: Float64Array;
  /** hits so far, and how many of them pushed the grain upwards */
  hits: Uint16Array;
  up: Uint16Array;
  /** positions of the water particles, step by step, if they were asked for */
  water?: { x: Float32Array; y: Float32Array; hitAt: Float32Array };
}

/**
 * A heavy round grain among light particles that fly in straight lines and bounce off it without losing energy.
 * A particle that leaves the window is replaced by a new one from outside.
 */
export function glass(seed: number, mass: number, keep = false): Glass {
  const rng = createRng(seed);
  const n = WATER;
  const [px, py, vx, vy] = [0, 1, 2, 3].map(() => new Float64Array(n));
  const R2 = GRAIN * GRAIN;
  for (let i = 0; i < n; i++) {
    do {
      px[i] = rng.uniform();
      py[i] = rng.uniform();
    } while ((px[i] - 0.5) ** 2 + (py[i] - 0.5) ** 2 < 1.05 * R2);
    vx[i] = rng.normal();
    vy[i] = rng.normal();
  }
  const out: Glass = { x: new Float64Array(STEPS + 1).fill(0.5), y: new Float64Array(STEPS + 1).fill(0.5), hits: new Uint16Array(STEPS + 1), up: new Uint16Array(STEPS + 1) };
  if (keep) out.water = { x: new Float32Array((STEPS + 1) * n), y: new Float32Array((STEPS + 1) * n), hitAt: new Float32Array((STEPS + 1) * n).fill(-1) };
  const last = new Float32Array(n).fill(-1);
  let [X, Y, U, V, hits, up] = [0.5, 0.5, 0, 0, 0, 0];
  for (let s = 0; s <= STEPS; s++) {
    if (s) {
      X += U * DT;
      Y += V * DT;
      for (let i = 0; i < n; i++) {
        let a = px[i] + vx[i] * DT;
        let b = py[i] + vy[i] * DT;
        if (a < 0 || a > 1) {
          const speed = Math.sqrt(-2 * Math.log(rng.uniform()));
          vx[i] = a < 0 ? -speed : speed;
          a = a < 0 ? 1 : 0;
          vy[i] = rng.normal();
          b = rng.uniform();
        } else if (b < 0 || b > 1) {
          const speed = Math.sqrt(-2 * Math.log(rng.uniform()));
          vy[i] = b < 0 ? -speed : speed;
          b = b < 0 ? 1 : 0;
          vx[i] = rng.normal();
          a = rng.uniform();
        }
        const dx = a - X;
        const dy = b - Y;
        if (dx * dx + dy * dy < R2) {
          const d = Math.sqrt(dx * dx + dy * dy);
          const [nx, ny] = [dx / d, dy / d];
          const closing = (vx[i] - U) * nx + (vy[i] - V) * ny;
          if (closing < 0) {
            // Energy and momentum are both kept.
            const q = (2 * closing) / (mass + 1);
            vx[i] -= q * mass * nx;
            vy[i] -= q * mass * ny;
            U += q * nx;
            V += q * ny;
            hits++;
            if (q * ny > 0) up++;
            last[i] = s;
          }
        }
        px[i] = a;
        py[i] = b;
      }
    }
    out.x[s] = X;
    out.y[s] = Y;
    out.hits[s] = hits;
    out.up[s] = up;
    out.water?.x.set(px, s * n);
    out.water?.y.set(py, s * n);
    out.water?.hitAt.set(last, s * n);
  }
  return out;
}

/** Variance of the average of S(1)/√n, …, S(n)/√n for steps of variance 1. */
export const averageVariance = (n: number) => ((n + 1) * (2 * n + 1)) / (6 * n * n);
