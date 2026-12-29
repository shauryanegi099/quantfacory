/** Day counts, and rates from one discount curve. */
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const lengths = (leap: boolean) => [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Month (0 to 11, or 12 for 1 January of the next year) and day of the month, k days after 1 January. */
export function dateAfter(k: number, leap: boolean): { month: number; day: number } {
  const days = lengths(leap);
  let left = k;
  for (let month = 0; month < 12; month++) {
    if (left < days[month]) return { month, day: left + 1 };
    left -= days[month];
  }
  return { month: 12, day: left + 1 };
}

/** Days counted from 1 January when every month has 30 days: a 31st counts as a 30th. */
export function days30(k: number, leap: boolean): number {
  const { month, day } = dateAfter(k, leap);
  return 30 * month + Math.min(day, 30) - 1;
}

export type Shape = "rising" | "flat" | "falling" | "humped";
/** Zero rate with continuous interest, and the forward rate z + T z'. */
export const zero = (shape: string, T: number) =>
  shape === "rising" ? 0.02 + 0.002 * T : shape === "falling" ? 0.05 - 0.002 * T : shape === "humped" ? 0.02 + 0.01 * T * Math.exp(-T / 4) : 0.035;
export const forward = (shape: string, T: number) =>
  shape === "rising" ? 0.02 + 0.004 * T : shape === "falling" ? 0.05 - 0.004 * T : shape === "humped" ? 0.02 + 0.01 * (2 * T - (T * T) / 4) * Math.exp(-T / 4) : 0.035;
export const discount = (shape: string, T: number) => Math.exp(-zero(shape, T) * T);

/** Coupon rate, paid yearly, at which a bond over n years costs its face value. */
export function parRate(shape: string, n: number): number {
  let sum = 0;
  for (let k = 1; k <= n; k++) sum += discount(shape, k);
  return (1 - discount(shape, n)) / sum;
}

export const LIFE = 10;
/** Value today of every payment of a ten-year bond with face value 100. */
export const payments = (shape: string, coupon: number, life = LIFE) =>
  Array.from({ length: life }, (_, i) => 100 * (coupon + (i === life - 1 ? 1 : 0)) * discount(shape, i + 1));
export const bondPrice = (shape: string, coupon: number, life = LIFE) => payments(shape, coupon, life).reduce((a, b) => a + b, 0);

/** The one continuous rate at which a bond with yearly coupons has this price. */
export function bondYield(price: number, coupon: number, life = LIFE): number {
  let low = -0.5;
  let high = 1;
  for (let i = 0; i < 60; i++) {
    const y = (low + high) / 2;
    let value = 100 * Math.exp(-y * life);
    for (let k = 1; k <= life; k++) value += 100 * coupon * Math.exp(-y * k);
    if (value > price) low = y;
    else high = y;
  }
  return (low + high) / 2;
}
