import type { Fact } from "@/lib/lesson-types";
import { CLOSES, PARCELS, settled, settles, touch, touchWeek, weekHigh } from "./maths";

const share = (i: number) => PARCELS[i] / PARCELS.reduce((a, b) => a + b, 0);
const inland = share(2) + share(3) + share(4) + share(5);
const chance = touchWeek(CLOSES);

/** Counts the events of the smallest sigma-algebra on {1, ..., n} that holds the given sets, by closing the list again and again. */
function generated(n: number, sets: number[][]): number {
  const all = 2 ** n - 1;
  const list = new Set<number>([0, all, ...sets.map((s) => s.reduce((m, k) => m | (1 << (k - 1)), 0))]);
  for (let before = 0; before !== list.size; ) {
    before = list.size;
    for (const a of [...list]) {
      list.add(all & ~a);
      for (const b of [...list]) list.add(a | b);
    }
  }
  return list.size;
}

export const facts: Fact[] = [
  ["guess: parcel-questions", settled("4"), 16, 0],
  ["guess: wheel-copies", 100 / 20, 5, 1e-12],
  ["guess: between-the-closes", 100 * chance, 44, 0.5],
  ["questions about 8 places", 2 ** 8, 256, 0],
  ["questions with 5 messages", settled("5"), 32, 0],
  ["questions with 1 message", settled("1"), 2, 0],
  ["is it at customs, 4 messages", settles("4", 0b100) ? 1 : 0, 0, 0],
  ["is it in the country, 4 messages", settles("4", 0b11111100) ? 1 : 0, 1, 0],
  ["parcels on the list", PARCELS.reduce((a, b) => a + b, 0), 1000, 0],
  ["customs, given in this country", share(2) / inland, 0.25, 1e-12],
  ["form every time", 6 * inland, 3.6, 1e-12],
  ["never a form", 40 * share(2), 6, 1e-12],
  ["form when at customs", 6 * share(2), 0.9, 1e-12],
  ["worth of the better page", 6 * inland - 6 * share(2), 2.7, 1e-12],
  ["events from two overlapping sets", generated(6, [[1, 2, 3], [3, 4]]), 16, 0],
  ["events of the first analyst", generated(3, [[1]]), 4, 0],
  ["events of both analysts together", generated(3, [[1], [2]]), 8, 0],
  ["events on a die, even or odd", generated(6, [[2, 4, 6]]), 4, 0],
  ["questions after 5 days", 2 ** (2 ** 5), 4_294_967_296, 0],
  ["questions after 3 days", 2 ** (2 ** 3), 256, 0],
  ["copies of 0.5% until the wheel is full", 1 / 0.005, 200, 1e-9],
  ["touch on day 2", 100 * touch(91.1, 90.8), 29.5, 0.05],
  ["touch on day 3", 100 * touch(90.8, 91.5), 18.9, 0.05],
  ["touch in the week", 100 * chance, 43.95, 0.005],
  ["value of the contract", 10 * (1 - chance), 5.6, 0.005],
  ["average high of the week", weekHigh(5), 1.19, 0.005],
];
