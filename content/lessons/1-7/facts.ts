import type { Fact } from "@/lib/lesson-types";
import { bestLine, BILLS, boldLine, COSTS, FIT, HOURS, LEAST, logLikelihood, raised, SIZES, SPREAD, squares, sumXX, through } from "./maths";

const misses = BILLS.map((y, i) => y - FIT.a - FIT.b * HOURS[i]);
const honest = Math.sqrt(LEAST / 3);
const lamp = (i: number) => bestLine(HOURS, raised(i, 250));
const all = bestLine(SIZES, COSTS);
const bold = boldLine(SIZES, COSTS);
const seven = bestLine(SIZES.slice(0, 7), COSTS.slice(0, 7));
const easy = bestLine([0, 1, 2], [1, 3, 4]);
const other = bestLine(BILLS, HOURS);
const quotes = (100 / 1 + 103 / 4) / (1 + 1 / 4);

export const facts: Fact[] = [
  ["guess: squares-on-a-line", LEAST, 228, 0.5],
  ["guess: bells-on-a-line", Math.exp(logLikelihood(FIT, SPREAD) - logLikelihood(through(40), SPREAD)), 104, 0.5],
  ["guess: one-strange-bill", lamp(4).b, 83.5, 1e-9],
  ["squares on the flat line", squares(HOURS, BILLS, through(0)), 11450, 1e-9],
  ["share that is left, percent", (100 * LEAST) / 11450, 2, 0.05],
  ["price of an hour", FIT.b, 33.5, 1e-9],
  ["price of coming", FIT.a, 44.5, 1e-9],
  ["sum of the products", HOURS.reduce((s, h, i) => s + (h - 3) * (BILLS[i] - 145), 0), 335, 1e-9],
  ["sum of squared hours", sumXX(HOURS), 10, 1e-9],
  ["misses add up to", misses.reduce((a, b) => a + b), 0, 1e-9],
  ["second miss", misses[1], -6.5, 1e-9],
  ["fourth miss", misses[3], -8.5, 1e-9],
  ["prediction for four hours", FIT.a + 4 * FIT.b, 178.5, 1e-9],
  ["prediction for six hours", FIT.a + 6 * FIT.b, 245.5, 1e-9],
  ["most likely spread", SPREAD, 6.75, 0.005],
  ["spread with n - 2", honest, 8.71, 0.005],
  ["lifted by 10", squares(HOURS, BILLS, { a: FIT.a + 10, b: FIT.b }) - LEAST, 500, 1e-9],
  ["squares at slope 40", squares(HOURS, BILLS, through(40)), 650, 1e-9],
  ["exponent of the ratio", (650 - LEAST) / (2 * SPREAD ** 2), 4.64, 0.005],
  ["largest miss at slope 40, in spreads", (80 - 65) / SPREAD, 2.2, 0.05],
  ["exercise, ordinary slope", bestLine([1, 2, 3, 4], [10, 12, 14, 26]).b, 5, 1e-9],
  ["exercise, ordinary height", bestLine([1, 2, 3, 4], [10, 12, 14, 26]).a, 3, 1e-9],
  ["lamp, price of coming", lamp(4).a, -55.5, 1e-9],
  ["lamp in the middle, slope", lamp(2).b, 33.5, 1e-9],
  ["lamp in the middle, height", lamp(2).a - FIT.a, 50, 1e-9],
  ["lamp on the first bill, slope", lamp(0).b, -16.5, 1e-9],
  ["bold line with the lamp", boldLine(HOURS, raised(4, 250)).b, 37.5, 1e-9],
  ["average price of an hour", 725 / 15, 48.3, 0.05],
  ["above the agreed price, percent", 100 * (725 / 15 / 35 - 1), 38, 0.5],
  ["error of the slope", honest / Math.sqrt(10), 2.75, 0.005],
  ["error of the height", honest * Math.sqrt(1 / 5 + 9 / 10), 9.1, 0.05],
  ["his 35 against the fit, in errors", (35 - 33.5) / (honest / Math.sqrt(10)), 0.5, 0.05],
  ["his 40 against the fit, in errors", (40 - 44.5) / (honest * Math.sqrt(1.1)), -0.5, 0.05],
  ["trades, slope with the news", all.b, 3.99, 0.005],
  ["trades, height with the news", all.a, -5.5, 0.05],
  ["trades, cost at 8% with the news", all.a + 8 * all.b, 26, 0.5],
  ["trades, slope of the other line", bold.b, 1.54, 0.005],
  ["trades, height of the other line", bold.a, 1.86, 0.005],
  ["trades, cost at 8% on the other line", bold.a + 8 * bold.b, 14, 0.5],
  ["trades, cost at 8% without the news", seven.a + 8 * seven.b, 14, 0.5],
  ["trades, cost at 1% with the news", all.a + all.b, -1.5, 0.05],
  ["miss of 10 against 2, squares", 10 ** 2 / 2 ** 2, 25, 0],
  ["easy, slope", easy.b, 1.5, 1e-9],
  ["easy, height", easy.a, 7 / 6, 1e-9],
  ["easy, squares", squares([0, 1, 2], [1, 3, 4], easy), 1 / 6, 1e-9],
  ["medium, average", (2 + 3 + 4 + 5 + 36) / 5, 10, 0],
  ["medium, squares around 4", 4 + 1 + 0 + 1 + 1024, 1030, 0],
  ["medium, squares around 10", 64 + 49 + 36 + 25 + 676, 850, 0],
  ["medium, absolute around 4", 2 + 1 + 0 + 1 + 32, 36, 0],
  ["medium, absolute around 10", 8 + 7 + 6 + 5 + 26, 52, 0],
  ["interview, hours on bills", other.b, 0.0293, 5e-5],
  ["interview, product of the slopes", other.b * FIT.b, 0.98, 0.0005],
  ["hard, average of the quotes", quotes, 100.6, 1e-9],
  ["hard, its spread", 1 / Math.sqrt(1.25), 0.89, 0.005],
  ["quiz, slope", (4 * 9) / 12, 3, 0],
  ["quiz, weight", (1 / 2 ** 2) / (1 / 4 ** 2), 4, 0],
];
