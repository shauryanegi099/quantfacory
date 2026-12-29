import type { Rng } from "@/lib/quant/rng";

/** One day at the beach car park: temperature, weekend or not, cars at noon. */
export type Day = { temp: number; weekend: number; cars: number };
export const EIGHT: Day[] = [14, 16, 18, 20, 24, 26, 28, 30].map((temp, i) => ({ temp, weekend: [1, 0, 0, 1, 1, 0, 1, 0][i], cars: [20, 20, 20, 20, 180, 60, 180, 60][i] }));
export const trueCars = (temp: number, weekend: number) => (temp <= 22 ? 20 : weekend ? 180 : 60);

export const average = (v: number[]) => v.reduce((s, x) => s + x, 0) / Math.max(v.length, 1);

/** What a cut brings: the fall of the sum of squared misses. */
export function gain(left: number[], right: number[]): number {
  if (!left.length || !right.length) return 0;
  return ((left.length * right.length) / (left.length + right.length)) * (average(left) - average(right)) ** 2;
}

export type Tree = { value: number; days: number; cut?: { column: "temp" | "weekend"; at: number; brings: number }; low?: Tree; high?: Tree };

/** Greedy tree: in every group take the question that brings most, up to `depth` questions in a row. */
export function grow(days: Day[], depth: number, smallest = 1): Tree {
  const node: Tree = { value: average(days.map((d) => d.cars)), days: days.length };
  if (depth === 0) return node;
  let best = 1e-9;
  for (const column of ["temp", "weekend"] as const) {
    const values = [...new Set(days.map((d) => d[column]))].sort((a, b) => a - b);
    for (let i = 0; i + 1 < values.length; i++) {
      const at = (values[i] + values[i + 1]) / 2;
      const low = days.filter((d) => d[column] < at).map((d) => d.cars);
      const high = days.filter((d) => d[column] > at).map((d) => d.cars);
      if (Math.min(low.length, high.length) < smallest) continue;
      const brings = gain(low, high);
      if (brings > best * (1 + 1e-9)) {
        best = brings;
        node.cut = { column, at, brings };
      }
    }
  }
  if (node.cut) {
    const { column, at } = node.cut;
    node.low = grow(days.filter((d) => d[column] < at), depth - 1, smallest);
    node.high = grow(days.filter((d) => d[column] > at), depth - 1, smallest);
  }
  return node;
}
/** The forecast of a tree, of which only the first `levels` questions are asked. */
export function ask(tree: Tree, temp: number, weekend: number, levels = 99): number {
  if (!tree.cut || levels <= 0) return tree.value;
  const next = (tree.cut.column === "temp" ? temp : weekend) < tree.cut.at ? tree.low! : tree.high!;
  return ask(next, temp, weekend, levels - 1);
}
export const groups = (tree: Tree, levels = 99): number => (!tree.cut || levels <= 0 ? 1 : groups(tree.low!, levels - 1) + groups(tree.high!, levels - 1));

/** Least squares with a number for "above 22 degrees" and a number for "weekend". */
export function addUp(days: Day[]): [number, number, number] {
  const m = Array.from({ length: 3 }, () => [0, 0, 0, 0]);
  for (const d of days) {
    const x = [1, Number(d.temp > 22), d.weekend];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) m[i][j] += x[i] * x[j];
      m[i][3] += x[i] * d.cars;
    }
  }
  for (let i = 0; i < 3; i++)
    for (let k = 0; k < 3; k++) {
      if (k === i) continue;
      const f = m[k][i] / m[i][i];
      for (let j = i; j < 4; j++) m[k][j] -= f * m[i][j];
    }
  return [m[0][3] / m[0][0], m[1][3] / m[1][1], m[2][3] / m[2][2]];
}

/** Variance left by endlessly many full trees on one column, each grown on the share q of the days, against one tree. */
export const floorOf = (q: number) => q / (2 - q);
export const varianceOf = (q: number, trees: number) => floorOf(q) + (1 - floorOf(q)) / trees;

export const LEVELS = 16;
export const LEVEL_SIZE = Float64Array.from({ length: LEVELS }, (_, l) => (l - (LEVELS - 1) / 2) / Math.sqrt((LEVELS ** 2 - 1) / 12));

/** Boosting with one question per round, on columns with 16 equally likely levels. Shares explained after 0, 1, 2, … rounds. */
export function boosted(rng: Rng, days: number, columns: number, share: number, real: number, rate: number, rounds: number) {
  const slope = share ? Math.sqrt(share / (1 - share) / real) : 0;
  const x = Array.from({ length: columns }, () => Uint8Array.from({ length: days }, () => Math.floor(rng.uniform() * LEVELS)));
  const rest = Float64Array.from({ length: days }, (_, i) => {
    let y = rng.normal();
    for (let j = 0; j < real; j++) y += slope * LEVEL_SIZE[x[j][i]];
    return y;
  });
  let base = 0;
  for (const y of rest) base += y / days;
  let total = 0;
  for (let i = 0; i < days; i++) {
    rest[i] -= base;
    total += rest[i] ** 2;
  }
  const count = x.map((column) => {
    const c = new Float64Array(LEVELS);
    for (const l of column) c[l]++;
    return c;
  });
  const table = Array.from({ length: columns }, () => new Float64Array(LEVELS));
  const own = new Float64Array(rounds + 1);
  const fresh = new Float64Array(rounds + 1);
  const left = (squares: number) => 1 - squares / total;
  const next = () => {
    // Average squared distance from the truth, over all levels, which are independent between columns.
    let middle = base;
    let spread = 0;
    for (let j = 0; j < columns; j++) {
      let m = 0;
      let s = 0;
      for (let l = 0; l < LEVELS; l++) {
        const d = table[j][l] - (j < real ? slope * LEVEL_SIZE[l] : 0);
        m += d / LEVELS;
        s += (d * d) / LEVELS;
      }
      middle += m;
      spread += s - m * m;
    }
    return 1 - (1 + middle * middle + spread) / (1 + slope * slope * real);
  };
  fresh[0] = next();
  let squares = total;
  const sum = new Float64Array(LEVELS);
  for (let round = 1; round <= rounds; round++) {
    let best = 0;
    let [bj, bl, low, high] = [0, 0, 0, 0];
    let all = 0;
    for (let i = 0; i < days; i++) all += rest[i];
    for (let j = 0; j < columns; j++) {
      sum.fill(0);
      const column = x[j];
      for (let i = 0; i < days; i++) sum[column[i]] += rest[i];
      let [s, c] = [0, 0];
      for (let l = 0; l < LEVELS - 1; l++) {
        s += sum[l];
        c += count[j][l];
        const a = s / c;
        const b = (all - s) / (days - c);
        const brings = ((c * (days - c)) / days) * (a - b) ** 2;
        if (brings > best) [best, bj, bl, low, high] = [brings, j, l, a, b];
      }
    }
    squares = 0;
    for (let i = 0; i < days; i++) {
      rest[i] -= rate * (x[bj][i] <= bl ? low : high);
      squares += rest[i] ** 2;
    }
    for (let l = 0; l < LEVELS; l++) table[bj][l] += rate * (l <= bl ? low : high);
    own[round] = left(squares);
    fresh[round] = next();
  }
  return { own, fresh };
}
