/** Heston (1993): Brownian motion whose variance is itself random. Risk-neutral parameters. */
import type { Kind } from "./options";

export interface HestonParams {
  v0: number;
  kappa: number;
  theta: number;
  volOfVol: number;
  rho: number;
}

type C = [number, number];
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const sub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const scale = (a: C, k: number): C => [a[0] * k, a[1] * k];
const div = (a: C, b: C): C => {
  const d = b[0] * b[0] + b[1] * b[1];
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
};
const exp = (a: C): C => {
  const e = Math.exp(a[0]);
  return [e * Math.cos(a[1]), e * Math.sin(a[1])];
};
const log = (a: C): C => [0.5 * Math.log(a[0] * a[0] + a[1] * a[1]), Math.atan2(a[1], a[0])];
const sqrt = (a: C): C => {
  const r = Math.hypot(a[0], a[1]);
  const re = Math.sqrt((r + a[0]) / 2);
  return [re, (a[1] >= 0 ? 1 : -1) * Math.sqrt(Math.max(r - a[0], 0) / 2)];
};

/** Characteristic function of ln(F_T / F) at a complex point z, in the branch-safe form. */
function characteristic(z: C, T: number, { v0, kappa, theta, volOfVol: xi, rho }: HestonParams): C {
  const iz: C = [-z[1], z[0]];
  const beta = sub([kappa, 0], scale(iz, rho * xi));
  const d = sqrt(add(mul(beta, beta), scale(add(iz, mul(z, z)), xi * xi)));
  const g = div(sub(beta, d), add(beta, d));
  const e = exp(scale(d, -T));
  const oneMinusGe = sub([1, 0], mul(g, e));
  const A = scale(
    sub(scale(sub(beta, d), T), scale(log(div(oneMinusGe, sub([1, 0], g))), 2)),
    (kappa * theta) / (xi * xi),
  );
  const B = scale(mul(sub(beta, d), div(sub([1, 0], e), oneMinusGe)), v0 / (xi * xi));
  return exp(add(A, B));
}

// 16-point Gauss-Legendre rule on [-1, 1] (positive half).
const X = [0.0950125098376374, 0.2816035507792589, 0.4580167776572274, 0.6178762444026438, 0.755404408355003, 0.8656312023878318, 0.9445750230732326, 0.9894009349916499];
const W = [0.1894506104550685, 0.1826034150449236, 0.1691565193950025, 0.1495959888165767, 0.1246289712555339, 0.0951585116824928, 0.0622535239386479, 0.0271524594117541];

/** Option on a forward by Lewis's single integral. */
export function heston76(F: number, K: number, T: number, D: number, kind: Kind, p: HestonParams): number {
  const x = Math.log(F / K);
  const integrand = (u: number) => {
    const phi = characteristic([u, -0.5], T, p);
    return (Math.cos(u * x) * phi[0] - Math.sin(u * x) * phi[1]) / (u * u + 0.25);
  };
  let total = 0;
  let a = 0;
  let width = 2;
  for (let panel = 0; panel < 200; panel++) {
    const half = width / 2;
    let part = 0;
    for (let i = 0; i < 8; i++) part += W[i] * (integrand(a + half * (1 - X[i])) + integrand(a + half * (1 + X[i])));
    part *= half;
    total += part;
    a += width;
    const phi = characteristic([a, -0.5], T, p);
    if (Math.hypot(phi[0], phi[1]) / a < 1e-13) break;
    if (width < 24) width *= 1.25;
  }
  const call = D * (F - (Math.sqrt(F * K) / Math.PI) * total);
  return kind === "call" ? call : call - D * (F - K);
}
