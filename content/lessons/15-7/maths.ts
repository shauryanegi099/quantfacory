import { greeks } from "@/lib/quant/options";

export const BASE = { K: 100, r: 0.05, sigma: 0.2, T: 1 };
export const AMERICAN = 6.0904;

/* A tablet in the blood ------------------------------------------------------ */

export type Way = "start" | "end" | "both";
/** What one step of h hours leaves of 100, if half per hour (as a speed) is removed. z = 0.5 h. */
export const left = (way: Way, h: number) => {
  const z = 0.5 * h;
  return way === "start" ? 1 - z : way === "end" ? 1 / (1 + z) : (1 - z / 2) / (1 + z / 2);
};
export const truth = (hours: number) => 100 * Math.exp(-0.5 * hours);

/* Three diagonals ------------------------------------------------------------- */

/** Solve low[i] x[i-1] + mid[i] x[i] + up[i] x[i+1] = d[i], from the top down and back up. */
export function solve3(low: Float64Array, mid: Float64Array, up: Float64Array, d: Float64Array, floor?: Float64Array): Float64Array {
  const n = d.length;
  const [m, y, x] = [mid.slice(), d.slice(), new Float64Array(n)];
  for (let i = n - 2; i >= 0; i--) {
    const w = up[i] / m[i + 1];
    m[i] -= w * low[i + 1];
    y[i] -= w * y[i + 1];
  }
  for (let i = 0; i < n; i++) {
    x[i] = (y[i] - (i ? low[i] * x[i - 1] : 0)) / m[i];
    if (floor) x[i] = Math.max(x[i], floor[i]);
  }
  return x;
}

export type Early = "no" | "after" | "inside";
export interface Plan {
  steps: number;
  theta?: number;
  /** implicit half steps at the start */
  start?: number;
  dx?: number;
  early?: Early;
}
const row = (n: number, inner: number, edge: number) => {
  const v = new Float64Array(n).fill(inner);
  v[0] = v[n - 1] = edge;
  return v;
};
/** The put on a grid of log prices, back from expiry. Gives the values after every step. */
export function march({ steps, theta = 0.5, start = 4, dx = 0.01, early = "no" }: Plan) {
  const { K, r, sigma, T } = BASE;
  const J = Math.round(1.2 / dx);
  const n = 2 * J + 1;
  const S = Float64Array.from({ length: n }, (_, j) => K * Math.exp((j - J) * dx));
  const pays = S.map((s) => Math.max(K - s, 0));
  const plan = [...Array(start).fill([T / steps / 2, 1]), ...Array(steps - start / 2).fill([T / steps, theta])] as [number, number][];
  let V: Float64Array = pays.slice();
  let tau = 0;
  const values = [V];
  const times = [0];
  for (const [dt, th] of plan) {
    const spread = (dt * sigma ** 2) / (2 * dx * dx);
    const drift = (dt * (r - sigma ** 2 / 2)) / (2 * dx);
    const [a, b, c] = [spread - drift, -2 * spread - r * dt, spread + drift];
    tau += dt;
    const d = V.slice();
    for (let j = 1; j < n - 1; j++) d[j] += (1 - th) * (a * V[j - 1] + b * V[j] + c * V[j + 1]);
    d[0] = early === "no" ? K * Math.exp(-r * tau) - S[0] : K - S[0];
    d[n - 1] = 0;
    V = solve3(row(n, -th * a, 0), row(n, 1 - th * b, 1), row(n, -th * c, 0), d, early === "inside" ? pays : undefined);
    if (early === "after") V = V.map((v, j) => Math.max(v, pays[j]));
    values.push(V);
    times.push(tau);
  }
  return { S, pays, values, times, price: V[J] };
}

/** Gamma from three neighbouring values on uneven share prices. */
export function gammas(S: Float64Array, V: Float64Array): Float64Array {
  const G = new Float64Array(S.length);
  for (let j = 1; j < S.length - 1; j++) {
    const [a, b] = [S[j] - S[j - 1], S[j + 1] - S[j]];
    G[j] = (2 * ((V[j + 1] - V[j]) / b - (V[j] - V[j - 1]) / a)) / (a + b);
  }
  return G;
}
export const trueGamma = (S: number, T: number) => greeks({ ...BASE, S, T, kind: "put" }).gamma;

/* One implicit step, sweep by sweep --------------------------------------------- */

/** One implicit step of a quarter of a year from expiry. The payoff is the known side and the floor. */
export function quarter(dx = 0.02, dt = 0.25) {
  const { K, r, sigma } = BASE;
  const J = Math.round(1.2 / dx);
  const n = 2 * J + 1;
  const S = Float64Array.from({ length: n }, (_, j) => K * Math.exp((j - J) * dx));
  const pays = S.map((s) => Math.max(K - s, 0));
  const spread = (dt * sigma ** 2) / (2 * dx * dx);
  const drift = (dt * (r - sigma ** 2 / 2)) / (2 * dx);
  const [low, mid, up] = [row(n, drift - spread, 0), row(n, 1 + 2 * spread + r * dt, 1), row(n, -spread - drift, 0)];
  const inside = solve3(low, mid, up, pays, pays);
  const alone = pays.slice();
  alone[0] = K * Math.exp(-r * dt) - S[0];
  const after = solve3(low, mid, up, alone).map((v, j) => Math.max(v, pays[j]));
  return { S, pays, low, mid, up, inside, after, J };
}
/** Projected sweeps from the payoff. Returns every stage, and the number of sweeps until all nodes are right to 0.001. */
export function sweeps(omega: number, count: number, q = quarter()) {
  const { pays, low, mid, up, inside } = q;
  const x = pays.slice();
  const stages = [x.slice()];
  let enough = 0;
  for (let k = 1; k <= Math.max(count, 2000); k++) {
    let far = 0;
    for (let i = 1; i < x.length - 1; i++) {
      const y = (pays[i] - low[i] * x[i - 1] - up[i] * x[i + 1]) / mid[i];
      x[i] = Math.max(pays[i], x[i] + omega * (y - x[i]));
    }
    for (let i = 0; i < x.length; i++) far = Math.max(far, Math.abs(x[i] - inside[i]));
    if (k <= count) stages.push(x.slice());
    if (!enough && far <= 0.001) enough = k;
    if (enough && k >= count) break;
  }
  return { stages, enough };
}
