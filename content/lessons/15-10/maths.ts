import type { createRng } from "@/lib/quant/rng";

/* ---------- the sheet of a school trip ---------- */

export type Name = "km" | "perKm" | "hours" | "wage" | "pupils" | "entry" | "fuel" | "driver" | "coach" | "share" | "price";
export const INPUTS: Name[] = ["km", "perKm", "hours", "wage", "pupils", "entry"];
export const TRIP = { km: 200, perKm: 0.9, hours: 8, wage: 30, pupils: 30, entry: 6 };

/** The sheet from top to bottom: the value of each line, and the slope on each arrow into it. */
export function sheet(input: typeof TRIP) {
  const { km, perKm, hours, wage, pupils, entry } = input;
  const fuel = km * perKm;
  const driver = hours * wage;
  const coach = fuel + driver;
  const share = coach / pupils;
  const values: Record<Name, number> = { ...input, fuel, driver, coach, share, price: share + entry };
  const steps: { to: Name; from: [Name, number][] }[] = [
    { to: "fuel", from: [["km", perKm], ["perKm", km]] },
    { to: "driver", from: [["hours", wage], ["wage", hours]] },
    { to: "coach", from: [["fuel", 1], ["driver", 1]] },
    { to: "share", from: [["coach", 1 / pupils], ["pupils", -coach / pupils ** 2]] },
    { to: "price", from: [["share", 1], ["entry", 1]] },
  ];
  return { values, steps };
}
type Slopes = Partial<Record<Name, number>>;
/** Slope of every line in one input, walking forwards. */
export function forwards(input: typeof TRIP, moved: Name) {
  const slopes: Slopes = Object.fromEntries(INPUTS.map((n) => [n, n === moved ? 1 : 0]));
  for (const { to, from } of sheet(input).steps) slopes[to] = from.reduce((s, [n, d]) => s + d * (slopes[n] ?? 0), 0);
  return slopes;
}
/** Slope of the price in every line, in one walk back. */
export function backwards(input: typeof TRIP) {
  const slopes: Slopes = { price: 1 };
  for (const { to, from } of [...sheet(input).steps].reverse()) for (const [n, d] of from) slopes[n] = (slopes[n] ?? 0) + (slopes[to] ?? 0) * d;
  return slopes;
}

/* ---------- the order of matrix products ---------- */

export const TABLES = 12;
export const SIZE = 100;
/** Multiplications of a chain: a first table (results by 100), then twelve tables, the last one (100 by inputs). */
export function multiplications(results: number, inputs: number, from: "result" | "inputs", size = SIZE, tables = TABLES) {
  const done = [0];
  for (let k = 1; k <= tables; k++) {
    const last = k === tables;
    const cost = from === "result" ? results * size * (last ? inputs : size) : (last ? results : size) * size * inputs;
    done.push(done[k - 1] + cost);
  }
  return done;
}

/* ---------- a program that counts its steps ---------- */

/** One step: its value, and for each source the slope. */
interface Step {
  value: number;
  from: [number, number][];
}
export class Tape {
  steps: Step[] = [];
  put(value: number, ...from: [number, number][]) {
    this.steps.push({ value, from });
    return this.steps.length - 1;
  }
  at = (i: number) => this.steps[i].value;
  add = (a: number, b: number) => this.put(this.at(a) + this.at(b), [a, 1], [b, 1]);
  mul = (a: number, b: number) => this.put(this.at(a) * this.at(b), [a, this.at(b)], [b, this.at(a)]);
  times = (a: number, c: number) => this.put(this.at(a) * c, [a, c]);
  plus = (a: number, c: number) => this.put(this.at(a) + c, [a, 1]);
  exp = (a: number) => this.put(Math.exp(this.at(a)), [a, Math.exp(this.at(a))]);
  above = (a: number) => this.put(Math.max(this.at(a), 0), [a, this.at(a) > 0 ? 1 : 0]);
  sweep(result: number) {
    const bar = new Float64Array(this.steps.length);
    bar[result] = 1;
    for (let i = result; i >= 0; i--) for (const [j, slope] of this.steps[i].from) bar[j] += bar[i] * slope;
    return bar;
  }
  /** Work of the program, and of one sweep: a product and a sum for each arrow. */
  work = () => ({ program: this.steps.filter((s) => s.from.length > 0).length, sweep: 2 * this.steps.reduce((n, s) => n + s.from.length, 0) });
}

export const CALL = { S: 100, K: 100, r: 0.05, sigma: 0.2 };
/** Call on the average of m equally spaced dates in one year, with a volatility for each piece. One path. */
export function averageCall(tape: Tape, vols: number[], z: ArrayLike<number>) {
  const dt = 1 / vols.length;
  const S = tape.put(CALL.S);
  const r = tape.put(CALL.r);
  const v = vols.map((x) => tape.put(x));
  let log = -1;
  let total = -1;
  v.forEach((vol, m) => {
    const drift = tape.times(tape.add(r, tape.times(tape.mul(vol, vol), -0.5)), dt);
    const move = tape.add(drift, tape.times(vol, Math.sqrt(dt) * z[m]));
    log = log < 0 ? move : tape.add(log, move);
    const price = tape.mul(S, tape.exp(log));
    total = total < 0 ? price : tape.add(total, price);
  });
  const paid = tape.above(tape.plus(tape.times(total, dt), -CALL.K));
  return { result: tape.mul(paid, tape.exp(tape.times(r, -1))), S, r, v };
}
/** Work for the price with all slopes, in units of one price, for a program with so many inputs. */
export function workFor(inputs: number) {
  const tape = new Tape();
  const months = Math.max(1, inputs - 2);
  averageCall(tape, Array(months).fill(CALL.sigma), Array(months).fill(0.3));
  const { program, sweep } = tape.work();
  const extra = sweep / program;
  return { bumps: 1 + 2 * inputs, forwards: 1 + inputs * extra, back: 1 + extra };
}
/** Average slopes in the volatility of each month, one sweep back per path. */
export function monthlyVegas(rng: ReturnType<typeof createRng>, paths: number, months = 12) {
  const sum = new Float64Array(months);
  const dt = 1 / months;
  const prices = new Float64Array(months);
  const z = new Float64Array(months);
  const { S, K, r, sigma } = CALL;
  for (let i = 0; i < paths; i++) {
    let log = 0;
    let total = 0;
    for (let m = 0; m < months; m++) {
      z[m] = rng.normal();
      log += (r - (sigma * sigma) / 2) * dt + sigma * Math.sqrt(dt) * z[m];
      prices[m] = S * Math.exp(log);
      total += prices[m];
    }
    if (total * dt <= K) continue;
    let later = 0;
    for (let m = months - 1; m >= 0; m--) {
      later += Math.exp(-r) * dt * prices[m];
      sum[m] += later * (Math.sqrt(dt) * z[m] - sigma * dt);
    }
  }
  return sum.map((x) => x / paths);
}
