import type { Fact } from "@/lib/lesson-types";
import { normCdf, normInv } from "@/lib/quant/normal";
import { LINES } from "./maths";

/** Average further wait as an area, without the closed form: E[T − s | T > s] = ∫ P(T > s + x) dx / P(T > s). */
function furtherByArea(line: string, s: number) {
  const { longer } = LINES[line];
  const h = 0.005;
  let area = 0;
  for (let x = h / 2; x < 600; x += h) area += longer(s + x) * h;
  return area / longer(s);
}
/** Average of a lognormal as an area over the normal curve. */
function lognormalMean(m: number, s: number) {
  let sum = 0;
  for (let z = -12; z < 12; z += 0.001) sum += (Math.exp(m + s * z - (z * z) / 2) / Math.sqrt(2 * Math.PI)) * 0.001;
  return sum;
}

const s = 0.6 * Math.sqrt(3);
const week = 0.13 * Math.sqrt(7 / 365);
const loaf = (x: number) => normCdf((x - 800) / 12);

export const facts: Fact[] = [
  ["guess: bus-wait", furtherByArea("random", 10), 10, 0.001],
  ["guess: uniform-machine", -10 * Math.log(1 - 0.95), 30, 0.05],
  ["guess: add-or-multiply", 100 * normCdf(s / 2), 69.8, 0.05],
  ["line A, average", furtherByArea("timetable", 0), 10, 0.001],
  ["line C, average", furtherByArea("bunched", 0), 10, 0.001],
  ["line C, further wait after 15", furtherByArea("bunched", 15), 22.1, 0.05],
  ["line A, further wait after 10", furtherByArea("timetable", 10), 5, 0.001],
  ["line A, sd", 20 / Math.sqrt(12), 5.77, 0.005],
  ["line A, wait under 2", 100 * (1 - LINES.timetable.longer(2)), 10, 1e-9],
  ["line B, wait under 2", 100 * (1 - Math.exp(-0.2)), 18.1, 0.05],
  ["line B, wait over 20", 100 * Math.exp(-2), 13.5, 0.05],
  ["line B, still there after 18", 100 * Math.exp(-1.8), 16.5, 0.05],
  ["within one sd", 100 * (normCdf(1) - normCdf(-1)), 68.3, 0.05],
  ["within two sd", 100 * (normCdf(2) - normCdf(-2)), 95.4, 0.06],
  ["within three sd", 100 * (normCdf(3) - normCdf(-3)), 99.7, 0.05],
  ["loaf under 776", 100 * loaf(776), 2.3, 0.05],
  ["loaf under 780", 100 * loaf(780), 4.8, 0.05],
  ["1% point of the normal", normInv(0.01), -2.326, 0.0005],
  ["target weight for 1%", 780 - 12 * normInv(0.01), 807.9, 0.05],
  ["houses, average", lognormalMean(Math.log(300_000), 0.5), 339_945, 1],
  ["houses, below the average", 100 * normCdf(0.25), 59.9, 0.05],
  ["spread after three years", s, 1.039, 0.0005],
  ["average stays at 100", 100 * lognormalMean((-s * s) / 2, s), 100, 0.001],
  ["median after three years", 100 * Math.exp((-s * s) / 2), 58.3, 0.05],
  ["above 100 after three years", 100 * normCdf(-s / 2), 30.2, 0.05],
  ["above 200 after three years", 100 * normCdf(-(Math.log(2) + (s * s) / 2) / s), 11.8, 0.05],
  ["added pushes below zero", 100 * normCdf(-1 / s), 16.8, 0.05],
  ["one weekly push", 100 * 0.6 * Math.sqrt(1 / 52), 8, 0.4],
  ["20% for one year, below 100", 100 * normCdf(0.1), 54.0, 0.05],
  ["order filled within 5 minutes", 100 * (1 - Math.exp(-0.5)), 39.3, 0.05],
  ["no trade for 15 minutes", 100 * Math.exp(-1.5), 22.3, 0.05],
  ["default rate 2%, five years", 100 * Math.exp(-0.1), 90.5, 0.05],
  ["seven days at 13%", 100 * week, 1.8, 0.005],
  ["6% below, in standard deviations", Math.log(0.94) / week, -3.4, 0.05],
  ["chance of 6% below in seven days", 100 * normCdf((Math.log(0.94) + (week * week) / 2) / week), 0.03, 0.001],
  ["default rate 3%, ten years", 100 * Math.exp(-0.3), 74.1, 0.05],
  ["default rate 3%, median life", Math.log(2) / 0.03, 23.1, 0.05],
  ["first of two buses, rate", 1 / (1 / 10 + 1 / 15), 6, 1e-9],
  ["first bus is the ten-minute line", 1 / 10 / (1 / 10 + 1 / 15), 0.6, 1e-9],
  ["sd of a price with s = 0.2", 100 * Math.sqrt(Math.exp(0.04) - 1), 20.2, 0.005],
  ["sd by areas", 100 * Math.sqrt(lognormalMean(-0.04, 0.4) - 1), 20.2, 0.005],
  ["spread at which the average is twice the median", Math.sqrt(2 * Math.log(2)), 1.177, 0.0005],
  ["same spread in years at 40%", (2 * Math.log(2)) / 0.16, 8.7, 0.05],
];
