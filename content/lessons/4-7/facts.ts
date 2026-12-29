import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";
import { allLost, averageEvening, averageStaked, evening, highFirst, stopAhead } from "./maths";

/** Doubling, played round by round, and not from the formula. */
const rng = createRng(47);
const play = (p: number, m: number) => {
  let gain = 0;
  for (let k = 0; k < m; k++) {
    if (rng.uniform() < p) return gain + 2 ** k;
    gain -= 2 ** k;
  }
  return gain;
};
const short = Array.from({ length: 200_000 }, () => play(0.5, 4));
const stakes = (m: number) => Array.from({ length: m }, (_, k) => 2 ** k).reduce((a, b) => a + b, 0);

const fair = stopAhead(0.5, 0, 400);
const floor = stopAhead(0.5, 19, 5000);
const unfair = stopAhead(0.48, 0, 400);
const walks = Array.from({ length: 20_000 }, () => evening(rng, 0.5, 0, 100));
const behind = walks.map((w) => w[w.length - 1]).filter((x) => x < 1);

/** A price without trend that moves by half a point, until it touches 125 or 90. */
const touches = Array.from({ length: 10_000 }, () => {
  let x = 200;
  while (x > 180 && x < 250) x += rng.uniform() < 0.5 ? 1 : -1;
  return x === 250 ? 1 : 0;
});

const ruin = (r: number, a: number, n: number) => (1 - r ** a) / (1 - r ** n);
const ten = ruin(2 / 3, 3, 10);

/** Looking at the t-value every day from day 20 on, for a year of pure chance. */
const looks = Array.from({ length: 10_000 }, () => {
  let sum = 0;
  let squares = 0;
  for (let day = 1; day <= 250; day++) {
    const gain = rng.normal();
    sum += gain;
    squares += gain * gain;
    const spread = Math.sqrt((squares - (sum * sum) / day) / (day - 1));
    if (day >= 20 && Math.abs(sum) > 1.96 * spread * Math.sqrt(day)) return 1;
  }
  return 0;
});

/** Average waiting time for a pattern of two throws. */
const wait = (second: boolean) =>
  mean(
    Array.from({ length: 100_000 }, () => {
      let last = rng.uniform() < 0.5;
      for (let n = 2; ; n++) {
        const now = rng.uniform() < 0.5;
        if (last && now === second) return n;
        last = now;
      }
    }),
  );
const growth = 0.6 * Math.log(1.2) + 0.4 * Math.log(0.8);
const days = mean(
  Array.from({ length: 20_000 }, () => {
    let wealth = 1;
    let n = 0;
    while (wealth < 20 && n < 5000) {
      wealth *= rng.uniform() < 0.6 ? 1.2 : 0.8;
      n++;
    }
    return n;
  }),
);

export const facts: Fact[] = [
  ["guess: doubling-trap", mean(short), 0, 0.05],
  ["guess: one-more-round", -mean(behind), 11.6, 0.6],
  ["guess: faster-clock", 100 * mean(touches), 28.6, 1.4],
  ["what ten losses cost", stakes(10), 1023, 0],
  ["what thirteen losses cost", stakes(13), 8191, 0],
  ["average evening, two ways", averageEvening(0.49, 10), 1 * (1 - allLost(0.49, 10)) - stakes(10) * allLost(0.49, 10), 1e-12],
  ["average evening at 48%", averageEvening(0.48, 10), -0.48, 0.005],
  ["average evening at 49%", averageEvening(0.49, 10), -0.219, 5e-4],
  ["average evening at 49%, limit 13", averageEvening(0.49, 13), -0.294, 5e-4],
  ["average evening at 49%, limit 5", averageEvening(0.49, 5), -0.104, 5e-4],
  ["average evening at 51%", averageEvening(0.51, 10), 0.183, 5e-4],
  ["average total stake, fair game", averageStaked(0.5, 10), 10, 1e-12],
  ["average per unit staked at 49%", averageEvening(0.49, 10) / averageStaked(0.49, 10), -0.02, 1e-12],
  ["evenings with a gain, percent", 100 * (1 - allLost(0.5, 10)), 99.9, 0.005],
  ["no collapse in 1,000 evenings, limit 13", 100 * (1 - allLost(0.5, 13)) ** 1000, 89, 0.5],
  ["no collapse in 1,000 evenings at 48%", 100 * (1 - allLost(0.48, 10)) ** 1000, 23.5, 0.1],
  ["500 good trades without an edge", 100 * (1 - allLost(0.5, 10)) ** 500, 61, 0.5],
  ["500 good evenings at 49%", 100 * (1 - allLost(0.49, 10)) ** 500, 55, 0.5],
  ["one ahead within 10 rounds", 100 * fair.ahead[10], 75.4, 0.05],
  ["the others, after 10", -fair.rest[10], 3.06, 0.005],
  ["one ahead within 100 rounds", 100 * fair.ahead[100], 92.0, 0.05],
  ["the others, after 100", -fair.rest[100], 11.6, 0.05],
  ["shares in the guess", 0.9204 / 0.0796, 11.6, 0.05],
  ["one ahead within 400 rounds", 100 * fair.ahead[400], 96.0, 0.05],
  ["the others, after 400", -fair.rest[400], 24.1, 0.05],
  ["the average stays at 0", fair.average[400], 0, 1e-9],
  ["with a floor at 19", floor.ahead[5000], 19 / 20, 1e-9],
  ["with a floor, average rounds", floor.rounds[5000], 19, 1e-6],
  ["at 48%, average after 400", unfair.average[400], -1.93, 0.005],
  ["at 48%, rounds played", unfair.rounds[400], 48, 0.5],
  ["at 48%, 0.04 a round", unfair.average[400] / unfair.rounds[400], -0.04, 1e-9],
  ["price of the touch contract", highFirst(), 0.286, 5e-4],
  ["share position", 100 / 35, 2.857, 5e-4],
  ["loan", 90 / 35, 2.571, 5e-4],
  ["contract at 125", (125 - 90) / 35, 1, 1e-12],
  ["ruin at 49%, 50 to 100", ruin(0.51 / 0.49, 50, 100), 0.1192, 5e-5],
  ["finished runs only, share", 0.4 / 0.6, 2 / 3, 1e-12],
  ["problem 2, chance", 100 * ten, 71.6, 0.05],
  ["problem 2, rounds", (10 * ten - 3) / 0.2, 20.8, 0.05],
  ["95% limit from 500 good evenings", 100 * (1 - 0.05 ** (1 / 500)), 0.6, 0.005],
  ["collapse chance of a fair game, percent", 100 * 0.5 ** 10, 0.098, 5e-4],
  ["good evenings needed", Math.log(0.05) / Math.log(1 - 1 / 1024), 3066, 1],
  ["looking every day", 100 * mean(looks), 34, 1.6],
  ["two heads", wait(true), 6, 0.06],
  ["heads, then tails", wait(false), 4, 0.04],
  ["growth of the test", growth, 0.0201, 5e-5],
  ["days to 20, at least", Math.log(20) / growth, 149, 0.5],
  ["days to 20, at most", Math.log(24) / growth, 158, 0.5],
  ["days to 20, played", days, 153, 3],
];
