import { blackScholes, type Kind } from "@/lib/quant/options";

export type { Kind };
export const BASE = { S: 100, K: 100, r: 0.05, sigma: 0.2, T: 1 };
export const payoff = (kind: Kind, S: number, K = BASE.K) => Math.max(kind === "call" ? S - K : K - S, 0);

export function moves(n: number, { r = BASE.r, sigma = BASE.sigma, T = BASE.T } = {}) {
  const dt = T / n;
  const u = Math.exp(sigma * Math.sqrt(dt));
  return { dt, u, q: (Math.exp(r * dt) - 1 / u) / (u - 1 / u), D: Math.exp(-r * dt) };
}

export interface Node {
  S: number;
  /** what using the option now pays */
  pay: number;
  /** what waiting is worth */
  wait: number;
  V: number;
  /** use it here? */
  use: boolean;
}

/** An American option on a small tree. nodes[k][j]: time k, after j moves up. */
export function tree(kind: Kind, n: number, r = BASE.r, early = true): Node[][] {
  const { u, q, D } = moves(n, { r });
  const nodes: Node[][] = [];
  for (let k = n; k >= 0; k--)
    nodes[k] = Array.from({ length: k + 1 }, (_, j) => {
      const S = BASE.S * u ** (2 * j - k);
      const pay = payoff(kind, S);
      const wait = k === n ? 0 : D * (q * nodes[k + 1][j + 1].V + (1 - q) * nodes[k + 1][j].V);
      const use = k === n ? pay > 1e-9 : early && pay > wait + 1e-9;
      return { S, pay, wait, V: k === n || use ? pay : wait, use };
    });
  return nodes;
}

/**
 * Value today of a put that is used as soon as the share touches a fixed level, or on the last day.
 * The nodes are placed so that the level is one of them. The value at today's price is read off between the nodes.
 */
export function fixedLevel(level: number, n = 300): number {
  if (level >= BASE.S) return payoff("put", BASE.S);
  const { u, q, D } = moves(n);
  const top = Math.ceil(Math.log((BASE.S * 2.6) / level) / Math.log(u));
  let v = Float64Array.from({ length: top + 1 }, (_, i) => payoff("put", level * u ** i));
  for (let k = n - 1; k >= 0; k--) {
    const next = new Float64Array(top + 1);
    next[0] = BASE.K - level;
    for (let i = 1; i < top; i++) next[i] = D * (q * v[i + 1] + (1 - q) * v[i - 1]);
    v = next;
  }
  const at = Math.log(BASE.S / level) / Math.log(u);
  const i = Math.floor(at);
  return v[i] + (at - i) * (v[i + 1] - v[i]);
}

/**
 * Values of an American option at many share prices and times, on a lattice around the strike that is wide enough
 * for the edges not to matter. Returns the exercise boundary of the put at times 0, dt, ..., T.
 */
export function lattice({ r = BASE.r, sigma = BASE.sigma, T = BASE.T, n = 600 } = {}) {
  const { u, q, D } = moves(n, { r, sigma, T });
  const J = Math.ceil((4.5 * sigma * Math.sqrt(T) + 0.3) / Math.log(u));
  const S = Float64Array.from({ length: 2 * J + 1 }, (_, i) => BASE.K * u ** (i - J));
  const pay = S.map((s) => payoff("put", s));
  let v = Float64Array.from(pay);
  const boundary = new Float64Array(n + 1);
  boundary[n] = BASE.K;
  for (let k = n - 1; k >= 0; k--) {
    const next = Float64Array.from(pay);
    let first = -1;
    for (let i = 1; i < 2 * J; i++) {
      const wait = D * (q * v[i + 1] + (1 - q) * v[i - 1]);
      if (wait > pay[i] + 1e-10) {
        next[i] = wait;
        if (first < 0) first = i;
      }
    }
    v = next;
    // Close to the boundary the gain from waiting grows like a square, so its root meets zero at the boundary.
    const [a, b] = [first + 1, first + 3].map((i) => Math.sqrt(Math.max(v[i] - (BASE.K - S[i]), 0)));
    const guess = S[first + 1] - (a * (S[first + 3] - S[first + 1])) / (b - a);
    boundary[k] = first < 0 || !(b > a) ? S[Math.max(first - 1, 0)] : Math.min(Math.max(guess, S[first - 1]), S[first]);
  }
  return { S, value: v, boundary };
}

/** Value of a European option with `left` years to run. */
export const toTheEnd = (kind: Kind, S: number, left: number, r = BASE.r) => (left < 1e-6 ? payoff(kind, S) : blackScholes({ ...BASE, S, T: left, r, kind }));
