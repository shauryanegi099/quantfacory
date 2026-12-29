import { dot, TABLE, times, toTable, total, VOL, volatility } from "../18-2/maths";

/** Three instruments: loudness (standard deviation) at full fader. */
export const LOUD = { names: ["Drums", "Bass", "Flute"], sd: [6, 3, 2] };
export const desk = (link: number) =>
  toTable(LOUD.sd, [
    [1, 0, 0],
    [0, 1, link],
    [0, link, 1],
  ]);

/** Share of the variance that each position brings in. They add up to 1. */
export function riskShares(w: number[], table: number[][]): number[] {
  const s = times(table, w);
  const v = dot(w, s);
  return w.map((x, i) => (x * s[i]) / v);
}
export const inverseVol = (table: number[][]) => {
  const x = table.map((row, i) => 1 / Math.sqrt(row[i]));
  return x.map((v) => v / total(x));
};
/** The mix whose risk shares equal the budget b, by solving for one weight after the other. */
export function equalRisk(table: number[][], b = table.map(() => 1 / table.length)): number[] {
  const w = table.map((row, i) => Math.sqrt(b[i] / row[i]));
  for (let round = 0; round < 300; round++)
    for (let i = 0; i < w.length; i++) {
      const c = dot(table[i], w) - table[i][i] * w[i];
      w[i] = (-c + Math.sqrt(c * c + 4 * table[i][i] * b[i])) / (2 * table[i][i]);
    }
  return w.map((v) => v / total(w));
}

/** Shares and bonds. Amounts are parts of the investor's money, for a volatility of 10%. */
export const PAIR = { sd: [16, 6], target: 10 };
export const pairTable = (link: number) => toTable(PAIR.sd, [[1, link], [link, 1]]);
/** The convex goal: half the variance minus budget times logarithm, in units of the target. */
export const goal = (y: number[], table: number[][], b: number[]) => dot(y, times(table, y)) / PAIR.target ** 2 / 2 - y.reduce((s, v, i) => s + b[i] * Math.log(v), 0);
/** Walk downhill: every position shrinks if it brings in more than its budget, and grows if less. */
export function descend(start: number[], table: number[][], b: number[], steps: number, rate = 0.25): number[][] {
  const path = [start];
  for (let k = 0; k < steps; k++) {
    const y = path[k];
    const s = times(table, y);
    path.push(
      y.map((v, i) => {
        const brings = (v * s[i]) / PAIR.target ** 2;
        return v * Math.exp((-rate * (brings - b[i])) / (brings + b[i]));
      }),
    );
  }
  return path;
}

export interface Merge {
  /** positions in the ordered list of the two parts, and the heights at which they start */
  x: [number, number];
  from: [number, number];
  height: number;
}
export interface Tree {
  order: number[];
  merges: Merge[];
  /** weights after each round of cuts, in the order of the list */
  stages: number[][];
}
/** The hierarchical method, step by step: distances, single linkage, order, cuts in halves. */
export function hierarchical(table: number[][]): Tree {
  const n = table.length;
  const d = table.map((row, i) => row.map((v, j) => Math.sqrt(Math.max(0, 0.5 * (1 - v / Math.sqrt(table[i][i] * table[j][j]))))));
  const far = d.map((a) => d.map((b) => Math.sqrt(a.reduce((s, v, k) => s + (v - b[k]) ** 2, 0))));
  let groups = d.map((_, i) => ({ items: [i], height: 0 }));
  const raw: { a: number[]; b: number[]; from: [number, number]; height: number }[] = [];
  while (groups.length > 1) {
    let best: [number, number, number] = [0, 1, Infinity];
    for (let i = 0; i < groups.length; i++)
      for (let j = i + 1; j < groups.length; j++) {
        const near = Math.min(...groups[i].items.flatMap((p) => groups[j].items.map((q) => far[p][q])));
        if (near < best[2] - 1e-12) best = [i, j, near];
      }
    const height = best[2];
    // the group with the earlier member stands on the left
    const [i, j] = Math.min(...groups[best[0]].items) < Math.min(...groups[best[1]].items) ? [best[0], best[1]] : [best[1], best[0]];
    raw.push({ a: groups[i].items, b: groups[j].items, from: [groups[i].height, groups[j].height], height });
    const joined = { items: [...groups[i].items, ...groups[j].items], height };
    groups = groups.map((g, k) => (k === i ? joined : g)).filter((_, k) => k !== j);
  }
  const order = groups[0].items;
  const middle = (items: number[]): number => {
    const m = raw.find((r) => r.a.length + r.b.length === items.length && [...r.a, ...r.b].every((v) => items.includes(v)));
    return m && items.length > 1 ? (middle(m.a) + middle(m.b)) / 2 : order.indexOf(items[0]);
  };
  const variance = (items: number[]) => {
    const w = items.map((i) => 1 / table[i][i]);
    const sum = total(w);
    return items.reduce((s, i, a) => s + items.reduce((r, j, b) => r + (w[a] * w[b] * table[i][j]) / sum / sum, 0), 0);
  };
  const weights = order.map(() => 1);
  const stages = [[...weights].map((v) => v / n)];
  let parts = [order.map((_, k) => k)];
  while (parts.some((p) => p.length > 1)) {
    const next: number[][] = [];
    for (const p of parts) {
      if (p.length === 1) {
        next.push(p);
        continue;
      }
      const [left, right] = [p.slice(0, Math.floor(p.length / 2)), p.slice(Math.floor(p.length / 2))];
      const [v1, v2] = [variance(left.map((k) => order[k])), variance(right.map((k) => order[k]))];
      for (const k of left) weights[k] *= 1 - v1 / (v1 + v2);
      for (const k of right) weights[k] *= v1 / (v1 + v2);
      next.push(left, right);
    }
    parts = next;
    // inside a part the money is spread evenly until the next cut
    stages.push(parts.flatMap((p) => p.map((k) => weights[k] / p.length)));
  }
  return { order, merges: raw.map((r) => ({ x: [middle(r.a), middle(r.b)], from: r.from, height: r.height })), stages };
}
/** Weights of the method in the original order of the assets. */
export function hierarchicalWeights(table: number[][]): number[] {
  const { order, stages } = hierarchical(table);
  const out = order.map(() => 0);
  stages[stages.length - 1].forEach((v, k) => (out[order[k]] = v));
  return out;
}

/** Eight assets in groups. Inside a group the correlation is given, between groups it is 0.1 unless said. */
export const GROUPS: Record<string, { sizes: number[]; links: number[]; between?: number; sd?: number[] }> = {
  even: { sizes: [4, 2, 2], links: [0.8, 0.5, 0.45] },
  uneven: { sizes: [5, 3], links: [0.8, 0.5] },
  none: { sizes: [1, 1, 1, 1, 1, 1, 1, 1], links: [], between: 0, sd: [20, 10, 20, 10, 20, 10, 20, 10] },
};
export function groupTable(name: string): number[][] {
  const { sizes, links, between = 0.1, sd = sizes.flatMap((s) => Array.from({ length: s }, () => 10)) } = GROUPS[name];
  const of = sizes.flatMap((s, g) => Array.from({ length: s }, () => g));
  return of.map((g, i) => of.map((h, j) => sd[i] * sd[j] * (i === j ? 1 : g === h ? links[g] : between)));
}
export { dot, TABLE, times, total, VOL, volatility };
