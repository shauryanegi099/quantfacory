import type { Rng } from "@/lib/quant/rng";

/** Chance that a walk from a reaches the goal before 0. */
export function reachGoal(p: number, a: number, goal: number): number {
  if (Math.abs(p - 0.5) < 1e-12) return a / goal;
  if (p > 0.5) {
    const r = (1 - p) / p;
    return (1 - r ** a) / (1 - r ** goal);
  }
  const r = p / (1 - p);
  return (r ** (goal - a) - r ** goal) / (1 - r ** goal);
}

/** Average number of steps until 0 or the goal. */
export const averageSteps = (p: number, a: number, goal: number) =>
  Math.abs(p - 0.5) < 1e-12 ? a * (goal - a) : (goal * reachGoal(p, a, goal) - a) / (2 * p - 1);

/** Exact shares at 0 and at the goal after every `each` steps. */
export function sharesOverTime(p: number, a: number, goal: number, steps: number, each: number) {
  let at = new Float64Array(goal + 1);
  let next = new Float64Array(goal + 1);
  at[a] = 1;
  const zero = [0];
  const top = [0];
  let [z, g] = [0, 0];
  for (let t = 1; t <= steps; t++) {
    next.fill(0);
    for (let x = 1; x < goal; x++) {
      next[x + 1] += p * at[x];
      next[x - 1] += (1 - p) * at[x];
    }
    z += next[0];
    g += next[goal];
    next[0] = next[goal] = 0;
    [at, next] = [next, at];
    if (t % each === 0) {
      zero.push(z);
      top.push(g);
    }
  }
  return { zero, top };
}

/** One walk until it is absorbed. Keeps every `each`-th place. */
export function walk(rng: Rng, p: number, a: number, goal: number, steps: number, each: number, keep: boolean) {
  let x = a;
  const places = [a];
  for (let t = 1; t <= steps; t++) {
    x += rng.uniform() < p ? 1 : -1;
    const over = x === 0 || x === goal;
    if (keep && (t % each === 0 || over)) places.push(x);
    if (over) return { places, end: t, x };
  }
  return { places, end: Infinity, x };
}

/** Every inner point asks its two neighbours, again and again. */
export function ask(p: number, goal: number, sweeps: number) {
  const chance = [Float64Array.from({ length: goal + 1 }, (_, a) => (a === goal ? 1 : 0))];
  const steps = [new Float64Array(goal + 1)];
  for (let k = 0; k < sweeps; k++) {
    const [h, d] = [chance[k], steps[k]];
    chance.push(h.map((v, a) => (a === 0 || a === goal ? v : p * h[a + 1] + (1 - p) * h[a - 1])));
    steps.push(d.map((v, a) => (a === 0 || a === goal ? v : 1 + p * d[a + 1] + (1 - p) * d[a - 1])));
  }
  return { chance, steps };
}

/** The trading evaluation: pass at +8%, fail at -5%, every day moves by `size` %. */
export const UP = 8;
export const DOWN = 5;
export const upChance = (sharpe: number) => 0.5 * (1 + sharpe / Math.sqrt(252));
export const passes = (sharpe: number, size: number) => reachGoal(upChance(sharpe), DOWN / size, (UP + DOWN) / size);
export const daysNeeded = (sharpe: number, size: number) => averageSteps(upChance(sharpe), DOWN / size, (UP + DOWN) / size);
