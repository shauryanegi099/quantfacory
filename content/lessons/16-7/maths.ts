import { createRng } from "@/lib/quant/rng";

/** Range of a full tank of 40 litres, in km, for a consumption in litres per 100 km. */
export const TANK = 40;
export const range100 = (use: number) => (100 * TANK) / use;
/** Average range if the consumption is `gap` above or below `middle`, each with chance 1/2. */
export const averageRange = (middle: number, gap: number) => (range100(middle - gap) + range100(middle + gap)) / 2;
/** Middle at which the average range is still 500 km. */
export const fairMiddle = (gap: number) => 4 + Math.sqrt(16 + gap * gap);
/** The same for a bond over ten years, with rates in percent. */
export const YEARS = 10;
export const bond = (rate: number) => 100 * Math.exp((-YEARS * rate) / 100);
export const averageBond = (middle: number, gap: number) => (bond(middle - gap) + bond(middle + gap)) / 2;
export const fairRate = (middle: number, gap: number) => middle + (100 / YEARS) * Math.log(Math.cosh((YEARS * gap) / 100));

/** Today's forward curve in the animations. Made up. */
export const today = (T: number) => 0.045 - 0.02 * Math.exp(-T / 4);
/** Minus the logarithm of today's discount factor. */
export const total = (T: number) => 0.045 * T - 0.08 * -Math.expm1(-T / 4);

/** What a shock now adds up to over the next tau years, if it fades at the speed kappa. */
export const reach = (tau: number, kappa: number) => (kappa < 1e-6 ? tau : -Math.expm1(-kappa * tau) / kappa);

/** ln of (average discounted bond / today's price) when the drift is left out: half the sum of the squared bond volatilities. */
export function missing(t: number, T: number, sigma: number, kappa: number): number {
  const n = 400;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += reach(T - ((i + 0.5) * t) / n, kappa) ** 2;
  return (0.5 * sigma ** 2 * sum * t) / n;
}

export const BONDS = [5, 10, 20, 30];
export const STEPS = 60;
export const HORIZON = 5;
export const FUTURES = 600;

export interface Fan {
  /** average of (discounted bond / today's price), for each bond, at each step */
  average: Float64Array[];
  /** its standard error */
  error: Float64Array[];
  /** the fading noise of the first few futures at each step: forward rate = known part + e^(-kappa (T - t)) x */
  noise: Float64Array[];
}

/** One source of chance, sigma e^(-kappa (T - t)). `share` is the share of the fair drift that is used: 1 fair, 0 none. */
export function fan(sigma: number, kappa: number, share: number, seed: number): Fan {
  const rng = createRng(seed);
  const dt = HORIZON / STEPS;
  const average = BONDS.map(() => new Float64Array(STEPS + 1));
  const error = BONDS.map(() => new Float64Array(STEPS + 1));
  const noise = Array.from({ length: 40 }, () => new Float64Array(STEPS + 1));
  const log = BONDS.map(() => new Float64Array(FUTURES));
  const x = new Float64Array(FUTURES);
  const keep = Math.exp(-kappa * dt);
  average.forEach((a) => (a[0] = 1));
  for (let i = 1; i <= STEPS; i++) {
    const sizes = BONDS.map((T) => sigma * reach(T - (i - 0.5) * dt, kappa));
    for (let k = 0; k < FUTURES; k += 2) {
      // Futures come in pairs with opposite luck, so that the averages are calm.
      const z = Math.sqrt(dt) * rng.normal();
      for (const [j, sign] of [
        [k, 1],
        [k + 1, -1],
      ]) {
        x[j] = x[j] * keep + sigma * sign * z;
        for (let b = 0; b < sizes.length; b++) log[b][j] += -sizes[b] * sign * z - 0.5 * share * sizes[b] ** 2 * dt;
      }
    }
    noise.forEach((p, k) => (p[i] = x[k]));
    BONDS.forEach((_, b) => {
      let [m, s] = [0, 0];
      for (let k = 0; k < FUTURES; k += 2) {
        const pair = (Math.exp(log[b][k]) + Math.exp(log[b][k + 1])) / 2;
        m += pair;
        s += pair * pair;
      }
      const n = FUTURES / 2;
      average[b][i] = m / n;
      error[b][i] = Math.sqrt(Math.max(s / n - (m / n) ** 2, 0) / n);
    });
  }
  return { average, error, noise };
}

/** What the fair drift has added to the forward rate for the date T by time t. */
export const lifted = (t: number, T: number, sigma: number, kappa: number) => (sigma ** 2 / 2) * (reach(T, kappa) ** 2 - reach(T - t, kappa) ** 2);

/** Two sources of chance that give every forward rate the same luck of `sigma`. The angle decides how they are shared out. */
export const angle = (tau: number, sources: number) => (sources < 2 ? 0 : (Math.PI / 2) * -Math.expm1(-tau / 10));
export const linked = (a: number, b: number, sources: number) => Math.cos(angle(a, sources) - angle(b, sources));
