import type { Fact } from "@/lib/lesson-types";
import { bond, breakEven, carry, DATES, exposures, fairRate, gains, interest, STEP, stuck, swapValue } from "./maths";

const sums = (rate: number, spread = 0.01) => {
  const { get, owe } = exposures(rate);
  return [carry(get, spread)[DATES], carry(owe, spread)[DATES]];
};
const [cost2, saved2] = sums(0.02);
const [costFair, savedFair] = sums(fairRate());
const [cost4, saved4] = sums(0.04);
/** The CVA of lesson 17.5 at the fixed rate of 2%. */
const cva = (rate: number, hazard = 0.02) => {
  const { get } = exposures(rate);
  let sum = 0;
  for (let k = 1; k <= DATES; k++) sum += 0.6 * (Math.exp(-hazard * (k - 1) * STEP) - Math.exp(-hazard * k * STEP)) * get[k];
  return sum;
};
const dva4 = (() => {
  const { owe } = exposures(0.04);
  let sum = 0;
  for (let k = 1; k <= DATES; k++) sum += 0.6 * (Math.exp(-0.0125 * (k - 1) * STEP) - Math.exp(-0.0125 * k * STEP)) * owe[k];
  return sum;
})();
let annuity = 0;
for (let k = 1; k <= DATES; k++) annuity += STEP * bond(0.03, k * STEP);
const claim = 100 * bond(0.03, 5);
const at985 = gains(98.5, 0.025);
const fair = 1.03 / (1 - 0.04 * 0.5);

export const facts: Fact[] = [
  ["guess: paid-three-months-later", stuck(12), 30000, 0],
  ["guess: one-price-two-answers", breakEven(0.025), 98.5, 1e-9],
  ["guess: money-for-a-swap", cost2 - saved2, 0.37, 0.005],
  ["naive guess", swapValue(0.03, 0, 0.02) * 0.01 * 10, 0.81, 0.005],
  ["caterer at 8%, first year", interest(12, 0.08), 2200, 1e-6],
  ["caterer, more than the safe rate", interest(12, 0.08) - interest(12, 0.03), 1375, 1e-6],
  ["caterer at 12%", interest(12, 0.12), 3300, 1e-6],
  ["fair rate of the bank", 100 * at985.rate, 3.55, 0.005],
  ["what lenders want for 100", 100 * (1 + at985.rate), 103.55, 0.005],
  ["owners at 98.50", at985.owners, 0, 1e-9],
  ["creditors at 98.50", at985.creditors, 1.5, 1e-9],
  ["together at 100", gains(100, 0.025).together, 0, 1e-9],
  ["a bank that fails with 5%: rate", 100 * gains(100, 0.05).rate, 5.15, 0.005],
  ["a bank that fails with 5%: price", breakEven(0.05), 97, 1e-9],
  ["fair fixed rate", 100 * fairRate(), 2.943, 0.0005],
  ["swap at 2%", swapValue(0.03, 0, 0.02), 8.1, 0.005],
  ["fair swap: cost", costFair, 0.165, 0.002],
  ["fair swap: benefit", savedFair, 0.179, 0.003],
  ["both about 0.17", (costFair + savedFair) / 2, 0.17, 0.005],
  ["swap at 2%: CVA", cva(0.02), 0.458, 0.004],
  ["fair swap: CVA of lesson 17.5", cva(fairRate()), 0.183, 0.002],
  ["swap at 4%: funding sum", saved4 - cost4, 0.447, 0.004],
  ["swap at 4%: benefit", saved4, 0.49, 0.004],
  ["swap at 4%: DVA", dva4, 0.336, 0.004],
  ["one basis point a year", annuity * 0.01, 0.086, 0.0005],
  ["two banks: what the client keeps", claim * (Math.exp(-0.02) - Math.exp(-0.075)), 4.52, 0.005],
  ["problem 1: variation margin", 0.008 * 12 * 3, 0.288, 1e-12],
  ["problem 1: initial margin", 0.008 * 5 * 3, 0.12, 1e-12],
  ["problem 2: rate", 100 * (fair - 1), 5.1, 0.005],
  ["problem 2: owners", 103 / fair, 98, 1e-9],
  ["problem 2: creditors", (0.04 * 51.5) / 1.03, 2, 1e-9],
];
