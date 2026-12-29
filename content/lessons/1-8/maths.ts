/** A bond that pays a coupon once a year and 100 at the end */
export type Bond = { coupon: number; years: number };
export const BOND: Bond = { coupon: 4, years: 10 };
export const PRICE = 95;

export function value(y: number, { coupon, years }: Bond = BOND) {
  let sum = 100 * Math.exp(-y * years);
  for (let t = 1; t <= years; t++) sum += coupon * Math.exp(-y * t);
  return sum;
}
export function slope(y: number, { coupon, years }: Bond = BOND) {
  let sum = -100 * years * Math.exp(-y * years);
  for (let t = 1; t <= years; t++) sum -= coupon * t * Math.exp(-y * t);
  return sum;
}
/** Second derivative */
export function bend(y: number, { coupon, years }: Bond = BOND) {
  let sum = 100 * years ** 2 * Math.exp(-y * years);
  for (let t = 1; t <= years; t++) sum += coupon * t * t * Math.exp(-y * t);
  return sum;
}

export type Bracket = { low: number; high: number };
/** The brackets of the halving method, from the first one to the n-th */
export function halve(price: number, bond: Bond, low: number, high: number, n: number): Bracket[] {
  const all = [{ low, high }];
  for (let k = 0; k < n; k++) {
    const mid = (low + high) / 2;
    if (value(mid, bond) > price) low = mid;
    else high = mid;
    all.push({ low, high });
  }
  return all;
}
export function yieldOf(price: number, bond: Bond = BOND) {
  const { low, high } = halve(price, bond, -1, 3, 80)[80];
  return (low + high) / 2;
}
export const YIELD = yieldOf(PRICE);

/** The places visited by Newton's method on the bond */
export function tangents(start: number, n: number, price = PRICE, bond: Bond = BOND) {
  const y = [start];
  for (let k = 0; k < n; k++) y.push(y[k] - (value(y[k], bond) - price) / slope(y[k], bond));
  return y;
}
/** Newton's method on the arctangent, whose only root is 0 */
export function onArctan(start: number, n: number) {
  const x = [start];
  for (let k = 0; k < n; k++) x.push(x[k] - Math.atan(x[k]) * (1 + x[k] ** 2));
  return x;
}
/** The start from which Newton's method on the arctangent jumps back and forth for ever */
export function edge() {
  let [a, b] = [1, 2];
  for (let k = 0; k < 60; k++) {
    const m = (a + b) / 2;
    if (Math.abs(onArctan(m, 1)[1]) < m) a = m;
    else b = m;
  }
  return a;
}

/** What twelve monthly payments are worth today at a monthly rate r */
export const instalments = (r: number, pay = 55, n = 12) => (pay * (1 - (1 + r) ** -n)) / r;
export function monthly(price = 600, pay = 55, n = 12) {
  let [a, b] = [1e-6, 1];
  for (let k = 0; k < 80; k++) {
    const m = (a + b) / 2;
    if (instalments(m, pay, n) > price) a = m;
    else b = m;
  }
  return a;
}
