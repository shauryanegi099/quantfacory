import type { Fact } from "@/lib/lesson-types";
import { beliefs, exactLeft, kmeans, left, MARKET, oneStorm, ratio, STORM_START, TRENDS, trendDays } from "./maths";

const storm = beliefs(oneStorm(9), MARKET);
const DAYS = 400_000;

/** Ratio of the rule that holds the market if the belief of `by` days ago was a rising mood. */
function rule(y: Float64Array, belief: Float64Array, by: number) {
  return ratio(y.map((v, t) => (t >= by && belief[t - by] < 0.5 ? v : 0)));
}
const quiet = trendDays(DAYS, false, 21);
const moody = trendDays(DAYS, true, 22);
const inQuiet = beliefs(quiet, TRENDS);
const inMoody = beliefs(moody, TRENDS);

/** One evening at the wall: chance of a bad week after the reading. */
const night = (p: number) => 0.8 * p + 0.2 * (1 - p);
const read = (p: number, messy: boolean) => (p * (messy ? 0.8 : 0.2)) / (p * (messy ? 0.8 : 0.2) + (1 - p) * (messy ? 0.2 : 0.8));
const first = read(0.5, false);
const second = read(night(first), true);
const back = (messy: boolean) => {
  const bad = messy ? 0.8 * 0.8 + 0.2 * 0.2 : 0.8 * 0.2 + 0.2 * 0.8;
  const good = 1 - bad;
  return (second * bad) / (second * bad + (1 - second) * good);
};

const wrongNotes = kmeans([2, 3, 4, 9, 11, 16], [2, 3], 5);
const five = [1, 2, 6, 7, 14];
const sumOf = (centres: number[]) => left(five, centres) * five.reduce((s, v) => s + (v - 6) ** 2, 0);

/** Chance of a storm tomorrow, and the typical move that goes with it. */
const tomorrow = (p: number) => 0.95 * p + 0.01 * (1 - p);
const move = (p: number) => Math.sqrt(1 + 8 * tomorrow(p));
/** One day without any move. */
const still = (p: number) => {
  const odds = tomorrow(p) / (1 - tomorrow(p)) / 3;
  return odds / (1 + odds);
};
const ratioOfDensities = Math.exp(4.5 - 0.5) / 3;
const before = storm.before[STORM_START];

/** Problem 5, simulated: the two-sided average itself. */
function twoSided(y: Float64Array, keep: number) {
  const right = new Float64Array(y.length);
  for (let t = y.length - 2; t >= 0; t--) right[t] = keep * (y[t + 1] + right[t + 1]);
  let past = 0;
  const b = y.map((v, t) => {
    past = v + keep * past;
    return past + right[t];
  });
  return ratio(y.map((v, t) => (t && b[t - 1] > 0 ? v : 0)));
}
const rho = 0.9 * Math.sqrt((1 - 0.81) / (1 + 0.81));
const mean = rho / Math.sqrt(2 * Math.PI);

export const facts: Fact[] = [
  ["guess: groups-in-one-hill", 100 * (1 - exactLeft(0, 2)), 64, 0.5],
  ["guess: belief-and-hindsight", 100 * storm.now[STORM_START], 22, 0.5],
  ["guess: moods-in-noise", rule(quiet, inQuiet.later, 1), 3.1, 0.08],
  ["one hill, two centres, exact", exactLeft(0, 2), 1 - 2 / Math.PI, 1e-4],
  ["one hill, four centres", exactLeft(0, 4), 0.12, 0.005],
  ["two hills, two centres", exactLeft(4, 2), 0.19, 0.005],
  ["centres of the halves", Math.sqrt(2 / Math.PI), 0.8, 0.005],
  ["rule on what was known, noise", rule(quiet, inQuiet.before, 0), 0, 0.06],
  ["rule on the smoothed mood, five days old", rule(quiet, inQuiet.later, 5), 1.6, 0.06],
  ["rule on the smoothed mood, 20 days old", rule(quiet, inQuiet.later, 20), 0.14, 0.06],
  ["real moods: smoothed, five days old", rule(moody, inMoody.later, 5), 2.53, 0.08],
  ["real moods: smoothed, 20 days old", rule(moody, inMoody.later, 20), 0.54, 0.08],
  ["real moods: known yesterday", rule(moody, inMoody.before, 0), 1.36, 0.08],
  ["real moods: smoothed, one day old", rule(moody, inMoody.later, 1), 3.85, 0.08],
  ["chance before the big day", 100 * before, 1.5, 0.05],
  ["against one", (1 - before) / before, 65, 1.5],
  ["density ratio of a move of 3", ratioOfDensities, 18, 0.25],
  ["18 to 65", 18 / 83, 0.22, 0.005],
  ["a calm move beyond 3, once in", 1 / 0.0026998, 370, 0.5],
  ["density ratio of no move", 3, 3, 0],
  ["the day before the storm, hindsight above belief", storm.later[STORM_START - 1] > storm.now[STORM_START - 1] ? 1 : 0, 1, 0],
  ["wrong notes, round 1", wrongNotes[1][1], 8.6, 1e-9],
  ["wrong notes, round 2", wrongNotes[2][0] + wrongNotes[2][1], 15, 1e-9],
  ["wrong notes, no change", wrongNotes[3][1], 12, 1e-9],
  ["evening 1", first, 0.2, 1e-9],
  ["evening 2, before", night(first), 0.32, 1e-9],
  ["evening 2", second, 0.65, 0.005],
  ["evening 3", read(night(second), false), 0.27, 0.005],
  ["evening 2, looking back, clean", back(false), 0.47, 0.005],
  ["evening 2, looking back, messy", back(true), 0.8, 0.005],
  ["storm tomorrow", tomorrow(0.22), 0.22, 0.005],
  ["variance tomorrow", 1 + 8 * tomorrow(0.22), 2.7, 0.05],
  ["typical move tomorrow", move(0.22), 1.65, 0.006],
  ["typical move, day before", Math.sqrt(1 + 8 * before), 1.06, 0.005],
  ["typical move in a certain storm", move(1), 2.9, 0.04],
  ["cut of the position", 1 - 1.06 / 1.65, 1 / 3, 0.03],
  ["ratio of eight years, error", 1 / Math.sqrt(8), 0.35, 0.005],
  ["storm average in standard errors", 0.2 / 0.15, 1.3, 0.05],
  ["problem 1: from 1 and 2", kmeans(five, [1, 2], 5)[5][0] + kmeans(five, [1, 2], 5)[5][1], 10.5, 1e-9],
  ["problem 1: first move", kmeans(five, [1, 2], 5)[1][1], 7.25, 1e-9],
  ["problem 1: first sum", sumOf([1.5, 9]), 38.5, 1e-9],
  ["problem 1: second sum", sumOf([4, 14]), 26, 1e-9],
  ["problem 1: second start stays", kmeans(five, [7, 14], 5)[5][0] + kmeans(five, [7, 14], 5)[5][1], 18, 1e-9],
  ["problem 2: day 1", still(0.99), 0.84, 0.005],
  ["problem 2: day 2", still(still(0.99)), 0.57, 0.005],
  ["problem 2: day 3", still(still(still(0.99))), 0.29, 0.005],
  ["problem 5: correlation", rho, 0.292, 0.0005],
  ["problem 5: average", mean, 0.116, 0.0005],
  ["problem 5: ratio", (mean / Math.sqrt(0.5 - mean * mean)) * Math.sqrt(252), 2.6, 0.06],
  ["problem 5: simulated", twoSided(quiet, 0.9), (mean / Math.sqrt(0.5 - mean * mean)) * Math.sqrt(252), 0.06],
  ["quiz: storms on every second day", ratioOfDensities / (1 + ratioOfDensities), 0.95, 0.005],
  ["interview: error of ten years", 1 / Math.sqrt(10), 0.3, 0.02],
];
