/** Bonds with one payment a year and a face value of 1, on a flat curve with continuous interest. */

export const RATE = 0.04;
/** The coupon with which a bond costs its face value at 4%, the bond of lesson 9.2. */
export const PAR = Math.expm1(RATE);

export interface Payment {
  t: number;
  amount: number;
}

export const payments = (years: number, coupon = PAR): Payment[] => Array.from({ length: years }, (_, i) => ({ t: i + 1, amount: coupon + (i === years - 1 ? 1 : 0) }));

export const value = (list: Payment[], z: number | ((t: number) => number)) => list.reduce((s, { t, amount }) => s + amount * Math.exp(-(typeof z === "number" ? z : z(t)) * t), 0);

/** Average of t^power, weighted with the value of each payment. */
export function moment(list: Payment[], z: number, power: number): number {
  let top = 0;
  let bottom = 0;
  for (const { t, amount } of list) {
    const worth = amount * Math.exp(-z * t);
    top += t ** power * worth;
    bottom += worth;
  }
  return bottom ? top / bottom : 0;
}
export const duration = (list: Payment[], z = RATE) => moment(list, z, 1);
export const convexity = (list: Payment[], z = RATE) => moment(list, z, 2);

/** Worth after T years of 1 put into the bond, when the rate jumps to y at once and stays there. */
export const wealth = (years: number, y: number, T: number) => value(payments(years), y) * Math.exp(y * T);

// Two portfolios of zero-coupon bonds, each worth 100 million, each with a duration of ten years.
export const DATES = [2, 10, 30] as const;
export const SHORT = 20 / 28;
export const LONG = 8 / 28;
/** Zero rates of a made-up market in which the barbell earns less. */
export const PRICED = [0.035, 0.042, 0.041] as const;

export type Move = "parallel" | "steeper" | "middle";
/** Change of the three zero rates when the size of the move is s. */
export const moveOf = (kind: Move, s: number): [number, number, number] => (kind === "parallel" ? [s, s, s] : kind === "steeper" ? [-s / 2, 0, s / 2] : [0, s, 0]);

/** Values of barbell and bullet, in units of the starting value, after `wait` years. Each bond keeps its own rate, changed by the move. */
export function holdings(kind: Move, s: number, wait: number, rates: readonly number[]): { barbell: number; bullet: number } {
  const [a, b, c] = moveOf(kind, s);
  const grown = (i: number, change: number) => Math.exp(rates[i] * wait - change * (DATES[i] - wait));
  return { barbell: SHORT * grown(0, a) + LONG * grown(2, c), bullet: grown(1, b) };
}
