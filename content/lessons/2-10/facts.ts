import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { fairPrices, LAST, peekGain } from "./maths";

const call = fairPrices("call", 100);
const at = (day: number, price: number) => call[day][(price - 100 + day) / 2];
/** Average of the squared payment, over the final prices. */
let square = 0;
let chance = 0.5 ** LAST;
for (let j = 0; j <= LAST; j++) {
  square += chance * Math.max(2 * j - LAST, 0) ** 2;
  chance *= (LAST - j) / (j + 1);
}
/** Share of paths that end above 100. */
const paid = fairPrices("ticket", 100)[0][0] / 10;
const inside = 0.9 * 0.8 ** 2 + 0.1 * 3 ** 2;

/** Die game: the value with one more roll is the average of the larger of the roll and the value before. */
const roll = (v: number) => [1, 2, 3, 4, 5, 6].reduce((s, x) => s + Math.max(x, v) / 6, 0);

const rng = createRng(3);
/** Average number of tosses until the pattern shows up. */
function wait(second: number, runs: number) {
  let total = 0;
  for (let i = 0; i < runs; i++) {
    let [last, n] = [-1, 0];
    for (;;) {
      const toss = rng.uniform() < 0.5 ? 1 : 0;
      n++;
      if (last === 1 && toss === second) break;
      last = toss;
    }
    total += n;
  }
  return total / runs;
}

export const facts: Fact[] = [
  ["guess: arrival-updates", 12 * (4 + 4), 96, 1e-9],
  ["guess: fair-price-now", call[0][0], 1.76, 0.005],
  ["guess: one-day-too-early", 250 * 1000 * peekGain(5), 89_200, 50],
  ["hopeful start", 12 * (4 + 2.5), 78, 1e-9],
  ["twenty days in the signal", 250 * 1000 * peekGain(20), 45_000, 500],
  ["trip: city", 0.6 * 20 + 0.4 * 40, 28, 1e-9],
  ["trip: bridge", 0.8 * 10 + 0.2 * 35, 15, 1e-9],
  ["trip: motorway", 0.6 * 30 + 0.4 * 45, 36, 1e-9],
  ["trip: total", 28 + 15 + 36, 79, 1e-9],
  ["after a clear city", 20 + 15 + 30, 65, 1e-9],
  ["after a jam", 40 + 15 + 45, 100, 1e-9],
  ["average of the updates", 0.6 * 65 + 0.4 * 100, 79, 1e-9],
  ["after the bridge", 0.8 * 60 + 0.2 * 85, 65, 1e-9],
  ["variance known after the city", 0.6 * 0.4 * 35 ** 2, 294, 1e-9],
  ["variance still open", 0.8 * 0.2 * 25 ** 2, 100, 1e-9],
  ["standard deviation at the start", Math.sqrt(394), 19.8, 0.05],
  ["share known after the city", (100 * 294) / 394, 75, 0.5],
  ["claim on day 12 at 102", at(12, 102), 2.37, 0.003],
  ["claim on day 13 at 103", at(13, 103), 3.14, 0.005],
  ["claim on day 13 at 101", at(13, 101), 1.59, 0.005],
  ["average of the two", (at(13, 103) + at(13, 101)) / 2, 2.37, 0.003],
  ["given away on 100,000 claims", 100_000 * (at(12, 102) - 2.1), 27_000, 400],
  ["share of paths that pay nothing", 1 - paid > 0.5 ? 1 : 0, 1, 0],
  ["average payment of the others", call[0][0] / paid, 4, 0.3],
  ["variance of the payment", square - call[0][0] ** 2, 6.9, 0.01],
  ["calm and wild: variance", inside, 1.476, 1e-9],
  ["calm and wild: volatility", Math.sqrt(inside), 1.21, 0.006],
  ["average of the volatilities", 0.9 * 0.8 + 0.1 * 3, 1.02, 1e-9],
  ["share of variance from wild days", (100 * 0.9) / inside, 61, 0.1],
  ["exercise: between", 0.9 * 0.1 * 1, 0.09, 1e-9],
  ["exercise: volatility", Math.sqrt(inside + 0.09), 1.251, 0.0005],
  ["die and coins: mean", 3.5 / 2, 1.75, 1e-9],
  ["die and coins: variance", 3.5 / 4 + 35 / 12 / 4, 1.604, 0.0005],
  ["orders: variance inside", 50 * 150 ** 2, 1_125_000, 1e-6],
  ["orders: variance between", 200 ** 2 * 10 ** 2, 4_000_000, 1e-6],
  ["orders: standard deviation", Math.sqrt(5_125_000), 2264, 0.5],
  ["orders: share from the number", (100 * 4000) / 5125, 78, 0.1],
  ["die game, two rolls", roll(3.5), 4.25, 1e-9],
  ["die game, three rolls", roll(4.25), 4.67, 0.005],
  ["two heads in a row", wait(1, 200_000), 6, 0.05],
  ["head then tail", wait(0, 200_000), 4, 0.03],
];
