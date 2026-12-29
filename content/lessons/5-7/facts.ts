import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";
import { boilsWithin, covered, events, gains, HEAT, informedLoss, LOAN, outWithin, type Rule } from "./maths";

const rng = createRng(57);
/** Candles that are still burning after 12 minutes: which share is out one minute later? */
const lives = Array.from({ length: 300_000 }, () => -Math.log(1 - rng.uniform()) / 0.1);
const late = lives.filter((x) => x > 12);
const soon = mean(late.map((x) => (x <= 13 ? 1 : 0)));

/** The water, simulated in small steps from 90 degrees: does it boil within a minute? */
const boils = mean(
  Array.from({ length: 4000 }, () => {
    let x = 90;
    for (let i = 0; i < 1000; i++) {
      x += HEAT.speed / 1000 + (HEAT.noise * rng.normal()) / Math.sqrt(1000);
      if (x >= 100) return 1;
    }
    return 0;
  }),
);

const evening = [4, 6.5, 15];
const at20 = (rule: Rule) => gains(rule, evening, [0, 20], 0.1)[1];
const hours = Array.from({ length: 20_000 }, () => events(rng, 0.1, 60));
const hour = (rule: Rule) => mean(hours.map((g) => gains(rule, g, [0, 60], 0.1)[1]));

const { rate, pays, price, years } = LOAN;
const fails = 1 - Math.exp(-rate * years);
/** Average time during which the price is paid. */
const held = (1 - Math.exp(-rate * years)) / rate;

export const facts: Fact[] = [
  ["guess: kettle-and-candle", 100 * soon, 9.5, 0.5],
  ["out within a minute, exactly", 100 * outWithin(0.1), 9.5, 0.05],
  ["three times the gusts", 100 * outWithin(0.3), 26, 0.1],
  ["water at 90 degrees, simulated", boils, boilsWithin(10), 0.04],
  ["water at 98 degrees", 100 * boilsWithin(2), 99, 0.5],
  ["the evening, always covered", at20("always"), 1, 1e-9],
  ["the evening, after each gust", at20("after"), -0.25, 1e-9],
  ["minutes covered after each gust", covered("after", evening, 20).reduce((a, [x, y]) => a + y - x, 0), 12.5, 1e-9],
  ["the evening, at the instants", at20("instant"), 3, 1e-9],
  ["an hour, always covered", hour("always"), 0, 0.08],
  ["an hour, after each gust", hour("after"), 0, 0.06],
  ["an hour, at the instants", hour("instant"), 6, 0.08],
  ["fair price", rate * pays, 1.8, 1e-12],
  ["loan fails within five years", 100 * fails, 13.9, 0.05],
  ["average payment", pays * fails, 8.36, 0.005],
  ["average price paid", price * held, 8.36, 0.005],
  ["average time paid", held, 4.64, 0.005],
  ["average square", pays ** 2 * fails, 501.5, 0.05],
  ["informed buyer, no wait, three months", informedLoss(0, 0.25), 59.5, 0.06],
  ["informed buyer, wait three months, warning three months", informedLoss(0.25, 0.25), 21.6, 0.05],
  ["informed buyer, wait three months, warning one month", informedLoss(0.25, 1 / 12), 2.8, 0.05],
  ["informed buyer, wait one month, warning one month", informedLoss(1 / 12, 1 / 12), 21.9, 0.05],
  ["shares for a loss limit of 10,000", Math.floor(10_000 / (100 - 70)), 333, 0],
  ["loss of 1,000 shares sold at 70", 1000 * (100 - 70), 30_000, 0],
  ["squared count at time t", mean(hours.map((g) => (g.length - 6) ** 2)), 6, 0.3],
];
