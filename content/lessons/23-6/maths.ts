import { createRng } from "@/lib/quant/rng";

export const VOL = 0.2;
export const LEND = 0.02;
export const BORROW = 0.06;

export type Contract = "call" | "put" | "both" | "spread" | "call95" | "call105";
export const PAYS: Record<Contract, (S: number) => number> = {
  call: (S) => Math.max(S - 100, 0),
  put: (S) => Math.max(100 - S, 0),
  both: (S) => Math.abs(S - 100),
  spread: (S) => Math.max(S - 95, 0) - Math.max(S - 105, 0),
  call95: (S) => Math.max(S - 95, 0),
  call105: (S) => Math.max(S - 105, 0),
};

const NX = 321;
const LOW = Math.log(100) - 1.2;
const HIGH = Math.log(100) + 1.2;
export const LEVELS = 40;
export const GRID = Float64Array.from({ length: NX }, (_, i) => Math.exp(LOW + ((HIGH - LOW) * i) / (NX - 1)));

export interface Solution {
  /** Value of the copy; level 0 is the end, the last level is today, one year earlier. */
  value: Float64Array[];
  /** Money held in shares. */
  money: Float64Array[];
}

/** Values of a copy that borrows at R and lends at r, solved back from the end. sign = -1 gives the buyer's side. */
export function solve(contract: Contract, r: number, R: number, sign = 1): Solution {
  const dx = (HIGH - LOW) / (NX - 1);
  const sub = Math.ceil(1 / LEVELS / ((0.8 * dx * dx) / (VOL * VOL)));
  const dt = 1 / LEVELS / sub;
  let V = GRID.map((S) => sign * PAYS[contract](S));
  const slope = (U: Float64Array) => {
    const out = new Float64Array(NX);
    for (let i = 1; i < NX - 1; i++) out[i] = (U[i + 1] - U[i - 1]) / 2 / dx;
    out[0] = out[1];
    out[NX - 1] = (3 * U[NX - 1] - 4 * U[NX - 2] + U[NX - 3]) / 2 / dx;
    return out;
  };
  const value = [V];
  const money = [slope(V)];
  for (let level = 0; level < LEVELS; level++) {
    for (let k = 0; k < sub; k++) {
      const p = slope(V);
      const next = new Float64Array(NX);
      for (let i = 0; i < NX; i++) {
        // at the edges the payoff is a line in S, so the second derivative in log price equals the first
        const bend = i === 0 || i === NX - 1 ? p[i] : (V[i + 1] - 2 * V[i] + V[i - 1]) / dx / dx;
        next[i] = V[i] + dt * (0.5 * VOL * VOL * (bend - p[i]) + r * p[i] - r * V[i] + (R - r) * Math.max(p[i] - V[i], 0));
      }
      V = next;
    }
    value.push(V);
    money.push(slope(V));
  }
  if (sign < 0) return { value: value.map((v) => v.map((x) => -x)), money: money.map((v) => v.map((x) => -x)) };
  return { value, money };
}

/** Reads a row of the grid at the price S. */
export function read(row: Float64Array, S: number): number {
  const x = ((Math.log(S) - LOW) / (HIGH - LOW)) * (NX - 1);
  const i = Math.max(0, Math.min(NX - 2, Math.floor(x)));
  return row[i] + (x - i) * (row[i + 1] - row[i]);
}

export const seller = (c: Contract, R = BORROW, r = LEND) => read(solve(c, r, R).value[LEVELS], 100);
export const buyer = (c: Contract, R = BORROW, r = LEND) => read(solve(c, r, R, -1).value[LEVELS], 100);

export interface Hedge {
  time: Float64Array;
  price: Float64Array;
  /** Value of the copy that starts with enough, and of the one that starts with the price at 2%. */
  enough: Float64Array;
  little: Float64Array;
  /** What the first copy owes the bank. */
  owed: Float64Array;
  pays: number;
}

/** A sold call, hedged once a day for a year with a bank that pays 2% and asks 6%. */
export function hedge(seed: number): Hedge {
  const rng = createRng(seed);
  const n = 252;
  const s = solve("call", LEND, BORROW);
  const out: Hedge = {
    time: Float64Array.from({ length: n + 1 }, (_, i) => i / n),
    price: new Float64Array(n + 1).fill(100),
    enough: new Float64Array(n + 1).fill(read(s.value[LEVELS], 100)),
    little: new Float64Array(n + 1).fill(seller("call", LEND)),
    owed: new Float64Array(n + 1),
    pays: 0,
  };
  const grow = (cash: number) => (cash * (cash < 0 ? BORROW : LEND)) / n;
  for (let i = 0; i <= n; i++) {
    const S = out.price[i];
    const at = (1 - i / n) * LEVELS;
    const k = Math.min(LEVELS - 1, Math.floor(at));
    const held = read(s.money[k], S) + (at - k) * (read(s.money[k + 1], S) - read(s.money[k], S));
    out.owed[i] = Math.max(held - out.enough[i], 0);
    if (i === n) break;
    const next = S * Math.exp(0.05 / n + (VOL * rng.normal()) / Math.sqrt(n));
    out.price[i + 1] = next;
    for (const v of [out.enough, out.little]) v[i + 1] = v[i] + held * (next / S - 1) + grow(v[i] - held);
  }
  out.pays = PAYS.call(out.price[n]);
  return out;
}
