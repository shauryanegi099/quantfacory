import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { absent, CUT, poolLoss, sliceLoss } from "./maths";

const z999 = 3.090232306167813;
const badYear = (rho: number) => 100 * normCdf((CUT + Math.sqrt(rho) * z999) / Math.sqrt(1 - rho));
/** chance that two loans both fail: the average of p(M) squared */
const both = (rho: number) => {
  let sum = 0;
  let total = 0;
  for (let m = -8; m <= 8; m += 0.01) {
    const w = Math.exp((-m * m) / 2);
    total += w;
    sum += w * poolLoss(rho, m) ** 2;
  }
  return sum / total;
};
/** average of f(failed loans) for a pool of 100 loans */
const hundred = (rho: number, f: (k: number) => number) => {
  let sum = 0;
  let total = 0;
  for (let m = -8; m <= 8; m += 0.01) {
    const w = Math.exp((-m * m) / 2);
    const q = poolLoss(rho, m);
    total += w;
    let chance = (1 - q) ** 100;
    for (let k = 0; k <= 100; k++) {
      sum += w * chance * f(k);
      chance *= ((100 - k) * q) / ((k + 1) * (1 - q));
    }
  }
  return sum / total;
};
const spare = both(0.2) - 0.0025;
const inFlu = (absent(true, (k) => +(k > 15)) / 0.2) * 100;

export const facts: Fact[] = [
  ["guess: wave-of-absence", 100 * absent(true, (k) => +(k > 15)), 12.9, 0.05],
  ["average with waves", 0.8 * 2 + 0.2 * 17, 5, 1e-9],
  ["closed when independent, one week in", 1 / absent(false, (k) => +(k > 15)), 27_000, 50],
  ["closed in a flu week", inFlu, 65, 0.5],
  ["colleagues with waves", absent(true, (k) => Math.min(k, 5)), 2.6, 0.05],
  ["colleagues without waves", absent(false, (k) => Math.min(k, 5)), 4.1, 0.05],
  ["by hand: first five", 0.8 * 2 + 0.2 * 5, 2.6, 1e-9],
  ["by hand: next ten", 0.2 * 10, 2, 1e-9],
  ["by hand: above 15", 0.2 * 2, 0.4, 1e-9],
  ["pool in a middling year", 100 * poolLoss(0.2, 0), 3.3, 0.05],
  ["pool in a bad year", 100 * poolLoss(0.2, -2), 20.1, 0.05],
  ["pool in a good year", 100 * poolLoss(0.2, 1), 1.0, 0.05],
  ["one year in 1,000, rho 0.2", badYear(0.2), 38.4, 0.05],
  ["one year in 1,000, rho 0.1", badYear(0.1), 24.1, 0.05],
  ["the rules' correlation at 5%", 0.12 + 0.12 * Math.exp(-50 * 0.05), 0.13, 0.0005],
  ["one year in 1,000, the rules' correlation", badYear(0.12 + 0.12 * Math.exp(-50 * 0.05)), 28.4, 0.05],
  ["safe slice, 100 loans, 0.1: how often hit", 100 * hundred(0.1, (k) => +(k > 20)), 0.6, 0.005],
  ["safe slice, 100 loans, 0.1: average loss", 100 * hundred(0.1, (k) => Math.max(k - 20, 0) / 80), 0.03, 0.001],
  ["low, 0.1", 100 * sliceLoss(0.1, 0, 0.05), 73.8, 0.05],
  ["low, 0.3", 100 * sliceLoss(0.3, 0, 0.05), 54.1, 0.05],
  ["low, 0.5", 100 * sliceLoss(0.5, 0, 0.05), 39.8, 0.06],
  ["middle, 0.1", 100 * sliceLoss(0.1, 0.05, 0.1), 20.6, 0.05],
  ["middle, 0.2", 100 * sliceLoss(0.2, 0.05, 0.1), 22.2, 0.05],
  ["middle, 0.5", 100 * sliceLoss(0.5, 0.05, 0.1), 19.1, 0.05],
  ["safe, 0.1", 100 * sliceLoss(0.1, 0.2, 1), 0.014, 0.0005],
  ["safe, 0.3", 100 * sliceLoss(0.3, 0.2, 1), 0.47, 0.005],
  ["safe, 0.5", 100 * sliceLoss(0.5, 0.2, 1), 1.29, 0.005],
  ["safe, t link, near 0", 100 * sliceLoss(0.01, 0.2, 1, "t"), 0.3, 0.02],
  ["safe, t link, 0.1", 100 * sliceLoss(0.1, 0.2, 1, "t"), 0.58, 0.005],
  ["safe, t link, 0.3", 100 * sliceLoss(0.3, 0.2, 1, "t"), 1.25, 0.005],
  ["both fail, 0.2", 100 * both(0.2), 0.52, 0.005],
  ["correlation of the defaults", spare / 0.0475, 0.058, 0.0005],
  ["spread of the loss, infinite pool", 100 * Math.sqrt(spare), 5.2, 0.05],
  ["spread of the loss, 100 loans", 100 * Math.sqrt(0.0475 / 100 + 0.99 * spare), 5.7, 0.05],
  ["spread of the loss, 100 independent loans", 100 * Math.sqrt(0.0475 / 100), 2.2, 0.05],
  ["exercise: low slice", (0.9 * 2 + 0.1 * 5) / 5, 0.46, 1e-9],
  ["exercise: average of the pool", 0.9 * 2 + 0.1 * 32, 5, 1e-9],
  ["exercise: top slice", (0.1 * 12) / 80, 0.015, 1e-9],
];
