import { normPdf } from "@/lib/quant/normal";
import { black76 } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/* ---- a row of options and the weight it gives to a squared move ---- */
export const ROW = { from: 50, to: 150, vol: 0.2 };
/** S²Γ of one option on a forward S, without interest. `spread` is σ√(time left). */
export const cashGamma = (S: number, K: number, spread: number) => (S * normPdf(Math.log(S / K) / spread + spread / 2)) / spread;
export const howMany = (K: number, rule: string) => (rule === "same" ? 1 : (100 / K) ** 2);
export const rowStrikes = (gap: number) => Array.from({ length: Math.round((ROW.to - ROW.from) / gap) + 1 }, (_, i) => ROW.from + i * gap);

/* ---- one month of a share: the squares, and what the hedge brings ---- */
export const DAYS = 21;
export const JUMP_DAY = 12;
/** Twenty ordinary days with exactly the squares of 20% a year, and one day with a move of our choice. */
export function month(fall: number, seed: number) {
  const rng = createRng(seed);
  const quiet = 0.04 / 252;
  const z = Array.from({ length: DAYS }, () => rng.normal());
  const others = z.reduce((s, x, i) => s + (i + 1 === JUMP_DAY && fall !== 0 ? 0 : x * x), 0);
  const count = fall !== 0 ? DAYS - 1 : DAYS;
  const moves = z.map((x, i) => (i + 1 === JUMP_DAY && fall !== 0 ? Math.log(1 + fall) : x * Math.sqrt((quiet * count) / others)));
  const price = new Float64Array(DAYS + 1).fill(100);
  const swap = new Float64Array(DAYS + 1);
  const hedge = new Float64Array(DAYS + 1);
  let gains = 0;
  moves.forEach((x, i) => {
    price[i + 1] = price[i] * Math.exp(x);
    gains += Math.exp(x) - 1;
    swap[i + 1] = swap[i] + x * x;
    hedge[i + 1] = 2 * (gains - Math.log(price[i + 1] / 100));
  });
  return { price, swap, hedge };
}
/** Squares over a month as a volatility a year. */
export const asVol = (squares: number) => Math.sqrt((squares * 252) / DAYS);

/* ---- a made-up index, thirty days before expiry ---- */
export const INDEX = { F: 25_000, T: 30 / 365, D: 0.9947, calm: 0.12, wild: 0.24, share: 0.2 };
export const fairVariance = (1 - INDEX.share) * INDEX.calm ** 2 + INDEX.share * INDEX.wild ** 2;
/** The option out of the money at one strike: a put below the forward, a call above it. */
export function quote(K: number) {
  const { F, T, D, calm, wild, share } = INDEX;
  const kind = K < F ? "put" : "call";
  return (1 - share) * black76(F, K, T, calm, D, kind) + share * black76(F, K, T, wild, D, kind);
}
export const strikesWithin = (below: number, above: number, gap: number) => {
  const [a, b] = [Math.floor((INDEX.F * below) / gap + 1e-9), Math.floor((INDEX.F * above) / gap + 1e-9)];
  return Array.from({ length: a + b + 1 }, (_, i) => INDEX.F + (i - a) * gap);
};
/** What each strike adds to the variance per year, by the sum in the Cboe document. The forward is a strike here. */
export function parts(strikes: number[]) {
  const n = strikes.length;
  return strikes.map((K, i) => {
    const width = i === 0 ? strikes[1] - K : i === n - 1 ? K - strikes[i - 1] : (strikes[i + 1] - strikes[i - 1]) / 2;
    return ((2 / INDEX.T) * width * quote(K)) / (K * K * INDEX.D);
  });
}
export const indexValue = (strikes: number[]) => 100 * Math.sqrt(parts(strikes).reduce((s, x) => s + x, 0));
export const gapError = (gap: number) => gap ** 2 / (6 * INDEX.F ** 2 * INDEX.T);
