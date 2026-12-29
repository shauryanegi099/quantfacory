/** Calculations shared by the animations and the facts of lesson 5.5. */
import { blackScholes } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/** Side of the picture, in small squares. */
export const SIDE = 32;
export const BLOCKS = [1, 2, 4, 8, 16, 32];

/** A small landscape with a sun, two hills and some grain. Brightness from 0 to 100, row by row from the top. */
export function landscape(): Float64Array {
  const rng = createRng(3);
  return Float64Array.from({ length: SIDE * SIDE }, (_, i) => {
    const [r, c] = [Math.floor(i / SIDE), i % SIDE];
    let v = 62 + 0.9 * r; // the sky, brighter towards the horizon
    if (Math.hypot(r - 7, c - 23) < 4.3) v = 100;
    if (r > 19 - 6 * Math.sin((c + 4) / 7)) v = 42;
    if (r > 25 - 5 * Math.cos((c - 6) / 9)) v = 22;
    if (r > 24 && Math.abs(c - 16 - (r - 28) * 0.5) < 1 + (r - 24) * 0.35) v = 74; // a path
    return Math.min(Math.max(v + 3 * rng.normal(), 0), 100);
  });
}

/** Replace every square by the average of its block. */
export function blur(picture: Float64Array, size: number): Float64Array {
  const block = (i: number) => Math.floor(Math.floor(i / SIDE) / size) * SIDE + Math.floor((i % SIDE) / size);
  const sum = new Map<number, number>();
  picture.forEach((v, i) => sum.set(block(i), (sum.get(block(i)) ?? 0) + v / size ** 2));
  return picture.map((_, i) => sum.get(block(i))!);
}
export const meanSquare = (a: ArrayLike<number>, b: ArrayLike<number>) => Array.from(a).reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length;

export type Vec = [number, number, number];
export const dist2 = (a: Vec, b: Vec) => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0);
/** Foot of the perpendicular from x to the plane "same number in future 2 and 3". */
export const onPlane = ([a, b, c]: Vec): Vec => [a, (b + c) / 2, (b + c) / 2];
/** Foot of the perpendicular to the line "same number in all three futures". */
export const onLine = ([a, b, c]: Vec): Vec => [(a + b + c) / 3, (a + b + c) / 3, (a + b + c) / 3];

/** The option of this lesson: strike 100, one year, 5% rate, 20% volatility, looked at after half a year. */
export const waitValue = (s: number) => blackScholes({ S: s, K: 100, T: 0.5, r: 0.05, sigma: 0.2, q: 0, kind: "call" });

/** Eight flats: district and monthly rent. */
export const FLATS: Record<string, number[]> = { Centre: [900, 1100, 1200, 1400], North: [500, 600, 700, 1000] };
