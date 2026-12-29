import type { Fact } from "@/lib/lesson-types";
import { binomialPmf } from "@/lib/quant/binomial";
import { greeks } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";
import { averageMoney, firstDay, mostOptions, premium, quarters, sharesFor, worth, YEARS, type Day } from "./maths";

const plan: Day = { every: 1, real: 0.19, jump: 0, wrongClock: false };
/** Average, spread and share of losses at the end of 10,000 quarters. */
function ends(day: Day, runs = 10_000) {
  const { money, width } = quarters(createRng(7), runs, day);
  const last = Float64Array.from({ length: runs }, (_, i) => money[i * width + width - 1]).sort();
  const mean = last.reduce((a, b) => a + b, 0) / runs;
  const spread = Math.sqrt(last.reduce((a, b) => a + (b - mean) ** 2, 0) / runs);
  return { mean, spread, low: last[Math.floor(0.05 * runs)], lost: (100 * last.findIndex((v) => v >= 0)) / runs };
}
const daily = ends(plan);
const never = ends({ ...plan, every: 0 });
const jumpy = ends({ ...plan, jump: 0.1 });
const gamma = greeks({ S: 100, K: 100, T: YEARS, r: 0, sigma: 0.22 }).gamma;
const jumped = (worth(110, 0.19, YEARS) + worth(90, 0.19, YEARS)) / 2;
const atLeast = (k: number, p: number) => 100 * (1 - binomialPmf(100, p).slice(0, k).reduce((a, b) => a + b, 0));
const right = binomialPmf(100, 0.01);
/** A move on the last day of trading, options hedged the evening before. */
const lastDay = (move: number) => sharesFor(100, 0.22, 1 / 252) * 100 * move - (Math.max(100 * move, 0) - worth(100, 0.22, 1 / 252));
/** Averages of many records like the one in the cell: 40 quarters, one in ten of them wild. */
const dice = createRng(9);
const averages = Float64Array.from({ length: 20_000 }, () => {
  let sum = 0;
  for (let i = 0; i < 40; i++) sum += dice.uniform() < 0.1 ? -10 + 4 * dice.normal() : 4.5 + 3.5 * dice.normal();
  return sum / 40;
}).sort();

export const facts: Fact[] = [
  ["guess: wind-at-the-cable-car", 18 * 3.6, 65, 0.5],
  ["guess: one-trade-four-people", daily.lost, 7, 0.8],
  ["guess: how-many-may-we-sell", mostOptions(10_000, 0.1), 5700, 10],
  ["wind in km/h", 18 * 3.6, 64.8, 1e-9],
  ["price at 22%", premium(), 4.386, 0.0005],
  ["price at 19%", worth(100, 0.19, YEARS), 3.789, 0.0005],
  ["price with the wrong clock", premium(true), 3.645, 0.0005],
  ["average money", averageMoney(plan), 5976, 0.5],
  ["the line for the head", 10_000 * 0.4 * 100 * 0.5 * 0.03, 6000, 1e-6],
  ["error of the line in percent", 100 * (6000 / averageMoney(plan) - 1), 0.4, 0.05],
  ["shares tonight", 10_000 * sharesFor(100, 0.22, YEARS), 5219, 0.5],
  ["head price", 0.4 * 100 * 0.22 * 0.5, 4.4, 1e-9],
  ["spread with a daily hedge", daily.spread, 4600, 120],
  ["spread without a hedge", never.spread, 59_000, 1500],
  ["worst twentieth without a hedge", never.low, -120_000, 4000],
  ["average with 25%", averageMoney({ ...plan, real: 0.25 }), -5974, 0.5],
  ["average with the wrong clock", averageMoney({ ...plan, wrongClock: true }), -1435, 0.5],
  ["cost of the wrong clock", 10_000 * (premium() - premium(true)), 7411, 0.5],
  ["average with a jump", averageMoney({ ...plan, jump: 0.1 }), -13_295, 0.5],
  ["the same, simulated", jumpy.mean, -13_295, 400],
  ["cost of the jump", averageMoney(plan) - averageMoney({ ...plan, jump: 0.1 }), 19_000, 500],
  ["cost of 6 points", averageMoney(plan) - averageMoney({ ...plan, real: 0.25 }), 12_000, 60],
  ["gamma", gamma, 0.036, 0.0005],
  ["half gamma times 100", 0.5 * gamma * 100, 1.81, 0.005],
  ["a fall of 10%", -firstDay(-0.1), 1.753, 0.0005],
  ["a rise of 10%", -firstDay(0.1), 1.6, 0.0005],
  ["a fall of 5%", -firstDay(-0.05), 0.426, 0.0005],
  ["a rise of 5%", -firstDay(0.05), 0.402, 0.0005],
  ["10,000 calls, a fall of 10% on the last day", -10_000 * lastDay(-0.1), 45_000, 500],
  ["the true average of the record", 0.9 * 4.5 - 0.1 * 10, 3.05, 1e-9],
  ["other seeds, low end", averages[500], 1.2, 0.06],
  ["other seeds, high end", averages[19_500], 4.7, 0.06],
  ["a quiet day", firstDay(0), 0.032, 0.003],
  ["loss against profit", 17_530 / 5976, 3, 0.1],
  ["options for 5%", mostOptions(10_000, 0.05), 23_400, 100],
  ["options for 10% and 30%", mostOptions(10_000, 0.1, 0.3), 3500, 50],
  ["5,700 options at 30%", -5700 * Math.min(firstDay(-0.1, 0.3), firstDay(0.1, 0.3)), 16_300, 50],
  ["3.65 against 4.39", 100 * (1 - premium(true) / premium()), 17, 0.2],
  ["0.83 squared", 252 / 365, 0.69, 0.005],
  ["fingerprint: the other screen", worth(100, 0.22, 91 / 252), 5.27, 0.005],
  ["fingerprint: factor", 5.27 / 4.39, 1.2, 0.005],
  ["fingerprint: years", 91 / 252, 0.361, 0.0005],
  ["quarters for 3 points", ((1.96 * 6) / 3) ** 2, 15.4, 0.05],
  ["quarters for 1 point", (1.96 * 6) ** 2, 138.3, 0.05],
  ["root of 5", Math.sqrt(5), 2.2, 0.05],
  ["weekly against daily, in the cell", 8966 / 4595, 1.95, 0.005],
  ["no day beyond", right[0], 0.366, 0.0005],
  ["one day beyond", right[1], 0.37, 0.0005],
  ["two days beyond", right[2], 0.185, 0.0005],
  ["three or more, right model", atLeast(3, 0.01), 7.9, 0.05],
  ["three or more, bad model", atLeast(3, 0.03), 58, 0.05],
  ["call at 110", worth(110, 0.19, YEARS), 10.82, 0.005],
  ["call at 90", worth(90, 0.19, YEARS), 0.61, 0.005],
  ["average with a jump, per option", jumped, 5.72, 0.005],
  ["a quarter with a jump", premium() - jumped, -1.33, 0.005],
  ["break-even share of quarters", 100 * ((premium() - worth(100, 0.19, YEARS)) / (jumped - worth(100, 0.19, YEARS))), 31, 0.05],
];
