import type { Fact } from "@/lib/lesson-types";
import { bayes, daysToBelieve, evidenceIfReal, logOdds } from "./maths";

const people = 10_000;
const ill = 0.01 * people;
const [illPositive, wellPositive] = [0.9 * ill, 0.05 * (people - ill)];
const pass = bayes(0.02, 0.8, 0.05);
const buy = [0.2 + 0.8 * 0.5, 0.8 * 0.5];
const value = (p: number) => p * 101 + (1 - p) * 99;

export const facts: Fact[] = [
  ["guess: rain-and-late-buses", (100 * 0.3 * 0.4) / (0.3 * 0.4 + 0.7 * 0.1), 63, 0.5],
  ["guess: bayes-areas", (100 * illPositive) / (illPositive + wellPositive), 15, 0.5],
  ["guess: belief-each-day", daysToBelieve(0.1, 0.95, 0.55) / 252, 4.1, 0.05],
  ["rainy and late", 200 * 0.3 * 0.4, 24, 1e-9],
  ["late mornings", 200 * (0.3 * 0.4 + 0.7 * 0.1), 38, 1e-9],
  ["false alarms", wellPositive, 495, 1e-9],
  ["positive tests", illPositive + wellPositive, 585, 1e-9],
  ["ill, given positive", 100 * bayes(0.01, 0.9, 0.05), 15.4, 0.05],
  ["positive twice and healthy", 0.05 * wellPositive, 25, 0.3],
  ["ill, given two positives", (100 * 81) / (81 + 0.05 * wellPositive), 76.6, 0.05],
  ["two steps give the same", 100 * bayes(bayes(0.01, 0.9, 0.05), 0.9, 0.05), 76.6, 0.05],
  ["ill, given negative", (100 * 10) / (10 + 0.95 * 9900), 0.1, 0.01],
  ["clinic with odds", (100 * 18) / (18 + 99), 15.4, 0.05],
  ["signal, odds after one pass", (2 / 98) * 16, 0.327, 0.0005],
  ["signal, one pass", 100 * pass, 24.6, 0.05],
  ["signal, two passes", 100 * bayes(pass, 0.8, 0.05), 83.9, 0.05],
  ["signal, odds after two passes", (2 / 98) * 256, 5.22, 0.005],
  ["signal, three passes", 100 * bayes(bayes(pass, 0.8, 0.05), 0.8, 0.05), 99, 0.5],
  ["second step of the animation story", 100 * bayes(0.246, 0.8, 0.05), 84, 0.5],
  ["real ideas that pass", 8 * 0.8, 6.4, 1e-9],
  ["ideas that pass", 8 * 0.8 + 392 * 0.05, 26, 1e-9],
  ["start from 20%", 100 * bayes(0.2, 0.8, 0.05), 80, 1e-9],
  ["log odds per day", evidenceIfReal(0.55), 0.005, 0.00005],
  ["log odds from 10% to 95%", logOdds(0.95) - logOdds(0.1), 5.14, 0.005],
  ["days to believe", daysToBelieve(0.1, 0.95, 0.55), 1027, 1],
  ["years saved by starting at 50%", (daysToBelieve(0.1, 0.95, 0.55) - daysToBelieve(0.5, 0.95, 0.55)) / 252, 1.7, 0.05],
  ["years with an edge of 60%", daysToBelieve(0.1, 0.95, 0.6) / 252, 1, 0.05],
  ["screws from B", 100 * bayes(0.2, 0.05, 0.01), 55.6, 0.05],
  ["bread and coffee if independent", 0.4 * 0.3 * 300, 36, 1e-9],
  ["ask", value(bayes(0.5, buy[0], buy[1])), 100.2, 1e-9],
  ["bid", value(bayes(0.5, buy[1], buy[0])), 99.8, 1e-9],
  ["belief after two buys", 100 * bayes(bayes(0.5, buy[0], buy[1]), buy[0], buy[1]), 69.2, 0.05],
  ["new ask", value(bayes(bayes(0.5, buy[0], buy[1]), buy[0], buy[1])), 100.38, 0.005],
  ["new bid", value(bayes(bayes(0.5, buy[0], buy[1]), buy[1], buy[0])), 100, 1e-9],
  ["switching with the host", 1 / (1 + 0.5), 2 / 3, 1e-9],
  ["quiz: spam", 100 * bayes(0.5, 0.95, 0.02), 97.9, 0.05],
  ["quiz: a pass from 10%", 100 * bayes(0.1, 0.6, 0.05), 57, 0.5],
  ["quiz: 100 days", Math.exp(100 * evidenceIfReal(0.55)), 1.65, 0.005],
];
