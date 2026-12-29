import type { Fact } from "@/lib/lesson-types";
import { normPdf } from "@/lib/quant/normal";
import { bachelier } from "@/lib/quant/options";
import { bar, euler, exact, gridValue, width } from "./maths";

const cup = (m: number, from = 90) => 20 + (from - 20) * Math.exp(-0.05 * m);
/** Average payout, by adding up a bell curve in thin strips. */
function payout(years: number, move = 20): number {
  const h = 0.001;
  let sum = 0;
  for (let z = -8; z < 8; z += h) sum += Math.max(move * Math.sqrt(years) * (z + h / 2), 0) * normPdf(z + h / 2) * h;
  return sum;
}
const point = bar("point", 0.4);
const block = bar("block", 0.4);
const saw = bar("point", 0.52);
const half = Math.round((block.frames.length - 1) / 2);

export const facts: Fact[] = [
  ["guess: coffee-rule", 20 + (cup(10) - 20) ** 2 / 70, 45.8, 0.05],
  // The minute at which a patch that is 1 cm wide after one minute reaches 3 cm
  ["guess: heat-neighbours", (3 / width(point.x, point.frames[Math.round(1 / point.dt)])) ** 2, 9, 0.05],
  ["guess: kink-melts", payout(1), 8, 0.05],
  ["heat, width after 9 minutes, step by step", width(point.x, point.frames.at(-1)!), 3, 0.01],
  ["heat, step by step against the exact bell", Math.max(...point.x.map((x, i) => Math.abs(point.frames.at(-1)![i] - exact("point", x, 9)))), 0, 0.001],
  ["heat, step by step against the exact block", Math.max(...block.x.map((x, i) => Math.abs(block.frames[half][i] - exact("block", x, half * block.dt)))), 0, 0.001],
  ["heat, the saw at 0.52 has grown below -1 after a fifth of the time", Math.min(...saw.frames[Math.round(0.2 * (saw.frames.length - 1))]) < -1 ? 1 : 0, 1, 0],
  ["payout when it pays", payout(1) * 2, 16, 0.05],
  ["average payout against the closed form", bachelier(100, 100, 1, 20, 1, "call"), payout(1), 1e-5],
  ["coffee after 10", cup(10), 62.46, 0.005],
  ["coffee after 20", cup(20), 45.8, 0.05],
  ["coffee after 30", cup(30), 35.6, 0.05],
  ["coffee after 60", cup(60), 23.5, 0.05],
  ["factor in 10 minutes", Math.exp(-0.5), 0.607, 0.0005],
  ["milk later", 0.8 * cup(10) + 1, 50.97, 0.005],
  ["milk now", cup(10, 73), 52.15, 0.005],
  ["milk now wins by", cup(10, 73) - (0.8 * cup(10) + 1), 1.2, 0.05],
  ["steps of 45 minutes, first", euler(90, 20, 0.05, 45, 1), -67.5, 1e-9],
  ["steps of 45 minutes, second", euler(90, 20, 0.05, 45, 2), 129, 0.5],
  ["step of 10 minutes", euler(90, 20, 0.05, 10, 1), 55, 1e-9],
  ["bend at the money", 1 / (20 * Math.sqrt(2 * Math.PI)), 0.01995, 5e-6],
  ["value lost per year", (payout(1.0005) - payout(0.9995)) / 0.001, 3.99, 0.005],
  ["value lost per trading day", 200 / (20 * Math.sqrt(2 * Math.PI)) / 252, 0.016, 5e-4],
  ["four days left", payout(4 / 252), 1.01, 0.005],
  ["one day left", payout(1 / 252), 0.5, 0.005],
  ["discounting", 1000 * Math.exp(-0.2), 818.73, 0.005],
  ["one month", payout(1 / 12), 2.3, 0.005],
  ["four months, the wrong way", 4 * payout(1 / 12), 9.21, 0.005],
  ["four months", payout(4 / 12), 4.61, 0.005],
  ["grid, price step 5, weekly", gridValue(5, 52), 7.94, 0.005],
  ["grid, lambda", 200 / 52 / 25, 0.15, 0.005],
  ["grid, price step 2.5, weekly, in millions", gridValue(2.5, 52) / 1e6, -14, 0.05],
  ["grid, lambda with half the step", 200 / 52 / 6.25, 0.62, 0.005],
  ["grid, price step 2.5, four times the steps", gridValue(2.5, 208), 7.97, 0.005],
  ["ripple after a minute backwards", (0.001 * Math.exp(0.5 * (2 * Math.PI) ** 2)) / 1000, 374, 0.5],
  ["drug after 3 hours", 80 * Math.exp(-0.6), 43.9, 0.05],
  ["next dose", Math.log(8) / 0.2, 10.4, 0.05],
  ["three of four days", Math.sqrt(3 / 4), 0.87, 0.005],
  ["two of four days", Math.sqrt(2 / 4), 0.71, 0.005],
];
