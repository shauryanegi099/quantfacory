import type { Fact } from "@/lib/lesson-types";
import { cost, costWithFunds, EVEN, EVENLY, N, play, withFunds } from "./maths";

const game = play(1, 14);
const speed = (k: number) => Float64Array.from({ length: N }, (_, i) => (k * Math.exp((-k * (i + 0.5)) / N)) / (1 - Math.exp(-k)));
const race = speed(5);
const race3 = speed(3);
const none = new Float64Array(N);
const quarter = withFunds(Infinity, 1);

export const facts: Fact[] = [
  ["guess: everybody-sells-first", costWithFunds(Infinity, 1), 0.75, 0.005],
  ["all sell evenly", cost(EVENLY, EVENLY, 1), 0.6, 1e-9],
  ["the first one to leave", game[0].bestPays, 0.39, 0.003],
  ["it goes below zero", Math.min(...game[0].best) < -0.2 ? 1 : 0, 1, 0],
  ["after ten rounds the plans agree", game[10].pays - game[10].bestPays, 0, 0.001],
  ["fall 0.2: race", costWithFunds(Infinity, 0.2), 0.208, 0.001],
  ["fall 0.2: evenly", EVEN + 0.1, 0.2, 1e-9],
  ["two funds", costWithFunds(2, 1), 0.647, 0.0005],
  ["ten funds", costWithFunds(10, 1), 0.73, 0.001],
  ["sold in the first hour", 1 - quarter[Math.round(N / 6.5)], 0.54, 0.01],
  ["selling evenly in a race", cost(EVENLY, race, 1), 0.91, 0.005],
  ["price of anarchy", costWithFunds(Infinity, 1) / 0.6, 1.26, 0.005],
  ["fall 0.6: evenly in a race", cost(EVENLY, race3, 0.6) - cost(race3, race3, 0.6), 0.066, 0.001],
  ["fall 0.6: racing without a crowd", cost(race3, none, 0.6) - cost(EVENLY, none, 0.6), 0.066, 0.001],
  ["problem 1: best plan", (15 * 15 + 25 * 30) / 40, 24.4, 0.03],
  ["bridge: 45 drivers", (45 * 45 + 15 * 60) / 60, 48.75, 1e-9],
  ["problem 5: cheap trading", costWithFunds(Infinity, 1, 0.001), 0.75, 1e-6],
];
