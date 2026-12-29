import type { Fact } from "@/lib/lesson-types";
import { beliefAfter, exactQuotes, exactTable, fairQuotes, fixedWorth, leanQuotes, paidByTheRest, PAPER, plainHalf } from "./maths";

const first = fairQuotes(0.5, 0.2, 99, 101);
const second = fairQuotes(beliefAfter(1, 0.2), 0.2, 99, 101);
const third = fairQuotes(beliefAfter(2, 0.2), 0.2, 99, 101);
const table = exactTable(PAPER, 20, 1, 100);
const exact = (q: number, percent: number, t = table, m = PAPER) => {
  const { bid, ask } = exactQuotes(t[percent], q, 20, m);
  return (bid - ask) / 2;
};
const rough = (q: number, left: number) => {
  const { bid, ask } = leanQuotes(q, left, PAPER);
  return (bid - ask) / 2;
};
const few = { ...PAPER, a: 14 };
const wild = { ...PAPER, sigma: 4 };
const careful = { ...PAPER, gamma: 0.4 };
const spread = (p: number, pi: number, gap: number) => ((4 * pi * p * (1 - p)) / (1 - pi ** 2 * (2 * p - 1) ** 2)) * gap;
const rungs = (pi: number) => Math.ceil(Math.log(99) / Math.log((1 + pi) / (1 - pi)));

export const facts: Fact[] = [
  ["guess: prices-that-learn", first.ask - first.bid, 0.4, 1e-9],
  ["guess: a-maker-managing-inventory", Math.sqrt(2 * PAPER.a * Math.exp(-PAPER.k * (plainHalf(PAPER) + 0.1))), 10, 0.5],
  ["guess: how-far-to-lean", exact(5, 100), 0.26, 0.005],
  ["customers a side with fixed quotes", PAPER.a * Math.exp(-PAPER.k * (plainHalf(PAPER) + 0.1)), 46, 0.5],
  ["distance of the fixed quotes", plainHalf(PAPER) + 0.1, 0.745, 0.0005],
  ["ladder: first ask", first.ask, 100.2, 1e-9],
  ["ladder: first bid", first.bid, 99.8, 1e-9],
  ["ladder: second ask", second.ask, 100.38, 0.005],
  ["ladder: second bid", second.bid, 100, 1e-9],
  ["ladder: third ask", third.ask, 100.54, 0.005],
  ["ladder: third bid", third.bid, 100.2, 1e-9],
  ["spread formula against Bayes", spread(0.8, 0.3, 2), fairQuotes(0.8, 0.3, 99, 101).ask - fairQuotes(0.8, 0.3, 99, 101).bid, 1e-12],
  ["half informed: first spread", spread(0.5, 0.5, 2), 1, 1e-12],
  ["paid by the others in 100 trades", paidByTheRest(0.2, 100)[100], 5.07, 0.05],
  ["lean approximate, 0.01", rough(5, 0.01), 0.02, 0.005],
  ["lean approximate, 0.1", rough(5, 0.1), 0.2, 0.005],
  ["lean approximate, whole day", rough(5, 1), 2, 1e-9],
  ["lean exact, 0.01", exact(5, 1), 0.02, 0.005],
  ["lean exact, 0.05", exact(5, 5), 0.1, 0.005],
  ["lean exact, 0.1", exact(5, 10), 0.17, 0.005],
  ["lean exact, 0.5", exact(5, 50), 0.26, 0.005],
  ["lean for one share, approximate", rough(1, 1), 0.4, 1e-9],
  ["lean for one share, exact", exact(1, 100), 0.05, 0.005],
  ["ten times fewer customers, factor", exact(1, 100, exactTable(few, 20, 1, 100), few) / exact(1, 100), 3, 0.2],
  ["price twice as wild, factor", exact(1, 100, exactTable(wild, 20, 1, 100), wild) / exact(1, 100), 2, 0.1],
  ["risk aversion fourfold, factor", exact(1, 100, exactTable(careful, 20, 1, 100), careful) / exact(1, 100), 2, 0.2],
  ["worth of the exact quotes", table[100][20] / PAPER.k, 64.1, 0.1],
  ["worth of the fixed quotes", fixedWorth(PAPER, 20, 0.745), 48.8, 0.05],
  ["first quote: ask", fairQuotes(0.5, 0.3, 48, 52).ask, 50.6, 1e-9],
  ["first quote: bid", fairQuotes(0.5, 0.3, 48, 52).bid, 49.4, 1e-9],
  ["good day: spread", 3 * 0.5, 1.5, 0],
  ["good day: holdings", -0.3 + 2 * 0.2 + 0.3, 0.4, 1e-9],
  ["good day: cash", 100.4 - 99.5 - 99.2, -98.3, 1e-9],
  ["dice: after a purchase", 5.5 + 3.5, 9, 0],
  ["dice: ask with coin tossers", (0.5 * (1 / 3) * 9 + 0.25 * 7) / (0.5 / 3 + 0.25), 7.8, 1e-9],
  ["steps for 20%", rungs(0.2), 12, 0],
  ["steps for 10%", rungs(0.1), 23, 0],
  ["trades for 20%", rungs(0.2) / 0.2, 60, 1e-9],
  ["trades for 10%", rungs(0.1) / 0.1, 230, 1e-9],
];
