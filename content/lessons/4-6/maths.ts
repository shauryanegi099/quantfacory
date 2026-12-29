import { binomialPmf } from "@/lib/quant/binomial";
import { createRng } from "@/lib/quant/rng";

export const STEPS = 100;

/** What we watch of a walk that is x away from its start after t steps. */
export const WATCH: Record<string, (x: number, t: number) => number> = {
  price: (x) => 100 + x,
  square: (x) => x * x,
  level: (x, t) => x * x - t,
};

/** Exact average after `more` further steps from x at time t, when a step goes up with chance `up`. */
export function averageFrom(watch: string, x: number, t: number, more: number, up: number): number {
  const drift = (2 * up - 1) * more;
  const spread = more * (1 - (2 * up - 1) ** 2);
  if (watch === "price") return 100 + x + drift;
  return (x + drift) ** 2 + spread - (watch === "level" ? t + more : 0);
}

/** The same average by listing every possible future. For the unit test. */
export function averageByListing(watch: string, x: number, t: number, more: number, up: number): number {
  let sum = 0;
  const chance = binomialPmf(more, up);
  for (let k = 0; k <= more; k++) sum += chance[k] * WATCH[watch](x + 2 * k - more, t + more);
  return sum;
}

export type Rule = "hold" | "profit" | "loss" | "down";
export const TARGET = 3;
export const FLOOR = -5;

/** Is the player still in the game at this result, and with how much per round? */
export const stops = (rule: string, s: number) => (rule === "profit" && s >= TARGET) || (rule === "loss" && s <= FLOOR);
export const stake = (rule: string, s: number) => (rule === "down" ? 1 + Math.max(0, -s) : 1);

/** Exact average gain after each round, and the exact chance of ending with a gain (not for "down"). */
export function exactGains(rule: string, up: number, rounds = STEPS) {
  let at = new Map<number, number>([[0, 1]]);
  let won = 0;
  const mean = new Float64Array(rounds + 1);
  for (let t = 0; t < rounds; t++) {
    const next = new Map<number, number>();
    let staked = 0;
    for (const [s, chance] of at) {
      staked += chance * stake(rule, s);
      for (const [to, p] of [[s + 1, up], [s - 1, 1 - up]]) {
        if (stops(rule, to)) won += to > 0 ? chance * p : 0;
        else next.set(to, (next.get(to) ?? 0) + chance * p);
      }
    }
    mean[t + 1] = mean[t] + staked * (2 * up - 1);
    at = next;
  }
  for (const [s, chance] of at) if (s > 0) won += chance;
  return { mean, won };
}

export const TICKETS = 200;
export const PRIZES = 40;

/** Exact chance that the share of winning tickets left ever reaches the level, before the last ticket is sold. */
export function chanceOfMoment(level: number): number {
  // waiting[w]: chance that w winners are left and the moment has not come yet
  let waiting = new Float64Array(PRIZES + 1);
  waiting[PRIZES] = PRIZES / TICKETS >= level ? 0 : 1;
  for (let sold = 0; sold < TICKETS - 1; sold++) {
    const left = TICKETS - sold;
    const next = new Float64Array(PRIZES + 1);
    for (let w = 0; w <= PRIZES; w++) {
      if (!waiting[w]) continue;
      if (w > 0) next[w - 1] += (waiting[w] * w) / left;
      if (left > w) next[w] += (waiting[w] * (left - w)) / left;
    }
    for (let w = 0; w <= PRIZES; w++) if (w / (left - 1) >= level) next[w] = 0;
    waiting = next;
  }
  return 1 - waiting.reduce((a, b) => a + b, 0);
}

/** One evening at the tombola: winners left after each ticket, when we buy, and whether we win. */
export function evening(rng: ReturnType<typeof createRng>, level: number) {
  const share = new Float64Array(TICKETS);
  let left = PRIZES;
  let bought = -1;
  let win = false;
  for (let sold = 0; sold < TICKETS; sold++) {
    const tickets = TICKETS - sold;
    share[sold] = left / tickets;
    const isWinner = rng.uniform() < left / tickets;
    if (bought < 0 && (share[sold] >= level || sold === TICKETS - 1)) {
      bought = sold;
      win = isWinner;
    }
    if (isWinner) left--;
  }
  return { share, bought, came: share[bought] >= level, win };
}
