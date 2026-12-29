import type { Fact } from "@/lib/lesson-types";
import { blackScholes } from "@/lib/quant/options";
import { BORROW, buyer, hedge, LEND, LEVELS, read, seller, solve } from "./maths";

const call = solve("call", LEND, BORROW);
const spread = solve("spread", LEND, BORROW);
const owes = (s: typeof call, S: number) => read(s.money[LEVELS], S) - read(s.value[LEVELS], S);
const a = hedge(9);
const b = hedge(7);

export const facts: Fact[] = [
  ["guess: back-from-the-end", seller("call"), 11, 0.05],
  ["call at 2%", seller("call", LEND), 8.9, 0.05],
  ["call, buyer", buyer("call"), 8.9, 0.05],
  ["put, seller", seller("put"), 6.93, 0.03],
  ["put, buyer", buyer("put"), 5.16, 0.03],
  ["spread, one deal", seller("spread"), 5.49, 0.01],
  ["spread, two deals", seller("call95") - buyer("call105"), 7.24, 0.02],
  ["both, gap", seller("both") - buyer("both"), 1.94, 0.02],
  ["the two gaps added up", seller("call") - buyer("call") + seller("put") - buyer("put"), 3.84, 0.03],
  ["owed at the start", owes(call, 100), 55, 1],
  ["the copy of the spread lends far above", owes(spread, 140) < 0 ? 1 : 0, 1, 0],
  ["the copy of the spread borrows at 100", owes(spread, 100) > 10 ? 1 : 0, 1, 0],
  ["first seller, end", Math.abs(a.enough[252] - a.pays), 0.1, 0.4],
  ["first seller, other year", Math.abs(b.enough[252] - b.pays), 0.2, 0.3],
  ["second seller behind the first", a.enough[252] - a.little[252], 2.2, 0.05],
  ["second seller, other year", b.enough[252] - b.little[252], 2.2, 0.05],
  ["other year: nothing to pay", b.pays, 0, 0],
  ["bike: promise to sell, 6%", 2000 / 3 - 600 / 1.06, 100.6, 0.05],
  ["bike: promise to sell, 2%", 2000 / 3 - 600 / 1.02, 78.4, 0.05],
  ["bike: promise to take back", 400 / 1.02 - 1000 / 3, 58.8, 0.05],
  ["problem 1: value", 10 - 0.02 * 10 * 0.01 + 0.04 * 90 * 0.01, 10.034, 1e-9],
  ["problem 5: put with a fee of 3%", blackScholes({ S: 100, K: 100, T: 1, r: 0.02, sigma: 0.2, q: 0.03, kind: "put" }), 8.27, 0.01],
];
