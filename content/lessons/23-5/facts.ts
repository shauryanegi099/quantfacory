import type { Fact } from "@/lib/lesson-types";
import { copy, derivatives, path, weights } from "./maths";

const d = derivatives(path(252, 9));
const fine = weights(400, 20000, 1);
const rough = weights(25, 20000, 1);
const mid = weights(69, 40000, 1);
const five = weights(5, 20000, 1);
const average = copy("average", 1, 3);
const daily = copy("square", 1, 3);
const monthly = copy("square", 21, 3);

export const facts: Fact[] = [
  ["guess: a-weight-from-the-whole-path", fine.errorFirst, 0.34, 0.006],
  ["25 steps, first step", rough.errorFirst, 0.085, 0.006],
  ["400 steps, whole path", fine.errorWhole, 0.03, 0.002],
  ["25 steps, whole path", rough.errorWhole, 0.03, 0.002],
  ["69 steps, paths needed", (mid.errorFirst / mid.errorWhole) ** 2, 22, 1],
  ["5 steps, ratio of errors", five.errorFirst / five.errorWhole, 1.25, 0.15],
  ["last price", d.last[100], 22, 0.1],
  ["average, push at the start", d.average[0], 23.5, 0.05],
  ["average, push after half a year", d.average[126], 11.9, 0.05],
  ["average, push at the end", d.average[252], 0, 1e-12],
  ["largest price before the peak", d.largest[0], 27, 0.1],
  ["largest price after 60%", d.largest[152], 0, 0],
  ["copy of the average", average.value[252], 99.4, 0.05],
  ["the average", average.pays, 99.4, 0.05],
  ["daily copy of the square misses by less than 1", Math.abs(daily.value[252] - daily.pays) < 1 ? 1 : 0, 1, 0],
  ["monthly copy of the square misses by", monthly.pays - monthly.value[252], 3.2, 0.1],
  ["paths needed with 400 steps", (0.35 / 0.03) ** 2, 136, 1],
];
