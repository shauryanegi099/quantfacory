import { normCdf, normPdf } from "@/lib/quant/normal";
import { blackScholes, greeks, type Kind } from "@/lib/quant/options";

export const RATE = 0.05;
export const VOL = 0.2;
export const MONTH = 1 / 12;

/** The second-order Greeks of a call or a put without dividends, per 1.00 of volatility and per year. */
export function second(S: number, K: number, T: number, sigma: number, kind: Kind = "call", r = RATE) {
  const s = sigma * Math.sqrt(T);
  const d1 = (Math.log(S / K) + r * T) / s + s / 2;
  const d2 = d1 - s;
  const bell = normPdf(d1);
  const vega = S * bell * Math.sqrt(T);
  return {
    delta: normCdf(d1) - (kind === "put" ? 1 : 0),
    gamma: bell / (S * s),
    vega,
    vanna: (-bell * d2) / sigma,
    volga: (vega * d1 * d2) / sigma,
    charm: -bell * (r / s - d2 / (2 * T)),
  };
}

/* ---- a risk reversal with no delta, no gamma and no vega ---- */
export const CALLS = 808;
export const PUTS = 1000;
const worth = (S: number, sigma: number) =>
  CALLS * blackScholes({ S, K: 105, T: MONTH, r: RATE, sigma, kind: "call" }) - PUTS * blackScholes({ S, K: 95, T: MONTH, r: RATE, sigma, kind: "put" });
const [call105, put95] = [second(100, 105, MONTH, VOL), second(100, 95, MONTH, VOL, "put")];
export const sum = (name: "delta" | "gamma" | "vega" | "vanna" | "volga") => CALLS * call105[name] - PUTS * put95[name];
/** Result of the hedged position when the share and the volatility jump at once. */
export const result = (move: number, points: number) => worth(100 + move, VOL + points / 100) - worth(100, VOL) - sum("delta") * move;

/* ---- the day of lesson 0.5 ---- */
export function dayOf05() {
  const contract = { S: 100, K: 100, T: 1, r: RATE, sigma: VOL, kind: "call" as Kind };
  const g = greeks(contract);
  const two = second(100, 100, 1, VOL);
  const dt = 1 / 252;
  const h = 1e-4;
  const vegaDecay = -(greeks({ ...contract, T: 1 + h, kind: "call" }).vega - greeks({ ...contract, T: 1 - h, kind: "call" }).vega) / (2 * h);
  return {
    first: 1000 * (g.delta - 0.03 * g.vega + g.theta * dt),
    gamma: 500 * g.gamma,
    vanna: -30 * two.vanna,
    volga: 0.45 * two.volga,
    time: 1000 * (two.charm * dt - 0.03 * vegaDecay * dt),
    all: 1000 * (blackScholes({ ...contract, S: 101, sigma: 0.17, T: 1 - dt, kind: "call" }) - blackScholes(contract)),
  };
}

/** Shares needed for 10,000 calls on a share at 100, with `days` left. */
export const shares = (K: number, days: number, sigma = VOL) => 10_000 * second(100, K, Math.max(days, 1e-6) / 365, sigma).delta;
