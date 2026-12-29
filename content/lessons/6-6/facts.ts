import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { averageExit, seen, seenByRule, touch, touchWithDrift } from "./maths";

/** Average number of steps until a fair walk leaves (-down, up): solved step by step from the equation for every place. */
const byEquations = (down: number, up: number) => {
  // m(x) = 1 + (m(x-1) + m(x+1)) / 2 with m = 0 at the ends, by shooting: m(1) = s, m(x+1) = 2 m(x) - m(x-1) - 2
  const end = (s: number) => {
    let [a, b] = [0, s];
    const all = [0, s];
    for (let x = 1; x < down + up; x++) {
      [a, b] = [b, 2 * b - a - 2];
      all.push(b);
    }
    return all;
  };
  const [zero, one] = [end(0), end(1)];
  const n = down + up;
  const s = zero[n] / (zero[n] - one[n]);
  return zero[down] + s * (one[down] - zero[down]);
};

/** Signature fact: P(max over [0,1] >= 1), simulated with the bridge between the looks, and P(B_1 >= 1). */
const signature = (() => {
  const rng = createRng(8);
  const [paths, n] = [60_000, 40];
  const h = 1 / n;
  let [touched, above, sum, square] = [0, 0, 0, 0];
  for (let j = 0; j < paths; j++) {
    let [b, m] = [0, 0];
    for (let i = 0; i < n; i++) {
      const d = Math.sqrt(h) * rng.normal();
      m = Math.max(m, b + (d + Math.sqrt(d * d - 2 * h * Math.log(rng.uniform()))) / 2);
      b += d;
    }
    if (m >= 1) touched++;
    if (b >= 1) above++;
    sum += m / paths;
    square += (m * (m - b)) / paths;
  }
  return { touched: touched / paths, above: above / paths, mean: sum, square };
})();

/** 8 customers, 3 free places: count all 256 courses. */
const rack = (() => {
  let [end, ever] = [0, 0];
  for (let k = 0; k < 256; k++) {
    let [x, top] = [0, 0];
    for (let i = 0; i < 8; i++) {
      x += (k >> i) & 1 ? 1 : -1;
      top = Math.max(top, x);
    }
    if (x >= 3) end++;
    if (top >= 3) ever++;
  }
  return { end, ever };
})();

/** The z with 2 Phi(-z) = p. */
const level = (p: number) => {
  let [a, b] = [0, 10];
  for (let i = 0; i < 80; i++) {
    if (touch((a + b) / 2) > p) a = (a + b) / 2;
    else b = (a + b) / 2;
  }
  return a;
};

export const facts: Fact[] = [
  ["guess: full-or-empty", byEquations(40, 40), averageExit(40, 40), 1e-6],
  ["guess: reflection-pairs", 2000 * (1 - normCdf(1)), 1000 * touch(1), 1e-9],
  ["guess: looks-miss-touches", 100 * (1 - 0.28405 / 0.317311), 100 * (1 - seen(1, 63) / touch(1)), 0.02],
  ["signature: touched 1", signature.touched, 0.3173, 0.006],
  ["signature: twice ended above", 2 * signature.above, 0.3173, 0.009],
  ["average highest point", signature.mean, 0.798, 0.008],
  ["E[M(M - B)] = 1/2", signature.square, 0.5, 0.01],
  ["bike station 20 and 20", byEquations(20, 20), 400, 1e-6],
  ["bike station 10 and 30", byEquations(10, 30), 300, 1e-6],
  ["rack: courses that end full", rack.end, 37, 0],
  ["rack: courses that were full", rack.ever, 74, 0],
  ["rack: per cent at the end", (100 * rack.end) / 256, 14.5, 0.05],
  ["rack: per cent ever", (100 * rack.ever) / 256, 28.9, 0.05],
  ["ends above 1, of 1,000", 1000 * (1 - normCdf(1)), 159, 0.5],
  ["drift 1: ends above", 1000 * (1 - normCdf(0)), 500, 0.5],
  ["drift 1: touches and ends below", 1000 * (touchWithDrift(1, 1) - 0.5), 168, 0.5],
  ["level 2: above", 1000 * normCdf(-2), 23, 0.5],
  ["level 2: touched", 1000 * touch(2), 46, 0.5],
  ["blood bank: ever empty", 100 * touch(235 / 120), 5.0, 0.05],
  ["blood bank A", 120 * level(0.025), 269, 0.5],
  ["blood bank C", Math.sqrt(16 * 9000) * level(0.025), 851, 0.5],
  ["daily looks", 100 * seen(1, 63), 28.4, 0.05],
  ["weekly looks", 100 * seen(1, 13), 25.0, 0.05],
  ["weekly looks miss", 100 * (1 - seen(1, 13) / touch(1)), 21, 0.5],
  ["rule for daily looks", 100 * seenByRule(1, 63), 28.3, 0.05],
  ["corrected barrier for weekly looks", 90 - (0.5826 * 10) / Math.sqrt(13), 88.4, 0.05],
  ["stop with 16% touches", 100 - 10 * level(1 - normCdf(1)), 85.9, 0.05],
  ["no-touch contract, always watched", 1000 * (1 - touch(1)), 683, 0.5],
  ["no-touch contract, from closes", 1000 * (1 - seen(1, 63)), 716, 0.5],
  ["average highest price", 100 + 10 * Math.sqrt(2 / Math.PI), 108, 0.05],
  ["median of the first passage", 1 / level(0.5) ** 2, 2.2, 0.005],
  ["bikes: median for 20", 400 / level(0.5) ** 2, 880, 1],
  ["time for 95 of 100", 1 / level(0.95) ** 2, 254, 0.5],
  ["smallest density used for the infinite average", 2 * Math.exp(-0.5) / Math.sqrt(2 * Math.PI), 0.48, 0.005],
  ["bridge formula of lesson 5.1", 100 * Math.exp((-2 * 1.1 * 0.8) / 1.44), 29.5, 0.05],
  ["problem 1: time", byEquations(2, 6), 12, 1e-6],
  ["problem 1: faster", 12 / 9, 1.33, 0.005],
  ["problem 5", 100 * normCdf(-2), 2.3, 0.05],
  ["problem 6", 100 * Math.exp(-3), 5.0, 0.05],
];
