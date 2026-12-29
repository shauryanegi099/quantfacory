import { createRng } from "@/lib/quant/rng";

export const ROWS = 16;
export const COLS = 24;
/** Numbers in one line of memory, as in the picture. */
export const LINE = 8;
export type Order = "rows" | "cols" | "shuffled";

/** The places of the table in the order in which a program reads them. */
export function reading(order: Order, rows: number, cols: number, seed = 1): Int32Array {
  const n = rows * cols;
  if (order === "rows") return Int32Array.from({ length: n }, (_, k) => k);
  if (order === "cols") return Int32Array.from({ length: n }, (_, k) => (k % rows) * cols + Math.floor(k / rows));
  const rng = createRng(seed);
  const out = Int32Array.from({ length: n }, (_, k) => k);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng.uniform() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Reads the places one by one with room for a few lines close by. The line that was not used for longest makes room. */
export function fetches(places: Int32Array, line: number, room: number) {
  const near: number[] = []; // oldest first
  const missed = new Uint8Array(places.length);
  const total = new Int32Array(places.length + 1);
  const kept: number[][] = [[]];
  places.forEach((place, k) => {
    const tag = Math.floor(place / line);
    const at = near.indexOf(tag);
    if (at >= 0) near.splice(at, 1);
    else {
      missed[k] = 1;
      if (near.length === room) near.shift();
    }
    near.push(tag);
    total[k + 1] = total[k] + missed[k];
    kept.push([...near]);
  });
  return { missed, total, kept };
}

/** Copies made while n numbers are added one at a time to a block that grows when it is full. */
export function growth(n: number, rule: "double" | "fixed", step = 4) {
  let room = rule === "double" ? 1 : step;
  const blocks = [{ room, from: 0 }];
  const copies = new Float64Array(n + 1);
  for (let k = 1; k <= n; k++) {
    copies[k] = copies[k - 1];
    if (k > room) {
      copies[k] += k - 1;
      room = rule === "double" ? 2 * room : room + step;
      blocks.push({ room, from: k });
    }
  }
  return { blocks, copies };
}

/** What is left of a whole number in a type of 32 bits. */
export function kept32(x: number, signed: boolean): number {
  const m = 2 ** 32;
  const u = ((x % m) + m) % m;
  return signed && u >= m / 2 ? u - m : u;
}
