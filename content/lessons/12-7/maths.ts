import { normCdf } from "@/lib/quant/normal";
import { blackScholes, type Kind } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";
import { second } from "../12-4/maths";

export const VOL = 0.2;
const RATE = 0.05;
export interface Line {
  n: number;
  K: number;
  days: number;
  kind: Kind;
}
/** The book of the lesson, with the share at 100. */
export const BOOK: Line[] = [
  { n: -4000, K: 88, days: 30, kind: "put" },
  { n: 2560, K: 100, days: 30, kind: "call" },
  { n: -1000, K: 102, days: 7, kind: "call" },
  { n: -1140, K: 105, days: 91, kind: "call" },
];
export const SHARES = -740;

const intrinsic = (S: number, { K, kind }: Line) => Math.max(kind === "call" ? S - K : K - S, 0);
/** Value of one line after some days, at a new price and volatility. */
export function worth(line: Line, S: number, sigma: number, gone = 0) {
  const T = (line.days - gone) / 365;
  return line.n * (T <= 1e-9 ? intrinsic(S, line) : blackScholes({ S, K: line.K, T, r: RATE, sigma, kind: line.kind }));
}
export const total = (lines: Line[], S: number, sigma: number, gone = 0) => lines.reduce((s, l) => s + worth(l, S, sigma, gone), 0);
type Name = "delta" | "gamma" | "vega" | "vanna" | "volga";
export const greek = (line: Line, name: Name, S = 100, gone = 0) => {
  const T = (line.days - gone) / 365;
  return T <= 1e-6 ? 0 : line.n * second(S, line.K, T, VOL, line.kind)[name];
};
export const sum = (lines: Line[], name: Name, S = 100, gone = 0) => lines.reduce((s, l) => s + greek(l, name, S, gone), 0);

/** Result of the hedged book: priced again, and by its Greeks. */
export const again = (lines: Line[], shares: number, move: number, points: number) =>
  total(lines, 100 + move, VOL + points / 100) - total(lines, 100, VOL) + shares * move;
export function byGreeks(lines: Line[], shares: number, move: number, points: number) {
  const x = points / 100;
  return (sum(lines, "delta") + shares) * move + (sum(lines, "gamma") * move * move) / 2 + sum(lines, "vega") * x + sum(lines, "vanna") * move * x + (sum(lines, "volga") * x * x) / 2;
}
export const MOVES = [-15, -10, -5, 0, 5, 10, 15];
export const POINTS = [-5, 0, 5, 10];
export const worst = (lines: Line[], shares: number) => Math.min(...MOVES.flatMap((m) => POINTS.map((p) => again(lines, shares, m, p))));

/* ---- the last day of 1,000 sold calls with strike 100 ---- */
export const STEPS = 78;
const DAY = 1 / 365;
export const need = (S: number, left: number) => {
  if (left <= 1e-9) return S > 100 ? 1000 : 0;
  const s = VOL * Math.sqrt(left * DAY);
  return 1000 * normCdf((Math.log(S / 100) + RATE * left * DAY) / s + s / 2);
};
/** One afternoon in steps of five minutes. If `end` is given, the path is bent so that it ends there. */
export function afternoon(start: number, seed: number, end?: number) {
  const rng = createRng(seed);
  const size = VOL * Math.sqrt(DAY / STEPS);
  const log = new Float64Array(STEPS + 1);
  for (let i = 1; i <= STEPS; i++) log[i] = log[i - 1] + size * rng.normal() - (size * size) / 2;
  const pull = end === undefined ? 0 : Math.log(end / start) - log[STEPS];
  const price = log.map((x, i) => start * Math.exp(x + (pull * i) / STEPS));
  const held = price.map((S, i) => need(S, 1 - i / STEPS));
  const traded = new Float64Array(STEPS + 1);
  for (let i = 1; i <= STEPS; i++) traded[i] = traded[i - 1] + Math.abs(held[i] - held[i - 1]);
  return { price, held, traded };
}
export function averageTraded(start: number, runs: number, seed = 1) {
  let s = 0;
  for (let i = 0; i < runs; i++) s += afternoon(start, seed + i).traded[STEPS];
  return s / runs;
}
