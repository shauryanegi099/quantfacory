import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";
import { coverage, inflation, line, linked, marketShare, products, square } from "./maths";

const hotel = line([-8, -4, 0, 4, 8], [-12, -5, 2, 3, 12]);
const own = Math.sqrt((0.7 * 1) ** 2 + 1.2 ** 2);

/** How often ranges with L neighbours hold the truth, in 3,000 records of 250 days. */
function holds(L: number, days = 250) {
  let hit = 0;
  for (let r = 0; r < 3000; r++) {
    const x = linked(createRng(mixSeed(41, r)), days, 0.8);
    hit += Math.abs(mean(x)) <= (1.96 * Math.sqrt(square(products(x, L), L, true))) / days ? 1 : 0;
  }
  return (100 * hit) / 3000;
}
const e = [2, 1, -1, -2, 0];
const near = e.slice(1).reduce((s, v, i) => s + v * e[i], 0);
const broker = Math.sqrt(inflation(0.8, 250) / 250);
/** Five-day sums started every day: each is linked to the next four. */
const overlap = 1 + (2 * (4 + 3 + 2 + 1)) / 5;

export const facts: Fact[] = [
  ["guess: own-news-fades", 100 * marketShare(1.2, 1, 1.5, 1), 39, 0.05],
  ["guess: whole-square", inflation(0.8, 60), 8.3, 0.05],
  ["guess: bars-that-miss", 100 * coverage(0.8, 250), 48, 0.5],
  ["five shares, in %", 100 * marketShare(1.2, 1, 1.5, 5), 76, 0.5],
  ["fifty shares, in %", 100 * marketShare(1.2, 1, 1.5, 50), 97, 0.05],
  ["a common fifth, in %", (100 * 1.44) / (1.44 + 0.45), 76, 0.5],
  ["one share, daily spread", Math.sqrt(1.44 + 2.25), 1.92, 0.005],
  ["hedged share, spread removed in %", 100 * (1 - 1.5 / Math.sqrt(1.44 + 2.25)), 22, 0.5],
  ["hotel: beta", hotel.slope, 1.4, 1e-9],
  ["hotel: start", hotel.start, 0, 1e-9],
  ["hotel: squares of the valley", hotel.xx, 160, 1e-9],
  ["hotel: products", hotel.xx * hotel.slope, 224, 1e-9],
  ["hotel: this season", 9 - 1.4 * 10, -5, 1e-9],
  ["length of the error bar, 60 days", Math.sqrt(inflation(0.8, 60)), 2.9, 0.05],
  ["cells on the diagonal", 60 * 60, 3600, 0],
  ["days are worth", 250 / inflation(0.8, 250), 28, 0.5],
  ["three times too short", Math.sqrt(inflation(0.8, 250)), 3, 0.05],
  ["twenty neighbours, in %", holds(20), 88, 1.5],
  ["two hundred neighbours, in %", holds(200), 68, 2.5],
  ["no neighbours, in %", holds(0), 48, 2.5],
  ["many days, ratio of the variances", (1 + 0.8) / (1 - 0.8), 9, 1e-9],
  ["fund: explained by beta", 1.2 * 6, 7.2, 1e-9],
  ["fund: alpha", 9 - 7.2, 1.8, 1e-9],
  ["fund: standard error", 4 / Math.sqrt(5), 1.79, 0.005],
  ["fund: half range", (1.96 * 4) / Math.sqrt(5), 3.5, 0.05],
  ["fund: years for z = 2", ((2 * 4) / 1.8) ** 2, 20, 0.5],
  ["broker: ordinary error", 1 / Math.sqrt(250), 0.063, 0.0005],
  ["broker: ordinary z", 0.25 * Math.sqrt(250), 4, 0.05],
  ["broker: right error", broker, 0.19, 0.005],
  ["broker: right z", 0.25 / broker, 1.3, 0.05],
  ["broker: right p", 2 * (1 - normCdf(0.25 / broker)), 0.18, 0.005],
  ["uneven: true error against the ordinary", Math.sqrt((0.4 + 0.6 * 3) / 1), 1.48, 0.005],
  ["hedge: index sold, in thousands", 0.7 * 2000, 1400, 1e-9],
  ["hedge: spread before, in %", own, 1.39, 0.005],
  ["hedge: before, in money", 20_000 * own, 27_800, 30],
  ["hedge: after, in money", 20_000 * 1.2, 24_000, 1e-6],
  ["hedge: variance removed, in %", (100 * 0.49) / (0.49 + 1.44), 25, 0.5],
  ["by hand: squares", e.reduce((s, v) => s + v * v, 0), 10, 0],
  ["by hand: neighbours", near, 3, 0],
  ["by hand: one neighbour", 10 + 2 * 0.5 * near, 13, 0],
  ["by hand: ordinary error", Math.sqrt(10) / 5, 0.63, 0.005],
  ["by hand: with one neighbour", Math.sqrt(13) / 5, 0.72, 0.005],
  ["manager: beta part", 0.3 * 6, 1.8, 1e-9],
  ["manager: alpha", 3 - 1.8, 1.2, 1e-9],
  ["manager: standard error", 6 / Math.sqrt(10), 1.9, 0.005],
  ["manager: z", 1.2 / (6 / Math.sqrt(10)), 0.63, 0.005],
  ["manager: years", ((2 * 6) / 1.2) ** 2, 100, 1e-9],
  ["overlap: variance", overlap, 5, 1e-9],
  ["overlap: error", Math.sqrt(overlap), 2.24, 0.005],
];
