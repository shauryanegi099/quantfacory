import type { Fact } from "@/lib/lesson-types";
import { blackScholes } from "@/lib/quant/options";
import { american } from "@/lib/quant/trees";
import { BASE, fixedLevel, lattice, moves, payoff, toTheEnd, tree } from "./maths";

const put = american({ ...BASE, kind: "put" });
const call = toTheEnd("call", 100, 1);
const europeanPut = toTheEnd("put", 100, 1);
const start = (over = {}) => lattice({ n: 1500, ...over }).boundary[0];

/** A put with a list of steps at which it may be used, on a tree with n steps. */
function bermudan(n: number, dates: number) {
  const { u, q, D } = moves(n);
  let v = Array.from({ length: n + 1 }, (_, j) => payoff("put", 100 * u ** (2 * j - n)));
  for (let k = n - 1; k >= 0; k--)
    v = Array.from({ length: k + 1 }, (_, j) => {
      const wait = D * (q * v[j + 1] + (1 - q) * v[j]);
      return k > 0 && k % (n / dates) === 0 ? Math.max(wait, payoff("put", 100 * u ** (2 * j - k))) : wait;
    });
  return v[0];
}

const four = tree("put", 4);
const grow = (w: number) => 0.875 * w + 3;
const q = 0.25 / 0.45;
const month = 100 * Math.exp(-0.05 / 12);
const steep = Math.exp(0.0125);

export const facts: Fact[] = [
  ["guess: where-to-stop", start(), 81, 0.5],
  ["American put", put, 6.0904, 1e-3],
  ["American put, rounded", put, 6.09, 0.005],
  ["European put", europeanPut, 5.57, 0.005],
  ["price of the freedom", put - europeanPut, 0.52, 0.005],
  ["second reference, American", american({ S: 36, K: 40, r: 0.06, sigma: 0.2, T: 1, kind: "put" }), 4.4867, 1e-3],
  ["pumpkin after a good week, wait", grow(26), 25.75, 1e-9],
  ["pumpkin after a bad week, wait", grow(11), 12.63, 0.006],
  ["pumpkin, best rule", 0.75 * 26 + 0.25 * grow(11), 22.66, 0.005],
  ["pumpkin, one week", grow(22), 22.25, 1e-9],
  ["pumpkin, two weeks", 0.75 * grow(26) + 0.25 * grow(11), 22.47, 0.005],
  ["pumpkin, turning point", 3 / 0.125, 24, 1e-9],
  ["4 steps: node 81.87", four[2][0].S, 81.87, 0.005],
  ["4 steps: pays there", four[2][0].pay, 18.13, 0.005],
  ["4 steps: waiting there", four[2][0].wait, 16.88, 0.005],
  ["4 steps: early nodes", four.slice(0, 4).flat().filter((a) => a.use).length, 3, 0],
  ["4 steps: early nodes of the call", tree("call", 4).slice(0, 4).flat().filter((a) => a.use).length, 0, 0],
  ["4 steps: call", tree("call", 4)[0][0].V, 9.97, 0.005],
  ["4 steps: early nodes without interest", tree("put", 4, 0).slice(0, 4).flat().filter((a) => a.use).length, 0, 0],
  ["share at 60, wait a year", toTheEnd("put", 60, 1), 35, 0.5],
  ["interest on 100 for a year", 100 * (1 - Math.exp(-0.05)), 4.88, 0.005],
  ["level 95", fixedLevel(95), 3.81, 0.006],
  ["level 84", fixedLevel(84), 6.04, 0.005],
  ["best level", Array.from({ length: 41 }, (_, i) => fixedLevel(60 + i)).reduce((best, v, i, all) => (v > all[best] ? i : best), 0) + 60, 84, 0],
  ["value lost from 80 to 87", put - Math.min(fixedLevel(80), fixedLevel(87)), 0.14, 0.01],
  ["value lost from 80 to 87, part", (put - Math.min(fixedLevel(80), fixedLevel(87))) / put, 0.025, 0.005],
  ["lost at level 95, part", 1 - fixedLevel(95) / put, 0.37, 0.005],
  ["four dates, 400 steps", bermudan(400, 4), 5.95, 0.005],
  ["four dates, 2,000 steps", bermudan(2000, 4), 5.96, 0.005],
  ["four dates, part of the freedom", (bermudan(400, 4) - bermudan(400, 1)) / (put - europeanPut), 0.74, 0.02],
  ["call at 150, three months, floor", 150 - 100 / steep, 51.24, 0.005],
  ["put at 75, wait to the end", toTheEnd("put", 75, 1), 21.09, 0.005],
  ["line, volatility 10%", start({ sigma: 0.1 }), 93, 0.5],
  ["line, volatility 40%", start({ sigma: 0.4 }), 58.5, 0.3],
  ["line, interest 10%", start({ r: 0.1 }), 86, 0.5],
  ["early use at 10%", american({ ...BASE, r: 0.1, kind: "put" }) - toTheEnd("put", 100, 1, 0.1), 1.06, 0.005],
  ["rules", 2 ** 6, 64, 0],
  ["Problem 1: weight", q, 0.5556, 5e-5],
  ["Problem 1: waiting at 80", ((1 - q) * 36) / 1.05, 15.24, 0.005],
  ["Problem 1: American", ((1 - q) * 20) / 1.05, 8.47, 0.005],
  ["Problem 1: European", ((1 - q) ** 2 * 36) / 1.05 ** 2, 6.45, 0.005],
  ["Problem 2: bank", 150 * steep, 151.89, 0.005],
  ["Problem 2: at least", 150 * steep - 100, 51.89, 0.005],
  ["Problem 2: used today", 50 * steep, 50.63, 0.005],
  ["Problem 2: difference", 100 * (steep - 1), 1.26, 0.005],
  ["Problem 4: floor", 115 - month, 15.42, 0.005],
  ["Problem 4: call", blackScholes({ S: 115, K: 100, r: 0.05, sigma: 0.2, T: 1 / 12, kind: "call" }), 15.43, 0.005],
  ["Problem 4: dividend", 100 - month, 0.42, 0.005],
  ["Problem 5: call", call, 10.45, 0.005],
  ["Problem 5: difference", 10.45 - 6.09, 4.36, 1e-9],
];
