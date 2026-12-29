import { createRng } from "@/lib/quant/rng";

export type Contract = "butterfly" | "spread" | "call";
export const PAYS: Record<Contract, (S: number) => number> = {
  butterfly: (S) => Math.max(S - 90, 0) - 2 * Math.max(S - 100, 0) + Math.max(S - 110, 0),
  spread: (S) => Math.max(S - 95, 0) - Math.max(S - 105, 0),
  call: (S) => Math.max(S - 100, 0),
};

export const YEARS = 0.5;
export const LEVELS = 48;
const HALF = 0.9;

export interface Table {
  S: Float64Array;
  /** Row 0 is the last day, the last row is today. */
  value: Float64Array[];
  /** Second derivative in the price, times price squared. */
  bend: Float64Array[];
}

/** Seller's price if the volatility may be anything between low and high at every moment. */
export function solve(contract: Contract, low: number, high: number, nx = 241): Table {
  const dx = (2 * HALF) / (nx - 1);
  const sub = Math.ceil(YEARS / LEVELS / ((0.95 * dx * dx) / (high * high)));
  const dt = YEARS / LEVELS / sub;
  const S = Float64Array.from({ length: nx }, (_, i) => 100 * Math.exp(-HALF + i * dx));
  const curve = (V: Float64Array) => {
    const out = new Float64Array(nx);
    for (let i = 1; i < nx - 1; i++) out[i] = (V[i + 1] - 2 * V[i] + V[i - 1]) / dx / dx - (V[i + 1] - V[i - 1]) / 2 / dx;
    return out;
  };
  let V = S.map(PAYS[contract]);
  const value = [V];
  const bend = [curve(V)];
  for (let k = 0; k < LEVELS; k++) {
    for (let j = 0; j < sub; j++) {
      const c = curve(V);
      V = V.map((v, i) => v + ((dt * (c[i] > 0 ? high : low) ** 2) / 2) * c[i]);
    }
    value.push(V);
    bend.push(curve(V));
  }
  return { S, value, bend };
}

/** Reads a row at the share price x. */
export function read(t: Table, row: Float64Array, x: number): number {
  const n = t.S.length;
  const at = ((Math.log(x / 100) + HALF) / (2 * HALF)) * (n - 1);
  const i = Math.max(0, Math.min(n - 2, Math.floor(at)));
  return row[i] + (at - i) * (row[i + 1] - row[i]);
}

export const price = (c: Contract, low: number, high: number) => {
  const t = solve(c, low, high);
  return read(t, t.value[LEVELS], 100);
};

export const N = 101;
export const X = Float64Array.from({ length: N }, (_, i) => -1 + (2 * i) / (N - 1));
export const TRUE = X.map((x) => 1 - Math.abs(x));

export type Start = "teeth" | "zero" | "high" | "random";
export function start(kind: Start, seed: number): Float64Array {
  const rng = createRng(seed);
  return X.map((x, i) => {
    if (i === 0 || i === N - 1) return 0;
    if (kind === "zero") return 0;
    if (kind === "high") return 1.6;
    if (kind === "random") return 1.6 * rng.uniform();
    const u = ((x + 1) * 5) / 2;
    return (Math.abs(u - Math.round(u)) * 2) / 5;
  });
}

/** The shorter of: one step to the left, one step to the right. */
export function rule(V: Float64Array): Float64Array {
  return V.map((_, i) => (i === 0 || i === N - 1 ? 0 : Math.min(V[i - 1], V[i + 1]) + 2 / (N - 1)));
}

export function repeat(kind: Start, seed: number, times: number) {
  const values = [start(kind, seed)];
  for (let k = 0; k < times; k++) values.push(rule(values[k]));
  return { values, error: values.map((V) => Math.max(...V.map((v, i) => Math.abs(v - TRUE[i])))) };
}
