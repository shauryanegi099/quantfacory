import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

type Pricer = (S: number, K: number, r: number, vol: number, T: number) => number;

export const BUGS = [
  { name: "drift term forgotten", short: "drift" },
  { name: "not discounted", short: "discount" },
  { name: "put in place of call", short: "put" },
  { name: "grid too narrow", short: "grid" },
  { name: "T in place of its root", short: "root" },
  { name: "discounted for one year", short: "one year" },
  { name: "volatility typed in", short: "typed in" },
  { name: "S and K swapped", short: "swapped" },
] as const;

/** The price of a call as an average over a grid of outcomes, with one planted mistake or with none (-1). */
export function pricer(bug: number, points = 400): Pricer {
  return (S, K, r, volatility, T) => {
    const [spot, strike] = bug === 7 ? [K, S] : [S, K];
    const vol = bug === 6 ? 0.2 : volatility;
    const wide = bug === 3 ? 2.5 : 8;
    const step = (2 * wide) / points;
    let [sum, weights] = [0, 0];
    for (let i = 0; i <= points; i++) {
      const z = -wide + i * step;
      const w = Math.exp((-z * z) / 2);
      const end = spot * Math.exp((r - (bug === 0 ? 0 : (vol * vol) / 2)) * T + vol * (bug === 4 ? T : Math.sqrt(T)) * z);
      sum += w * Math.max(bug === 2 ? strike - end : end - strike, 0);
      weights += w;
    }
    return (Math.exp(-r * (bug === 1 ? 0 : bug === 5 ? 1 : T)) * sum) / weights;
  };
}

const near = (a: number, b: number) => Math.abs(a - b) <= 0.02;
/** The six tests, in the order in which the animation switches them on. */
export const TESTS: { name: string; short: string; run: (p: Pricer) => boolean }[] = [
  { name: "a known value", short: "known", run: (p) => near(p(100, 100, 0.05, 0.2, 1), 10.4506) },
  { name: "strike 0 gives the share", short: "strike 0", run: (p) => near(p(100, 1e-9, 0.05, 0.2, 2), 100) },
  { name: "twice S and K, twice the price", short: "scale", run: (p) => near(p(200, 220, 0.03, 0.35, 0.5), 2 * p(100, 110, 0.03, 0.35, 0.5)) },
  { name: "more volatility, higher price", short: "higher", run: (p) => p(100, 110, 0.03, 0.4, 0.5) > p(100, 110, 0.03, 0.3, 0.5) + 0.02 },
  { name: "hardly any volatility", short: "limit", run: (p) => near(p(120, 100, 0.05, 1e-6, 2), 120 - 100 * Math.exp(-0.1)) },
  { name: "a second known value", short: "second", run: (p) => near(p(100, 110, 0.03, 0.35, 0.25), 3.5999) },
];

/** For each mistake, which tests turn red. */
export const MATRIX = BUGS.map((_, b) => TESTS.map((t) => !t.run(pricer(b))));
export const found = (tests: number) => MATRIX.filter((row) => row.slice(0, tests).some(Boolean)).length;

/** Chance that a correct value lies more than `limit` standard errors away. */
export const outside = (limit: number) => 2 * (1 - normCdf(limit));
/** Chance that at least one of `tests` correct tests fails. */
export const alarm = (tests: number, limit: number) => 1 - (1 - outside(limit)) ** tests;

/** For each night, the tests that fail although nothing is wrong. */
export function nights(count: number, tests: number, limit: number, seed: number): number[][] {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => Array.from({ length: tests }, () => rng.normal()).flatMap((z, i) => (Math.abs(z) > limit ? [i] : [])));
}

/** A short fingerprint of a text, seven signs long. For the picture only. */
export function fingerprint(text: string): string {
  let [a, b] = [0x811c9dc5, 0x9e3779b9];
  for (const c of text) {
    a = Math.imul(a ^ c.charCodeAt(0), 0x01000193) >>> 0;
    b = Math.imul(b ^ a ^ (b >>> 13), 0x5bd1e995) >>> 0;
  }
  return ((a ^ (b >>> 7)) >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

/** Each fingerprint is made from the content of the commit and from the fingerprint before it. */
export function chain(contents: string[]): string[] {
  const out: string[] = [];
  contents.forEach((c, i) => out.push(fingerprint(`${out[i - 1] ?? "start"}|${c}`)));
  return out;
}
