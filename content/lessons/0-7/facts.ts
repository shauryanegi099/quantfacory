import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { eigen2, eigenvalues3, lowestThird } from "./maths";

const DEG = Math.PI / 180;
/** Determinant of a table of three correlations. It is the product of the eigenvalues. */
const det3 = (ab: number, ac: number, bc: number) => 1 + 2 * ab * ac * bc - ab * ab - ac * ac - bc * bc;
const bakery = eigen2(400, 200, 400);
const [l0, l1, l2] = eigenvalues3(0.9, 0.9, 0.3);
const mix = (rho: number) => 20 * Math.sqrt((1 + rho) / 2);

export const facts: Fact[] = [
  // The longest image of an arrow of length 1, found by trying every angle
  ["guess: keep-direction", Math.max(...Array.from({ length: 1801 }, (_, i) => Math.hypot(2 * Math.cos(i * 0.1 * DEG) + Math.sin(i * 0.1 * DEG), Math.cos(i * 0.1 * DEG) + 2 * Math.sin(i * 0.1 * DEG)))), 3, 1e-9],
  ["guess: three-correlations", Math.cos(2 * Math.acos(0.9)), 0.62, 1e-9],
  ["guess: mixing-luck", 100 * normCdf(-30 / mix(0.8)), 5.7, 0.05],
  ["kept direction at 135 degrees", eigen2(2, 1, 2).low, 1, 1e-12],
  ["factor at 135 degrees with 2.5", eigen2(2, 2.5, 2).low, -0.5, 1e-12],
  ["bakery, both up together", bakery.high, 600, 1e-9],
  ["bakery, one up and one down", bakery.low, 200, 1e-9],
  ["bakery, spread of the total", Math.sqrt(400 + 400 + 2 * 200), 34.64, 0.005],
  ["bakery, reserve in one kitchen", 2 * Math.sqrt(1200), 69.3, 0.05],
  ["bakery, reserve at a correlation of 0.9", 2 * Math.sqrt(800 + 2 * 0.9 * 400), 78.0, 0.05],
  ["bakery, loaves saved", 80 - 2 * Math.sqrt(1200), 10.7, 0.05],
  ["bakery, share of the swing", (100 * bakery.high) / (bakery.high + bakery.low), 75, 1e-9],
  ["angle of 0.9", Math.acos(0.9) / DEG, 25.8, 0.05],
  ["twice the angle", (2 * Math.acos(0.9)) / DEG, 51.7, 0.05],
  ["lowest correlation for 0.5 and 0.5", lowestThird(0.5, 0.5), -0.5, 1e-12],
  ["impossible table, smallest", l0, -0.132, 5e-4],
  ["impossible table, middle", l1, 0.7, 1e-9],
  ["impossible table, largest", l2, 2.432, 5e-4],
  ["impossible table, product against the determinant", l0 * l1 * l2, det3(0.9, 0.9, 0.3), 1e-12],
  ["variance of 3, -2, -2", 9 + 4 + 4 + 2 * (-6 * 0.9 - 6 * 0.9 + 4 * 0.3), -2.2, 1e-9],
  ["spread at correlation 0", mix(0), 14.1, 0.05],
  ["spread at correlation 0.8", mix(0.8), 19.0, 0.05],
  ["loss beyond 30% at correlation 0", 100 * normCdf(-30 / mix(0)), 1.7, 0.05],
  ["spreads away at 0", 30 / mix(0), 2.1, 0.05],
  ["spreads away at 0.8", 30 / mix(0.8), 1.6, 0.05],
  ["spread without the root", 20 * Math.sqrt(1.64), 25.6, 0.05],
  ["correlation without the root", 0.8 / Math.sqrt(1.64), 0.62, 0.005],
  ["desk, last entry of L", Math.sqrt(0.09 - 0.15 ** 2), 0.2598, 5e-5],
  ["desk, first share", 100 * 0.2 * -1, -20, 1e-9],
  ["desk, second share", 100 * (0.15 * -1 + Math.sqrt(0.0675) * 0.5), -2.0, 0.05],
  ["interview, highest", 0.8 * 0.6 + 0.6 * 0.8, 0.96, 1e-12],
  ["interview, lowest", lowestThird(0.8, 0.6), 0, 1e-12],
  ["risk of the portfolio without links", 100 * Math.hypot(0.5 * 0.2, 0.3 * 0.3, 0.2 * 0.25), 14.4, 0.05],
  ["true risk of the safest mix", 100 * Math.sqrt(0.0625 * 0.6), 19.4, 0.05],
];
