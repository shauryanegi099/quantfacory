import { normCdf } from "@/lib/quant/normal";
import { blackScholes, greeks, type Contract } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/** The call of module 11. */
export const CALL: Contract = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };
export const VEGA = greeks(CALL).vega;

/** The delta of the call. Only the share price and the time left change. */
export function delta(S: number, left: number) {
  if (left < 1e-9) return S > CALL.K ? 1 : 0;
  return normCdf((Math.log(S / CALL.K) + (CALL.r + CALL.sigma ** 2 / 2) * left) / (CALL.sigma * Math.sqrt(left)));
}

/** A household of 4,000 kg, estimated in equal parts. Each estimate is off by 20% of its part, up or down. */
export const HOUSE = 4000;
export const OFF = 0.2;
export const totalError = (parts: number) => (OFF * HOUSE) / Math.sqrt(parts);
export function estimates(parts: number, count: number, seed: number) {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => {
    const path = new Float64Array(parts + 1);
    for (let i = 1; i <= parts; i++) path[i] = path[i - 1] + ((OFF * HOUSE) / parts) * rng.normal();
    return path;
  });
}

/** One year of a share, and three ways to hedge 100 sold calls: by hand, by the rule on the same four dates, by the rule every day. */
export const DAYS = 252;
export const QUARTER = 63;
export const CALLS = 100;
export function hedgeByHand(hand: number[], seed: number) {
  const rng = createRng(seed);
  const dt = 1 / DAYS;
  const price = new Float64Array(DAYS + 1).fill(CALL.S);
  for (let i = 1; i <= DAYS; i++) price[i] = price[i - 1] * Math.exp((CALL.r - CALL.sigma ** 2 / 2) * dt + CALL.sigma * Math.sqrt(dt) * rng.normal());
  const rule = Float64Array.from(price, (s, i) => CALLS * delta(s, 1 - i * dt));
  const run = (shares: (day: number) => number) => {
    const held = new Float64Array(DAYS + 1);
    const result = new Float64Array(DAYS + 1);
    let cash = CALLS * blackScholes(CALL);
    let now = 0;
    for (let i = 0; i <= DAYS; i++) {
      if (i > 0) cash *= Math.exp(CALL.r * dt);
      const want = i < DAYS ? shares(i) : now;
      cash -= (want - now) * price[i];
      now = held[i] = want;
      const owed = i < DAYS ? blackScholes({ ...CALL, S: price[i], T: 1 - i * dt }) : Math.max(price[i] - CALL.K, 0);
      result[i] = cash + now * price[i] - CALLS * owed;
    }
    return { held, result };
  };
  return {
    price,
    byHand: run((i) => hand[Math.min(3, Math.floor(i / QUARTER))]),
    byQuarter: run((i) => rule[QUARTER * Math.floor(i / QUARTER)]),
    byDay: run((i) => rule[i]),
  };
}

/** How the error and the fees depend on the number of trades. Fees in parts of the money traded. */
export const errorOf = (trades: number) => (Math.sqrt(Math.PI / 4) * VEGA * CALL.sigma) / Math.sqrt(trades);
export const feesOf = (trades: number, fee: number) => fee * Math.sqrt(2 / Math.PI) * VEGA * Math.sqrt(trades / CALL.T);
export const bestTrades = (fee: number, k: number) => (k * errorOf(1)) / feesOf(1, fee);

/** Sellers who hedge at evenly spaced times: the error of each, and the money each one has traded. In money of today. */
export const RHYTHMS = [4, 12, 26, 52, 126, 252, 504];
export function sellers(trades: number, count: number, seed: number) {
  const rng = createRng(seed);
  const dt = 1 / trades;
  const premium = blackScholes(CALL);
  const error = new Float64Array(count);
  const traded = new Float64Array(count);
  for (let k = 0; k < count; k++) {
    let [s, held, sum] = [CALL.S, delta(CALL.S, 1), 0];
    let cash = premium - held * s;
    for (let j = 1; j <= trades; j++) {
      s *= Math.exp((CALL.r - CALL.sigma ** 2 / 2) * dt + CALL.sigma * Math.sqrt(dt) * rng.normal());
      cash *= Math.exp(CALL.r * dt);
      if (j < trades) {
        const next = delta(s, 1 - j * dt);
        cash -= (next - held) * s;
        sum += Math.abs(next - held) * s * Math.exp(-CALL.r * j * dt);
        held = next;
      }
    }
    error[k] = Math.exp(-CALL.r) * (cash + held * s - Math.max(s - CALL.K, 0));
    traded[k] = sum;
  }
  return { error, traded };
}
