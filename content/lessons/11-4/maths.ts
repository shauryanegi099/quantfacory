import { normPdf } from "@/lib/quant/normal";
import { blackScholes, digital } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";
import { CALL } from "../11-1/maths";

/** Ink in a river: metres, minutes, and the share that fades per minute. */
export const RIVER = { flow: 2, D: 0.5, fade: 0.05, minutes: 8, post: 20 };
export const DROPS = 1200;
export const TICKS = 64;

/** Paths of the ink without the river, and the minute in which each bit fades. */
export function ink(seed: number) {
  const rng = createRng(seed);
  const step = Math.sqrt((2 * RIVER.D * RIVER.minutes) / TICKS);
  return Array.from({ length: DROPS }, () => {
    const path = new Float64Array(TICKS + 1);
    for (let i = 1; i <= TICKS; i++) path[i] = path[i - 1] + step * rng.normal();
    return { path, fades: -Math.log(1 - rng.uniform()) / RIVER.fade, lane: rng.uniform() };
  });
}

/** Grams per metre at x after t minutes, if 100 grams are poured in at 0. */
export const grams = (x: number, t: number, flow = RIVER.flow, fade = RIVER.fade) => {
  const sd = Math.sqrt(2 * RIVER.D * t);
  return (100 * Math.exp(-fade * t) * normPdf((x - flow * t) / sd)) / sd;
};

export type Claim = "butterfly" | "call" | "digital";
/** A butterfly pays the most in the middle and nothing beyond `wing` on either side. */
export const butterfly = (S: number, T: number, wing: number, sigma: number, r = CALL.r) => {
  const c = (K: number) => (T > 0 ? blackScholes({ S, K, T, r, sigma }) : Math.max(S - K, 0));
  return c(100 - wing) - 2 * c(100) + c(100 + wing);
};
export const worth = (claim: Claim, S: number, T: number, sigma: number) =>
  claim === "butterfly"
    ? butterfly(S, T, 10, sigma)
    : claim === "call"
      ? T > 0
        ? blackScholes({ ...CALL, S, T, sigma })
        : Math.max(S - 100, 0)
      : 10 * (T > 0 ? digital({ ...CALL, S, T, sigma }) : S > 100 ? 1 : 0);

/** The heat equation, stepped forward on a grid: every point moves towards the mean of its neighbours. */
export function heat(start: Float64Array, lambda: number, steps: number): Float64Array {
  let u = start;
  for (let n = 0; n < steps; n++) {
    const next = u.slice();
    for (let i = 1; i < u.length - 1; i++) next[i] = u[i] + lambda * (u[i - 1] - 2 * u[i] + u[i + 1]);
    u = next;
  }
  return u;
}

export const WING = 30;
export const LEFT = [0.5, 1, 2];
export const [LOW, HIGH] = [30, 300];

/** Butterfly prices for several times left, on a grid of log prices, and the heat equation started from the payoff. */
export function fourChanges(r: number, sigma: number) {
  const n = 180;
  const x = Float64Array.from({ length: n + 1 }, (_, i) => Math.log(LOW) + (Math.log(HIGH / LOW) * i) / n);
  const dx = x[1] - x[0];
  const payoff = x.map((v) => butterfly(Math.exp(v), 0, WING, sigma, r));
  const area = (u: Float64Array) => u.reduce((s, v) => s + v, 0) * dx;
  const middle = (u: Float64Array) => u.reduce((s, v, i) => s + v * x[i], 0) / u.reduce((s, v) => s + v, 0);
  const curves = LEFT.map((T) => {
    const price = x.map((v) => butterfly(Math.exp(v), T, WING, sigma, r));
    const steps = Math.ceil((sigma ** 2 * T) / 2 / (0.4 * dx ** 2));
    return { T, price, heat: heat(payoff, (sigma ** 2 * T) / 2 / (steps * dx ** 2), steps), area: area(price) / area(payoff), middle: middle(price) };
  });
  return { x, payoff, curves, middle: middle(payoff), drift: r - sigma ** 2 / 2 };
}
