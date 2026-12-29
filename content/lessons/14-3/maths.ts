import { normCdf } from "@/lib/quant/normal";
import { FORWARD, HESTON, impliedVol, JUMPS } from "@/lib/quant/research";

export const YEAR = 365;
export type MarketName = "random" | "jumps" | "moves";
const RATE = 0.065;

/** Forward for an expiry in `days`, for an index at 25,000. */
export const forwardFor = (days: number) => FORWARD * Math.exp((RATE * days) / YEAR);

/** A smile that depends on nothing but the distance in typical moves. Made up by hand. */
const byMoves = (d: number) => 0.14 - 0.012 * d + 0.003 * d * d;

/** Implied volatility at log-moneyness k in one of three made-up markets. */
export function volAt(market: MarketName, k: number, days: number): number {
  const T = days / YEAR;
  if (market === "moves") return byMoves(k / (0.14 * Math.sqrt(T)));
  return impliedVol(market === "random" ? HESTON : JUMPS, FORWARD * Math.exp(k), T);
}

/** One typical move until expiry: at-the-money volatility times the root of the time. */
export const typicalMove = (market: MarketName, days: number) => volAt(market, 0, days) * Math.sqrt(days / YEAR);

/** Level, skew and curvature at -1, 0 and +1 typical moves, in points. */
export function three(market: MarketName, days: number) {
  const step = typicalMove(market, days);
  const [low, level, high] = [-step, 0, step].map((k) => 100 * volAt(market, k, days));
  return { level, skew: low - high, curvature: (low + high) / 2 - level };
}

export interface Smile {
  days: number;
  F: number;
  step: number;
  k: Float64Array;
  vol: Float64Array;
  /** the option 3% below its forward */
  mark: { k: number; vol: number };
}
export const REACH = 2.2;
export function smileOf(market: MarketName, days: number, points = 23): Smile {
  const step = typicalMove(market, days);
  const k = Float64Array.from({ length: points }, (_, i) => step * REACH * ((2 * i) / (points - 1) - 1));
  const mark = Math.log(0.97);
  return { days, F: forwardFor(days), step, k, vol: k.map((v) => volAt(market, v, days)), mark: { k: mark, vol: volAt(market, mark, days) } };
}

export interface Ruler {
  name: string;
  axis: string;
  min: number;
  max: number;
  ticks: [number, string][];
  at: (s: Smile, k: number, vol: number) => number;
}
export const RULERS: Ruler[] = [
  { name: "Strike", axis: "Strike K", min: 21_000, max: 30_000, ticks: [22_000, 24_000, 26_000, 28_000].map((v) => [v, v.toLocaleString("en-US")]), at: (s, k) => s.F * Math.exp(k) },
  { name: "Log-moneyness", axis: "k = log(K/F)", min: -0.16, max: 0.16, ticks: [-0.1, -0.05, 0, 0.05, 0.1].map((v) => [v, v.toFixed(2).replace("-", "−")]), at: (_, k) => k },
  { name: "Typical moves", axis: "d = k / (σ√T)", min: -2.5, max: 2.5, ticks: [-2, -1, 0, 1, 2].map((v) => [v, String(v).replace("-", "−")]), at: (s, k) => k / s.step },
  {
    name: "Delta of the call",
    axis: "Delta of the call",
    min: 1,
    max: 0,
    ticks: [0.9, 0.75, 0.5, 0.25, 0.1].map((v) => [v, String(v)]),
    at: (s, k, vol) => {
      const w = vol * Math.sqrt(s.days / YEAR);
      return normCdf(-k / w + w / 2);
    },
  },
];

/** Volatility for a fixed number of days from two expiries: total variance on a straight line, at one k. */
export function between(days: number, d1: number, v1: number, d2: number, v2: number): number {
  const [w1, w2] = [v1 * v1 * d1, v2 * v2 * d2];
  return Math.sqrt((w1 + ((w2 - w1) * (days - d1)) / (d2 - d1)) / days);
}

/** In the last days a strike a few percent away has no measurable price in the market with random volatility. Its smile in k has settled by then, so it is read at five days. */
const settled = (market: MarketName, k: number, days: number) => volAt(market, k, market === "random" && k !== 0 ? Math.max(days, 5) : days);

/** A market in which nothing changes. Expiries every 30 days. What is measured with `left` days to the nearest one? */
export function unchanged(market: MarketName) {
  return Array.from({ length: 30 }, (_, i) => {
    const left = 30 - i;
    const nearest = three(market, left);
    const pair = (k: number) => between(30, left, settled(market, k, left), left + 30, volAt(market, k, left + 30));
    const level = pair(0);
    const step = level * Math.sqrt(30 / YEAR);
    return { left, nearest: nearest.skew, fixed: 100 * (pair(-step) - pair(step)), level: 100 * level };
  });
}

/** Smiles while the calendar runs down, on a grid that is drawn in between. */
export const DAYS = [5, 7, 10, 14, 21, 30, 45, 63, 91];
export const GRID = Array.from({ length: 14 }, (_, i) => -0.08 + i * 0.01);
let kept: Record<"random" | "jumps", number[][]> | undefined;
export const table = () => (kept ??= { random: DAYS.map((d) => GRID.map((k) => volAt("random", k, d))), jumps: DAYS.map((d) => GRID.map((k) => volAt("jumps", k, d))) });
/** The smile with any number of days left: straight lines between the grid days, in the logarithm of the time. */
export function runDown(market: "random" | "jumps", days: number): number[] {
  const rows = table()[market];
  let i = 1;
  while (i < DAYS.length - 1 && DAYS[i] < days) i++;
  const f = (Math.log(days) - Math.log(DAYS[i - 1])) / (Math.log(DAYS[i]) - Math.log(DAYS[i - 1]));
  return rows[i].map((v, j) => rows[i - 1][j] + f * (v - rows[i - 1][j]));
}
/** Volatility at any k on the grid, straight between grid points. */
export function readAt(row: number[], k: number): number {
  const x = Math.min(Math.max((k + 0.08) / 0.01, 0), GRID.length - 1.000001);
  const j = Math.floor(x);
  return row[j] + (x - j) * (row[j + 1] - row[j]);
}
