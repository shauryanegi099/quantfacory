import type { Fact } from "@/lib/lesson-types";
import { bondPrice, bondYield, days30, forward, zero } from "./maths";

const D = [1 / 1.02, 1 / 1.02 / 1.03, 1 / 1.02 / 1.03 / 1.04, 1 / 1.02 / 1.03 / 1.04 / 1.05];
const sum = (n: number) => D.slice(0, n).reduce((a, b) => a + b, 0);
const z = (n: number) => D[n - 1] ** (-1 / n) - 1;
const par = (n: number) => (1 - D[n - 1]) / sum(n);
const one = Array.from({ length: 4 }, (_, i) => (6 + (i === 3 ? 100 : 0)) * (1 + z(4)) ** -(i + 1)).reduce((a, b) => a + b, 0);

export const facts: Fact[] = [
  ["guess: three-calendars", 5e6 * (365 / 360 - 1), 69_000, 450],
  ["guess: three-curves-from-one", 100 * forward("rising", 10), 6, 1e-9],
  ["offer: paid once", 1e6 * 0.05, 50_000, 1e-6],
  ["offer: 4.95% actual/360", (1e6 * 0.0495 * 365) / 360, 50_187.5, 1e-6],
  ["offer: 4.92% monthly", 1e6 * ((1 + 0.0492 / 12) ** 12 - 1), 50_324.76, 0.005],
  ["offer: 4.90% continuous", 1e6 * Math.expm1(0.049), 50_220.35, 0.005],
  ["6% monthly, yearly", 100 * (1.005 ** 12 - 1), 6.168, 0.0005],
  ["6% monthly, half-yearly", 200 * (1.005 ** 6 - 1), 6.076, 0.0005],
  ["6% monthly, continuous", 1200 * Math.log(1.005), 5.985, 0.0005],
  ["5% over 360 as over 365", (5 * 365) / 360, 5.069, 0.0005],
  ["5% over 365 as over 360", (5 * 360) / 365, 4.93, 0.005],
  ["28 Feb to 1 Mar by 30/360", days30(59, false) - days30(58, false), 3, 1e-9],
  ["15 Jan to 15 Jul by 30/360", days30(195, false) - days30(14, false), 180, 1e-9],
  ["15 Jan to 15 Jul, actual days", 17 + 28 + 31 + 30 + 31 + 30 + 14, 181, 1e-9],
  ["181 over 360", 181 / 360, 0.5028, 5e-5],
  ["181 over 365", 181 / 365, 0.4959, 5e-5],
  ["500 million, 90 days, over 360", (5e8 * 0.05 * 90) / 360, 6_250_000, 1e-3],
  ["500 million, 90 days, over 365", (5e8 * 0.05 * 90) / 365, 6_164_384, 0.5],
  ["what is missing", 5e8 * 0.05 * 90 * (1 / 360 - 1 / 365), 85_616, 0.5],
  ["borrowed at 5.04% over 365", (5e8 * 0.0504 * 90) / 365, 6_213_699, 0.5],
  ["gain on lending", 5e8 * 90 * (0.05 / 360 - 0.0504 / 365), 36_301, 0.5],
  ["zero rate, 2 years", 100 * z(2), 2.499, 0.0005],
  ["zero rate, 3 years", 100 * z(3), 2.997, 0.0005],
  ["zero rate, 4 years", 100 * z(4), 3.494, 0.0005],
  ["par rate, 2 years", 100 * par(2), 2.493, 0.0005],
  ["par rate, 3 years", 100 * par(3), 2.977, 0.0005],
  ["par rate, 4 years", 100 * par(4), 3.451, 0.0005],
  ["bond, each payment at its rate", 6 * sum(4) + 100 * D[3], 109.479, 0.0005],
  ["bond, one rate", one, 109.206, 0.0005],
  ["gain at 109.30, on 100 million", 1e6 * (6 * sum(4) + 100 * D[3] - 109.3), 179_181, 1],
  ["bond, one basis point", 1e6 * (6 * sum(4) + 100 * D[3] - Array.from({ length: 4 }, (_, i) => (6 + (i === 3 ? 100 : 0)) * (1.0001 + z(i + 1)) ** -(i + 1)).reduce((a, b) => a + b, 0)), 39_000, 50],
  ["hill: forward equals zero rate at 4 years", 100 * (forward("humped", 4) - zero("humped", 4)), 0, 1e-9],
  ["hill: highest forward rate, years", 8 * (1 - Math.sqrt(0.5)), 2.3, 0.05],
  ["yield, no coupon", 100 * bondYield(bondPrice("rising", 0), 0), 4, 1e-9],
  ["yield, 10% coupon", 100 * bondYield(bondPrice("rising", 0.1), 0.1), 3.75, 0.005],
  ["yield, 10% coupon, falling curve", 100 * bondYield(bondPrice("falling", 0.1), 0.1), 3.24, 0.005],
  ["forward error in year 10, basis points", 2 * Math.sqrt(100 + 81), 26.9, 0.05],
  ["problem 2: over 360", (2e8 * 0.048 * 30) / 360, 800_000, 1e-6],
  ["problem 2: over 365", (2e8 * 0.048 * 30) / 365, 789_041, 0.5],
  ["problem 2: the rate that matches", (4.8 * 365) / 360, 4.867, 0.0005],
  ["problem 4: forward rate, percent", 3.6 * 11 - 4 * 10, -0.4, 1e-9],
  ["problem 4: received after 10 years", Math.exp(0.4), 1.49182, 5e-6],
  ["problem 4: owed after 11 years", Math.exp(0.396), 1.48587, 5e-6],
  ["problem 4: gain on 100 million", 1e8 * (Math.exp(0.4) - Math.exp(0.396)), 595_538, 1],
];
