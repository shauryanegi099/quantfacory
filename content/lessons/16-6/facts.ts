import type { Fact } from "@/lib/lesson-types";
import { vasicekZero } from "@/lib/quant/rates";
import { CLOSEST, forward, jumps, kiln, later, level, miss, PULL, reach, RISE, shift, skipped, TERMS, total } from "./maths";

const K = 0.1;
const S = 0.01;
const D = (t: number) => Math.exp(-total(t, "spline"));
const close = (T: number) => vasicekZero(T, CLOSEST);
const years = Array.from({ length: 1001 }, (_, i) => i / 100);
const squares = (p: typeof CLOSEST) => TERMS.reduce((s, T) => s + ((1e4 * (-Math.log(vasicekZero(T, p)) - total(T, "spline"))) / T) ** 2, 0);
/** The closest constant level: every small change of its three numbers makes the sum of squares larger. */
const isClosest = (["r0", "kappa", "theta"] as const).every((k) => [0.999, 1.001].every((c) => squares({ ...CLOSEST, [k]: CLOSEST[k] * c }) > squares(CLOSEST)));

export const facts: Fact[] = [
  ["guess: kiln-behind-its-plan", (RISE / PULL) * (1 - Math.exp(-2.5)), 184, 0.5],
  ["guess: through-every-dot", Math.max(...TERMS.map((T) => Math.abs(miss(T)))), 10.4, 0.05],
  ["guess: kink-becomes-spike", 100 * Math.expm1(skipped(10, "flat", K)), 12.2, 0.05],
  ["the constant level is the closest one", isClosest ? 1 : 0, 1, 0],
  ["the worst miss is at five years", miss(5), -10.4, 0.05],
  // The Python cell types these six zero rates. They must be the ones that lesson 16.2 gives.
  ...[1.9803, 2.3764, 2.7763, 3.3858, 3.5871, 3.6833].map((typed, k): Fact => [`zero rate typed in Python, ${TERMS[k]} years`, (100 * total(TERMS[k], "spline")) / TERMS[k], typed, 0.00006]),
  ["kiln with a lead, after five hours", kiln(true, false).temp[250], 520, 1e-6],
  ["kiln after the jump", kiln(true, true).temp[450], 620, 1e-6],
  ["height of the spike", 100 / (1 - Math.exp(-PULL * 0.1)), 2050, 1],
  ["five-year bond, error on 100 million", 1e8 * (close(5) - D(5)), 440_000, 2500],
  ["effects of the steps", skipped(10, "flat", K), 0.115, 0.0005],
  ["error for a pull of 1, %", 100 * Math.expm1(skipped(10, "flat", 1)), 2, 0.05],
  ["error for a pull of 0.5, %", 100 * Math.expm1(skipped(10, "flat", 0.5)), 4, 0.05],
  ["largest step", 100 * Math.max(...jumps("flat").map(Math.abs)), 0.8, 0.005],
  ["highest forward rate", 100 * Math.max(...years.map((t) => forward(t, "spline"))), 4.4, 0.05],
  ["lowest forward rate", 100 * Math.min(...years.map((t) => forward(t, "spline"))), 1.8, 0.05],
  ["highest shift", 100 * Math.max(...years.map((t) => shift(t, "spline", K, S))), 4.5, 0.05],
  ["highest level", 100 * Math.max(...years.map((t) => level(t, "spline", K, S))), 12.3, 0.05],
  ["lowest level", 100 * Math.min(...years.map((t) => level(t, "spline", K, S))), 1.4, 0.05],
  ["D(1)", D(1), 0.98, 0.0005],
  ["D(10)", D(10), 0.692, 0.0005],
  ["forward price of the bond", (100 * D(5)) / D(2), 88.54, 0.005],
  ["forward contract in the closest constant level", 100 * (close(5) - (D(5) / D(2)) * close(2)), 0.57, 0.006],
  ["the same on 100 million", 1e8 * (close(5) - (D(5) / D(2)) * close(2)), 575_000, 500],
  ["later price today", later(forward(0, "spline"), 0, 5, "spline", K, S), D(5), 1e-12],
  ["problem 1: B", reach(10, 0.1), 6.321, 0.0005],
  ["problem 1: shift", 3 + 100 * 0.5 * (S * reach(10, 0.1)) ** 2, 3.2, 0.005],
  ["problem 1: level", 3 + 100 * (S ** 2 / (2 * K ** 2)) * (1 - Math.exp(-2)), 3.43, 0.005],
  ["problem 2: B(1)", reach(1, 0.2), 0.9063, 0.0001],
  ["problem 2: spike for a month", (-1.6 / 0.2) * 12, -96, 1e-9],
  ["problem 2: price", Math.exp(-0.016 * reach(1, 0.2)), 0.9856, 0.00005],
];
