import type { Fact } from "@/lib/lesson-types";
import { normCdf, normPdf } from "@/lib/quant/normal";
import { greeks } from "@/lib/quant/options";
import { CALL, deltaAt, gammaAt, LINE, NIGHTS, OPEN, priceAt, putAside, twoHedgers } from "./maths";

const WEEK = 1 / 52;
const MONTH = 1 / 12;
const put = greeks({ ...CALL, kind: "put" });
const near = twoHedgers(100, 317);
const lastTen = (x: Float64Array) => x[NIGHTS] - x[NIGHTS - 10];

const puts95 = (S: number) => greeks({ ...CALL, S, K: 95, T: 0.25, kind: "put" });
const month = (S: number, K: number) => greeks({ ...CALL, S, K, T: MONTH });
const book = (S: number, g: "delta" | "gamma") => -1000 * greeks({ ...CALL, S })[g] + 400 * puts95(S)[g] + 200 * month(S, 105)[g];
const flat = (S: number) => -1000 * month(S, 95).gamma + 808 * month(S, 105).gamma;
const flatValue = (S: number) => -1000 * priceAt(S, MONTH, 0.2, 95) + 808 * priceAt(S, MONTH, 0.2, 105);
const flatDelta = -1000 * month(100, 95).delta + 808 * month(100, 105).delta;

export const facts: Fact[] = [
  ["guess: next-hundred", putAside(LINE + 6, 12 * (2 / 12) ** 2), 40, 0.1],
  ["guess: gamma-ridge", 1000 * (deltaAt(101, WEEK, 0.2) - deltaAt(100, WEEK, 0.2)), 139, 0.5],
  ["guess: two-hedgers", near.short.traded[NIGHTS], 4180, 5],
  ["put aside, 12 months", putAside(56, 12), 27.7, 0.05],
  ["put aside, 3 months", putAside(56, 3), 33.7, 0.05],
  ["open part with 3 months left", 12 * Math.sqrt(3 / 12), 6, 1e-9],
  ["days left when 2,000 are open", 365 * (2 / OPEN) ** 2, 10, 0.2],
  ["put aside, 10 days", 40 * normCdf(3), 39.9, 0.05],
  ["chance, 12 months", 100 * normCdf(0.5), 69, 0.5],
  ["chance, 3 months", 100 * normCdf(1), 84, 0.5],
  ["chance, 10 days", 100 * normCdf(3), 99.9, 0.05],
  ["expected tax on the line", 1000 * 0.4 * OPEN * normPdf(0), 1900, 20],
  ["shares to buy at one year", 1000 * (deltaAt(101, 1, 0.2) - deltaAt(100, 1, 0.2)), 18, 0.5],
  ["long hedger", near.long.traded[NIGHTS], 1430, 5],
  ["last ten days, short", lastTen(near.short.traded), 1793, 0.5],
  ["share of the last ten days", lastTen(near.short.traded) / near.short.traded[NIGHTS], 0.4, 0.04],
  ["least held in the last ten days", Math.min(...near.short.held.slice(-15)), 117, 0.5],
  ["most held in the last ten days", Math.max(...near.short.held.slice(-10)), 905, 0.5],
  ["at 115 the long hedger trades more at the end", Math.sign(lastTen(twoHedgers(115, 317).long.traded) - lastTen(twoHedgers(115, 317).short.traded)), 1, 0],
  ["at 85, shares held three weeks before the end", twoHedgers(85, 317).short.held[NIGHTS - 15], 0, 1.5],
  ["gamma at 110, one year", gammaAt(110, 1, 0.2), 0.013, 0.0005],
  ["gamma at 110, three months", gammaAt(110, 0.25, 0.2), 0.019, 0.0005],
  ["gamma at 110, one week", gammaAt(110, WEEK, 0.2), 0.0003, 0.00005],
  ["ridge at 40%", gammaAt(100, WEEK, 0.4) / gammaAt(100, WEEK, 0.2), 0.5, 0.01],
  ["delta", greeks(CALL).delta, 0.6368, 0.00005],
  ["gamma", greeks(CALL).gamma, 0.01876, 0.00001],
  ["put delta", put.delta, -0.3632, 0.00005],
  ["put gamma", put.gamma, 0.01876, 0.00001],
  ["width in a week", 100 * 0.2 * Math.sqrt(WEEK), 2.8, 0.05],
  ["put 95, delta", puts95(100).delta, -0.2457, 0.00005],
  ["put 95, gamma", puts95(100).gamma, 0.0315, 0.00005],
  ["call 105, delta", month(100, 105).delta, 0.2284, 0.00005],
  ["call 105, gamma", month(100, 105).gamma, 0.0524, 0.00005],
  ["book delta", book(100, "delta"), -689.4, 0.05],
  ["book gamma", book(100, "gamma"), 4.3, 0.05],
  ["book delta at 102, by gamma", book(100, "delta") + 2 * book(100, "gamma"), -680.8, 0.05],
  ["book delta at 102", book(102, "delta"), -679.6, 0.05],
  ["sold calls alone, rise of 2", 1000 * (greeks({ ...CALL, S: 102 }).delta - greeks(CALL).delta), 36, 0.5],
  ["shares to sell after the rise, priced again", book(102, "delta") - book(100, "delta"), 9.9, 0.05],
  ["cash gamma, one year", 100 * gammaAt(100, 1, 0.2), 1.88, 0.005],
  ["cash gamma, one week", 100 * gammaAt(100, WEEK, 0.2), 14.37, 0.005],
  ["rise of 2, one year", 1000 * (deltaAt(102, 1, 0.2) - deltaAt(100, 1, 0.2)), 36, 0.5],
  ["rise of 2, one week", 1000 * (deltaAt(102, WEEK, 0.2) - deltaAt(100, WEEK, 0.2)), 258, 0.5],
  ["zero gamma at 100", flat(100), 0, 0.05],
  ["at 95", flat(95), -57, 0.5],
  ["at 105", flat(105), 41, 0.5],
  ["fall to 94", flatValue(94) - flatValue(100) + 6 * flatDelta, -451, 0.5],
  ["gamma with a day left", gammaAt(100, 1 / 252, 0.2), 0.32, 0.005],
  ["500 puts", 500 * put.delta, -181.6, 0.05],
  ["500 puts, change after a fall of 3", -3 * 500 * put.gamma, -28, 0.2],
  ["131 short calls", 131 * gammaAt(100, WEEK, 0.2), 18.8, 0.05],
  ["ratio of the gammas", gammaAt(100, WEEK, 0.2) / gammaAt(100, 1, 0.2), 7.7, 0.05],
  ["root of 52", Math.sqrt(52), 7.2, 0.05],
  ["d1 for a year", 0.07 / 0.2, 0.35, 1e-9],
  ["top, one year", 100 * Math.exp(-0.11), 89.6, 0.05],
  ["top, one week", 100 * Math.exp(-0.11 / 52), 99.8, 0.05],
  ["top of the cash gamma", 100 * Math.exp(-0.03), 97, 0.05],
  ["three months, put delta", deltaAt(100, 0.25, 0.2, "put"), -0.43, 0.005],
];
