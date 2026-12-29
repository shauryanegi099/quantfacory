import { normCdf } from "@/lib/quant/normal";
import { blackScholes } from "@/lib/quant/options";

/** A share at 100, options that end in three months, quotes made with 20% volatility and no interest. */
export const SHARE = 100;
export const QUOTED = 0.2;
export const QUARTER = 0.25;

export type Leg = { n: number; kind: "call" | "put" | "share"; K: number };

/** Model price of one unit of a leg. With no time left it is the payoff. */
export function worth({ kind, K }: Leg, S = SHARE, sigma = QUOTED, T = QUARTER): number {
  if (kind === "share") return S;
  if (T <= 0) return Math.max(kind === "call" ? S - K : K - S, 0);
  return blackScholes({ S, K, T, r: 0, sigma, kind });
}
export const total = (legs: Leg[], S = SHARE, sigma = QUOTED, T = QUARTER) => legs.reduce((sum, leg) => sum + leg.n * worth(leg, S, sigma, T), 0);

export const call = (K: number, n = 1): Leg => ({ n, kind: "call", K });
export const put = (K: number, n = 1): Leg => ({ n, kind: "put", K });

/** The strike at which a sold call pays for the 95 put. */
export function freeCollar(): number {
  let [low, high] = [100, 120];
  for (let i = 0; i < 60; i++) {
    const K = (low + high) / 2;
    if (worth(call(K)) > worth(put(95))) low = K;
    else high = K;
  }
  return (low + high) / 2;
}

export const STRATEGIES: Record<string, { name: string; legs: Leg[] }> = {
  straddle: { name: "Straddle", legs: [call(100), put(100)] },
  strangle: { name: "Strangle", legs: [put(95), call(105)] },
  spread: { name: "Call spread", legs: [call(100), call(110, -1)] },
  butterfly: { name: "Butterfly", legs: [call(90), call(100, -2), call(110)] },
  collar: { name: "Share with a collar", legs: [{ n: 1, kind: "share", K: 0 }, put(95), call(freeCollar(), -1)] },
};

/** Chance that the price ends below x, if it has no drift and this volatility. */
export const below = (x: number, sigma = QUOTED, T = QUARTER) => normCdf((Math.log(x / SHARE) + (sigma * sigma * T) / 2) / (sigma * Math.sqrt(T)));

/** Chance that a buyer of the strategy loses, for those that lose inside or outside one range. */
export function losing(kind: string, sigma = QUOTED): number {
  const cost = total(STRATEGIES[kind].legs);
  if (kind === "straddle") return below(100 + cost, sigma) - below(100 - cost, sigma);
  if (kind === "strangle") return below(105 + cost, sigma) - below(95 - cost, sigma);
  return 1 - (below(110 - cost, sigma) - below(90 + cost, sigma));
}

/** Largest gap between a parabola with second derivative `bend` and its straight pieces of width h. */
export const chordGap = (bend: number, h: number) => (bend * h * h) / 8;
