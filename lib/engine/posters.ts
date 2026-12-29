/** The picture that opens a lesson, computed from the subject of its module. Curves have x in 0 to 1 and y in −1 to 1. */
import { blackScholes, greeks } from "@/lib/quant/options";
import { vasicekZero } from "@/lib/quant/rates";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { brownianPath, logSizes } from "./sims";

export interface Curve {
  xs: ArrayLike<number>;
  ys: ArrayLike<number>;
}
export interface PosterPicture {
  /** many faint lines: chance */
  lines: Curve[];
  /** a few firm ones: theory */
  guides: Curve[];
}

const grid = (n: number) => Float64Array.from({ length: n + 1 }, (_, i) => i / n);
const each = (n: number, make: (i: number) => Curve) => Array.from({ length: n }, (_, i) => make(i));
const curve = (f: (x: number) => number, n = 160): Curve => ({ xs: grid(n), ys: grid(n).map((x) => f(x)) });
const both = (f: (x: number) => number): Curve[] => [curve(f), curve((x) => -f(x))];

const PICTURES = {
  /** Money at many rates of interest. */
  growth: (seed: number) => {
    const rng = createRng(seed);
    const at = (r: number) => curve((x) => Math.exp(r * x) * 0.32 - 1.05, 80);
    return { lines: each(130, () => at(0.9 + 0.38 * rng.normal())), guides: [at(0.9)] };
  },
  /** Running averages closing in on the mean. */
  averages: (seed: number) => {
    const sizes = logSizes(4000, 300).filter((m) => m >= 4);
    const xs = sizes.map((m) => Math.log(m / 4) / Math.log(1000));
    const lines = each(220, (p) => {
      const rng = createRng(mixSeed(seed, p));
      const ys = new Float64Array(sizes.length);
      let sum = 0;
      for (let i = 1, next = 0; i <= 4000; i++) {
        sum += rng.normal();
        if (i === sizes[next]) ys[next++] = (sum / i) * 0.62;
      }
      return { xs, ys };
    });
    return { lines, guides: both((x) => (1.96 * 0.62) / Math.sqrt(4 * 1000 ** x)) };
  },
  /** Lines fitted to resampled data: sure in the middle, unsure at the ends. */
  regression: (seed: number) => {
    const rng = createRng(seed);
    const lines = each(170, () => {
      const [a, b] = [0.11 * rng.normal(), 1.1 + 0.42 * rng.normal()];
      return { xs: [0, 1], ys: [a - b / 2, a + b / 2] };
    });
    const edge = (s: number) => curve((x) => 1.1 * (x - 0.5) + s * 1.96 * Math.hypot(0.11, 0.42 * (x - 0.5)));
    return { lines, guides: [edge(1), edge(-1)] };
  },
  /** Coin flips, one step at a time. */
  steps: (seed: number) => {
    const n = 44;
    const lines = each(150, (p) => {
      const rng = createRng(mixSeed(seed, p));
      const [xs, ys] = [[0], [0]];
      for (let i = 1, at = 0; i <= n; i++) {
        at += rng.uniform() < 0.5 ? 1 : -1;
        xs.push(i / n);
        ys.push((at / Math.sqrt(n)) * 0.36);
      }
      return { xs, ys };
    });
    return { lines, guides: both((x) => 1.96 * 0.36 * Math.sqrt(x)) };
  },
  /** Possible worlds splitting as information arrives. */
  worlds: () => {
    const lines: Curve[] = [];
    const depth = 6;
    const grow = (level: number, y: number, width: number) => {
      if (level === depth) return;
      for (const s of [-1, 1]) {
        const to = y + (s * width) / 2;
        const [a, b] = [1 - 0.74 ** level, 1 - 0.74 ** (level + 1)].map((v) => v / (1 - 0.74 ** depth));
        lines.push({ xs: grid(12).map((f) => a + f * (b - a)), ys: grid(12).map((f) => y + (to - y) * f * f * (3 - 2 * f)) });
        grow(level + 1, to, width / 2);
      }
    };
    grow(0, 0, 0.95);
    return { lines: lines.flatMap((l) => [l, l, l]), guides: [] };
  },
  /** Brownian paths from one point. */
  paths: (seed: number) => ({
    lines: each(150, (p) => ({ xs: grid(300), ys: brownianPath(300, 1, mixSeed(seed, p)).map((b) => b * 0.36) })),
    guides: both((x) => 1.96 * 0.36 * Math.sqrt(x)),
  }),
  /** Squared moves adding up to elapsed time. */
  variation: (seed: number) => {
    const n = 120;
    const lines = each(140, (p) => {
      const rng = createRng(mixSeed(seed, p));
      let sum = 0;
      return { xs: grid(n), ys: grid(n).map((_, i) => (i ? (sum += rng.normal() ** 2 / n) : 0) * 1.5 - 0.8) };
    });
    return { lines, guides: [curve((x) => 1.5 * x - 0.8)] };
  },
  /** Mean reversion: far starts pulled back into a band. */
  reversion: (seed: number) => {
    const [n, kappa, sd] = [260, 6, 0.24];
    const lines = each(130, (p) => {
      const rng = createRng(mixSeed(seed, p));
      const keep = Math.exp(-kappa / n);
      let y = 0.92 * (p % 2 ? 1 : -1);
      return { xs: grid(n), ys: grid(n).map((_, i) => (i ? (y = y * keep + sd * Math.sqrt(1 - keep * keep) * rng.normal()) : y)) };
    });
    return { lines, guides: both((x) => 0.92 * Math.exp(-kappa * x)) };
  },
  /** A call price sinking onto its payoff as expiry comes closer. */
  payoff: () => {
    const at = (T: number) => curve((x) => blackScholes({ S: 55 + 90 * x, K: 100, T, r: 0, sigma: 0.35 }) / 26 - 0.86, 110);
    return { lines: each(70, (i) => at(2.4 * (1 - i / 70) ** 2 + 1e-4)).flatMap((l) => [l, l]), guides: [curve((x) => Math.max(90 * x - 45, 0) / 26 - 0.86)] };
  },
  /** A binomial tree. */
  lattice: () => {
    const n = 15;
    const lines: Curve[] = [];
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) for (const s of [-1, 1]) lines.push({ xs: [i / n, (i + 1) / n], ys: [((2 * j - i) / n) * 0.95, ((2 * j - i + s) / n) * 0.95] });
    return { lines: lines.flatMap((l) => [l, l, l]), guides: both((x) => 1.96 * 0.95 * Math.sqrt(x / n)) };
  },
  /** Gamma: calm far from expiry, a spike at the strike near it. */
  gamma: () => {
    const at = (T: number) => curve((x) => greeks({ S: 60 + 80 * x, K: 100, T, r: 0, sigma: 0.25 }).gamma / 0.055 - 0.9, 220);
    return { lines: each(70, (i) => at(1.6 * (1 - i / 74) ** 2.4)).flatMap((l) => [l, l]), guides: [at(1.6)] };
  },
  /** Paths that end when they touch a level. */
  barrier: (seed: number) => {
    const level = -0.34;
    const lines = each(170, (p) => {
      const ys = brownianPath(300, 1, mixSeed(seed, p)).map((b) => b * 0.42 + 0.12);
      const hit = ys.findIndex((y) => y <= level);
      const end = hit < 0 ? 301 : hit + 1;
      return { xs: grid(300).slice(0, end), ys: ys.slice(0, end) };
    });
    return { lines, guides: [curve(() => level, 2)] };
  },
  /** Volatility smiles, sharp for short expiries and flat for long ones. */
  smiles: () => {
    const at = (T: number) =>
      curve((x) => {
        const k = (1.5 * (x - 0.58)) / Math.sqrt(T);
        const w = 0.02 + 0.1 * (-0.4 * k + Math.sqrt(k * k * 0.6 + 0.02));
        return Math.sqrt(w) * 2.9 - 1.25;
      }, 90);
    return { lines: each(70, (i) => at(0.16 + (i / 45) ** 2)).flatMap((l) => [l, l]), guides: [at(0.16)] };
  },
  /** Yield curves from a model of short rates. */
  yields: (seed: number) => {
    const rng = createRng(seed);
    const at = (r0: number) => curve((x) => (-Math.log(vasicekZero(0.05 + 20 * x, { r0, kappa: 0.35, theta: 0.05, sigma: 0.01 })) / (0.05 + 20 * x) - 0.048) * 19, 90);
    return { lines: each(130, () => at(0.05 + 0.02 * rng.normal())), guides: [at(0.05)] };
  },
  /** How many of a hundred borrowers are left, world by world. */
  survival: (seed: number) => {
    const lines = each(120, (p) => {
      const rng = createRng(mixSeed(seed, p));
      const rate = 0.9 * Math.exp(0.45 * rng.normal() - 0.1);
      const ends = Array.from({ length: 60 }, () => -Math.log(rng.uniform()) / rate).filter((t) => t < 1).sort((a, b) => a - b);
      const [xs, ys] = [[0], [0.85]];
      ends.forEach((t, i) => {
        xs.push(t, t);
        ys.push(0.85 - (1.6 * i) / 60, 0.85 - (1.6 * (i + 1)) / 60);
      });
      return { xs: [...xs, 1], ys: [...ys, ys[ys.length - 1]] };
    });
    return { lines, guides: [curve((x) => 0.85 - 1.6 * (1 - Math.exp(-0.9 * x)))] };
  },
  /** Mixes of two assets, for many correlations. */
  frontier: (seed: number) => {
    const rng = createRng(seed);
    const at = (rho: number, a: number, b: number): Curve => {
      const w = grid(70).map((v) => 1.9 * v - 0.45);
      return { xs: w.map((v) => Math.sqrt((v * a) ** 2 + ((1 - v) * b) ** 2 + 2 * v * (1 - v) * rho * a * b) * 1.75), ys: w.map((v) => 1.02 * v - 0.51) };
    };
    return { lines: each(120, () => at(1.6 * rng.uniform() - 0.8, 0.3 + 0.03 * rng.normal(), 0.18 + 0.02 * rng.normal())), guides: [at(0, 0.3, 0.18)] };
  },
  /** Strategies with no edge at all. Some of them look brilliant. */
  luck: (seed: number) => ({
    lines: each(150, (p) => ({ xs: grid(300), ys: brownianPath(300, 1, mixSeed(seed, p)).map((b, i) => b * 0.3 * (i / 300) ** 0.15) })),
    guides: [curve(() => 0, 2)],
  }),
  /** The same data fitted again and again by a model with too much freedom. */
  overfit: (seed: number) => {
    const truth = (x: number) => 0.45 * Math.sin(5.2 * x - 0.8);
    const lines = each(110, (p) => {
      const rng = createRng(mixSeed(seed, p));
      const waves = Array.from({ length: 7 }, () => rng.normal() * 0.1);
      return curve((x) => truth(x) + waves.reduce((t, c, k) => t + c * Math.cos(Math.PI * (k + 1) * x), 0));
    });
    return { lines, guides: [curve(truth)] };
  },
} satisfies Record<string, (seed: number) => PosterPicture>;

export type PosterKind = keyof typeof PICTURES;
export const POSTERS = Object.keys(PICTURES) as PosterKind[];
export const posterPicture = (kind: PosterKind, seed: number): PosterPicture => PICTURES[kind](seed);

const BY_MODULE: PosterKind[] = ["growth", "steps", "averages", "regression", "steps", "worlds", "paths", "variation", "reversion", "payoff", "lattice", "payoff", "gamma", "barrier", "smiles", "averages", "yields", "survival", "frontier", "luck", "overfit", "paths", "reversion", "worlds"];
export const posterOf = (module: number): PosterKind => BY_MODULE[module] ?? "paths";
