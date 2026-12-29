/** Distributions used by the running-averages scene. */
import type { Rng } from "./rng";

export interface Distribution {
  id: string;
  name: string;
  /** one line saying what one draw is */
  draw: string;
  mean: number;
  /** Infinity or NaN when it does not exist */
  sd: number;
  sample: (rng: Rng) => number;
  format: (x: number) => string;
}

const money = (x: number) => (x < 0 ? "−" : "") + Math.abs(Math.round(x)).toLocaleString("en-US");
const two = (x: number) => x.toFixed(2).replace("-", "−");

export const DISTRIBUTIONS: Distribution[] = [
  {
    id: "insurance",
    name: "Insurance claims",
    draw: "One policy: a 5% chance of a 40,000 claim",
    mean: 2000,
    sd: 40_000 * Math.sqrt(0.05 * 0.95),
    sample: (r) => (r.uniform() < 0.05 ? 40_000 : 0),
    format: money,
  },
  { id: "die", name: "Fair die", draw: "One roll, 1 to 6", mean: 3.5, sd: Math.sqrt(35 / 12), sample: (r) => 1 + Math.floor(6 * r.uniform()), format: two },
  { id: "normal", name: "Normal", draw: "One draw with mean 0 and spread 1", mean: 0, sd: 1, sample: (r) => r.normal(), format: two },
  { id: "exponential", name: "Exponential", draw: "One waiting time, 1 on average", mean: 1, sd: 1, sample: (r) => -Math.log(r.uniform()), format: two },
  { id: "cauchy", name: "Cauchy (no mean)", draw: "One draw from a distribution with no mean", mean: NaN, sd: NaN, sample: (r) => Math.tan(Math.PI * (r.uniform() - 0.5)), format: two },
];

export const distribution = (id: string) => DISTRIBUTIONS.find((d) => d.id === id) ?? DISTRIBUTIONS[0];
