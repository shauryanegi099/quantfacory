import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { finalTable, leaves, MATCHES, overlapAlarm, ratioOfYear, sameDayGain, stillHere, wrongDays } from "./maths";

const share = finalTable(20, 2).share;
const m = sameDayGain(0.6);

export const facts: Fact[] = [
  ["guess: league-of-equals", 100 * 0.5, 50, 0],
  ["guess: wrong-date-stamp", 252 * m, 121, 0.5],
  ["guess: who-is-still-here", stillHere(50, 0.3, 5), 135, 0.5],
  ["final table wins, in %", 100 * share, 59, 0.05],
  ["matches in a season", MATCHES, 380, 0],
  ["gain per bet at 20", share * 20 - 10, 1.8, 0.005],
  ["gain per bet at 19", share * 19 - 10, 1.21, 0.005],
  ["season at 19, final table", MATCHES * (share * 19 - 10), 460, 0.5],
  ["season at 19, coin", MATCHES * (0.5 * 19 - 10), -190, 1e-9],
  ["break even, in %", 1000 / 19, 52.6, 0.05],
  ["wrong date, gain of a day in %", m, 0.479, 0.0005],
  ["wrong date, spread in %", Math.sqrt(1 - m * m), 0.88, 0.005],
  ["wrong date, yearly ratio", ratioOfYear(m), 8.7, 0.05],
  ["wrong date, costs of a year in %", 252 * 0.05, 13, 0.5],
  ["wrong date, after costs in %", 252 * (m - 0.05), 108, 0.1],
  ["false alarms with overlap, in %", 100 * overlapAlarm(20), 66, 0.2],
  ["square root of 20", Math.sqrt(20), 4.5, 0.05],
  ["four naive errors are", 4 / Math.sqrt(20), 0.9, 0.01],
  ["have left after five years, in %", 100 * leaves(50, 0.3, 5), 41, 0.5],
  ["wilder shares: have left, in %", 100 * leaves(50, 0.5, 5), 71, 0.5],
  ["wilder shares: average in the file", stillHere(50, 0.5, 5), 225, 0.5],
  ["leave at 80: have left, in %", 100 * leaves(80, 0.3, 5), 82, 0.5],
  ["leave at 80: average in the file", stillHere(80, 0.3, 5), 189, 0.5],
  ["three teams: never wrong", finalTable(3, 1).won + finalTable(3, 1).level, 1, 1e-12],
  ["three teams: level", finalTable(3, 1).level, 2 / 8, 1e-12],
  ["bill: before costs, in %", 252 * 0.03, 7.56, 1e-9],
  ["bill: costs, in %", 120 * 0.04, 4.8, 1e-9],
  ["bill: left, in %", 252 * 0.03 - 121 * 0.04, 2.7, 0.03],
  ["bill: turns until nothing is left", 7.56 / 0.08, 94.5, 1e-9],
  ["missing companies, in %", 0.95 * 9 - 0.05 * 50, 6.05, 1e-9],
  ["wrong dates for a ratio of 1, in %", 100 * wrongDays(1, 0.6), 13, 0.2],
  ["ratio at 10% wrong dates", ratioOfYear(0.1 * m), 0.76, 0.005],
  ["one over the root of 252", 1 / Math.sqrt(252), 0.063, 0.0001],
  ["false alarms check", 2 * (1 - normCdf(1.96 / Math.sqrt(20))), 0.66, 0.002],
];
