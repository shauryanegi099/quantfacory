import { createRng } from "@/lib/quant/rng";

/** Votes ahead that each polling station adds, for yes or for no. */
export const STATIONS = [400, 300, 200, 200];
export const WORLDS = 2 ** STATIONS.length;

/** World 0 has a yes everywhere. The first station decides the upper or lower half, and so on. */
export const saysYes = (world: number, station: number) => ((world >> (STATIONS.length - 1 - station)) & 1) === 0;
export const votesAhead = (world: number) => STATIONS.reduce((s, v, i) => s + (saysYes(world, i) ? v : -v), 0);
export const approved = (world: number) => (votesAhead(world) > 0 ? 1 : 0);
export const chanceOf = (world: number, p: number) => STATIONS.reduce((c, _, i) => c * (saysYes(world, i) ? p : 1 - p), 1);

/** Average of f over the worlds that agree with this one on the first k stations. */
export function blockAverage(world: number, k: number, f: (w: number) => number, p: number): number {
  const size = WORLDS >> k;
  const first = Math.floor(world / size) * size;
  let sum = 0;
  let chance = 0;
  for (let w = first; w < first + size; w++) {
    sum += chanceOf(w, p) * f(w);
    chance += chanceOf(w, p);
  }
  return sum / chance;
}

/** The tower property: the average, over all worlds, of what is shown after k stations. */
export function averageShown(k: number, f: (w: number) => number, p: number): number {
  let sum = 0;
  for (let w = 0; w < WORLDS; w++) sum += chanceOf(w, p) * blockAverage(w, k, f, p);
  return sum;
}

export const DAYS = 250;

/** Average gain by day d when the average of the prices contains `leak` days of the future. */
export function falseGain(leak: number, d = DAYS, n = DAYS): number {
  let sum = 0;
  for (let t = 0; t < d; t++) {
    const last = Math.min(t + leak, n);
    sum += (last - t) / (last + 1);
  }
  return sum;
}

export interface Year {
  price: Float64Array;
  average: Float64Array;
  gain: Float64Array;
}

/** A year of pure chance, and the rule "hold as many shares as the price is below the average". */
export function randomYear(normal: () => number, leak: number): Year {
  const price = new Float64Array(DAYS + 1);
  const total = new Float64Array(DAYS + 1);
  for (let t = 1; t <= DAYS; t++) {
    price[t] = price[t - 1] + normal();
    total[t] = total[t - 1] + price[t];
  }
  const average = new Float64Array(DAYS + 1);
  const gain = new Float64Array(DAYS + 1);
  for (let t = 0; t <= DAYS; t++) {
    const last = Math.min(t + leak, DAYS);
    average[t] = total[last] / (last + 1);
    if (t < DAYS) gain[t + 1] = gain[t] + (average[t] - price[t]) * (price[t + 1] - price[t]);
  }
  return { price, average, gain };
}

export function manyYears(leak: number, years: number, seed: number) {
  const rng = createRng(seed);
  let sum = 0;
  let square = 0;
  let wins = 0;
  for (let i = 0; i < years; i++) {
    const g = randomYear(() => rng.normal(), leak).gain[DAYS];
    sum += g;
    square += g * g;
    if (g > 0) wins++;
  }
  const mean = sum / years;
  return { mean, sd: Math.sqrt(square / years - mean * mean), wins: wins / years };
}

/** Company figures: a quarter ends, the figure comes out six weeks later, and the price reacts that week. */
export const QUARTER = 13;
export const OUT = 6;
export const YEAR = 52;
export const publications = (week: number) => (week < OUT ? 0 : Math.floor((week - OUT) / QUARTER) + 1);
