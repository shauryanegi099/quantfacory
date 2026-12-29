import { normCdf, normPdf } from "@/lib/quant/normal";
import { blackScholes } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

export const BASE = { S: 100, K: 100, r: 0.05, sigma: 0.2, T: 1 };

/** The flower shop: customers until five o'clock, and takings after five, on eight days. */
export const DAYS = { customers: [10, 14, 18, 22, 26, 30, 34, 38], evening: [35, 20, 50, 30, 75, 45, 90, 85], hotel: 60 };

/** Least squares for a polynomial of the given degree. Returns c with c[0] + c[1] x + ... */
export function polyfit(x: ArrayLike<number>, y: ArrayLike<number>, degree: number, n = x.length): number[] {
  const m = degree + 1;
  const A = Array.from({ length: m }, () => new Float64Array(m + 1));
  const sums = new Float64Array(2 * m - 1);
  for (let i = 0; i < n; i++) {
    let p = 1;
    for (let j = 0; j < 2 * m - 1; j++) {
      sums[j] += p;
      if (j < m) A[j][m] += p * y[i];
      p *= x[i];
    }
  }
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) A[i][j] = sums[i + j];
  for (let i = 0; i < m; i++) {
    let best = i;
    for (let k = i + 1; k < m; k++) if (Math.abs(A[k][i]) > Math.abs(A[best][i])) best = k;
    [A[i], A[best]] = [A[best], A[i]];
    for (let k = i + 1; k < m; k++) {
      const f = A[k][i] / A[i][i];
      for (let j = i; j <= m; j++) A[k][j] -= f * A[i][j];
    }
  }
  const c = new Array<number>(m).fill(0);
  for (let i = m - 1; i >= 0; i--) {
    let s = A[i][m];
    for (let j = i + 1; j < m; j++) s -= A[i][j] * c[j];
    c[i] = s / A[i][i];
  }
  return c;
}
export const evaluate = (c: number[], x: number) => c.reduceRight((s, a) => s * x + a, 0);

/** n paths at dates T/m, ..., T under Q, one after the other. */
export function futures(rng: { normal: () => number }, n: number, m: number, S0 = BASE.S): Float64Array {
  const dt = BASE.T / m;
  const [a, b] = [(BASE.r - BASE.sigma ** 2 / 2) * dt, BASE.sigma * Math.sqrt(dt)];
  const out = new Float64Array(n * m);
  for (let i = 0; i < n; i++) {
    let x = Math.log(S0);
    for (let k = 0; k < m; k++) {
      x += a + b * rng.normal();
      out[i * m + k] = Math.exp(x);
    }
  }
  return out;
}

export const unit = (S: number) => (S - BASE.K) / 20;

export interface Learned {
  price: number;
  /** one fitted polynomial per date, null where too few paths are in the money */
  rules: (number[] | null)[];
  /** with keep: date index at which each path stops, after the work at date k */
  stops?: Int16Array[];
  /** with keep: price of the rule so far, after the work at date k */
  value?: number[];
  /** with keep: what each path gets if it waits at date k, seen from date k, before the decision there */
  later?: Float64Array[];
}
/**
 * Learn a rule from the last date backward. "path" takes the money from the path, "mix" sets each path in use to
 * the better of now and the fitted value.
 */
export function learn(S: Float64Array, m: number, { degree = 2, every = false, mix = false, keep = false } = {}): Learned {
  const n = S.length / m;
  const D = Math.exp((-BASE.r * BASE.T) / m);
  const cash = Float64Array.from({ length: n }, (_, i) => Math.max(BASE.K - S[i * m + m - 1], 0));
  const rules: (number[] | null)[] = new Array(m).fill(null);
  const at = new Int16Array(n).fill(m - 1);
  const stops = keep ? [at.slice()] : undefined;
  const mean = (k: number) => (cash.reduce((s, c) => s + c, 0) / n) * D ** (k + 1);
  const value = keep ? [mean(m - 1)] : undefined;
  const later = keep ? [cash.slice()] : undefined;
  const x = new Float64Array(n);
  const y = new Float64Array(n);
  for (let k = m - 2; k >= 0; k--) {
    let used = 0;
    for (let i = 0; i < n; i++) {
      cash[i] *= D;
      const s = S[i * m + k];
      if (every || s < BASE.K) {
        x[used] = unit(s);
        y[used++] = cash[i];
      }
    }
    later?.push(cash.slice());
    if (used > 2 * degree) {
      const c = polyfit(x, y, degree, used);
      rules[k] = c;
      for (let i = 0; i < n; i++) {
        const s = S[i * m + k];
        const now = BASE.K - s;
        if (!every && now <= 0) continue;
        const wait = evaluate(c, unit(s));
        if (mix) cash[i] = Math.max(now, wait, 0);
        else if (now > 0 && now >= wait) {
          cash[i] = now;
          at[i] = k;
        }
      }
    }
    stops?.push(at.slice());
    value?.push(mean(k));
  }
  return { price: mean(0), rules, stops, value, later };
}

/** Use a learned rule on paths it has never seen. Returns the average and, per path, stop date and discounted money. */
export function follow(S: Float64Array, m: number, rules: (number[] | null)[]) {
  const n = S.length / m;
  const D = Math.exp((-BASE.r * BASE.T) / m);
  const stop = new Int16Array(n).fill(m - 1);
  const money = new Float64Array(n);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < m; k++) {
      const s = S[i * m + k];
      const c = rules[k];
      if (k === m - 1 || (s < BASE.K && c && BASE.K - s >= evaluate(c, unit(s)))) {
        stop[i] = k;
        money[i] = Math.max(BASE.K - s, 0) * D ** (k + 1);
        break;
      }
    }
    sum += money[i];
  }
  return { price: sum / n, stop, money };
}

/** The highest price at which a learned rule acts, searched from the strike down. */
export function cutOf(c: number[] | null): number {
  if (!c) return NaN;
  for (let s = BASE.K - 0.1; s > 50; s -= 0.1) if (BASE.K - s >= evaluate(c, unit(s))) return s;
  return NaN;
}

/** Bermudan put on a tree with `per` steps between two dates. Also the exercise line at the dates. */
export function onTree(m: number, { S0 = BASE.S, K = BASE.K, r = BASE.r, per = 40 } = {}): { price: number; cut: number[] } {
  const N = m * per;
  const dt = BASE.T / N;
  const u = Math.exp(BASE.sigma * Math.sqrt(dt));
  const p = (Math.exp(r * dt) - 1 / u) / (u - 1 / u);
  const D = Math.exp(-r * dt);
  const v = Float64Array.from({ length: N + 1 }, (_, j) => Math.max(K - S0 * u ** (2 * j - N), 0));
  const cut = new Array<number>(m).fill(K);
  for (let k = N - 1; k >= 0; k--) {
    const date = k > 0 && k % per === 0;
    let last = NaN;
    for (let j = 0; j <= k; j++) {
      v[j] = D * (p * v[j + 1] + (1 - p) * v[j]);
      if (date) {
        const s = S0 * u ** (2 * j - k);
        if (K - s > 0 && K - s >= v[j]) {
          v[j] = K - s;
          last = s;
        }
      }
    }
    if (date) cut[k / per - 1] = last;
  }
  return { price: v[0], cut };
}

/* One decision, at half time ---------------------------------------------- */

const HALF = 0.5;
export const waiting = (S: number) => blackScholes({ ...BASE, S, T: HALF, kind: "put" });
/** Below this price at half time it is better to act than to wait for the end. */
export const halfLine = (() => {
  let [low, high] = [50, 100];
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (BASE.K - mid > waiting(mid)) low = mid;
    else high = mid;
  }
  return low;
})();
/** Exact price today of a decision at half time, for a given curve there. The curve decides, or it is the value. */
export function worth(c: number[], as: "decision" | "value", every = false): number {
  const [a, b] = [(BASE.r - BASE.sigma ** 2 / 2) * HALF, BASE.sigma * Math.sqrt(HALF)];
  let sum = 0;
  const h = 0.01;
  for (let z = -7; z <= 7; z += h) {
    const s = BASE.S * Math.exp(a + b * z);
    const now = Math.max(BASE.K - s, 0);
    const curve = evaluate(c, unit(s));
    let v = now > 0 && now >= curve ? now : waiting(s);
    if (as === "value") v = every || now > 0 ? Math.max(now, curve) : waiting(s);
    sum += normPdf(z) * h * v;
  }
  return Math.exp(-BASE.r * HALF) * sum;
}
/** Among paths that are below the line at half time: the chance that waiting would have paid more. */
export function regret(): number {
  const [a, b] = [(BASE.r - BASE.sigma ** 2 / 2) * HALF, BASE.sigma * Math.sqrt(HALF)];
  let [sum, weight] = [0, 0];
  for (let i = 0; i < 4000; i++) {
    const z = -6 + (i / 4000) * 12;
    const s = BASE.S * Math.exp(a + b * z);
    if (s >= halfLine) break;
    // waiting pays more if K - S_T discounted is above K - s
    const limit = BASE.K - (BASE.K - s) * Math.exp(BASE.r * HALF);
    const w = normPdf(z);
    weight += w;
    sum += w * normCdf((Math.log(limit / s) - a) / b);
  }
  return sum / weight;
}

/* Two biases --------------------------------------------------------------- */

export const DATES = 10;
/**
 * Many runs of n paths each. Averages so far, run by run: the money on the paths that taught the rule, the money of
 * the same rule on the paths of the next run, and the price if the curve itself is carried back.
 */
export function runs(seed: number, { n = 50, every = false, degree = 2, total = 12_000 } = {}) {
  const rng = createRng(seed);
  const count = Math.round(total / n);
  const [same, fresh, mix] = [0, 1, 2].map(() => new Float64Array(count));
  let S = futures(rng, n, DATES);
  let [a, b, c] = [0, 0, 0];
  for (let i = 0; i < count; i++) {
    const rule = learn(S, DATES, { degree, every });
    a += rule.price;
    c += learn(S, DATES, { degree, every, mix: true }).price;
    S = futures(rng, n, DATES);
    b += follow(S, DATES, rule.rules).price;
    same[i] = a / (i + 1);
    fresh[i] = b / (i + 1);
    mix[i] = c / (i + 1);
  }
  return { same, fresh, mix };
}

/** Average of the best moment in hindsight, with and without a fair game taken off (the put that is used at the end). */
export function hindsight(seed: number, n: number) {
  const rng = createRng(seed);
  const [dt, D] = [BASE.T / DATES, Math.exp((-BASE.r * BASE.T) / DATES)];
  const start = blackScholes({ ...BASE, kind: "put" });
  let [plain, less] = [0, 0];
  for (let i = 0; i < n; i++) {
    const S = futures(rng, 1, DATES);
    let [a, b] = [0, -Infinity];
    for (let k = 0; k < DATES; k++) {
      const now = D ** (k + 1) * Math.max(BASE.K - S[k], 0);
      const late = k === DATES - 1 ? now : D ** (k + 1) * blackScholes({ ...BASE, S: S[k], T: BASE.T - (k + 1) * dt, kind: "put" });
      a = Math.max(a, now);
      b = Math.max(b, now - (late - start));
    }
    plain += a / n;
    less += b / n;
  }
  return { plain, less };
}

/* The flower shop ----------------------------------------------------------- */

export function shop(hotel = DAYS.hotel) {
  const c = polyfit(DAYS.customers, DAYS.evening, 1);
  const line = DAYS.customers.map((x) => evaluate(c, x));
  const rule = DAYS.evening.map((y, i) => (line[i] > hotel ? y : hotel));
  const best = DAYS.evening.map((y) => Math.max(y, hotel));
  const own = line.map((v) => Math.max(v, hotel));
  return { c, line, rule, best, own, from: (hotel - c[0]) / c[1], wrong: rule.filter((v, i) => v < best[i]).length };
}
export const average = (v: ArrayLike<number>) => Array.from(v).reduce((s, x) => s + x, 0) / v.length;
