import type { createRng } from "@/lib/quant/rng";

type Rng = ReturnType<typeof createRng>;
const wait = (rng: Rng, rate: number) => -Math.log(1 - rng.uniform()) / rate;

/** Average time until an order with `ahead` orders before it is filled, while its price stays the best one. */
export function waitTime(ahead: number, hits: number, leave: number) {
  let sum = 0;
  for (let k = 0; k <= ahead; k++) sum += 1 / (hits + k * leave);
  return sum;
}

/** Average number of orders ahead at equally spaced times, by small steps in time. */
export function aheadOnAverage(ahead: number, hits: number, leave: number, seconds: number, points: number) {
  const chance = new Float64Array(ahead + 1);
  chance[ahead] = 1;
  const out = new Float64Array(points + 1);
  const parts = 40;
  const dt = seconds / points / parts;
  for (let i = 0; i <= points; i++) {
    for (let k = 0; k <= ahead; k++) out[i] += k * chance[k];
    for (let j = 0; j < parts; j++)
      for (let k = 0; k <= ahead; k++) {
        const from = k < ahead ? (hits + (k + 1) * leave) * chance[k + 1] : 0;
        chance[k] += dt * (from - (hits + k * leave) * chance[k]);
      }
  }
  return out;
}

export const LEVELS = 27;
const REACH = 6;

export type LiveBook = { bids: Uint8Array[]; asks: Uint8Array[]; ahead: Float64Array; filled: number; place: number };

/**
 * A book of single orders. Limit orders come at every price up to REACH ticks from the other side,
 * market orders hit the first order of the best price, and each waiting order may be withdrawn.
 */
export function liveBook(o: { ahead: number; hits: number; buys: number; limits: number; leave: number; seconds: number; frames: number }, rng: Rng): LiveBook {
  const place = 10;
  const bid = new Uint8Array(LEVELS);
  const ask = new Uint8Array(LEVELS);
  for (let i = 0; i < REACH; i++) {
    bid[place - i] = i ? 7 + Math.floor(7 * rng.uniform()) : o.ahead + 1;
    ask[place + 1 + i] = i ? 7 + Math.floor(7 * rng.uniform()) : 12;
  }
  let ahead = o.ahead;
  let filled = Infinity;
  const bids: Uint8Array[] = [];
  const asks: Uint8Array[] = [];
  const path = new Float64Array(o.frames + 1);
  let t = 0;
  let next = 0;
  for (;;) {
    let best = LEVELS - 1;
    while (best >= 0 && !bid[best]) best--;
    let low = 0;
    while (low < LEVELS && !ask[low]) low++;
    let waiting = 0;
    for (let i = 0; i < LEVELS; i++) waiting += bid[i] + ask[i];
    if (filled === Infinity) waiting--; // you do not withdraw
    const rates = [o.limits * REACH, o.limits * REACH, o.hits, o.buys, o.leave * waiting];
    const total = rates.reduce((s, v) => s + v, 0);
    t += wait(rng, total);
    while (next <= o.frames && (next * o.seconds) / o.frames < t) {
      bids.push(bid.slice());
      asks.push(ask.slice());
      path[next] = filled === Infinity ? ahead : -1;
      next++;
    }
    if (next > o.frames) break;
    let u = rng.uniform() * total;
    let kind = 0;
    while (kind < 4 && u >= rates[kind]) u -= rates[kind++];
    const step = 1 + Math.floor(rng.uniform() * REACH);
    if (kind === 0) {
      const p = Math.min(low, best + REACH) - step;
      if (p >= 0 && bid[p] < 60) bid[p]++;
    } else if (kind === 1) {
      const p = Math.max(best, low - REACH) + step;
      if (p < LEVELS && ask[p] < 60) ask[p]++;
    } else if (kind === 2 && best >= 0) {
      bid[best]--;
      if (best === place && filled === Infinity) {
        if (ahead) ahead--;
        else filled = t;
      }
    } else if (kind === 3 && low < LEVELS) ask[low]--;
    else if (kind === 4) {
      let pick = Math.floor(rng.uniform() * waiting);
      for (let i = 0; i < LEVELS; i++) {
        const mine = i === place && filled === Infinity ? 1 : 0;
        const n = bid[i] - mine;
        if (pick < n) {
          bid[i]--;
          if (mine && pick < ahead) ahead--;
          break;
        }
        pick -= n;
        if (pick < ask[i]) {
          ask[i]--;
          break;
        }
        pick -= ask[i];
      }
    }
  }
  return { bids, asks, ahead: path, filled, place };
}

/** Correlation of two successive changes of the trade price. */
export const bounceCorrelation = (spread: number, news: number, follow: number) =>
  (-(spread ** 2 / 4) * (1 - follow) ** 2) / (news ** 2 + (spread ** 2 / 2) * (1 - follow));

/**
 * Times of a self-exciting process on [0, end], by thinning. Starts `warm` before 0.
 * An event counts as called by an earlier one with the share of the rate that earlier events add.
 */
export function selfExciting(outside: number, branch: number, fade: number, end: number, rng: Rng, warm = 0) {
  const times: number[] = [];
  const called: boolean[] = [];
  let t = -warm;
  let extra = 0;
  for (;;) {
    const top = outside + extra;
    const w = wait(rng, top);
    t += w;
    if (t > end) return { times, called };
    extra *= Math.exp(-fade * w);
    const u = rng.uniform() * top;
    if (u >= outside + extra) continue;
    if (t >= 0) {
      times.push(t);
      called.push(u >= outside);
    }
    extra += branch * fade;
  }
}

/** Variance of the count in a window, divided by its average, for a self-exciting process that has run for long. */
export function countRatio(branch: number, fade: number, window: number) {
  const k = 1 / (1 - branch);
  const g = fade * (1 - branch);
  return k * k + ((1 - k * k) * (1 - Math.exp(-g * window))) / (g * window);
}
