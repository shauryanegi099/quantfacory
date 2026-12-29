import type { Fact } from "@/lib/lesson-types";
import { normCdf, normInv } from "@/lib/quant/normal";
import { peeking, power, pValue, winners } from "./maths";

const gapSe = (cars: number, spread = 8) => spread * Math.sqrt(2 / cars);
const eighty = normInv(0.975) + normInv(0.8);
const strict = normInv(1 - 0.05 / 40);
const mill = 1.9 / 0.8;
const five = 0.5 * Math.sqrt(5);
const six = (4 / 8) * Math.sqrt(6);

export const facts: Fact[] = [
  ["guess: ranges-that-miss", 100 * (2 * normCdf(1.96 / Math.SQRT2) - 1), 83, 0.5],
  ["guess: tests-of-nothing", 100 * (1 - 0.95 ** 20), 64, 0.5],
  ["only slower cars count, in %", 100 * (1 - 0.975 ** 20), 40, 0.5],
  ["guess: a-real-edge", 100 * (normCdf(five - 1.96) + normCdf(-five - 1.96)), 20, 0.5],
  ["half range with 100 cars", 1.96 * 0.8, 1.57, 0.005],
  ["80% range against 95% range", 1 - normInv(0.9) / normInv(0.975), 1 / 3, 0.02],
  ["standard error of one average", 8 / Math.sqrt(200), 0.57, 0.005],
  ["standard error of the change", gapSe(200), 0.8, 1e-9],
  ["z on School Road", -1.4 / gapSe(200), -1.75, 1e-9],
  ["p on School Road, in %", 100 * pValue(1.75), 8, 0.05],
  ["range on School Road, low", -1.4 - 1.96 * 0.8, -2.97, 0.005],
  ["range on School Road, high", -1.4 + 1.96 * 0.8, 0.17, 0.005],
  ["all twenty quiet", 0.95 ** 20, 0.36, 0.005],
  ["any false alarm after Bonferroni, in %", 100 * (1 - 0.9975 ** 20), 4.9, 0.05],
  ["Mill Street, z", mill, 2.4, 0.03],
  ["Mill Street, p", pValue(mill), 0.018, 0.0005],
  ["smallest of twenty below that, in %", 100 * (1 - (1 - pValue(mill)) ** 20), 30, 0.5],
  ["Mill Street after Bonferroni", 20 * pValue(mill), 0.35, 0.005],
  ["works, 80% power each", 6 * power(2.8), 4.8, 0.05],
  ["false ones beside them", 14 * 0.05, 0.7, 1e-9],
  ["found with Bonferroni", 6 * power(2.8, strict), 2.5, 0.05],
  ["five years, in standard errors", five, 1.1, 0.05],
  ["limit after five years", 1.96 / Math.sqrt(5), 0.88, 0.005],
  ["reported by those that pass", winners(five) / Math.sqrt(5), 1.1, 0.05],
  ["limit after 31 years", 1.96 / Math.sqrt(31), 0.35, 0.005],
  ["power after 31 years, in %", 100 * power(0.5 * Math.sqrt(31)), 80, 0.5],
  ["reported after 31 years", winners(0.5 * Math.sqrt(31)) / Math.sqrt(31), 0.56, 0.005],
  ["years for 80% power", (eighty / 0.5) ** 2, 31.4, 0.05],
  ["standard errors for 80% power", eighty, 2.8, 0.005],
  ["cars for 1 km/h", Math.ceil(2 * ((8 * eighty) / 1) ** 2), 1005, 0],
  ["cars for half a km/h", Math.ceil(2 * ((8 * eighty) / 0.5) ** 2), 4019, 0],
  ["1 km/h with 200 cars, power in %", 100 * power(1 / gapSe(200)), 24, 0.5],
  ["2 km/h with 200 cars, power in %", 100 * power(2 / gapSe(200)), 71, 0.5],
  ["half a km/h with 200 cars, power in %", 100 * power(0.5 / gapSe(200)), 10, 0.5],
  ["smallest change found 80% of the time", eighty * gapSe(200), 2.24, 0.005],
  ["strategy: standard error", 8 / Math.sqrt(6), 3.27, 0.005],
  ["strategy: p", pValue(six), 0.22, 0.005],
  ["strategy: low end", 4 - (1.96 * 8) / Math.sqrt(6), -2.4, 0.05],
  ["strategy: high end", 4 + (1.96 * 8) / Math.sqrt(6), 10.4, 0.05],
  ["strategy: power, in %", 100 * power(six), 23, 0.5],
  ["ten looks, in %", 100 * peeking(10), 19, 0.5],
  ["one look, in %", 100 * peeking(1), 5, 0.1],
  ["a million cars, standard error", gapSe(1e6), 0.011, 0.0005],
  ["a million cars, z of 0.05 km/h", 0.05 / gapSe(1e6), 4.4, 0.05],
  ["help desk, standard error", 2.4 / Math.sqrt(64), 0.3, 1e-9],
  ["help desk, low", 5.2 - 1.96 * 0.3, 4.61, 0.005],
  ["help desk, high", 5.2 + 1.96 * 0.3, 5.79, 0.005],
  ["help desk, z", (5.2 - 4.5) / 0.3, 2.33, 0.005],
  ["help desk, p", pValue(0.7 / 0.3), 0.02, 0.0005],
  ["t of 3, p", pValue(3), 0.0027, 5e-5],
  ["best of 100 beyond 3, in %", 100 * (1 - (1 - pValue(3)) ** 100), 24, 0.5],
  ["best of 100 above +3, in %", 100 * (1 - (1 - pValue(3) / 2) ** 100), 13, 0.5],
  ["Bonferroni limit for 100 tests", normInv(1 - 0.05 / 200), 3.48, 0.005],
  ["quiz: half range of a difference", Math.SQRT2, 1.41, 0.005],
  ["quiz: p of that difference", pValue((1.6 * 1.96) / Math.SQRT2), 0.027, 0.0005],
];
