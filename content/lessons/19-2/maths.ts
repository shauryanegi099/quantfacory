import { normCdf } from "@/lib/quant/normal";

/** Chance of k successes in n fair throws, for all k. */
function fair(n: number): number[] {
  const p = [2 ** -n];
  for (let k = 1; k <= n; k++) p.push((p[k - 1] * (n - k + 1)) / k);
  return p;
}

/**
 * A league of equally good teams that all meet `meets` times, without draws.
 * How often the team that is higher in the FINAL table has won a given match, and how often the two end level.
 */
export function finalTable(teams: number, meets: number) {
  const others = (teams - 2) * meets;
  const gap = fair(2 * others);
  const rest = fair(meets - 1);
  let won = 0;
  let level = 0;
  rest.forEach((q, k) =>
    gap.forEach((p, j) => {
      const lead = j - others + 1 + 2 * k - (meets - 1);
      if (lead > 0) won += p * q;
      if (lead === 0) level += p * q;
    }),
  );
  return { won, level, share: won + level / 2 };
}
export const TEAMS = 20;
export const MATCHES = TEAMS * (TEAMS - 1);

/** Two shares that move by 1% a day, linked on the same day only. */
export const LINK = 0.6;
/** Average daily gain in % of holding one unit of A in the direction of B on the same day, and the ratio of a year. */
export const sameDayGain = (rho: number) => rho * Math.sqrt(2 / Math.PI);
export const ratioOfYear = (m: number) => (m / Math.sqrt(1 - m * m)) * Math.sqrt(252);
/** Share of days with a wrong date that gives noise this yearly ratio. */
export const wrongDays = (ratio: number, rho: number) => {
  const s = ratio / Math.sqrt(252);
  return s / Math.sqrt(1 + s * s) / sameDayGain(rho);
};

/** A fair price without drift, started at 100: chance to touch `out` within t years. */
export function leaves(out: number, vol: number, t: number): number {
  if (t <= 0) return 0;
  const b = Math.log(out / 100);
  const drift = -0.5 * vol * vol;
  const sd = vol * Math.sqrt(t);
  return normCdf((b - drift * t) / sd) + Math.exp((2 * drift * b) / (vol * vol)) * normCdf((b + drift * t) / sd);
}
/** Average price of the shares that have not left. */
export function stillHere(out: number, vol: number, t: number): number {
  const p = leaves(out, vol, t);
  return (100 - out * p) / (1 - p);
}

/** False alarms of a 5% test that treats overlapping h-day returns as separate days, for a long record. */
export const overlapAlarm = (h: number) => 2 * (1 - normCdf(1.96 / Math.sqrt(h)));
