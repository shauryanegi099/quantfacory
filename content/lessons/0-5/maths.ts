import { blackScholes, greeks } from "@/lib/quant/options";

/** Pieces of the line f = level, by looking at each small square of a grid. */
export function contour(f: (x: number, y: number) => number, x: [number, number], y: [number, number], level: number, n = 44): [number, number, number, number][] {
  const [dx, dy] = [(x[1] - x[0]) / n, (y[1] - y[0]) / n];
  const v = Array.from({ length: (n + 1) * (n + 1) }, (_, i) => f(x[0] + (i % (n + 1)) * dx, y[0] + Math.floor(i / (n + 1)) * dy) - level);
  const out: [number, number, number, number][] = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = j * (n + 1) + i;
      const corner = [v[k], v[k + 1], v[k + n + 2], v[k + n + 1]];
      const at: [number, number][] = [];
      const [px, py] = [x[0] + i * dx, y[0] + j * dy];
      const cut = (a: number, b: number) => a / (a - b);
      if (corner[0] < 0 !== corner[1] < 0) at.push([px + cut(corner[0], corner[1]) * dx, py]);
      if (corner[1] < 0 !== corner[2] < 0) at.push([px + dx, py + cut(corner[1], corner[2]) * dy]);
      if (corner[3] < 0 !== corner[2] < 0) at.push([px + cut(corner[3], corner[2]) * dx, py + dy]);
      if (corner[0] < 0 !== corner[3] < 0) at.push([px, py + cut(corner[0], corner[3]) * dy]);
      for (let m = 0; m + 1 < at.length; m += 2) out.push([...at[m], ...at[m + 1]]);
    }
  return out;
}

/** Height of the hill, in metres, x metres east and y metres north of where you stand. East it climbs 3 per 100, north 4 per 100. */
export const hill = (x: number, y: number) => 40 + 0.03 * x + 0.04 * y - 0.00005 * x * x - 0.00005 * y * y + 0.00004 * x * y;

/** Containers unloaded in a night, and what the hours cost. */
export const containers = (cranes: number, workers: number) => 4 * Math.sqrt(Math.max(cranes, 0) * Math.max(workers, 0));
export const COST = { crane: 80, worker: 20 };

/** Yearly risk of two independent investments with volatilities of 20% and 10%. */
export const risk = (a: number, b: number) => Math.hypot(0.2 * a, 0.1 * b);

/** The option of the course: stock 100, strike 100, 5% interest, 20% volatility, one year. */
export const BASE = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };
export const G = greeks(BASE);
export const value = (dS: number, dSigma: number, days: number) => blackScholes({ ...BASE, S: 100 + dS, sigma: 0.2 + dSigma, T: 1 - days / 252 });
/** Result of owning 1,000 options, split by input. */
export const explain = (dS: number, dSigma: number, days: number) => {
  const parts = { stock: 1000 * G.delta * dS, vol: 1000 * G.vega * dSigma, time: (1000 * G.theta * days) / 252 };
  const sum = parts.stock + parts.vol + parts.time;
  const truth = 1000 * (value(dS, dSigma, days) - value(0, 0, 0));
  return { ...parts, sum, truth, gap: truth - sum };
};
