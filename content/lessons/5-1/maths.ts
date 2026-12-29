/** Calculations shared by the animations and the facts of lesson 5.1. */

/** The eight places where a parcel can be, and how many of 1,000 parcels are there on an ordinary day (made up). */
export const PLACES = ["Warehouse abroad", "Airport abroad", "Customs", "Import hub", "Sorting centre", "City depot", "Van", "Delivered"];
export const PARCELS = [100, 100, 150, 50, 200, 200, 100, 100];

/** What the tracking page shows: [message, first place, last place]. */
export const PAGES: Record<string, [string, number, number][]> = {
  "1": [["We have it", 0, 7]],
  "2": [["On its way", 0, 6], ["Delivered", 7, 7]],
  "3": [["Abroad", 0, 1], ["In this country", 2, 6], ["Delivered", 7, 7]],
  "4": [["Abroad", 0, 1], ["In this country", 2, 5], ["Out for delivery", 6, 6], ["Delivered", 7, 7]],
  "5": [["Abroad", 0, 1], ["At customs", 2, 2], ["In this country", 3, 5], ["Out for delivery", 6, 6], ["Delivered", 7, 7]],
  "8": PLACES.map((_, i) => [`Message ${i + 1}`, i, i] as [string, number, number]),
};

/** A question is a set of places, written as eight bits. The page settles it if no message holds both a yes and a no. */
export const isCut = (question: number, [, a, b]: [string, number, number]) => {
  let yes = 0;
  for (let i = a; i <= b; i++) yes += (question >> i) & 1;
  return yes > 0 && yes < b - a + 1;
};
export const settles = (page: string, question: number) => !PAGES[page].some((m) => isCut(question, m));
export const settled = (page: string) => {
  let n = 0;
  for (let q = 0; q < 256; q++) if (settles(page, q)) n++;
  return n;
};

/** The made-up week: six closing prices, the level that matters, and the size of an ordinary day's move. */
export const CLOSES = [93, 91.1, 90.8, 91.5, 92.2, 93];
export const LEVEL = 90;
export const DAILY = 1.2;

/** Chance that a Brownian path from a to b, over a stretch of dt days, touches the level in between (lesson 6.6). */
export const touch = (a: number, b: number, dt = 1, daily = DAILY, level = LEVEL) => (a <= level || b <= level ? 1 : Math.exp((-2 * (a - level) * (b - level)) / (daily * daily * dt)));
/** The same for a whole list of known prices. */
export function touchWeek(known: ArrayLike<number>, dt = 1, daily = DAILY, level = LEVEL) {
  let clean = 1;
  for (let i = 1; i < known.length; i++) clean *= 1 - touch(known[i - 1], known[i], dt, daily, level);
  return 1 - clean;
}

/** Average of the highest close of a week in which every day moves up or down by 1 with equal chances. */
export function weekHigh(days = 5) {
  let sum = 0;
  for (let w = 0; w < 2 ** days; w++) {
    let s = 0;
    let top = -Infinity;
    for (let d = 0; d < days; d++) {
      s += (w >> d) & 1 ? 1 : -1;
      top = Math.max(top, s);
    }
    sum += top;
  }
  return sum / 2 ** days;
}
