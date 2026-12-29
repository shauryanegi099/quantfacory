/** The tree of this lesson: share and strike at 100, 5% interest, 20% volatility, one year. */
export const BASE = { S: 100, K: 100, r: 0.05, sigma: 0.2, T: 1 };
export type Kind = "call" | "put";
export const payoff = (kind: Kind, S: number, K = BASE.K) => Math.max(kind === "call" ? S - K : K - S, 0);

export function moves(n: number, sigma = BASE.sigma, r = BASE.r, T = BASE.T) {
  const dt = T / n;
  const u = Math.exp(sigma * Math.sqrt(dt));
  return { dt, u, d: 1 / u, q: (Math.exp(r * dt) - 1 / u) / (u - 1 / u), D: Math.exp(-r * dt) };
}

export interface Node {
  S: number;
  V: number;
  /** shares to hold from here to the next step */
  shares: number;
}

/** nodes[k][j]: time k, after j moves up. */
export function buildTree(n: number, kind: Kind = "call", sigma = BASE.sigma): Node[][] {
  const { u, d, q, D } = moves(n, sigma);
  const nodes: Node[][] = Array.from({ length: n + 1 }, (_, k) => Array.from({ length: k + 1 }, (_, j) => ({ S: BASE.S * u ** (2 * j - k), V: 0, shares: 0 })));
  for (const node of nodes[n]) node.V = payoff(kind, node.S);
  for (let k = n - 1; k >= 0; k--)
    nodes[k].forEach((node, j) => {
      const [down, up] = [nodes[k + 1][j].V, nodes[k + 1][j + 1].V];
      node.V = D * (q * up + (1 - q) * down);
      node.shares = (up - down) / (node.S * (u - d));
    });
  return nodes;
}

/** Follow the hedge along a path like "uud". One entry for each date. */
export function follow(path: string, kind: Kind = "call") {
  const n = path.length;
  const nodes = buildTree(n, kind);
  const { dt } = moves(n);
  let ups = 0;
  let money = nodes[0][0].V;
  return Array.from({ length: n + 1 }, (_, k) => {
    const { S, V, shares } = nodes[k][ups];
    const held = k < n ? shares : 0;
    const now = { S, V, money, held, loan: money - held * S };
    if (k < n) {
      ups += path[k] === "u" ? 1 : 0;
      money = held * nodes[k + 1][ups].S + now.loan * Math.exp(BASE.r * dt);
    }
    return now;
  });
}

/** Price of the call at S with some steps left, and the shares to hold, on a tree with steps of length dt. */
export function callOnTree(S: number, left: number, dt: number, sigma = BASE.sigma) {
  if (left === 0) return { V: payoff("call", S), shares: 0 };
  const u = Math.exp(sigma * Math.sqrt(dt));
  const q = (Math.exp(BASE.r * dt) - 1 / u) / (u - 1 / u);
  const D = Math.exp(-BASE.r * dt);
  const v = Float64Array.from({ length: left + 1 }, (_, j) => payoff("call", S * u ** (2 * j - left)));
  let shares = 0;
  for (let k = left - 1; k >= 0; k--) {
    if (k === 0) shares = (v[1] - v[0]) / (S * (u - 1 / u));
    for (let j = 0; j <= k; j++) v[j] = D * (q * v[j + 1] + (1 - q) * v[j]);
  }
  return { V: v[0], shares };
}
