import type { Fact } from "@/lib/lesson-types";
import { bondPrice, duration, parCoupon, payments, wander, worst, worth } from "./maths";

const rent = (r: number) => Array.from({ length: 12 }, (_, k) => 1000 * Math.exp((-r * k) / 12)).reduce((s, v) => s + v, 0);
const c = parCoupon(0.04);
/** Added up payment by payment, without the closed formula. */
const long = (y: number, coupon: number, n: number) => Array.from({ length: n }, (_, k) => coupon * Math.exp(-y * (k + 1))).reduce((s, v) => s + v, 0) + 100 * Math.exp(-y * n);
const path = wander(10, 0.01, 2);
const widest = path.time[path.spread.indexOf(Math.max(...path.spread))];
const zero = (y: number) => 100 * Math.exp(-y * 30);

export const facts: Fact[] = [
  ["guess: pull-to-par", widest, 3.5, 0.25],
  ["last payment after two points up, in percent", 100 * (Math.exp(-0.02 * 30) - 1), -45, 0.5],
  ["first payment after two points up, in percent", 100 * (Math.exp(-0.02) - 1), -2, 0.05],
  ["guess: back-to-today", 1000 / Math.exp(0.07 * 30), 122, 0.5],
  ["guess: bond-seesaw", long(0.06, c, 30), 71.6, 0.05],
  ["1,000 in 30 years at 7%", worth(payments("one", 30), 0.07), 122.46, 0.005],
  ["1,000 in 30 years at 3%", worth(payments("one", 30), 0.03), 407, 0.5],
  ["last month of rent at 18%", 1000 * Math.exp((-0.18 * 11) / 12), 848, 0.5],
  ["rent at 4%", rent(0.04), 11_782.78, 0.005],
  ["rent at 18%", rent(0.18), 11_064.56, 0.005],
  ["advantage of paying ahead at 4%", rent(0.04) - 11_700, 82.78, 0.005],
  ["cost of paying ahead at 18%", 11_700 - rent(0.18), 635.44, 0.005],
  ["rent at the break-even rate", rent(0.0555), 11_700, 0.5],
  ["break-even by the shortcut", (100 * 0.025) / (5.5 / 12), 5.45, 0.005],
  ["yearly 5% as a continuous rate", 100 * Math.log(1.05), 4.88, 0.005],
  ["bond, 10 years, coupon 5", long(0.04, 5, 10), 107.42, 0.005],
  ["matching coupon at 4%", c, 4.08, 0.005],
  ["matching coupon at 6%", parCoupon(0.06), 6.18, 0.005],
  ["2 years at par", long(0.04, c, 2), 100, 1e-9],
  ["30 years at par", long(0.04, c, 30), 100, 1e-9],
  ["30 years at 2%", bondPrice(0.02, c, 30), 146, 0.05],
  ["2 years at 6%", bondPrice(0.06, c, 2), 96.16, 0.005],
  ["10 years at 6%", bondPrice(0.06, c, 10), 84.66, 0.005],
  ["duration, 2 years", duration(0.04, c, 2), 1.96, 0.005],
  ["duration, 10 years", duration(0.04, c, 10), 8.41, 0.005],
  ["one point up, 30 years, in percent", 100 - long(0.05, c, 30), 15.8, 0.05],
  ["duration, 30 years", duration(0.04, c, 30), 17.8, 0.05],
  ["one basis point on 100 million, in thousands", 1000 * (long(0.04, c, 30) - long(0.0401, c, 30)), 178, 0.5],
  ["unlucky holder after two years", worst(path, 2, 60).price, 81.44, 0.005],
  ["last payment", 100 + c, 104.08, 0.005],
  ["discount factor, 30 days at 6.5%", Math.exp((-0.065 * 30) / 365), 0.99467, 5e-6],
  ["option, 30 days", 120 * Math.exp((-0.065 * 30) / 365), 119.36, 0.005],
  ["option with 7%", 120 * Math.exp((-0.07 * 30) / 365), 119.31, 0.005],
  ["five years at 6.5%", Math.exp(-0.065 * 5), 0.7225, 5e-5],
  ["five years at 7%", Math.exp(-0.07 * 5), 0.7047, 5e-5],
  ["quiz: two years at 5%", 1000 * Math.exp(-0.1), 905, 0.5],
  ["quiz: the wrong way", 1000 * Math.exp(0.1), 1105, 0.5],
  ["quiz: seven days, half a point", (0.005 * 7) / 365, 0.0001, 1e-5],
  ["1,000 in three years at 4%", 1000 * Math.exp(-0.12), 886.92, 0.005],
  ["rate at which 900 is fair", (100 * Math.log(1000 / 900)) / 3, 3.51, 0.005],
  ["payment for ever at 4%", 5 / (Math.exp(0.04) - 1), 122.52, 0.005],
  ["payment for ever at 8%", 5 / (Math.exp(0.08) - 1), 60.03, 0.005],
  ["share after year 30", 100 * Math.exp(-1.2), 30.1, 0.05],
  ["share after year 30 at 8%", 100 * Math.exp(-2.4), 9.1, 0.05],
  ["zero, 30 years at 3%", zero(0.03), 40.66, 0.005],
  ["zero, 30 years at 5%", zero(0.05), 22.31, 0.005],
  ["zero, 30 years at 4%", zero(0.04), 30.12, 0.005],
  ["average of the two", (zero(0.03) + zero(0.05)) / 2, 31.48, 0.005],
  ["long against three times the 10-year bond, rate up", Math.exp(-0.3) - 3 * Math.exp(-0.1) + 2, 0.0263, 0.0001],
  ["long against three times the 10-year bond, rate down", Math.exp(0.3) - 3 * Math.exp(0.1) + 2, 0.0343, 0.0001],
  ["cosh of 0.3", Math.cosh(0.3), 1.045, 0.0005],
];
