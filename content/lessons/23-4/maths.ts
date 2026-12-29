import { createRng, type Rng } from "@/lib/quant/rng";

/** Speed at which the lift of one event dies out, per minute. */
export const BETA = 2;

export interface Event {
  time: number;
  /** 0 for an event that came by itself, 1 for its children, and so on. */
  generation: number;
  /** Place of the parent in the list, or -1. */
  parent: number;
}

function poisson(mean: number, rng: Rng): number {
  if (mean > 30) return poisson(mean / 2, rng) + poisson(mean / 2, rng);
  let p = Math.exp(-mean);
  let sum = p;
  const u = rng.uniform();
  let k = 0;
  while (u > sum && k < 400) {
    k++;
    p *= mean / k;
    sum += p;
  }
  return k;
}

function follow(events: Event[], n: number, end: number, rng: Rng): Event[] {
  for (let i = 0; i < events.length; i++) {
    const kids = poisson(n, rng);
    for (let k = 0; k < kids; k++) {
      const time = events[i].time - Math.log(rng.uniform()) / BETA;
      if (time < end) events.push({ time, generation: events[i].generation + 1, parent: i });
    }
  }
  return events;
}

/** All events up to `end` minutes. `mu` come by themselves per minute, and each has `n` children on average. */
export function hawkes(mu: number, n: number, end: number, seed: number): Event[] {
  const rng = createRng(seed);
  const first = Array.from({ length: poisson(mu * end, rng) }, () => ({ time: end * rng.uniform(), generation: 0, parent: -1 }));
  return follow(first, n, end, rng);
}

/** One event at time 0 and everything that follows from it. */
export function family(n: number, seed: number): Event[] {
  return follow([{ time: 0, generation: 0, parent: -1 }], n, 1e9, createRng(seed));
}

/** Rate at the given times, after sorted event times. */
export function rate(at: ArrayLike<number>, times: number[], mu: number, n: number): Float64Array {
  const out = new Float64Array(at.length);
  let i = 0;
  let lift = 0;
  let last = 0;
  for (let k = 0; k < at.length; k++) {
    while (i < times.length && times[i] <= at[k]) {
      lift = lift * Math.exp(-BETA * (times[i] - last)) + n * BETA;
      last = times[i++];
    }
    out[k] = mu + lift * Math.exp(-BETA * (at[k] - last));
  }
  return out;
}

/** Variance of the number of events in w minutes over its mean. */
export function clumping(w: number, n: number): number {
  const slow = BETA * (1 - n);
  const big = 1 / (1 - n) ** 2;
  return big + ((1 - big) * (1 - Math.exp(-slow * w))) / (slow * w);
}

/** Chance that a family has k members, the first one included. */
export function familySize(k: number, n: number): number {
  let log = -n * k;
  for (let j = 2; j <= k; j++) log -= Math.log(j);
  return Math.exp(log + (k - 1) * Math.log(n * k || 1)) * (n === 0 && k > 1 ? 0 : 1);
}

/** Chance of k events if they are independent, with the given mean. */
export function independent(k: number, mean: number): number {
  let log = -mean + k * Math.log(mean);
  for (let j = 2; j <= k; j++) log -= Math.log(j);
  return Math.exp(log);
}

/** Numbers of events in windows of w minutes that follow each other. */
export function counts(times: number[], w: number, end: number): number[] {
  const out = new Array<number>(Math.floor(end / w)).fill(0);
  for (const t of times) {
    const i = Math.floor(t / w);
    if (i < out.length) out[i]++;
  }
  return out;
}
