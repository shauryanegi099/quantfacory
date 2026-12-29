/** Numbers of lesson 13.3: options on an average of prices. Prices are for one share, rates and volatilities per year. */
import { normCdf } from "@/lib/quant/normal";
import { blackScholes } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

export const BASE = { S: 100, K: 100, r: 0.05, sigma: 0.2, T: 1 };
export const monthEnds = Array.from({ length: 12 }, (_, i) => (i + 1) / 12);
export const even = (n: number, from = 0, to = 1) => Array.from({ length: n }, (_, i) => from + ((to - from) * (i + 1)) / n);
/** The last m month ends of a year. */
export const lastMonths = (m: number) => monthEnds.slice(12 - m);

/** Mean and spread of the log of the geometric average, from the table of minimums. */
export function law(dates: number[], { r, sigma } = BASE) {
  const n = dates.length;
  let table = 0;
  for (const s of dates) for (const t of dates) table += Math.min(s, t);
  return { mean: ((r - sigma ** 2 / 2) * dates.reduce((a, b) => a + b, 0)) / n, sd: sigma * Math.sqrt(table / n ** 2) };
}

/** Price and delta of a call on the geometric average. Some prices may be known already: `known` holds their logs. */
export function geometric(dates: number[], p = BASE, known: number[] = [], now = 0, pay = dates.at(-1) ?? p.T) {
  const left = dates.filter((t) => t > now + 1e-9).map((t) => t - now);
  const n = dates.length;
  const D = Math.exp(-p.r * (pay - now));
  const share = left.length / n;
  const fixed = known.reduce((a, b) => a + b, 0) / n;
  if (!left.length) return { price: D * Math.max(Math.exp(fixed) - p.K, 0), delta: 0 };
  const l = law(left, p);
  const mean = fixed + share * (Math.log(p.S) + l.mean);
  const sd = share * l.sd;
  const forward = Math.exp(mean + sd ** 2 / 2);
  const d = (Math.log(forward / p.K) + sd ** 2 / 2) / sd;
  return { price: D * (forward * normCdf(d) - p.K * normCdf(d - sd)), delta: (D * forward * normCdf(d) * share) / p.S };
}

export const plain = (over: Partial<typeof BASE> = {}) => blackScholes({ ...BASE, ...over });

/** Average of the arithmetic mean and of the geometric mean under Q. */
export const meanA = (dates: number[], p = BASE) => (p.S * dates.reduce((a, t) => a + Math.exp(p.r * t), 0)) / dates.length;
export const meanG = (dates: number[], p = BASE) => {
  const l = law(dates, p);
  return p.S * Math.exp(l.mean + l.sd ** 2 / 2);
};

/** Call on the arithmetic average: the known geometric price, plus the simulated average of the gap. */
export function arithmetic(dates: number[], p = BASE, paths = 40_000, seed = 1) {
  const rng = createRng(seed);
  const D = Math.exp(-p.r * dates[dates.length - 1]);
  const nu = p.r - p.sigma ** 2 / 2;
  let [sum, squares] = [0, 0];
  const z = new Float64Array(dates.length);
  for (let i = 0; i < paths; i++) {
    let gap = 0;
    for (const sign of [1, -1]) {
      let [x, t, a, g] = [0, 0, 0, 0];
      for (let k = 0; k < dates.length; k++) {
        if (sign === 1) z[k] = rng.normal();
        const dt = dates[k] - t;
        x += nu * dt + p.sigma * Math.sqrt(dt) * z[k] * sign;
        t = dates[k];
        a += Math.exp(x);
        g += x;
      }
      gap += (D / 2) * (Math.max((p.S * a) / dates.length - p.K, 0) - Math.max(p.S * Math.exp(g / dates.length) - p.K, 0));
    }
    sum += gap;
    squares += gap * gap;
  }
  const mean = sum / paths;
  return { price: geometric(dates, p).price + mean, se: Math.sqrt((squares / paths - mean ** 2) / paths) };
}
