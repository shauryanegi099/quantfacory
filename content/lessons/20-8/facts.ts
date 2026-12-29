import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { at, drivingOn, evenly, IMPACT, judge, LOTS, MOVE, meanPath, parkingCost, parkingSchool, practise, RISK, solve } from "./maths";

const drive = drivingOn();
let place = 0;
for (let d = 1; d < drive.length; d++) if (d < drive[d]) place = d;
const best = solve();
const score = judge(best.sell);
const extra = (sell: ArrayLike<number>) => 100 * (judge(sell) / score - 1);
const four = (noise: number) => [10, 11, 12, 13].map((seed) => extra(practise(seed, [3000], noise)[0]));
const many = Array.from({ length: 200 }, (_, j) => extra(practise(1000 + j, [3000], MOVE)[0]));
const mean = many.reduce((s, x) => s + x, 0) / many.length;
const sd = Math.sqrt(many.reduce((s, x) => s + (x - mean) ** 2, 0) / many.length);
const believes = (factor: number) => extra(solve(IMPACT.map((e) => e * factor)).sell);
/** Action value on a quiet first day with all lots. */
const q = (a: number) => IMPACT[1] * a * a + RISK * (LOTS - a) ** 2 + (best.value[at(1, 0, LOTS - a)] + best.value[at(1, 1, LOTS - a)]) / 2;
const hope = parkingSchool(createRng(2), [30], 0, 0)[0];
const fear = parkingSchool(createRng(2), [30, 330], 30, 0);
const cost = (w: Float64Array) => parkingCost((d) => d <= w[d]);
const two = (a: number, eta: number) => eta * a * a + 80 * (4 - a) ** 2 + 300 * (4 - a) ** 2;
const share = (k: number) => (80 + k * 300) / (2 * k * 300 + 80);

export const facts: Fact[] = [
  ["guess: place-before-the-theatre", place, 9, 0],
  ["guess: sixty-years-of-practice", four(MOVE).reduce((s, x) => s + x, 0) / 4, 80, 3],
  ["guess: wrong-teacher", believes(0), 170, 1],
  ["driving on at 9", drive[9], 9.7, 0.05],
  ["driving on at 10 is cheaper than walking", drive[10], 9.6, 0.05],
  ["parking: hope after 30 evenings", cost(hope), 10, 1],
  ["parking: fear after 30 evenings is still far off", cost(fear[0]) > 15 ? 1 : 0, 1, 0],
  ["parking: fear needs hundreds of evenings", cost(fear[1]) > 11 ? 1 : 0, 1, 0],
  ["most of the four are worse than the even plan", four(MOVE).filter((x) => x > extra(evenly)).length, 3, 0],
  ["clean bills: all four within one percent", Math.max(...four(0)), 0.5, 0.5],
  ["clean bills after about 140 sales: worse than even", [10, 11, 12, 13].reduce((s, seed) => s + extra(practise(seed, [137], 0)[0]), 0) / 4 > 45 ? 1 : 0, 1, 0],
  ["200 learners, average extra", mean, 87, 1],
  ["200 learners, error", (1.96 * sd) / Math.sqrt(200), 7, 0.6],
  ["200 learners, worse than even", (100 * many.filter((x) => x > extra(evenly)).length) / 200, 86, 1],
  ["sixty years", (3000 * 5) / 250, 60, 0],
  ["even plan", extra(evenly), 40, 0.5],
  ["everything at once", judge(new Uint8Array(110).fill(10)), 30000, 0.01],
  ["half the impact", believes(0.5), 7, 0.5],
  ["a quarter of the impact", believes(0.25), 25, 0.5],
  ["a tenth of the impact", believes(0.1), 67, 0.7],
  ["twice the impact", believes(2), 5, 0.5],
  ["four times the impact", believes(4), 9, 0.5],
  ["sticky days", extra(solve(IMPACT, RISK, 1).sell), 4, 0.5],
  ["sold on day one, busy", best.sell[at(0, 0, LOTS)], 6, 0],
  ["sold on day one, quiet", best.sell[at(0, 1, LOTS)], 3, 0],
  ["average sold on day one", LOTS - meanPath(best.sell)[1], 4.5, 1e-9],
  ["one lot more on a quiet day", q(4) - q(3), 700, 40],
  ["one lot less on a quiet day", q(2) - q(3), 700, 40],
  ["tries for one action", (140000 / 700) ** 2, 40000, 0],
  ["years", (40000 * 5) / 250, 800, 0],
  ["spread of the own impact", 450 * 9 * Math.sqrt(1 / 12), 1200, 50],
  ["tries with a clean bill", (450 * 9 * Math.sqrt(1 / 12) / 700) ** 2, 3, 0.3],
  ["risk price from lesson 19.9", 2e-7 * 4 * 1e8, 80, 1e-9],
  ["impact from lesson 19.9", 3e-6 * 1e8, 300, 1e-9],
  ["by hand: sell 1", two(1, 300), 3720, 0],
  ["by hand: sell 2", two(2, 300), 2720, 0],
  ["by hand: sell 3", two(3, 300), 3080, 0],
  ["by hand: busy, 3", two(3, 150), 1730, 0],
  ["by hand: busy, 2", two(2, 150), 2120, 0],
  ["by hand: quiet, 2", two(2, 450), 3320, 0],
  ["by hand: quiet, 1", two(1, 450), 3870, 0],
  ["by hand: looking helps, percent", 100 * (1 - 2525 / 2720), 7, 0.3],
  ["note after one try", 0.9 * 3000 + 0.1 * (1900 + 1300), 3020, 1e-9],
  ["problem 2: two days", 380 / 680, 0.56, 0.005],
  ["problem 2: next p", (300 * 380) / 680, 167.6, 0.05],
  ["problem 2: three days", 247.6 / 547.6, 0.45, 0.005],
  ["problem 2: far away", (-80 + Math.sqrt(6400 + 96000)) / 2, 120, 1e-9],
  ["problem 5: half", share(0.5), 0.605, 0.0005],
  ["problem 5: extra at half, percent", (100 * 680 * (share(0.5) - share(1)) ** 2) / 167.6, 0.9, 0.05],
  ["problem 5: extra at zero, percent", (100 * 680 * (1 - share(1)) ** 2) / 167.6, 79, 0.2],
];
