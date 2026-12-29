/** Whole paths of four models under the real-world measure P, for the path simulator. */
import { createRng } from "./rng";

export type PathModel = "gbm" | "reverting" | "jumps" | "random-volatility";

export interface PathSetup {
  model: PathModel;
  start: number;
  /** growth rate a year. For the reverting model, the speed of the pull a year */
  drift: number;
  sigma: number;
  years: number;
  steps: number;
  paths: number;
}

/** The level that the reverting model is pulled to. */
export const HOME = 100;
/** Jumps of the jump model: rate a year, mean and standard deviation of the log jump. */
export const JUMP = { rate: 2, mean: -0.06, sd: 0.05 };
/** Random volatility: speed, volatility of variance and correlation with the share. */
export const VOL = { kappa: 3, volOfVol: 0.6, rho: -0.7 };

/** Row by row, one path per row, each with steps + 1 values. */
export function simulatePaths({ model, start, drift, sigma, years, steps, paths }: PathSetup, seed: number): Float64Array {
  const rng = createRng(seed);
  const dt = years / steps;
  const out = new Float64Array(paths * (steps + 1));
  const jumpShift = Math.exp(JUMP.mean + JUMP.sd ** 2 / 2) - 1;
  const pull = Math.exp(-drift * dt);
  // A pull of zero leaves a plain random walk.
  const spread = 100 * sigma * Math.sqrt(drift > 1e-9 ? (1 - pull * pull) / (2 * drift) : dt);
  for (let p = 0; p < paths; p++) {
    const row = p * (steps + 1);
    let s = start;
    let v = sigma * sigma;
    out[row] = s;
    for (let i = 1; i <= steps; i++) {
      const z = rng.normal();
      if (model === "gbm") s *= Math.exp((drift - sigma ** 2 / 2) * dt + sigma * Math.sqrt(dt) * z);
      else if (model === "reverting") s = HOME + (s - HOME) * pull + spread * z;
      else if (model === "jumps") {
        let jump = 0;
        // Count the jumps in this step by adding up exponential waiting times.
        for (let clock = -Math.log(rng.uniform()) / JUMP.rate; clock < dt; clock -= Math.log(rng.uniform()) / JUMP.rate) jump += JUMP.mean + JUMP.sd * rng.normal();
        s *= Math.exp((drift - sigma ** 2 / 2 - JUMP.rate * jumpShift) * dt + sigma * Math.sqrt(dt) * z + jump);
      } else {
        // Euler steps for the variance, cut off at zero. The mean of the share stays exact.
        const now = Math.max(v, 0);
        const w = VOL.rho * z + Math.sqrt(1 - VOL.rho ** 2) * rng.normal();
        s *= Math.exp((drift - now / 2) * dt + Math.sqrt(now * dt) * z);
        v += VOL.kappa * (sigma ** 2 - now) * dt + VOL.volOfVol * Math.sqrt(now * dt) * w;
      }
      out[row + i] = s;
    }
  }
  return out;
}

/** Mean of the value at the end, exact for all four models. */
export const endMean = ({ model, start, drift, years }: PathSetup) => (model === "reverting" ? HOME + (start - HOME) * Math.exp(-drift * years) : start * Math.exp(drift * years));

/** Density of the value at the end for the two models that have a simple one. */
export function endDensity({ model, start, drift, sigma, years }: PathSetup): ((x: number) => number) | undefined {
  const bell = (z: number) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
  if (model === "gbm") {
    const s = sigma * Math.sqrt(years);
    return (x) => (x > 0 ? bell((Math.log(x / start) - (drift - sigma ** 2 / 2) * years) / s) / (x * s) : 0);
  }
  if (model === "reverting") {
    const m = endMean({ model, start, drift, sigma, years, steps: 1, paths: 1 });
    const s = 100 * sigma * Math.sqrt(drift > 1e-9 ? (1 - Math.exp(-2 * drift * years)) / (2 * drift) : years);
    return (x) => bell((x - m) / s) / s;
  }
}
