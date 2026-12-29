import { blackScholes, greeks } from "@/lib/quant/options";

/** Distance between neighbouring double-precision numbers just above 1. */
export const EPS = 2 ** -52;

export const RULES = {
  forward: { order: 1, points: [0, 1], slope: (f: (x: number) => number, x: number, h: number) => (f(x + h) - f(x)) / h },
  central: { order: 2, points: [-1, 1], slope: (f: (x: number) => number, x: number, h: number) => (f(x + h) - f(x - h)) / (2 * h) },
  second: { order: 2, points: [-1, 0, 1], slope: (f: (x: number) => number, x: number, h: number) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h) },
} as const;
export type Rule = keyof typeof RULES;

/** Largest error from the neglected Taylor terms. M bounds the next derivative that matters. */
export const cut = (rule: Rule, h: number, M: number) => (rule === "forward" ? (M * h) / 2 : rule === "central" ? (M * h * h) / 6 : (M * h * h) / 12);
/** Largest error from values that are each off by at most eta. */
export const blur = (rule: Rule, h: number, eta: number) => (rule === "forward" ? (2 * eta) / h : rule === "central" ? eta / h : (4 * eta) / (h * h));
/** The step with the smallest sum of the two. */
export const bestStep = (rule: Rule, M: number, eta: number) => (rule === "forward" ? 2 * Math.sqrt(eta / M) : rule === "central" ? Math.cbrt((3 * eta) / M) : ((48 * eta) / M) ** 0.25);

/** The car: 72 km/h now, gaining `gain` km/h every second. Distances in km. */
export const SPEED = 72;
export const START = 0.07;
export const distance = (seconds: number, gain: number) => (SPEED * seconds + (gain * seconds * seconds) / 2) / 3600;
export const shown = (km: number, tick: number) => Math.floor(km / tick + 1e-9) * tick;
export const measured = (seconds: number, gain: number, tick: number) => ((shown(START + distance(seconds, gain), tick) - shown(START, tick)) * 3600) / seconds;

const CALL = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 } as const;
export const call = (S: number) => blackScholes({ ...CALL, S });
export const { delta: DELTA, gamma: GAMMA } = greeks(CALL);
const gammaAt = (S: number) => greeks({ ...CALL, S }).gamma;
/** Third and fourth derivative of the price at 100, from the exact gamma. */
export const M3 = Math.abs(gammaAt(100.5) - gammaAt(99.5));
export const M4 = Math.abs(gammaAt(100.5) - 2 * gammaAt(100) + gammaAt(99.5)) / 0.25;

/** Prices as a list shows them. tick 0 means full precision. */
export const listed = (S: number, tick: number) => (tick ? Math.round(call(S) / tick) * tick : call(S));
export const bumped = (h: number, tick: number, at = 100) => RULES.second.slope((S) => listed(S, tick), at, h);
