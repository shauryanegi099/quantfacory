import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { blackScholes, digital } from "@/lib/quant/options";
import { CALL } from "../11-1/maths";
import { bells, CALM, futures, MU, rideWeight, theta, under30, weightOf } from "./maths";

const price = blackScholes(CALL);
const bond = 100 * Math.exp(-0.05);
/** discounted average payoff if every real year counts 1 */
const plain = (kind: "call" | "put", mu = MU) => Math.exp(mu - 0.05) * blackScholes({ ...CALL, r: mu, kind });
const b = bells(100, 0.2);
const wide = bells(100, 0.4);
const far = bells(130, 0.2);
const [a, q] = [0.3, 0.2];
const perDay = a ** 2 / (q * Math.sqrt(2 * a ** 2 - q ** 2));
const drawn = futures(MU, 5);

export const facts: Fact[] = [
  ["guess: tailwind-rides", 100 * under30(CALM.mean), 6.7, 0.05],
  ["guess: weigh-the-futures", weightOf(70), 2.09, 0.005],
  ["guess: slide-the-bell", 100 * b.above, 63.7, 0.05],
  ["rides under 30 with wind", 100 * under30(CALM.mean - 2), 31, 0.2],
  ["weight of a 29-minute ride", rideWeight(29, 2, 2), 0.22, 0.005],
  ["weight of a 35-minute ride", rideWeight(35, 2, 2), 4.48, 0.005],
  ["weight of a 32-minute ride", rideWeight(32, 2, 2), 1, 1e-9],
  ["weight of a year at 150", weightOf(150), 0.55, 0.005],
  ["theta", theta(MU), 0.35, 1e-12],
  ["real average of the share", 100 * Math.exp(MU), 112.7, 0.1],
  ["bank after a year", 100 * Math.exp(0.05), 105.1, 0.05],
  ["call, real years count 1", plain("call"), 15.53, 0.005],
  ["simulated in the picture, plain", drawn.callPlain, 15.5, 0.3],
  ["simulated in the picture, weighted", drawn.callWeighted, 10.45, 0.1],
  ["d2", -b.cut, 0.15, 1e-12],
  ["d1", b.slide - b.cut, 0.35, 1e-12],
  ["N(d2)", b.below, 0.5596, 0.00005],
  ["N(d1)", b.above, 0.6368, 0.00005],
  ["received", 100 * b.above, 63.68, 0.005],
  ["paid", b.paid * b.below, 53.23, 0.005],
  ["price", 100 * b.above - b.paid * b.below, 10.45, 0.005],
  ["put by the formula", b.paid * normCdf(b.cut) - 100 * normCdf(b.cut - b.slide), 5.57, 0.005],
  ["40%: before the slide", 100 * wide.below, 47, 0.5],
  ["40%: after the slide", 100 * wide.above, 63, 0.5],
  ["40%: price", blackScholes({ ...CALL, sigma: 0.4 }), 18.02, 0.005],
  ["strike 130: before", 100 * far.below, 12, 0.5],
  ["strike 130: after", 100 * far.above, 17, 0.5],
  ["strike 130: price", blackScholes({ ...CALL, K: 130 }), 1.64, 0.005],
  ["certificate, bond", bond, 95.12, 0.005],
  ["certificate, left over", 100 - bond, 4.88, 0.005],
  ["share of the rise", (100 * (100 - bond)) / price, 46.7, 0.05],
  ["share of the rise, P average", (100 * (100 - bond)) / plain("call"), 31.4, 0.05],
  ["cost at 45%", bond + 0.45 * price, 99.83, 0.005],
  ["calls for 45%", 0.45 * price, 4.7, 0.005],
  ["real chance of a rise", 100 * normCdf((MU - 0.02) / 0.2), 69, 0.2],
  ["Q weight of a rise", (100 * digital(CALL)) / Math.exp(-0.05), 56, 0.05],
  ["below 80 under Q", 100 * normCdf((Math.log(0.8) - 0.03) / 0.2), 10.3, 0.05],
  ["below 80 under P", 100 * normCdf((Math.log(0.8) - 0.1) / 0.2), 5.3, 0.05],
  ["paths worth, growth", 1000 * Math.exp(-(((0.12 - 0.05) / 0.3) ** 2)), 947, 0.5],
  ["paths worth, volatility per day", perDay, 1.2, 0.005],
  ["days until 1,000 paths are worth less than one", Math.log(1000) / Math.log(perDay), 37.4, 0.1],
  ["problem 5, factor", perDay, 1.2027, 0.00005],
  ["problem 5, after one day", 1000 / perDay, 831, 0.5],
  ["problem 5, after 38 days", perDay ** 38, 1110, 5],
  ["years worth at 12%", 100 * Math.exp(-(0.35 ** 2)), 88.5, 0.1],
  ["problem 1, price", 80 * Math.exp((0.09 - 0.03125) + 0.25 * -1.5), 58.31, 0.005],
  ["problem 1, weight", Math.exp(0.2 * 1.5 - 0.02), 1.32, 0.005],
  ["problem 1, usual weight", Math.exp(-0.2 * 1.5 - 0.02), 0.73, 0.005],
];
