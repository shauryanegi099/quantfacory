import type { Fact } from "@/lib/lesson-types";
import { blackScholes } from "@/lib/quant/options";
import { dayOf05, MONTH, result, second, shares, sum, VOL } from "./maths";

const at05 = second(100, 100, 1, VOL);
const far = second(100, 130, 1, VOL);
const call105 = second(100, 105, MONTH, VOL);
const day = dayOf05();
const rest = day.gamma + day.vanna + day.volga + day.time;
const price130 = (sigma: number) => blackScholes({ S: 100, K: 130, T: 1, r: 0.05, sigma });
const line = (x: number) => price130(VOL) + far.vega * x;
const bent = (x: number) => line(x) + (far.volga * x * x) / 2;
const quarter = second(100, 100, 0.25, VOL);
const star = 2 * -0.01 * sum("vanna") + 0.0001 * sum("volga");

export const facts: Fact[] = [
  ["guess: deltas-lean-to-the-middle", 1000 * second(100, 110, MONTH, 0.3).delta, 156, 0.6],
  ["guess: hole-between-two-greeks", result(-3, 3), -229, 0.5],
  ["guess: hedge-over-the-weekend", shares(102, 4), 1820, 5],
  ["shares for the strike 110 at 20%", 1000 * second(100, 110, MONTH, VOL).delta, 61, 0.5],
  ["delta of the strike 92", second(100, 92, MONTH, VOL).delta, 0.94, 0.005],
  ["phone, both", 16 - 8 - 9 + 5, 4, 0],
  ["phone, plan for six hours", 6 * 12, 72, 0],
  ["phone, six hours", 6 * 16, 96, 0],
  ["0.5: three slopes", day.first, -514, 0.5],
  ["0.5: priced again", day.all, -486, 0.5],
  ["0.5: gap", day.all - day.first, 28.7, 0.05],
  ["0.5: gamma", day.gamma, 9.4, 0.05],
  ["0.5: vanna", day.vanna, 8.4, 0.05],
  ["0.5: volga", day.volga, 4.4, 0.05],
  ["0.5: with the time", day.time, 1.7, 0.05],
  ["0.5: third order", day.all - day.first - rest, 4.8, 0.05],
  ["vanna of the call 100", at05.vanna, -0.281, 0.0005],
  ["volga of the call 100", at05.volga, 9.85, 0.005],
  ["minimum-variance delta of 0.5", at05.delta - 0.002 * at05.vega, 0.562, 0.0005],
  ["weekend: Friday", shares(102, 7), 2525, 0.5],
  ["weekend: Monday", shares(102, 4), 1816, 0.5],
  ["weekend: too many", shares(102, 7) - shares(102, 4), 709, 0.5],
  ["weekend: a fall of 2", 2 * 709, 1418, 0],
  ["weekend: strike 98", shares(98, 7), 7817, 0.5],
  ["weekend: wrong by at most", Math.max(shares(102, 7) - 350 - shares(102, 4), 350), 360, 1.5],
  ["position: shares sold", sum("delta"), 346, 0.5],
  ["position: gamma", sum("gamma"), 0, 0.03],
  ["position: vega per point", sum("vega") / 100, 0, 0.04],
  ["position: vanna", sum("vanna"), 2119, 0.5],
  ["position: volga", sum("volga"), -11493, 0.5],
  ["position: only the share, −3", result(-3, 0), -59, 0.5],
  ["position: only the volatility, +3", result(0, 3), -5, 0.5],
  ["position: rise of 3", result(3, -3), -130, 0.5],
  ["cross part", result(-3, 3) - result(-3, 0) - result(0, 3), -165, 0.5],
  ["vanna says", sum("vanna") * -3 * 0.03, -191, 0.5],
  ["a day of −2 and +2", result(-2, 2), -98, 0.5],
  ["problem 2, vanna", sum("vanna") * -2 * 0.02, -84.8, 0.05],
  ["problem 2, volga", (sum("volga") * 0.0004) / 2, -2.3, 0.05],
  ["problem 1, shares", sum("vanna") * -0.02, -42, 0.5],
  ["call 105: delta", call105.delta, 0.228, 0.0005],
  ["call 105: vega", call105.vega, 8.73, 0.005],
  ["call 105: vanna", call105.vanna, 1.21, 0.005],
  ["call 105: volga", call105.volga, 26, 0.05],
  ["call 105: charm", call105.charm, -1.72, 0.005],
  ["strike 130 at 40%, line", line(0.2), 6.66, 0.005],
  ["strike 130 at 40%, price", price130(0.4), 8.29, 0.006],
  ["strike 130 at 40%, with volga", bent(0.2), 9.47, 0.005],
  ["strike 130 at 30%, line", line(0.1), 4.15, 0.005],
  ["strike 130 at 30%, price", price130(0.3), 4.67, 0.005],
  ["strike 130 at 30%, with volga", bent(0.1), 4.85, 0.005],
  ["fit: delta", quarter.delta, 0.569, 0.0005],
  ["fit: own luck", 0.008 * quarter.vega, 0.157, 0.0005],
  ["fit: less spread, %", 100 * (1 - 0.151 / 0.248), 39, 0.5],
  ["hidden gamma", star, -43.5, 0.05],
  ["rent of a day", -star / 2, 21.8, 0.05],
];
