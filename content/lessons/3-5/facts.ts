import type { Fact } from "@/lib/lesson-types";
import { GAS, junkError, line, parabola, squares, student, TEMPS } from "./maths";

const l = line(TEMPS, GAS);
const wrong = (day: number) => line(TEMPS, GAS.map((v, i) => v + (i === day ? 30 : 0)));
const at = (x: number) => l.start + l.slope * x;
const { beta, se, s } = parabola();
const vol = (k: number) => beta[0] + beta[1] * k + beta[2] * k * k;
const boiler = l.s * Math.sqrt(1 / 5 + (6 - 4) ** 2 / l.xx + 1 / 5);
const hire = line([10, 15, 20, 25], [30, 42, 48, 60]);
const step = 10 / 7;
const even = Array.from({ length: 8 }, (_, i) => (i * step - 5) ** 2).reduce((a, b) => a + b, 0);
const twice = line([...TEMPS, ...TEMPS], [...GAS, ...GAS]);
/** Slope of the wind on the temperature in the sensitivity cell: half a standard deviation per standard deviation. */
const x60 = Array.from({ length: 60 }, (_, i) => -5 + (18 * i) / 59);
const sd60 = Math.sqrt(x60.reduce((a, v) => a + (v - 4) ** 2, 0) / 60);

export const facts: Fact[] = [
  ["guess: smallest-total-of-squares", l.rest, 36, 1e-9],
  ["guess: seesaw-of-lines", 30 * 36, 1080, 0],
  ["guess: junk-columns", (100 * 15) / 29, 52, 0.5],
  ["average temperature", l.mx, 4, 1e-9],
  ["average gas use", l.my, 72, 1e-9],
  ["squares of the temperatures", l.xx, 90, 1e-9],
  ["products", l.slope * l.xx, -360, 1e-9],
  ["slope", l.slope, -4, 1e-9],
  ["start", l.start, 88, 1e-9],
  ["area for a flat line", l.yy, 1476, 1e-9],
  ["R squared, in %", 100 * l.r2, 97.6, 0.05],
  ["noise squared", l.s ** 2, 12, 1e-9],
  ["noise", l.s, 3.46, 0.005],
  ["error of the slope", l.se, 0.37, 0.005],
  ["limit with 3 degrees of freedom", student.limit3, 3.18, 0.005],
  ["range, low", l.slope - student.limit3 * l.se, -5.16, 0.005],
  ["range, high", l.slope + student.limit3 * l.se, -2.84, 0.005],
  ["1.96 with five days, in %", 100 * (2 * student.cdf3(1.96) - 1), 85.5, 0.05],
  ["at 6 degrees", at(6), 64, 1e-9],
  ["at 25 degrees", at(25), -12, 1e-9],
  ["wrong middle day: slope", wrong(2).slope, -4, 1e-9],
  ["wrong middle day: lift", wrong(2).my - l.my, 6, 1e-9],
  ["wrong middle day: area", wrong(2).rest, 996, 1e-9],
  ["wrong cold day: slope", wrong(0).slope, -6, 1e-9],
  ["wrong cold day: area", wrong(0).rest, 456, 1e-9],
  ["area at a slope of -8", squares(l, -8), 1476, 1e-9],
  ["changeable month, 1.96 errors", (1.96 * 6) / (6 * Math.sqrt(30)), 0.36, 0.005],
  ["even climate, low end", -4 - (1.96 * 6) / Math.sqrt(30), -6.1, 0.06],
  ["fifteen useless columns, new days", junkError(30, 15), 2.15, 0.005],
  ["250 days, explained in %", (100 * 15) / 249, 6, 0.05],
  ["boiler: standard error", boiler, 2.31, 0.005],
  ["boiler: half range", student.limit3 * boiler, 7.3, 0.06],
  ["smile: level", beta[0], 13.42, 0.005],
  ["smile: slope", beta[1], -1.63, 0.005],
  ["smile: bend", beta[2], 0.96, 0.005],
  ["smile: error of the level", se[0], 0.11, 0.001],
  ["smile: error of the slope", se[1], 0.07, 0.005],
  ["smile: error of the bend", se[2], 0.08, 0.005],
  ["smile: noise of one quote", s, 0.19, 0.005],
  ["smile: put side minus call side", -2 * beta[1], 3.26, 0.005],
  ["smile: put side minus call side, from the curve", vol(-1) - vol(1), 3.26, 0.005],
  ["smile: its error", 2 * se[1], 0.14, 0.005],
  ["smile: two raw quotes", 15.8 - 12.9, 2.9, 1e-9],
  ["smile: error of two raw quotes", Math.SQRT2 * s, 0.27, 0.001],
  ["smile: between the quotes", vol(0.75), 12.7, 0.05],
  ["smile: far outside", vol(3), 17.2, 0.05],
  ["wind left out: average slope", -4 - (4 * 0.5) / sd60, -4.38, 0.005],
  ["wind left out: spread of the temperatures", sd60, 5.28, 0.005],
  ["line through the end days, extra error in %", 100 * ((Math.SQRT2 / 12) * Math.sqrt(90) - 1), 12, 0.5],
  ["collinear at 0.95", 1 / Math.sqrt(1 - 0.95 ** 2), 3.2, 0.005],
  ["collinear at 0.99", 1 / Math.sqrt(1 - 0.99 ** 2), 7.1, 0.02],
  ["bicycles: slope", hire.slope, 1.92, 1e-9],
  ["bicycles: start", hire.start, 11.4, 1e-9],
  ["bicycles: area left", hire.rest, 7.2, 1e-9],
  ["bicycles: noise", hire.s, 1.9, 0.005],
  ["bicycles: error of the slope", hire.se, 0.17, 0.005],
  ["bicycles: limit", student.limit2, 4.3, 0.005],
  ["bicycles: low", hire.slope - student.limit2 * hire.se, 1.19, 0.005],
  ["bicycles: high", hire.slope + student.limit2 * hire.se, 2.65, 0.005],
  ["bicycles at 40 degrees", hire.start + 40 * hire.slope, 88, 0.5],
  ["greenhouse: nearest distance", step / 2, 0.71, 0.005],
  ["greenhouse: second distance", 1.5 * step, 2.14, 0.005],
  ["greenhouse: third distance", 2.5 * step, 3.57, 0.005],
  ["greenhouse: even spread", even, 85.7, 0.05],
  ["greenhouse: both ends", 8 * 25, 200, 0],
  ["greenhouse: ratio of errors", Math.sqrt(200 / even), 1.53, 0.005],
  ["copied rows: slope", twice.slope, -4, 1e-9],
  ["copied rows: error", twice.se, 0.22, 0.005],
  ["quiz: three degrees", 3 * l.slope, -12, 1e-9],
];
