import type { Fact } from "@/lib/lesson-types";
import { bachelier } from "@/lib/quant/options";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { below, floorPoints, floorShifted, LOAN, market, saved, strip } from "./maths";

const m = market(1);
const s = strip(m, 0.035, 0.009);
const w = m.bonds.map((b) => b / m.annuity);
let v = 0;
for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) v += w[i] * w[j] * Math.exp(-0.1 * Math.abs(i - j));
const move = 0.009 * Math.sqrt(v);
const payer = LOAN * bachelier(m.swapRate, 0.035, 2, move, m.annuity, "call");
const receiver = LOAN * bachelier(m.swapRate, 0.035, 2, move, m.annuity, "put");
const steep = market(4);
const late = strip(steep, steep.swapRate, 0.001);

/** The fit of the lesson on many histories near 3% with moves in percent: average and spread of the exponent. */
function exponents(runs: number) {
  const rng = createRng(9);
  const found = Array.from({ length: runs }, () => {
    let rate = 0.03;
    const weeks = Array.from({ length: 780 }, () => {
      const next = Math.max(rate + 0.05 * (0.03 - rate) + ((0.27 * rate) / Math.sqrt(52)) * rng.normal(), 0.002);
      const week = [rate, next - rate];
      rate = next;
      return week;
    }).sort((a, b) => a[0] - b[0]);
    const mean = (a: number[]) => a.reduce((sum, q) => sum + q, 0) / a.length;
    const x: number[] = [];
    const y: number[] = [];
    for (let k = 0; k < 10; k++) {
      const group = weeks.slice(78 * k, 78 * k + 78);
      const middle = mean(group.map((q) => q[1]));
      x.push(Math.log(mean(group.map((q) => q[0]))));
      y.push(Math.log(mean(group.map((q) => (q[1] - middle) ** 2))) / 2);
    }
    const [a, b] = [mean(x), mean(y)];
    return mean(x.map((q, k) => (q - a) * (y[k] - b))) / mean(x.map((q) => (q - a) ** 2));
  });
  const average = found.reduce((sum, q) => sum + q, 0) / runs;
  return { average, spread: Math.sqrt(found.reduce((sum, q) => sum + (q - average) ** 2, 0) / runs) };
}
const many = exponents(1000);

export const facts: Fact[] = [
  ["guess: coupons-or-a-pass", saved(0).pass, 8.9, 0.05],
  ["guess: where-cap-meets-floor", 100 * m.swapRate, 3.52, 0.005],
  ["guess: rates-near-zero", 100 * below(0.01, 0.008), 19, 0.5],
  ["five coupons", saved(0).coupons, 20, 0.1],
  ["season 1, market", 55 + 30 + 45 + 25 + 50, 205, 0],
  ["season 1, coupons", 40 + 30 + 40 + 25 + 40, 175, 0],
  ["season 2, market", 45 + 20 + 35 + 45 + 30, 175, 0],
  ["season 2, coupons", 40 + 20 + 35 + 40 + 30, 165, 0],
  ["cap", s.cap, 309_225, 1],
  ["floor", s.floor, 299_854, 1],
  ["cap less floor", s.cap - s.floor, 9_371, 1],
  ["swap", LOAN * m.annuity * (m.swapRate - 0.035), 9_371, 1],
  ["annuity", m.annuity, 4.2604, 0.0001],
  ["move of the swap rate, basis points", 1e4 * move, 83.4, 0.05],
  ["payer swaption", payer, 205_156, 2],
  ["receiver swaption", receiver, 195_785, 2],
  ["swaption, part of the cap", payer / s.cap, 0.66, 0.005],
  ["at the money by the rule", LOAN * m.annuity * move * Math.sqrt(2) * normPdf(0), 200_000, 700],
  ["average correlation in the weights", (83.4 / 90) ** 2, 0.86, 0.002],
  ["average correlation without the pairs of a rate with itself", (v - w.reduce((sum, q) => sum + q * q, 0)) / (1 - w.reduce((sum, q) => sum + q * q, 0)), 0.82, 0.005],
  ["exponent in many histories near 3%, average", many.average, 1, 0.03],
  ["exponent in many histories near 3%, spread", many.spread, 0.23, 0.015],
  ["0.8 points at a rate of 2%, in percent", 0.8 / 2, 0.4, 1e-9],
  ["steep: first forward rate", 100 * steep.forward[0], 1.4, 0.05],
  ["steep: last forward rate", 100 * steep.forward[4], 5.4, 0.05],
  ["steep: cap and floor alike", late.cap - late.floor, 0, 1],
  ["steep: cap, thousands", late.cap / 1000, 273, 0.5],
  ["floor at 0%, points", floorPoints(0.005, 0.008), 232_489, 1],
  ["floor at 0%, shift", floorShifted(0.005, 0.008, 0.03), 202_680, 1],
  ["floor at 0%, below zero, points", floorPoints(-0.005, 0.008), 707_489, 1],
  ["typical move over two years, points", 0.8 * Math.sqrt(2), 1.13, 0.005],
  ["compounded rate: factor for one year after two", Math.sqrt((2 + 1 / 3) / 2), 1.08, 0.001],
  ["a day of 80 basis points a year", 80 / Math.sqrt(252), 5.04, 0.005],
  ["problem 1, payment", LOAN * 0.25 * (0.052 - 0.04), 30_000, 1e-6],
  ["problem 1, interest", LOAN * 0.25 * 0.052, 130_000, 1e-6],
  ["problem 2, swap", LOAN * 4.1 * 0.003, 123_000, 1e-6],
  ["problem 2, floor", 412_000 - 123_000, 289_000, 0],
  ["problem 5, volatility for a shift of 3%", 0.8 / (2 + 3), 0.16, 1e-9],
  ["problem 5, volatility for a shift of 98%", 0.8 / (2 + 98), 0.008, 1e-9],
];
