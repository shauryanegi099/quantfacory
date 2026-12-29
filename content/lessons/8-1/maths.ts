import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

/** The island: growth per year, how many deer it can feed, and the herd at the start. */
export const GROWTH = 0.2;
export const FEEDS = 1000;
export const START = 400;

/** What can be planned on, in deer a year, for a herd of x. */
export const push = (x: number) => GROWTH * x * (1 - x / FEEDS);
/** Average herd after a long time. If the luck is too large, the herd dies out. */
export const longRun = (luck: number) => Math.max(0, FEEDS * (1 - (luck * luck) / (2 * GROWTH)));

/** Herds that follow the rule, all from the same start. The step is taken for the logarithm, so no herd falls below zero. */
export function herds(luck: number, count: number, years: number, perYear: number, seed: number): Float64Array[] {
  const rng = createRng(seed);
  const h = 1 / perYear;
  const n = years * perYear;
  return Array.from({ length: count }, () => {
    const x = new Float64Array(n + 1);
    x[0] = START;
    for (let i = 1; i <= n; i++) x[i] = x[i - 1] * Math.exp((GROWTH * (1 - x[i - 1] / FEEDS) - (luck * luck) / 2) * h + luck * Math.sqrt(h) * rng.normal());
    return x;
  });
}

export const COARSE = 4;
export const FINE = 13;
/** Years on the island, and metres for one root of an hour in the street. */
export const YEARS = 20;
export const STRIDE = 100;

export interface Readings {
  /** one path for each number of steps, from 2^COARSE to 2^FINE, on one noise */
  paths: Float64Array[];
  /** the exact path for the herd, or the exact distance from the door for the walker */
  exact: Float64Array;
}

/** One noise, read by the same rule in coarser and finer steps. */
export function readings(kind: string, seed: number): Readings {
  const rng = createRng(seed);
  const n = 2 ** FINE;
  const span = kind === "herd" ? YEARS : 1;
  const h = span / n;
  const noise = new Float64Array(n + 1);
  for (let i = 1; i <= n; i++) noise[i] = noise[i - 1] + Math.sqrt(h) * rng.normal();

  const paths = Array.from({ length: FINE - COARSE + 1 }, (_, k) => {
    const steps = 2 ** (COARSE + k);
    const skip = n / steps;
    const x = new Float64Array(steps + 1);
    x[0] = kind === "herd" ? START : 0;
    for (let i = 1; i <= steps; i++) {
      const dB = noise[i * skip] - noise[(i - 1) * skip];
      const now = x[i - 1];
      x[i] = kind === "herd" ? Math.max(0, now + push(now) * (span / steps) + 0.3 * now * dB) : now + (now >= 0 ? 1 : -1) * STRIDE * dB;
    }
    return x;
  });

  const exact = new Float64Array(n + 1);
  if (kind === "herd") {
    // The formula of the last practice problem: growth without a limit, divided by what the limit takes away.
    let area = 0;
    let before = 1;
    exact[0] = START;
    for (let i = 1; i <= n; i++) {
      const free = Math.exp((GROWTH - 0.045) * i * h + 0.3 * noise[i]);
      area += ((free + before) / 2) * h;
      before = free;
      exact[i] = (START * free) / (1 + (GROWTH * START * area) / FEEDS);
    }
  } else {
    let low = 0;
    for (let i = 1; i <= n; i++) {
      low = Math.min(low, noise[i]);
      exact[i] = STRIDE * (noise[i] - low);
    }
  }
  return { paths, exact };
}

/** The largest change of a path when its steps are cut in half, and the share of time on the same side of zero. */
export function compare(coarse: Float64Array, fine: Float64Array) {
  let [path, size, same] = [0, 0, 0];
  for (let i = 1; i < coarse.length; i++) {
    const [a, b] = [coarse[i], fine[2 * i]];
    path = Math.max(path, Math.abs(a - b));
    size = Math.max(size, Math.abs(Math.abs(a) - Math.abs(b)));
    if (a >= 0 === b >= 0) same++;
  }
  return { path, size, same: same / (coarse.length - 1) };
}

/** Chance that a path of dX = X³ dt + X² dB, started at x, has reached infinity by time t. */
export const gone = (x: number, t: number) => (t > 0 ? 2 * normCdf(-1 / (x * Math.sqrt(t))) : 0);

/** Brownian paths with the time at which each first reaches the level, found exactly between the points too. */
export function untilLevel(level: number, years: number, count: number, steps: number, seed: number) {
  const rng = createRng(seed);
  const h = years / steps;
  return Array.from({ length: count }, () => {
    const b = new Float64Array(steps + 1);
    let hit = Infinity;
    for (let i = 1; i <= steps; i++) {
      b[i] = b[i - 1] + Math.sqrt(h) * rng.normal();
      if (hit < Infinity) continue;
      const [below, above] = [level - b[i - 1], level - b[i]];
      if (above <= 0 || rng.uniform() < Math.exp((-2 * below * above) / h)) hit = i;
    }
    return { b, hit };
  });
}
