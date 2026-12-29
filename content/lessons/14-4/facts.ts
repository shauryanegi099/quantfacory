import type { Fact } from "@/lib/lesson-types";
import { allFits, audit, bestFor, CALM, EARLY, F, g, HARM, lateTotal, lowest, MISS, putOn, QUOTES, STRIKES, svi, T, total, unitCall, volAt } from "./maths";

const fits = allFits(STRIKES, QUOTES, MISS);
const harmless = fits.filter((p) => audit(p).least >= 0);
/** The same search over more places: m from -0.30 to 0.08. */
const wider = Array.from({ length: 77 }, (_, i) => Array.from({ length: 31 }, (_, j) => bestFor(STRIKES, QUOTES.map((v) => v * v * T), -0.3 + 0.005 * i, 0.004 * 1.16 ** j)))
  .flat()
  .filter((p) => p !== undefined)
  .filter((p) => STRIKES.every((k, q) => Math.abs(volAt(p, k) - QUOTES[q]) <= MISS));
const widerHarmless = wider.filter((p) => audit(p).least >= 0).map((p) => 100 * volAt(p, -0.3));
const nine = allFits([-0.15, ...STRIKES], [0.315, ...QUOTES], MISS);
const far = fits.map((p) => 100 * volAt(p, -0.3));
const farHarmless = harmless.map((p) => 100 * volAt(p, -0.3));
const farNine = nine.map((p) => 100 * volAt(p, -0.3));
const worst = (p: typeof CALM) => 100 * Math.max(...STRIKES.map((k, i) => Math.abs(volAt(p, k) - QUOTES[i])));
const harm = audit(HARM, -0.6, 0.4, 2000);
const beta = CALM.b * (1 - CALM.rho);
/** The volatility of the 60-day options at which their line first touches the 30-day line on the strikes of the picture. */
const crossed = (vol: number) => Array.from({ length: 301 }, (_, i) => -0.2 + 0.001 * i).filter((k) => lateTotal(k, vol) < total(EARLY, k));

export const facts: Fact[] = [
  ["guess: every-curve-fits", Math.max(...far) - Math.min(...far), 23.3, 0.05],
  ["guess: more-time-costs-less", 14 / Math.SQRT2, 9.9, 0.05],
  ["fan: curves that pass", fits.length, 171, 0],
  ["fan: harmless ones", harmless.length, 44, 0],
  ["fan: lowest at -30%", Math.min(...far), 44, 0.5],
  ["fan: highest at -30%", Math.max(...far), 67, 0.5],
  ["fan: highest harmless at -30%", Math.max(...farHarmless), 53, 0.5],
  ["fan, more places: curves that pass", wider.length, 382, 2],
  ["fan, more places: highest at -30%", Math.max(...wider.map((p) => 100 * volAt(p, -0.3))), 99.6, 0.1],
  ["fan, more places: lowest harmless at -30%", Math.min(...widerHarmless), 44, 0.5],
  ["fan, more places: highest harmless at -30%", Math.max(...widerHarmless), 53, 0.5],
  ["fan: curves with nine quotes", nine.length, 22, 0],
  ["fan: all of them harmless", nine.filter((p) => audit(p).least >= 0).length, 22, 0],
  ["fan: points between them", Math.max(...farNine) - Math.min(...farNine), 3, 0.2],
  ["fan: ratio of the openings is above six", Math.max(...fits.map((p) => p.b)) / Math.min(...fits.map((p) => p.b)), 6.8, 0.1],
  ["five: harmful from b = 0.061 on", audit({ ...CALM, b: 0.0614 }).least < 0 && audit({ ...CALM, b: 0.0606 }).least > 0 ? 1 : 0, 1, 0],
  ["five: the tilt alone does no harm", Math.min(...Array.from({ length: 17 }, (_, i) => audit({ ...CALM, rho: -0.8 + 0.1 * i }).least)) > 0 ? 1 : 0, 1, 0],
  ["five: moved to the left", audit({ ...CALM, m: -0.1 }).least < 0 ? 1 : 0, 1, 0],
  ["five: a sharp corner", audit({ ...CALM, s: 0.035 }).least < 0 ? 1 : 0, 1, 0],
  ["five: lowered", audit({ ...CALM, a: -0.0012 }).least < 0 ? 1 : 0, 1, 0],
  ["phone: pair for 12 months", 120 + 240, 360, 0],
  ["phone: saving", 2 * 190 - 360, 20, 0],
  ["phone: fee a month over 24 months", 200 / 24, 8.33, 0.005],
  ["phone: 24 months keep the first rule", (200 + 232) / 2 - 215, 1, 1e-9],
  ["calm: largest miss", worst(CALM), 0.05, 0.02],
  ["harmful: largest miss is at most 0.2", worst(HARM), 0.17, 0.01],
  ["calm: Lee's number", CALM.b * 1.8, 0.072, 1e-9],
  ["harmful: Lee's number", HARM.b * 1.75, 0.114, 0.0005],
  ["calm: smallest g", audit(CALM, -0.6, 0.4, 2000).least, 0.041, 0.0005],
  ["harmful: smallest g", harm.least, -0.039, 0.0005],
  ["harmful: from k", harm.bad?.[0] ?? 0, -0.29, 0.003],
  ["harmful: to k", harm.bad?.[1] ?? 0, -0.15, 0.005],
  ["harmful: from strike", F * Math.exp(harm.bad?.[0] ?? 0), 18_750, 20],
  ["harmful: to strike", F * Math.exp(harm.bad?.[1] ?? 0), 21_600, 20],
  ["harmful put 19,500", putOn(HARM, 19_500), 40.99, 0.005],
  ["harmful put 20,500", putOn(HARM, 20_500), 47.25, 0.005],
  ["harmful put 21,500", putOn(HARM, 21_500), 52.01, 0.005],
  ["butterfly: what you receive", 2 * 47.25 - 40.99 - 52.01, 1.5, 1e-6],
  ["calm put 20,500", putOn(CALM, 20_500), 30, 0.2],
  ["log-moneyness of 20,500", Math.log(20_500 / F), -0.2, 0.002],
  ["g far out on the left arm", g(CALM, -4000), (4 - beta ** 2) / 16, 1e-4],
  ["slope of the left arm", svi(CALM, -4000)[1], -0.072, 1e-6],
  ["surface: 30-day volatility at the forward", 100 * volAt(EARLY, 0), 14, 0.05],
  ["surface: at 11.8% the crossing is still left of the forward", Math.max(...crossed(0.1175)) < -0.05 ? 1 : 0, 1, 0],
  ["surface: at 9.9% it is there", lateTotal(0, 0.0991) / total(EARLY, 0), 1, 0.002],
  ["unit price rises with total variance", unitCall(0, 0.002) > unitCall(0, 0.0019) ? 1 : 0, 1, 0],
  ["compare: total of 30 days", 14 ** 2 * 30, 5880, 0],
  ["compare: total of 60 days", 9 ** 2 * 60, 4860, 0],
  ["easy: 7 days", 22 ** 2 * 7, 3388, 0],
  ["easy: 30 days", 10 ** 2 * 30, 3000, 0],
  ["easy: lowest volatility", Math.sqrt(3388 / 30), 10.6, 0.05],
  ["medium: lowest total variance", lowest(CALM), 0.00104, 1e-9],
  ["medium: its volatility", 100 * Math.sqrt(0.00104 / T), 11.2, 0.05],
  ["medium: its place", CALM.m - (CALM.rho * CALM.s) / Math.sqrt(1 - CALM.rho ** 2), 0.04, 1e-9],
  ["quiz: limit for 40 days", 30 / 2, 15, 0],
];
