import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

/** A bean in the ground becomes three in a good summer and none in a dry one. */
export const GAIN = 2;
export const YEARS = 40;
export const JAR = 1000;
export const GARDENERS = 300;

/** Average log growth per round: with chance p the stake wins `win` times itself, otherwise it loses `lose` times itself. */
export const growth = (share: number, p = 0.5, win = GAIN, lose = 1) => p * Math.log(1 + win * share) + (1 - p) * Math.log(1 - lose * share);
export const kelly = (p: number, win: number, lose = 1) => p / lose - (1 - p) / win;

/** Stocks of many gardeners with different weather, who all sow the same share each spring. */
export function gardens(share: number, seed: number): { stock: Float64Array[]; middle: Float64Array; good: boolean[] } {
  const rng = createRng(seed);
  const good: boolean[] = [];
  const stock = Array.from({ length: GARDENERS }, (_, g) => {
    const line = new Float64Array(YEARS + 1);
    line[0] = JAR;
    for (let y = 1; y <= YEARS; y++) {
      const fine = rng.uniform() < 0.5;
      if (g === 0) good.push(fine);
      line[y] = line[y - 1] * (fine ? 1 + GAIN * share : 1 - share);
    }
    return line;
  });
  const middle = Float64Array.from({ length: YEARS + 1 }, (_, y) => {
    const s = Float64Array.from(stock, (line) => line[y]).sort();
    return (s[GARDENERS / 2 - 1] + s[GARDENERS / 2]) / 2;
  });
  return { stock, middle, good };
}

/** A fund that earns S = 0.4 volatilities a year above cash. A rule holds k times the Kelly share all the time. */
export const RATIO = 0.4;
export const CENTURY = 100;
export const QUARTERS = 400;
export const HISTORIES = 400;
/** Growth a year above cash. */
export const extra = (k: number, ratio = RATIO) => ratio * ratio * (k - (k * k) / 2);
/** Chance that wealth, measured against cash, ever falls to the part y of its start. */
export const everBelow = (y: number, k: number) => (k >= 2 ? 1 : y ** (2 / k - 1));
/** Chance that k times Kelly is ahead of half of Kelly after T years. */
export const aheadOfHalf = (k: number, T: number, ratio = RATIO) => normCdf(((extra(k, ratio) - extra(0.5, ratio)) * Math.sqrt(T)) / (Math.abs(k - 0.5) * ratio));

export function luck(seed: number): Float64Array[] {
  const rng = createRng(seed);
  const h = Math.sqrt(CENTURY / QUARTERS);
  return Array.from({ length: HISTORIES }, () => {
    const b = new Float64Array(QUARTERS + 1);
    for (let i = 1; i <= QUARTERS; i++) b[i] = b[i - 1] + h * rng.normal();
    return b;
  });
}
