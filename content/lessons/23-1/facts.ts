import type { Fact } from "@/lib/lesson-types";
import { acceptance, cloud, heavyDays, hills, quantiles, tailPoint, walk, worth } from "./maths";

const share = (step: number) => walk(hills, 1, step, 20_000, 5).places.reduce((a, x) => a + (x < 5 ? 1 : 0), 0) / 200;
const after = (days: number) => cloud(heavyDays(days, 4, 5), 6000, 1, [2, 40]);
const five = after(500);
const range = quantiles(five.worst.subarray(500), [0.025, 0.5, 0.975]);
const width = (c: typeof five) => {
  const [a, , b] = quantiles(c.worst.subarray(500), [0.025, 0.5, 0.975]);
  return b - a;
};

export const facts: Fact[] = [
  ["guess: a-walker-who-compares", 100 * Math.min(1, 1 / 2), 50, 0],
  ["time on the left hill, long steps", share(2), 65, 2.5],
  ["short steps are worse", Math.abs(share(0.2) - 65) > 2 * Math.abs(share(2) - 65) ? 1 : 0, 1, 0],
  ["step 0.1: accepted", 100 * acceptance(0.1), 97, 0.5],
  ["step 0.1: worth of 1,000", 1000 * worth(0.1), 2, 0.5],
  ["step 2.4: accepted", 100 * acceptance(2.4), 44, 0.5],
  ["step 2.4: worth of 1,000", 1000 * worth(2.4), 228, 0.6],
  ["step 40: worth of 1,000", 1000 * worth(10 ** 1.6), 20, 0.5],
  ["cloud: worst day, low", range[0], -9.9, 0.05],
  ["cloud: worst day, middle", range[1], -6.9, 0.05],
  ["cloud: worst day, high", range[2], -5.3, 0.05],
  ["1000 days: width against 500 days", width(after(1000)) / width(five), 0.67, 0.05],
  ["true worst day at tail index 4", tailPoint(4), -7.17, 0.005],
  ["problem 1: chance", 100 * (0.06 / 0.15), 40, 1e-9],
  ["problem 2: effective draws", 10_000 / (1 + (2 * 0.9) / (1 - 0.9)), 526, 0.5],
  ["problem 2: error", 3 / Math.sqrt(10_000 / 19), 0.131, 0.0005],
  ["problem 5: worth at correlation 0.95", 100 * ((1 - 0.95 ** 2) / (1 + 0.95 ** 2)), 5.1, 0.05],
];
