import { blackScholes, greeks, type Contract } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/** The call of module 11. */
export const CALL: Contract = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };

/** Two boats on a straight course. One gets a push at the start, the other has a compass that is off by a constant angle. */
export const LEGS = 200;
export const drift = (km: number, degrees: number) => km * Math.tan((degrees * Math.PI) / 180);
export const crossing = (gust: number, degrees: number) => gust / Math.tan((degrees * Math.PI) / 180);
export function boats(way: number, gust: number, degrees: number, seed: number) {
  const rng = createRng(seed);
  const km = Float64Array.from({ length: LEGS + 1 }, (_, i) => (way * i) / LEGS);
  // Waves push both boats a little. Each helmsman steers back, so the wobble stays small.
  const wobble = () => {
    const w = new Float64Array(LEGS + 1);
    for (let i = 1; i <= LEGS; i++) w[i] = 0.9 * w[i - 1] + 0.07 * rng.normal();
    return w;
  };
  const [a, b] = [wobble(), wobble()];
  return {
    km,
    pushed: a.map((w, i) => w + gust * Math.min(1, km[i] / 6)),
    tilted: b.map((w, i) => w + drift(km[i], degrees)),
  };
}

/** One option with strike 100: gamma, vega and rho per point (one percentage point), and the value. */
export function perPoint(S: number, T: number, kind: "call" | "put" = "call", sigma = CALL.sigma) {
  const c = { ...CALL, S, T, kind, sigma };
  const g = greeks(c);
  return { value: blackScholes(c), delta: g.delta, gamma: g.gamma, vega: g.vega / 100, rho: g.rho / 100, theta: g.theta };
}

/** Short 1,000 one-year calls, long as many calls with T years left as it takes to bring the vega to zero. All deltas are hedged. */
export const SOLD = 1000;
export function vegaHedge(T: number) {
  const [long, short] = [perPoint(100, T), perPoint(100, 1)];
  const bought = (SOLD * short.vega) / long.vega;
  return { bought, gammaSold: SOLD * short.gamma, gammaBought: bought * long.gamma, vega: SOLD * short.vega };
}
/** Result of the delta-hedged book when the share jumps by a part `move` and the quotes move by `points`, priced again. */
export function bookResult(T: number, move: number, yearPoints: number, shortPoints: number, hedged: boolean) {
  const leg = (life: number, points: number) => {
    const before = perPoint(100, life);
    const after = blackScholes({ ...CALL, S: 100 * (1 + move), T: life, sigma: CALL.sigma + points / 100 });
    return after - before.value - before.delta * 100 * move;
  };
  return (hedged ? vegaHedge(T).bought * leg(T, shortPoints) : 0) - SOLD * leg(1, yearPoints);
}
