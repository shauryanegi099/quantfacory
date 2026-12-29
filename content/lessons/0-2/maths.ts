/** Metres a car needs to stop from v km/h, when it loses 7 metres per second every second. */
export const BRAKE = 7;
export const stopping = (v: number) => (v / 3.6) ** 2 / (2 * BRAKE);
/** Extra metres per extra km/h, right at v. */
export const stoppingSlope = (v: number) => v / (3.6 ** 2 * BRAKE);

/** A bond that pays a coupon once a year and 100 at the end. */
export function bond(y: number, years = 10, coupon = 3) {
  let price = 100 * Math.exp(-y * years);
  let slope = -years * price;
  for (let t = 1; t <= years; t++) {
    price += coupon * Math.exp(-y * t);
    slope -= t * coupon * Math.exp(-y * t);
  }
  return { price, slope };
}
