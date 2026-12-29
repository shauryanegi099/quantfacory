import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

export const START = 100;
/** The world of the animations: yearly drift of the log price, yearly volatility, length of the history. */
export const DRIFT = 0.09;
export const VOL = 0.25;
export const YEARS = 4;
/** What the history in the Python cells shows: 100 has become 180.26 in four years. */
export const SEEN = { drift: 0.1473, vol: 0.2476, years: 4 };

/** Half of the 95% range of the drift. The number of prices does not enter. */
export const driftRange = (vol: number, years: number) => (1.96 * vol) / Math.sqrt(years);
/** Half of the 95% range of the volatility from n normal returns, for large n. */
export const volRange = (vol: number, n: number) => (1.96 * vol) / Math.sqrt(2 * n);

/** Chance that the price is lower after `horizon` years, if the drift is known exactly. */
export const lossKnown = (drift: number, vol: number, horizon: number) => normCdf((-drift * Math.sqrt(horizon)) / vol);
/** The same, if the drift was measured over `years` years and its error is counted as well. */
export const lossMeasured = (drift: number, vol: number, horizon: number, years: number) => normCdf((-drift * horizon) / spread(vol, horizon, years));
/** Standard deviation of the forecast error of the log price. */
export const spread = (vol: number, horizon: number, years = Infinity) => vol * Math.sqrt(horizon + (horizon * horizon) / years);

/** Log price over `years`, in n equal steps, starting at 0. */
export function walk(seed: number, drift: number, vol: number, years: number, n: number): Float64Array {
  const rng = createRng(seed);
  const x = new Float64Array(n + 1);
  const dt = years / n;
  for (let i = 1; i <= n; i++) x[i] = x[i - 1] + drift * dt + vol * Math.sqrt(dt) * rng.normal();
  return x;
}

/** Drift and volatility, measured from every `skip`-th point of a log price. */
export function measure(x: Float64Array, years: number, skip = 1) {
  const n = (x.length - 1) / skip;
  const mean = (x[x.length - 1] - x[0]) / n;
  let sum = 0;
  for (let i = 1; i <= n; i++) sum += (x[i * skip] - x[(i - 1) * skip] - mean) ** 2;
  return { n, drift: (x[x.length - 1] - x[0]) / years, vol: Math.sqrt((sum / (n - 1)) * (n / years)) };
}
