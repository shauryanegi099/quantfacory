import type { Fact } from "@/lib/lesson-types";
import { crrTree } from "@/lib/quant/trees";
import { BASE, buildTree, follow, moves, payoff } from "./maths";

const tree = buildTree(3);
const put = buildTree(3, "put");
const m = moves(3);
const price = tree[0][0].V;
/** Hedge once with the shares of the first node and never adjust. */
const once = (S: number) => tree[0][0].shares * S + (price - tree[0][0].shares * 100) * Math.exp(BASE.r) - payoff("call", S);
const many = (steps: number, sigma = BASE.sigma) => crrTree({ S: 100, K: 100, T: 1, r: 0.05, sigma, kind: "call" }, { steps });
const uud = follow("uud");
const dud = follow("dud");
const slow = (n: number) => moves(n, 0.02).q;

export const facts: Fact[] = [
  ["guess: tree-folds-back", price, 11.04, 0.005],
  ["reference value", price, 11.0439, 0.00005],
  ["library", crrTree({ S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2, kind: "call" }, { steps: 3 }), 11.0439, 0.00005],
  ["u", m.u, 1.1224, 0.00005],
  ["d", m.d, 0.8909, 0.00005],
  ["q", m.q, 0.5438, 0.00005],
  ["D for one step", m.D, 0.9835, 0.00005],
  ["last prices: 1", tree[3][0].S, 70.72, 0.005],
  ["last prices: 2", tree[3][1].S, 89.09, 0.005],
  ["last prices: 3", tree[3][2].S, 112.24, 0.005],
  ["last prices: 4", tree[3][3].S, 141.4, 0.005],
  ["last value: 3", tree[3][2].V, 12.24, 0.005],
  ["last value: 4", tree[3][3].V, 41.4, 0.005],
  ["time 2: middle", tree[2][1].V, 6.55, 0.005],
  ["time 2: top", tree[2][2].V, 27.63, 0.005],
  ["time 2: top price", tree[2][2].S, 125.98, 0.005],
  ["time 1: bottom", tree[1][0].V, 3.5, 0.005],
  ["time 1: top", tree[1][1].V, 17.71, 0.005],
  ["by hand: middle at time 2", m.D * m.q * 12.24, 6.55, 0.005],
  ["shares today", tree[0][0].shares, 0.614, 0.0005],
  ["shares after a rise", tree[1][1].shares, 0.812, 0.0005],
  ["shares after a fall", tree[1][0].shares, 0.317, 0.0005],
  ["shares in the middle", tree[2][1].shares, 0.529, 0.0005],
  ["put", put[0][0].V, 6.17, 0.005],
  ["call minus put", price - put[0][0].V, 4.88, 0.005],
  ["path uud ends with", uud[3].money, 12.24, 0.005],
  ["path dud ends with", dud[3].money, 0, 1e-9],
  ["desk: loan today", uud[0].loan, -50.36, 0.005],
  ["desk: bought after a rise", (uud[1].held - uud[0].held) * 1000, 198, 0.5],
  ["once: best", once(tree[3][2].S), 3.74, 0.005],
  ["once: after three rises", once(tree[3][3].S), -7.51, 0.005],
  ["once: after three falls", once(tree[3][0].S), -9.52, 0.005],
  ["1 step", many(1), 12.16, 0.005],
  ["2 steps", many(2), 9.54, 0.005],
  ["one move: up", 100 * (moves(1).u - 1), 22, 0.5],
  ["one move: down", 100 * (1 - moves(1).d), 18, 0.5],
  ["call to three decimals", price, 11.044, 0.0005],
  ["put to three decimals", put[0][0].V, 6.167, 0.0005],
  ["call minus put to three decimals", price - put[0][0].V, 4.877, 0.0005],
  ["upper end of the volatility range", 0.1835 + 0.0161, 0.1996, 1e-9],
  ["50 steps", many(50), 10.41, 0.005],
  ["200 steps", many(200), 10.44, 0.005],
  ["200 steps, 15%", many(200, 0.15), 8.58, 0.005],
  ["200 steps, 25%", many(200, 0.25), 12.32, 0.005],
  ["nodes with 100 steps", (101 * 102) / 2, 5151, 0],
  ["sums with 12 steps", (12 * 13) / 2, 78, 0],
  ["paths with 12 steps", 2 ** 12, 4096, 0],
  ["time 2: lowest price", tree[2][0].S, 79.38, 0.005],
  ["problem 1: after a rise", 0.5 * 21, 10.5, 1e-9],
  ["problem 1: price", 0.25 * 21, 5.25, 1e-9],
  ["problem 1: shares", 10.5 / 20, 0.525, 1e-9],
  ["problem 2: shares after the rise", 21 / 22, 0.9545, 0.00005],
  ["problem 2: bought for", (21 / 22 - 0.525) * 110, 47.25, 1e-9],
  ["problem 2: loan", 52.5 - 5.25 + 47.25, 94.5, 1e-9],
  ["problem 2: end", (21 / 22) * 99 - 94.5, 0, 1e-9],
  ["problem 4: first bet", (100 * 20) / 64, 31.25, 0],
  ["problem 5: longest step", (0.02 / 0.05) ** 2, 0.16, 1e-9],
  ["problem 5: 3 steps", slow(3), 1.22, 0.005],
  ["problem 5: 6 steps", slow(6), 1.01, 0.005],
  ["problem 5: 7 steps", slow(7), 0.97, 0.005],
];
