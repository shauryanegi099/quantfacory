import type { Fact } from "@/lib/lesson-types";
import { bestRatio, CASH, cropMix, dot, frontierNumbers, links, MEAN, raw, ratio, safest, TABLE, tangency, times, toTable, total, VOL, volatility } from "./maths";
import { wrongOpinion } from "./scenes";

const top = tangency(MEAN, TABLE, CASH) as number[];
const S = bestRatio(MEAN, TABLE, CASH);
const vol = volatility(top, TABLE);
const low = safest(TABLE);
const weight = (property: number, i: number) => 100 * (tangency([7, 3.5, property, 4], TABLE, CASH) as number[])[i];
const even = [0.25, 0.25, 0.25, 0.25];
const crops = [
  [36, -9],
  [-9, 9],
];
const { a, b } = frontierNumbers([9, 6], crops);
const twins = tangency([6, 5.5], toTable([15, 15], [[1, 0.95], [0.95, 1]]), 2) as number[];
const twinsTable = toTable([15, 15], [[1, 0.95], [0.95, 1]]);
const twinRatio = ratio(twins, [6, 5.5], twinsTable, 2);

export const facts: Fact[] = [
  ["guess: two-crops-one-mix", cropMix(2 / 7).sd, 2, 0.05],
  ["guess: frontier-and-tangent", S, 0.4, 0.004],
  ["guess: how-much-of-the-mix", 100 * top[1], 56, 0.1],
  ["average of the two spreads", (2 * 6 + 5 * 3) / 7, 3.9, 0.05],
  ["safest crop mix: average", cropMix(2 / 7).mean, 6.86, 0.005],
  ["safest crop mix: spread", cropMix(2 / 7).sd, 1.96, 0.005],
  ["safest crop mix, by the formula", safest(crops)[0], 2 / 7, 1e-9],
  ["average of the safest crop mix, by the formula", b / a, 6.857, 0.0005],
  ["one bed in three: average", cropMix(1 / 3).mean, 7, 1e-9],
  ["one bed in three: spread", cropMix(1 / 3).sd, 2, 1e-9],
  ["one bed in three is the best mix", (tangency([9, 6], crops, 3) as number[])[0], 1 / 3, 1e-9],
  ["ratio of the best crop mix", bestRatio([9, 6], crops, 3), 2, 1e-9],
  ["cautious grower with cabbage", 120 * ((1 / 3) * 6 + (2 / 3) * 3), 480, 1e-9],
  ["cautious grower with the mix", 120 * (0.5 * 7 + 0.5 * 3), 600, 1e-9],
  ["raw weights of the crops, sum", total(raw([9, 6], crops, 3)), 1, 1e-9],
  ["best single fund", 4.5 / 14, 0.32, 0.002],
  ["shares alone", 5 / 16, 0.3125, 1e-9],
  ["best mix: shares", 100 * top[0], 19, 0.5],
  ["best mix: bonds", 100 * top[1], 56, 0.5],
  ["best mix: property", 100 * top[2], 14, 0.5],
  ["best mix: metals", 100 * top[3], 11, 0.5],
  ["best mix: average", dot(top, MEAN), 4.63, 0.005],
  ["best mix: volatility", vol, 6.54, 0.005],
  ["best mix: ratio", S, 0.403, 0.0005],
  ["equal weights: ratio", ratio(even, MEAN, TABLE, CASH), 0.373, 0.0005],
  ["safest mix: average", dot(low, MEAN), 3.82, 0.005],
  ["property 7.5: property", weight(7.5, 2), 38, 0.5],
  ["property 7.5: shares", weight(7.5, 0), 2, 0.05],
  ["property 5.5: property", weight(5.5, 2), -10, 0.5],
  ["true ratio with the opinion 5.5", wrongOpinion(5.5), 0.384, 0.0005],
  ["true ratio with the opinion 7.5", wrongOpinion(7.5), 0.388, 0.0005],
  ["loss of quality, %", 100 * (1 - wrongOpinion(5.5) / S), 5, 0.5],
  ["careful client in the mix", (100 * 100 * S) / 10 / vol, 62, 0.5],
  ["bold client in the mix", (100 * 100 * S) / 4 / vol, 154, 0.5],
  ["careful client: volatility", (100 * S) / 10, 4, 0.05],
  ["bold client: volatility", (100 * S) / 4, 10.1, 0.05],
  ["careful client: worth above cash", (50 * S * S) / 10, 0.81, 0.005],
  ["bold client: worth above cash", (50 * S * S) / 4, 2.03, 0.005],
  ["bold client with shares only", 2 + (10.07 * 5) / 16, 5.15, 0.005],
  ["bold client with the mix", 2 + 10.07 * S, 6.06, 0.005],
  ["error of an average after ten years", 14 / Math.sqrt(10), 4.4, 0.05],
  ["error of a volatility after ten years", 14 / Math.sqrt(240), 0.9, 0.005],
  ["years for one point", (14 / 1) ** 2, 196, 1e-9],
  ["balance: every fund earns the same per unit of covariance", Math.max(...times(TABLE, top).map((v, i) => Math.abs((MEAN[i] - CASH) / v - S / vol))), 0, 1e-9],
  ["problem 1: ratio", Math.sqrt(0.2 ** 2 + 0.2 ** 2), 0.283, 0.0005],
  ["problem 2: average above cash", 0.4 * 10, 4, 1e-9],
  ["problem 2: share", 10 / 6.54, 1.53, 0.005],
  ["problem 4: A", 100 * twins[0], 180, 1e-6],
  ["problem 4: B", 100 * twins[1], -80, 1e-6],
  ["problem 4: ratio", twinRatio, 0.274, 0.0005],
  ["problem 4: ratio of half and half", ratio([0.5, 0.5], [6, 5.5], twinsTable, 2), 0.253, 0.0005],
  ["problem 5: correlation of the safest mix with shares", volatility(low, TABLE) / VOL[0], 0.34, 0.005],
  ["table is positive definite", Number(links().every((_, i) => volatility(links().map((_, j) => Number(i === j)), TABLE) > 0)), 1, 0],
];
