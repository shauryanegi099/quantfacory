import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { corner, CORNER_RHO, cornerBoth, normalBoth, strange } from "./maths";

const rarity = (a: number, b: number, r: number) => Math.exp(strange(a, b, r) / 2);
const alone = (z: number) => 1 / (2 * (1 - normCdf(z)));

const rng = createRng(2);
let [xy, xx, yy] = [0, 0, 0];
for (let i = 0; i < 400_000; i++) {
  const [x, y] = corner(rng.uniform(), rng.uniform());
  xy += x * y;
  xx += x * x;
  yy += y * y;
}
/** Share of normal pairs with both above 0. */
let plus = 0;
for (let i = 0; i < 400_000; i++) {
  const a = rng.normal();
  if (a > 0 && 0.5 * a + Math.sqrt(0.75) * rng.normal() > 0) plus++;
}

// The three shares: weights on A and B, best guess and leftover spread for C.
const [a, b, c] = [0.015, 0.012, 0.016];
const [ab, ac, bc] = [0.8, 0.85, 0.8];
const wA = ((ac - ab * bc) / (1 - ab * ab)) * (c / a);
const wB = ((bc - ab * ac) / (1 - ab * ab)) * (c / b);
const guess = 100 * (wA * -0.021 + wB * -0.018);
const left = 100 * c * Math.sqrt(1 - (ac * wA * a + bc * wB * b) / c);
const score = (0.6 - guess) / left;

/** Chance that the squared distance passes q in n dimensions, n even. */
function outside(q: number, n: number) {
  let [term, sum] = [1, 0];
  for (let k = 0; k < n / 2; k++) {
    sum += term;
    term *= q / 2 / (k + 1);
  }
  return 100 * Math.exp(-q / 2) * sum;
}
const hedged = (units: number, rho: number) => 100 * Math.sqrt(0.2 ** 2 + (units * 0.15) ** 2 - 2 * units * rho * 0.2 * 0.15);
const P = 1 / 16 + 2 / 9;

export const facts: Fact[] = [
  ["guess: odd-pair", rarity(1.5, -1.5, 0.8), 76_880, 0.5],
  ["guess: the-slice", 0.8 * 2, 1.6, 1e-9],
  ["one number alone", alone(1.5), 7, 0.5],
  ["circle", rarity(1.5, -1.5, 0), 9.5, 0.05],
  ["correlation 0.9, billions", rarity(1.5, -1.5, 0.9) / 1e9, 5.9, 0.05],
  ["tall and heavy", rarity(1.5, 1.5, 0.8), 3.5, 0.05],
  ["height in sd", (117.5 - 110) / 5, 1.5, 1e-9],
  ["heavy child in sd", (22.75 - 19) / 2.5, 1.5, 1e-9],
  ["light child in sd", (15.25 - 19) / 2.5, -1.5, 1e-9],
  ["expected weight", 19 + 0.8 * (2.5 / 5) * 7.5, 22, 1e-9],
  ["spread left", 2.5 * Math.sqrt(1 - 0.64), 1.5, 1e-9],
  ["light child, leftover sd", (15.25 - 22) / 1.5, -4.5, 1e-9],
  ["heavy child, leftover sd", (22.75 - 22) / 1.5, 0.5, 1e-9],
  ["squared distance", strange(1.5, -1.5, 0.8), 22.5, 1e-9],
  ["the same from two parts", 1.5 ** 2 + 4.5 ** 2, 22.5, 1e-9],
  ["spread at 0.3", Math.sqrt(1 - 0.09), 0.95, 0.005],
  ["spread at 0.95", Math.sqrt(1 - 0.95 ** 2), 0.31, 0.003],
  ["corner correlation", xy / Math.sqrt(xx * yy), CORNER_RHO, 0.004],
  ["both far, normal", 100 * normalBoth(-2, CORNER_RHO), 0.7, 0.01],
  ["both far, corner", 100 * cornerBoth(-2), 1.6, 0.02],
  ["cross, both far", (100 * normCdf(-2)) / 2, 1.14, 0.005],
  ["weight on A", wA, 0.622, 0.0005],
  ["weight on B", wB, 0.444, 0.0005],
  ["expected C", guess, -2.11, 0.005],
  ["leftover of C", left, 0.78, 0.001],
  ["score", score, 3.47, 0.005],
  ["C alone", 0.6 / 1.6, 0.38, 0.006],
  ["days between such gaps", alone(score), 1900, 40],
  ["quiet day: score", (0.6 - 100 * wB * -0.018) / left, 1.8, 0.01],
  ["A falls by 4%: score", (0.6 - 100 * (wA * -0.04 + wB * -0.018)) / left, 5.0, 0.02],
  ["fund against index", 0.8 * (0.2 / 0.15), 1.07, 0.004],
  ["hedged risk", hedged(0.8 * (0.2 / 0.15), 0.8), 12, 1e-9],
  ["hedge at 0.3", 0.3 * (0.2 / 0.15), 0.4, 1e-9],
  ["one for one at 0.3", hedged(1, 0.3), 21.1, 0.05],
  ["right hedge at 0.3", hedged(0.4, 0.3), 19.1, 0.05],
  ["beyond 3 in one dimension", 200 * normCdf(-3), 0.27, 0.001],
  ["beyond 3 in two dimensions", outside(9, 2), 1.1, 0.02],
  ["beyond 3 in ten dimensions", outside(9, 10), 53, 0.3],
  ["exam: better than average", 100 * normCdf(1.2 / 0.8), 93.3, 0.05],
  ["exam: better than before", 100 * normCdf(-(2 - 1.2) / 0.8), 15.9, 0.05],
  ["index fell 30%", 0.8 * (20 / 15) * -30, -32, 1e-9],
  ["both above average at 0.5", plus / 400_000, 1 / 3, 0.003],
  ["one quote: guess", 100 + (16 / 25) * 10, 106.4, 1e-9],
  ["one quote: spread", (4 * 3) / 5, 2.4, 1e-9],
  ["two quotes: guess", (100 / 16 + 110 / 9 + 108 / 9) / P, 107.02, 0.005],
  ["two quotes: spread", 1 / Math.sqrt(P), 1.87, 0.005],
  ["quiz: pair at 0.9", strange(1, -1, 0.9), 20, 1e-9],
  ["quiz: rarity", Math.exp(10), 22_026, 1],
  ["quiz: half the spread", Math.sqrt(1 - 0.87 ** 2), 0.5, 0.01],
];
