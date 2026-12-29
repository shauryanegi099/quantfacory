import { createRng } from "@/lib/quant/rng";

/** Points in a level. A window shows between an eighth and a quarter of the time a level was made for, twice over. */
export const POINTS = 1024;
/** The deepest zoom is 10 to this power. */
export const DECADES = 6;
export const JUMP = 0.12;
const LEVELS = Math.ceil(DECADES * Math.log2(10)) + 2;

/** Zoom in time at the moment t of the animation. */
export const zoomAt = (t: number) => 10 ** (DECADES * t);

/**
 * One Brownian path around a fixed moment, in more and more detail. Level L covers the time from
 * -2^-L to 2^-L. The next level keeps the points of the middle half and puts a new one between each two,
 * drawn from the Brownian bridge: the mean of its neighbours plus a normal number with variance d/4,
 * where d is the time between them. So every level is a piece of one and the same path.
 */
export function refine(seed: number): Float64Array[] {
  const rng = createRng(seed);
  const half = POINTS / 2;
  const first = new Float64Array(POINTS + 1);
  const step = Math.sqrt(2 / POINTS);
  for (let i = 1; i <= half; i++) {
    first[half + i] = first[half + i - 1] + step * rng.normal();
    first[half - i] = first[half - i + 1] + step * rng.normal();
  }
  const levels = [first];
  for (let L = 1; L <= LEVELS; L++) {
    const old = levels[L - 1];
    const next = new Float64Array(POINTS + 1);
    const between = 2 ** (2 - L) / POINTS;
    for (let j = 0; j <= POINTS; j += 2) next[j] = old[POINTS / 4 + j / 2];
    for (let j = 1; j < POINTS; j += 2) next[j] = (next[j - 1] + next[j + 1]) / 2 + Math.sqrt(between / 4) * rng.normal();
    levels.push(next);
  }
  return levels;
}

/** The path seen through a window of width 1/c around time 0: places in the window from -1/2 to 1/2, and heights. */
export function lookAt(levels: Float64Array[], c: number, jump = 0) {
  const exact = Math.log2(c);
  const L = Math.floor(exact + 1e-9);
  const fresh = Math.min(Math.max(exact - L, 0), 1);
  const data = levels[L + 1];
  const scale = c / 2 ** L;
  const reach = Math.min(Math.ceil((POINTS * 0.5) / scale) + 1, POINTS / 2);
  const x = new Float64Array(2 * reach + 1);
  const y = new Float64Array(2 * reach + 1);
  for (let i = -reach; i <= reach; i++) {
    const j = POINTS / 2 + i;
    const mean = j % 2 ? (data[j - 1] + data[j + 1]) / 2 : data[j];
    x[i + reach] = (i / POINTS) * scale;
    // New points grow out of the straight line between their neighbours.
    y[i + reach] = mean + (j % 2 ? fresh * (data[j] - mean) : 0) + (i > 0 ? jump : 0);
  }
  return { x, y };
}

/** Highest minus lowest value inside the window. */
export function heightOf({ x, y }: { x: Float64Array; y: Float64Array }) {
  let [low, high] = [Infinity, -Infinity];
  for (let i = 0; i < x.length; i++) {
    if (Math.abs(x[i]) > 0.5) continue;
    low = Math.min(low, y[i]);
    high = Math.max(high, y[i]);
  }
  return high - low;
}

/** A smooth curve through 0 at time 0, for comparison. */
export const smooth = (u: number) => 0.5 * (Math.sin(5.65 * u + 0.9) - Math.sin(0.9)) + 0.2 * (Math.sin(14.45 * u + 1.6) - Math.sin(1.6));

/** Average range of a Brownian path over one unit of time. */
export const RANGE = Math.sqrt(8 / Math.PI);
