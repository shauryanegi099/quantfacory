import type { Fact } from "@/lib/lesson-types";
import { againstHolding, PAYMENTS, perpetualYear, poolPays, poolYear, START } from "./maths";

const coins = (own: number, funding = 1e-4) => perpetualYear(0.8, funding, own, 47);
const plain = coins(1);
const calm = poolYear(0.5, 0.04, 1);
const wild = poolYear(1.2, 0.04, 1);
const busy = poolYear(1.2, 0.1, 1);
/** Average of many free months, per year, in % of the pool: loss, fees. */
const usual = (vol: number) => {
  const all = Array.from({ length: 40 }, (_, s) => poolYear(vol, 0.04, s, { back: false, days: 30 }));
  const year = (pick: (y: (typeof all)[0]) => number) => (100 * 365 * all.reduce((a, y) => a + pick(y), 0)) / 40 / 30;
  return [year((y) => y.lost[30]), year((y) => y.fees[30])];
};
const [quiet, loud] = [usual(0.4), usual(1.2)];
const leash = PAYMENTS / (PAYMENTS - 0.05);
const range = 1 - (1600 / 2500) ** 0.25;

export const facts: Fact[] = [
  ["guess: a-future-without-an-end", 0.01 * PAYMENTS, 10.95, 1e-9],
  ["the coin after a year", 100 * (plain.coin[PAYMENTS] / START - 1), 27, 0.5],
  ["paid in the year", 100 * plain.paid[PAYMENTS], 12.8, 0.05],
  ["result", 100 * plain.result[PAYMENTS], 13.8, 0.05],
  ["result with 0.03%", 100 * coins(1, 3e-4).result[PAYMENTS], -11.8, 0.05],
  ["day of the forced close", (coins(0.1).closed ?? 0) / 3, 13, 0.5],
  ["fair perpetual", 2000 * leash, 2000.09, 0.005],
  ["fair payment, % a year", 100 * PAYMENTS * (leash - 1), 5, 0.001],
  ["10 coins", poolPays(10), 18182, 0.5],
  ["10 coins, against 20,000", 100 * (1 - poolPays(10) / 20000), 9.1, 0.05],
  ["price after 10 coins", (200_000 - poolPays(10)) / 110, 1653, 0.5],
  ["10 coins in ten large pools", poolPays(10, 1000, 2_000_000), 19802, 0.5],
  ["25 coins", poolPays(25), 40000, 1e-6],
  ["25 coins, large pool", poolPays(25, 400, 800_000), 47059, 0.5],
  ["25 coins, large pool, per coin", poolPays(25, 400, 800_000) / 25, 1882, 0.5],
  ["calm year: loss", 100 * calm.lost[365], 3.1, 0.05],
  ["calm year: fees", 100 * calm.fees[365], 6.8, 0.05],
  ["wild year: loss", 100 * wild.lost[365], 18.1, 0.05],
  ["wild year: fees", 100 * wild.fees[365], 14.9, 0.05],
  ["wild and busy year: fees win", busy.fees[365] > busy.lost[365] ? 1 : 0, 1, 0],
  ["price doubles", 100 * againstHolding(2), -5.7, 0.05],
  ["price times four", 100 * againstHolding(4), -20, 1e-9],
  ["loss at 80%", 100 * (0.8 ** 2 / 8), 8, 1e-9],
  ["comparison: quiet coin, loss", quiet[0], 2.0, 0.05],
  ["comparison: quiet coin, fees", quiet[1], 6.0, 0.1],
  ["comparison: wild coin, loss", loud[0], 18.0, 0.15],
  ["comparison: wild coin, fees", loud[1], 14.8, 0.15],
  ["problem 1: ten coins cost", -poolPays(-10), 22222, 0.5],
  ["problem 1: price after", (200_000 - poolPays(-10)) / 90, 2469, 0.5],
  ["problem 4: loss at 150%", 100 * (1.5 ** 2 / 8), 28.1, 0.05],
  ["problem 5: factor", 1 / range, 9.47, 0.005],
  ["problem 5: loss a year", 8 / range, 75.8, 0.05],
];
