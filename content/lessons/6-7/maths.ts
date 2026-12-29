import { createRng } from "@/lib/quant/rng";

/** Hours between the two sightings of the cat, and how far it typically gets in one hour, in metres. */
export const HOURS = 4;
export const WALK = 100;

export const freeSd = (t: number) => WALK * Math.sqrt(t);
export const bridgeSd = (t: number) => WALK * Math.sqrt((t * (HOURS - t)) / HOURS);

/** Paths from 0. With `end`, each path is tilted so that it stops there. */
export function walks(count: number, steps: number, end: number | null, seed: number): Float64Array[] {
  const rng = createRng(seed);
  const jump = WALK * Math.sqrt(HOURS / steps);
  return Array.from({ length: count }, () => {
    const p = new Float64Array(steps + 1);
    for (let i = 1; i <= steps; i++) p[i] = p[i - 1] + jump * rng.normal();
    if (end === null) return p;
    const off = end - p[steps];
    return p.map((v, i) => v + (off * i) / steps);
  });
}

export const LEVELS = 10;
/** Lévy's construction on [0, 1]: level 0 is the straight line to a normal end point. */
export function levy(seed: number, levels = LEVELS): { paths: Float64Array[]; largest: number[] } {
  const rng = createRng(seed);
  let path = Float64Array.of(0, rng.normal());
  const paths = [path];
  const largest = [Math.abs(path[1])];
  for (let n = 1; n <= levels; n++) {
    const spread = 2 ** (-(n + 1) / 2);
    const next = new Float64Array(2 ** n + 1);
    let top = 0;
    for (let i = 0; i < path.length; i++) {
      next[2 * i] = path[i];
      if (i + 1 < path.length) {
        const move = spread * rng.normal();
        top = Math.max(top, Math.abs(move));
        next[2 * i + 1] = (path[i] + path[i + 1]) / 2 + move;
      }
    }
    path = next;
    paths.push(path);
    largest.push(top);
  }
  return { paths, largest };
}

/** From some level on, no change is larger than this. */
export const bound = (n: number) => 2 ** (-(n + 1) / 2) * 2 * Math.sqrt(n * Math.LN2);

/** Chance that a bridge between two points at distances a and b above a barrier touches it. */
export const touch = (a: number, b: number, vol: number, T = 1) => (a <= 0 || b <= 0 ? 1 : Math.exp((-2 * a * b) / (vol * vol * T)));

export const FINE = 160;
/** Bridges over one day between two closes, measured from the barrier in percent. */
export function days(count: number, a: number, b: number, vol: number, seed: number): { path: Float64Array; hit: boolean }[] {
  const rng = createRng(seed);
  const jump = vol / Math.sqrt(FINE);
  return Array.from({ length: count }, () => {
    const p = new Float64Array(FINE + 1);
    for (let i = 1; i <= FINE; i++) p[i] = p[i - 1] + jump * rng.normal();
    const end = p[FINE];
    let safe = 1;
    for (let i = 0; i <= FINE; i++) {
      p[i] += a + ((b - a - end) * i) / FINE;
      // Between two drawn points the same formula decides, over a step of 1/FINE of a day.
      if (i) safe *= 1 - touch(p[i - 1], p[i], vol, 1 / FINE);
    }
    return { path: p, hit: rng.uniform() > safe };
  });
}
