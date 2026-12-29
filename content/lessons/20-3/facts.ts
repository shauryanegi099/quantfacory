import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { addUp, ask, boosted, EIGHT, floorOf, gain, grow, varianceOf } from "./maths";

const cars = EIGHT.map((d) => d.cars);
const squares = (v: number[]) => {
  const m = v.reduce((s, x) => s + x, 0) / v.length;
  return v.reduce((s, x) => s + (x - m) ** 2, 0);
};
const carsWhere = (f: (d: (typeof EIGHT)[number]) => boolean) => EIGHT.filter(f).map((d) => d.cars);
const sums = addUp(EIGHT);
const added = EIGHT.map((d) => sums[0] + sums[1] * Number(d.temp > 22) + sums[2] * d.weekend);
const tree = grow(EIGHT, 2);

/** Boosting on noise and on weak signals, averaged over many samples. */
const many = (share: number, real: number, runs: number, rounds: number) => {
  const rng = createRng(12);
  const own = new Float64Array(rounds + 1);
  const fresh = new Float64Array(rounds + 1);
  for (let k = 0; k < runs; k++) {
    const r = boosted(rng, 2520, 20, share, real, 0.1, rounds);
    r.own.forEach((v, i) => (own[i] += v / runs));
    r.fresh.forEach((v, i) => (fresh[i] += v / runs));
  }
  return { own, fresh };
};
const noise = many(0, 0, 30, 100);
const weak = many(0.005, 3, 200, 60);

/** The luckiest first cut on pure noise with useless continuous columns: share of the variance it seems to explain. */
function luckiest(days: number, columns: number, runs: number) {
  const rng = createRng(21);
  let total = 0;
  for (let k = 0; k < runs; k++) {
    const y = Array.from({ length: days }, () => rng.normal());
    const mean = y.reduce((s, v) => s + v, 0) / days;
    const all = y.reduce((s, v) => s + (v - mean) ** 2, 0);
    let best = 0;
    for (let j = 0; j < columns; j++) {
      // A useless column puts the days into a random order.
      for (let i = days - 1; i > 0; i--) {
        const o = Math.floor(rng.uniform() * (i + 1));
        [y[i], y[o]] = [y[o], y[i]];
      }
      let low = 0;
      for (let i = 1; i < days; i++) {
        low += y[i - 1] - mean;
        best = Math.max(best, (low * low * days) / (i * (days - i)));
      }
    }
    total += best / all / runs;
  }
  return total;
}

/** How often the first question goes to one of ten useless columns, though a flag truly explains 1%. */
function misled(days: number, runs: number) {
  const rng = createRng(8);
  const step = 2 * Math.sqrt(0.01 / 0.99);
  let wrong = 0;
  for (let k = 0; k < runs; k++) {
    const flag = Array.from({ length: days }, () => Number(rng.uniform() < 0.5));
    const y = flag.map((f) => step * f + rng.normal());
    const mean = y.reduce((s, v) => s + v, 0) / days;
    const cut = (column: number[], levels: number) => {
      const [n, s] = [new Float64Array(levels), new Float64Array(levels)];
      column.forEach((l, i) => ((n[l] += 1), (s[l] += y[i] - mean)));
      let [c, low, best] = [0, 0, 0];
      for (let l = 0; l < levels - 1; l++) {
        c += n[l];
        low += s[l];
        best = Math.max(best, (low * low * days) / (c * (days - c)));
      }
      return best;
    };
    const honest = cut(flag, 2);
    let lucky = 0;
    for (let j = 0; j < 10; j++) lucky = Math.max(lucky, cut(Array.from({ length: days }, () => Math.floor(16 * rng.uniform())), 16));
    wrong += Number(lucky > honest) / runs;
  }
  return wrong;
}

const q = 1 - Math.exp(-1);
const spread = (sd: number, rho: number, trees: number) => sd * Math.sqrt(rho + (1 - rho) / trees);

export const facts: Fact[] = [
  ["guess: car-park-questions", sums[0], -10, 1e-9],
  ["guess: crowd-of-trees", 100 * floorOf(0.63), 46, 0.05],
  ["guess: boosting-rounds", 100 * noise.own[100], 2, 0.06],
  ["average number of cars", cars.reduce((s, v) => s + v, 0) / 8, 70, 1e-9],
  ["all there is to explain", squares(cars), 34400, 1e-6],
  ["the first question brings", tree.cut!.brings, 20000, 1e-6],
  ["and cuts at 22 degrees", tree.cut!.at, 22, 1e-9],
  ["the weekend first would bring", gain(carsWhere((d) => d.weekend === 0), carsWhere((d) => d.weekend === 1)), 7200, 1e-6],
  ["the second question brings", tree.high!.cut!.brings, 14400, 1e-6],
  ["two questions leave nothing", EIGHT.reduce((s, d) => s + (d.cars - ask(tree, d.temp, d.weekend)) ** 2, 0), 0, 1e-9],
  ["adding up explains", 34400 - EIGHT.reduce((s, d, i) => s + (d.cars - added[i]) ** 2, 0), 27200, 1e-6],
  ["adding up, warm weekend", sums[0] + sums[1] + sums[2], 150, 1e-9],
  ["luckiest cut on noise, in %", 100 * luckiest(2520, 20, 60), 0.5, 0.03],
  ["left out of a bootstrap sample, in %", 100 * Math.exp(-1), 36.8, 0.05],
  ["left out of 250 rows, in %", 100 * (1 - 1 / 250) ** 250, 36.7, 0.05],
  ["removed by endless trees, in %", 100 * (1 - floorOf(q)), 54, 0.3],
  ["ten trees, in %", 100 * varianceOf(q, 10), 52, 0.5],
  ["a hundred trees, in %", 100 * varianceOf(q, 100), 47, 0.5],
  ["trees with 20% of the days", floorOf(0.2), 0.11, 0.002],
  ["2% as a yearly ratio", Math.sqrt(0.02 * 252), 2.2, 0.05],
  ["best round with weak signals", weak.fresh.indexOf(Math.max(...weak.fresh)), 15, 3],
  ["and what it keeps on new days, in %", 100 * Math.max(...weak.fresh), 0.07, 0.03],
  ["first question to a useless column, in %", 100 * misled(500, 4000), 66, 2],
  ["index 60 over 16", 60 / 16, 3.75, 1e-9],
  ["index group 28 to 35 over 16", 31.5 / 16, 2, 0.05],
  ["problem 1", gain([50, 50, 50, 50], [100, 100, 100, 100, 100, 100]), 6000, 1e-9],
  ["problem 2: A, 10 trees", spread(10, 0.3, 10), 6.1, 0.05],
  ["problem 2: A, 200 trees", spread(10, 0.3, 200), 5.5, 0.05],
  ["problem 2: B, 10 trees", spread(12, 0.1, 10), 5.2, 0.05],
  ["problem 2: B, 200 trees", spread(12, 0.1, 200), 3.9, 0.05],
  ["problem 4: own share of a full tree, in %", 100 * q, 63, 0.3],
  ["full trees on noise, own days, in %", 100 * (1 - (1 - q) ** 2 - (floorOf(q) - q * q)), 80, 0.5],
  ["problem 5: floor", floorOf(q), 0.462, 0.0005],
];
