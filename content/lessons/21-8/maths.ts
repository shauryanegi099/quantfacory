import { normCdf } from "@/lib/quant/normal";
import { blackScholes } from "@/lib/quant/options";
import type { Rng } from "@/lib/quant/rng";

/** 10,000 calls on a share at 100, 63 trading days, sold at a volatility of 22%. No interest. */
export const TRADE = { share: 100, strike: 100, days: 63, year: 252, sold: 0.22, forecast: 0.19, n: 10_000 };
const { share, strike, days, year, sold, n } = TRADE;

export const worth = (S: number, sigma: number, years: number) => (years <= 0 ? Math.max(S - strike, 0) : blackScholes({ S, K: strike, T: years, r: 0, sigma }));
export const sharesFor = (S: number, sigma: number, years: number) => {
  const s = sigma * Math.sqrt(years);
  return normCdf(Math.log(S / strike) / s + s / 2);
};
export const YEARS = days / year;
/** What the client pays for one option. The wrong clock divides trading days by 365. */
export const premium = (wrongClock = false) => worth(share, sold, wrongClock ? days / 365 : YEARS);

export type Day = { every: number; real: number; jump: number; wrongClock: boolean };

/** Money of the desk on each evening, options valued at the volatility of the sale. Rows are quarters. */
export function quarters(rng: Rng, runs: number, { every, real, jump, wrongClock }: Day) {
  const dt = 1 / year;
  const width = days + 1;
  const money = new Float64Array(runs * width);
  const paid = premium(wrongClock);
  for (let i = 0; i < runs; i++) {
    const at = Math.floor(rng.uniform() * days);
    const way = rng.uniform() < 0.5 ? -1 : 1;
    let S = share;
    let held = 0;
    let hedge = 0;
    money[i * width] = n * (paid - premium());
    for (let d = 0; d < days; d++) {
      if (every && d % every === 0) held = sharesFor(S, sold, (days - d) * dt);
      let next = S * Math.exp((-real * real * dt) / 2 + real * Math.sqrt(dt) * rng.normal());
      if (jump && d === at) next *= 1 + way * jump;
      hedge += held * (next - S);
      S = next;
      money[i * width + d + 1] = n * (paid + hedge - worth(S, sold, (days - d - 1) * dt));
    }
  }
  return { money, width, runs };
}

/** Average money of the trade, exactly: the hedge earns nothing on average, and the day of the jump does not matter. */
export function averageMoney({ real, jump, wrongClock }: Pick<Day, "real" | "jump" | "wrongClock">) {
  const costs = jump ? (worth(share * (1 + jump), real, YEARS) + worth(share * (1 - jump), real, YEARS)) / 2 : worth(share, real, YEARS);
  return n * (premium(wrongClock) - costs);
}

/** One hedged option on the first day: money if the share moves by `move` and the volatility becomes `sigma`. */
export function firstDay(move: number, sigma = sold) {
  const S = share * (1 + move);
  return sharesFor(share, sold, YEARS) * share * move - (worth(S, sigma, YEARS - 1 / year) - premium());
}
/** The most options for which a move of this size, up or down, costs no more than the limit. */
export const mostOptions = (limit: number, move: number, sigma = sold) => limit / Math.max(-firstDay(move, sigma), -firstDay(-move, sigma), 1e-9);

/** Wind at the top of a mountain, in metres per second, from 8 to 20 o'clock. */
export const WIND = [6, 7, 7, 9, 13, 16, 18, 19, 17, 13, 10, 9, 8];
/** The strongest gust of one year in km/h: a made-up mountain, Gumbel. */
export const gust = (rng: Rng) => 88 - 10 * Math.log(-Math.log(rng.uniform()));
