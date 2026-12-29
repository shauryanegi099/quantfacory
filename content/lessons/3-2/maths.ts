import { createRng } from "@/lib/quant/rng";

/** Drop of the log-likelihood that marks a 95% range for one number: 1.96² / 2 */
export const DROP = 1.920729;

/** The lake: TAGGED fish carry a tag. Each look at a random fish shows a tag with probability TAGGED / N */
export const TAGGED = 100;
export const logLake = (N: number, looks: number, seen: number) => seen * Math.log(TAGGED / N) + (looks - seen) * Math.log(1 - TAGGED / N);

const root = (f: (x: number) => number, a: number, b: number) => {
  const up = f(b) > f(a);
  for (let k = 0; k < 100; k++) {
    const m = (a + b) / 2;
    if (f(m) > 0 === up) b = m;
    else a = m;
  }
  return (a + b) / 2;
};
/** Numbers of fish whose log-likelihood is less than DROP below the best */
export function lakeRange(looks: number, seen: number): [number, number] {
  const best = (TAGGED * looks) / seen;
  const f = (N: number) => logLake(N, looks, seen) - logLake(best, looks, seen) + DROP;
  return [root(f, TAGGED + 1e-6, best), root(f, best, 1e5)];
}
/** Probability of exactly k tags in n looks */
export function binomial(k: number, n: number, p: number) {
  let log = k * Math.log(p) + (n - k) * Math.log(1 - p);
  for (let i = 1; i <= k; i++) log += Math.log((n - k + i) / i);
  return Math.exp(log);
}

/** Range of a rate (arrivals per unit of time), from n arrivals, as multiples of the estimate */
export function rateRange(n: number): [number, number] {
  const f = (x: number) => n * Math.log(x) - n * (x - 1) + DROP;
  return [root(f, 1e-9, 1), root(f, 1, 60)];
}

/** Upper end of the range for a probability after 0 hits in n tries */
export const zeroHits = (n: number) => 1 - Math.exp(-DROP / n);

export function logGamma(x: number): number {
  if (x < 8) return logGamma(x + 1) - Math.log(x);
  const z = 1 / (x * x);
  return (x - 0.5) * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI) + (1 / 12 - z * (1 / 360 - z * (1 / 1260 - z / 1680))) / x;
}
/** Log-likelihood of a Student t with centre 0, scale s and ν degrees of freedom */
export function logStudent(x: ArrayLike<number>, nu: number, s: number) {
  let sum = 0;
  const c = 1 / (nu * s * s);
  for (let i = 0; i < x.length; i++) sum += Math.log1p(x[i] * x[i] * c);
  return x.length * (logGamma((nu + 1) / 2) - logGamma(nu / 2) - 0.5 * Math.log(nu * Math.PI) - Math.log(s)) - ((nu + 1) / 2) * sum;
}
export const studentPdf = (x: number, nu: number, s: number) => Math.exp(logStudent([x], nu, s));

/** Daily returns in percent with ν = 4 and scale 0.8 */
export const NU = 4;
export const SCALE = 0.8;
export function returns(n: number, seed: number) {
  const rng = createRng(seed);
  return Float64Array.from({ length: n }, () => (SCALE * Math.SQRT2 * rng.normal()) / Math.sqrt(-Math.log(rng.uniform()) - Math.log(rng.uniform())));
}
/** The best scale for a given ν: repeated weighted averages, which climb the likelihood in every round */
export function bestScale(x: ArrayLike<number>, nu: number, start = 1) {
  let v = start * start;
  for (let k = 0; k < 80; k++) {
    let sum = 0;
    for (let i = 0; i < x.length; i++) sum += ((nu + 1) * x[i] * x[i]) / (nu + (x[i] * x[i]) / v);
    const next = sum / x.length;
    if (Math.abs(next / v - 1) < 1e-7) return Math.sqrt(next);
    v = next;
  }
  return Math.sqrt(v);
}
/** The scale at which the log-likelihood has fallen to `level`, starting from a guess for log s */
function scaleAt(x: ArrayLike<number>, nu: number, level: number, guess: number) {
  let u = guess;
  for (let k = 0; k < 4; k++) {
    const s2 = Math.exp(2 * u);
    let slope = -x.length;
    for (let i = 0; i < x.length; i++) slope += ((nu + 1) * x[i] * x[i]) / (nu * s2 + x[i] * x[i]);
    const step = (logStudent(x, nu, Math.exp(u)) - level) / slope;
    u -= step;
    if (Math.abs(step) < 1e-5) break;
  }
  return Math.exp(u);
}
export type Ridge = { nu: Float64Array; s: Float64Array; log: Float64Array; best: number; top: number };
/** For each ν the best scale and the log-likelihood reached there */
export function ridge(x: ArrayLike<number>, low = 2, high = 40, n = 150): Ridge {
  const nu = Float64Array.from({ length: n + 1 }, (_, i) => low * (high / low) ** (i / n));
  let last = 0.7;
  const s = nu.map((v) => (last = bestScale(x, v, last)));
  const log = nu.map((v, i) => logStudent(x, v, s[i]));
  const best = log.reduce((b, v, i) => (v > log[b] ? i : b), 0);
  return { nu, s, log, best: nu[best], top: log[best] };
}
/** The region of pairs (ν, scale) whose log-likelihood is within DROP of the best */
export function region(x: ArrayLike<number>, r: Ridge) {
  const nu: number[] = [];
  const low: number[] = [];
  const high: number[] = [];
  r.nu.forEach((v, i) => {
    const room = r.log[i] - r.top + DROP;
    if (room <= 0) return;
    const wide = Math.sqrt((room * (v + 3)) / (v * x.length));
    nu.push(v);
    low.push(scaleAt(x, v, r.top - DROP, Math.log(r.s[i]) - wide));
    high.push(scaleAt(x, v, r.top - DROP, Math.log(r.s[i]) + wide));
  });
  return { nu, low, high };
}
/** The ν whose best log-likelihood is within DROP of the top. An end that lies outside the grid is the end of the grid */
export function nuRange({ nu, log, top }: Ridge): [number, number] {
  const cut = top - DROP;
  const inside = Array.from(log, (v) => v > cut);
  const i = inside.indexOf(true);
  const j = inside.lastIndexOf(true);
  const cross = (a: number, b: number) => nu[a] + ((cut - log[a]) / (log[b] - log[a])) * (nu[b] - nu[a]);
  return [i > 0 ? cross(i - 1, i) : nu[0], j < nu.length - 1 ? cross(j, j + 1) : nu[nu.length - 1]];
}

/** Probability of a Student t (centre 0, scale s) below x, by Simpson's rule */
export function studentCdf(x: number, nu: number, s: number) {
  const n = 400;
  const h = Math.abs(x) / n;
  let sum = studentPdf(0, nu, s) + studentPdf(x, nu, s);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * studentPdf(i * h, nu, s);
  return 0.5 + (Math.sign(x) * sum * h) / 3;
}
/** The loss that is passed with probability p */
export const lossLimit = (p: number, nu: number, s: number) => root((x) => p - (1 - studentCdf(x, nu, s)), 0, 60);
/** 1 / information about the centre, against the variance of the average, for one observation with scale 1 */
export const centre = (nu: number) => ({ likelihood: (nu + 3) / (nu + 1), average: nu / (nu - 2) });

/** Log-likelihood of a failure rate p after k failures in n loans */
export const logShare = (p: number, k: number, n: number) => (k > 0 ? k * Math.log(p) : 0) + (n - k) * Math.log(1 - p);
/** Failure rates whose log-likelihood is less than DROP below the best */
export function shareRange(k: number, n: number): [number, number] {
  if (k === 0) return [0, zeroHits(n)];
  if (k >= n) return [Math.exp(-DROP / n), 1];
  const f = (p: number) => logShare(p, k, n) - logShare(k / n, k, n) + DROP;
  return [root(f, 1e-12, k / n), root(f, k / n, 1 - 1e-12)];
}
/** Standard error of a share by the curvature at the best value */
export const shareError = (k: number, n: number) => Math.sqrt(((k / n) * (1 - k / n)) / n);

/** How much larger the true error of the spread is than the normal formula says, for a kurtosis */
export const spreadFactor = (kurtosis: number) => Math.sqrt((kurtosis - 1) / 2);
