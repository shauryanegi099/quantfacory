import { createRng, mixSeed } from "@/lib/quant/rng";

/** A fund, 100 today: growth, volatility, years. */
export const [GROW, VOL, YEARS, START] = [0.1, 0.3, 3, 100];
/** numbers of steps that are compared */
export const COUNTS = [2, 4, 8, 16, 32, 64, 128, 256];
const FINE = 256;

export type Scheme = "euler" | "milstein";
/** One step as a factor. The luck is dB. */
export const factor = (s: Scheme, h: number, dB: number, vol = VOL, grow = GROW) => 1 + grow * h + vol * dB + (s === "milstein" ? 0.5 * vol * vol * (dB * dB - h) : 0);

/** Exact root mean square miss after `n` steps, from the second moments of one step. */
export function miss(s: Scheme, n: number, vol = VOL, grow = GROW, years = YEARS) {
  const h = years / n;
  const v = vol * vol;
  const both = 0.5 * v * v * h * h * (s === "milstein" ? 1 : 0);
  const own = (1 + grow * h) ** 2 + v * h + both;
  const cross = Math.exp(grow * h) * (1 + grow * h + v * h + both);
  const exact = Math.exp((2 * grow + v) * h);
  return START * Math.sqrt(Math.max(own ** n - 2 * cross ** n + exact ** n, 0));
}
/** Exact miss of the average, the same for both schemes. */
export const averageMiss = (n: number, grow = GROW, years = YEARS) => START * (Math.exp(grow * years) - (1 + (grow * years) / n) ** n);

export interface Race {
  /** noise of the drawn path, added up to every fine step */
  noise: Float64Array;
  /** root mean square miss for each entry of COUNTS */
  euler: number[];
  milstein: number[];
}

export function race(vol: number, seed: number, count = 1500): Race {
  const rng = createRng(seed);
  const fine = YEARS / FINE;
  const root = Math.sqrt(fine);
  const sums = { euler: COUNTS.map(() => 0), milstein: COUNTS.map(() => 0) };
  let first = new Float64Array(0);
  for (let p = 0; p < count; p++) {
    const B = new Float64Array(FINE + 1);
    for (let i = 1; i <= FINE; i++) B[i] = B[i - 1] + root * rng.normal();
    if (!p) first = B;
    const end = Math.exp((GROW - 0.5 * vol * vol) * YEARS + vol * B[FINE]);
    COUNTS.forEach((n, k) => {
      const jump = FINE / n;
      const h = YEARS / n;
      let [e, m] = [1, 1];
      for (let i = jump; i <= FINE; i += jump) {
        const dB = B[i] - B[i - jump];
        const f = 1 + GROW * h + vol * dB;
        e *= f;
        m *= f + 0.5 * vol * vol * (dB * dB - h);
      }
      sums.euler[k] += (e - end) ** 2 / count;
      sums.milstein[k] += (m - end) ** 2 / count;
    });
  }
  return { noise: first, euler: sums.euler.map((v) => START * Math.sqrt(v)), milstein: sums.milstein.map((v) => START * Math.sqrt(v)) };
}

/** The drawn path on n steps. */
export function follow(noise: Float64Array, s: Scheme | "exact", n: number, vol: number) {
  const jump = FINE / n;
  const h = YEARS / n;
  const xs = new Float64Array(n + 1);
  const ys = new Float64Array(n + 1);
  ys[0] = START;
  for (let i = 1; i <= n; i++) {
    xs[i] = i * h;
    ys[i] = s === "exact" ? START * Math.exp((GROW - 0.5 * vol * vol) * xs[i] + vol * noise[i * jump]) : ys[i - 1] * factor(s, h, noise[i * jump] - noise[(i - 1) * jump], vol);
  }
  return { xs, ys };
}

export interface Crowd {
  exact: Float64Array;
  /** ends for each entry of COUNTS */
  ends: Float64Array[];
}

/** Ends of many paths: the true one, and Euler's copy with the same luck or with coins of its own. */
export function crowd(coins: boolean, seed: number, count = 1500): Crowd {
  const rng = createRng(seed);
  const flips = createRng(mixSeed(seed, 5));
  const root = Math.sqrt(YEARS / FINE);
  const exact = new Float64Array(count);
  const ends = COUNTS.map(() => new Float64Array(count).fill(START));
  const B = new Float64Array(FINE + 1);
  for (let p = 0; p < count; p++) {
    for (let i = 1; i <= FINE; i++) B[i] = B[i - 1] + root * rng.normal();
    exact[p] = START * Math.exp((GROW - 0.5 * VOL * VOL) * YEARS + VOL * B[FINE]);
    COUNTS.forEach((n, k) => {
      const jump = FINE / n;
      const h = YEARS / n;
      for (let i = jump; i <= FINE; i += jump) ends[k][p] *= 1 + GROW * h + VOL * (coins ? Math.sqrt(h) * (flips.uniform() < 0.5 ? -1 : 1) : B[i] - B[i - jump]);
    });
  }
  return { exact, ends };
}

/** The cold cabin of lesson 8.3: 12 degrees, usual level 20, pull ½ per hour, luck 1, seen after two hours. */
export const CABIN = { gap: -8, level: 20, pull: 0.5, luck: 1, hours: 2 };
export const truth = CABIN.level + CABIN.gap * Math.exp(-CABIN.pull * CABIN.hours);

/** Euler's rule on n steps keeps the temperature normal. Its mean and variance are exact sums. */
export function cabin(n: number) {
  const h = CABIN.hours / n;
  const keep = 1 - CABIN.pull * h;
  let v = 0;
  for (let i = 0; i < n; i++) v = v * keep * keep + CABIN.luck ** 2 * h;
  return { bias: CABIN.level + CABIN.gap * keep ** n - truth, sd: Math.sqrt(v) };
}
/** Error of an average over budget/n paths of n steps each. */
export function spent(n: number, budget: number) {
  const { bias, sd } = cabin(n);
  const luck = sd / Math.sqrt(budget / n);
  return { bias: Math.abs(bias), luck, total: Math.hypot(bias, luck) };
}
export function best(budget: number) {
  let at = 1;
  for (let n = 1; n <= 400; n++) if (spent(n, budget).total < spent(at, budget).total) at = n;
  return at;
}
/** What `desks` desks report. An average of normal numbers is normal, so one draw per desk is exact. */
export function reports(counts: number[], budget: number, seed: number, desks: number) {
  const rng = createRng(seed);
  return counts.map((n) => {
    const { bias, sd } = cabin(n);
    return Float64Array.from({ length: desks }, () => truth + bias + (sd / Math.sqrt(budget / n)) * rng.normal());
  });
}
