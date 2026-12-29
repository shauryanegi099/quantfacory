import { vasicekZero } from "@/lib/quant/rates";
import { bootstrap, interest, QUOTES, rateAt, type Rule, TERMS } from "../16-2/maths";

export { type Rule, TERMS };

/** Today's curve from the made-up quotes of lesson 16.2, with each of its three rules for the gaps. */
export const KNOWN: Record<Rule, number[]> = { flat: bootstrap(QUOTES, "flat"), zero: bootstrap(QUOTES, "zero"), spline: bootstrap(QUOTES, "spline") };

/** Minus the logarithm of today's discount factor. */
export const total = (t: number, rule: Rule) => interest(t, KNOWN[rule], rule);
/** Today's forward rate at t. At a jump, the value just before it. */
export const forward = (t: number, rule: Rule) => rateAt(t, KNOWN[rule], rule);

/** How long a shock lasts, summed up to tau. */
export const reach = (tau: number, kappa: number) => -Math.expm1(-kappa * tau) / kappa;
/** Variance of the area under the random part up to T. */
export const areaVariance = (T: number, kappa: number, sigma: number) => (sigma / kappa) ** 2 * (T - 2 * reach(T, kappa) + reach(T, 2 * kappa));

/** Known part of the short rate: r = shift(t) + x. */
export const shift = (t: number, rule: Rule, kappa: number, sigma: number) => forward(t, rule) + 0.5 * (sigma * reach(t, kappa)) ** 2;

/** Slope of the forward curve inside a gap. Jumps at the quoted dates are not seen. */
export function slope(t: number, rule: Rule): number {
  const h = 1e-4;
  const inside = Math.min(Math.max(t, 2 * h), TERMS[TERMS.length - 1] - 2 * h);
  const near = TERMS.find((T) => Math.abs(T - inside) <= h);
  const a = near === undefined ? inside - h : inside + 2 * h;
  return (forward(a + 2 * h, rule) - forward(a, rule)) / (2 * h);
}
/** Level to which the rate is pulled, as the formula gives it between the quoted dates. */
export const level = (t: number, rule: Rule, kappa: number, sigma: number) => forward(t, rule) + slope(t, rule) / kappa + (sigma ** 2 / (2 * kappa ** 2)) * -Math.expm1(-2 * kappa * t);

/** Size of the jump of the forward curve at each quoted date but the last. */
export const jumps = (rule: Rule) => TERMS.slice(0, -1).map((T) => forward(T + 1e-9, rule) - forward(T, rule));

/** ln(model price / market price) when a simulation reads the level between the dates and skips the jumps. */
export const skipped = (T: number, rule: Rule, kappa: number) => jumps(rule).reduce((s, j, k) => s + (T > TERMS[k] ? j * reach(T - TERMS[k], kappa) : 0), 0);

/** The constant-level model closest to the six quoted zero rates of the smooth curve (least squares, sigma fixed at 1%). */
export const CLOSEST = { r0: 0.01175205, kappa: 0.58490806, theta: 0.04300268, sigma: 0.01 };
/** Its miss, in basis points of the zero rate. */
export const miss = (T: number) => (1e4 * (-Math.log(vasicekZero(T, CLOSEST)) - total(T, "spline"))) / T;

/** Price at t of a bond that ends at T, given the short rate. */
export function later(r: number, t: number, T: number, rule: Rule, kappa: number, sigma: number): number {
  const b = reach(T - t, kappa);
  return Math.exp(total(t, rule) - total(T, rule) + b * (forward(t, rule) - r) - ((sigma ** 2 * -Math.expm1(-2 * kappa * t)) / (4 * kappa)) * b * b);
}

/** Error of the simulated zero rate in basis points for each quarter, and a few paths of the rate. */
export function through(normal: () => number, pairs: number, kappa: number, sigma: number) {
  const n = 40;
  const dt = 0.25;
  const keep = Math.exp(-kappa * dt);
  const sd = sigma * Math.sqrt(reach(dt, 2 * kappa));
  const price = new Float64Array(n + 1);
  const known = Float64Array.from({ length: n + 1 }, (_, i) => shift(i * dt, "spline", kappa, sigma));
  const shown: Float64Array[] = [];
  for (let k = 0; k < pairs; k++) {
    let x = 0;
    let area = 0;
    const path = k < 20 ? Float64Array.from(known) : null;
    for (let i = 1; i <= n; i++) {
      const next = x * keep + sd * normal();
      area += ((x + next) / 2) * dt;
      x = next;
      price[i] += Math.cosh(area) / pairs;
      if (path) path[i] += k % 2 ? -x : x;
    }
    if (path) shown.push(path);
  }
  const error = price.map((p, i) => (i ? (-1e4 * (Math.log(p) - areaVariance(i * dt, kappa, sigma) / 2)) / (i * dt) : 0));
  return { shown, known, error };
}

/** Kiln: temperature plan in degrees by hour. */
export const PULL = 0.5;
export const RISE = 100;
export const plan = (h: number, jump: boolean) => 20 + RISE * Math.min(h, 5) + (jump && h > 6.5 ? RISE : 0);
/** Temperature of the kiln and its setting, in steps of 1/50 hour. */
export function kiln(ahead: boolean, jump: boolean) {
  const n = 450;
  const dt = 0.02;
  const wide = 0.1;
  const temp = new Float64Array(n + 1);
  const setting = new Float64Array(n + 1);
  temp[0] = plan(0, jump);
  const want = (h: number) => {
    if (!ahead) return plan(h, jump);
    if (h < 5) return plan(h, jump) + RISE / PULL;
    if (jump && h > 6.5 && h <= 6.5 + wide) return plan(h, false) + RISE / -Math.expm1(-PULL * wide);
    return plan(h, jump);
  };
  setting[0] = want(0);
  for (let i = 1; i <= n; i++) {
    const mid = (i - 0.5) * dt;
    // The plan is a straight line within a step, so the kiln can be followed exactly.
    const climb = mid < 5 ? RISE : 0;
    const from = want(mid) - (climb * dt) / 2;
    const steady = from - climb / PULL;
    setting[i] = from + climb * dt;
    temp[i] = steady + climb * dt + (temp[i - 1] - steady) * Math.exp(-PULL * dt);
  }
  return { temp, setting, hours: Float64Array.from({ length: n + 1 }, (_, i) => i * dt) };
}
