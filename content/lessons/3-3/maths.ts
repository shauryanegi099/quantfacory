/** Exact numbers for lesson 3.3, used by the animations and by facts.ts. */
import { normCdf, normInv, normPdf } from "@/lib/quant/normal";

/** 1.96, with all its digits. */
export const Z95 = normInv(0.975);
/** Two-sided p-value of an estimate that lies z standard errors from the claim. */
export const pValue = (z: number) => 2 * normCdf(-Math.abs(z));
/** Chance that a two-sided test finds an effect of d standard errors. */
export const power = (d: number, z = Z95) => normCdf(d - z) + normCdf(-d - z);
/** Average measured effect, in standard errors, among the tests that found something. */
export const winners = (d: number, z = Z95) => d + (normPdf(z - d) - normPdf(z + d)) / power(d, z);

export type Rule = "plain" | "bonferroni" | "bh";
/** The p-value below which a rule calls a result a find. */
export function cutoff(p: ArrayLike<number>, rule: Rule, level = 0.05): number {
  const m = p.length;
  if (rule === "plain") return level;
  if (rule === "bonferroni") return level / m;
  const sorted = Float64Array.from(p).sort();
  for (let k = m; k > 0; k--) if (sorted[k - 1] <= (k * level) / m) return (k * level) / m;
  return 0;
}

/** Chance that a test of nothing passes at 5% at least once, when it is looked at after each of `looks` equal batches. */
export function peeking(looks: number, step = 0.04): number {
  const reach = Z95 * Math.sqrt(looks) + 1;
  const n = Math.round((2 * reach) / step) + 1;
  const x = Float64Array.from({ length: n }, (_, i) => -reach + i * step);
  const inside = (k: number) => x.map((v) => (Math.abs(v) < Z95 * Math.sqrt(k) - step / 2 ? 1 : Math.abs(v) < Z95 * Math.sqrt(k) + step / 2 ? 0.5 : 0));
  let gate = inside(1);
  let f = x.map((v, i) => normPdf(v) * gate[i]);
  for (let k = 2; k <= looks; k++) {
    gate = inside(k);
    f = x.map((v, i) => (gate[i] ? gate[i] * step * f.reduce((s, q, j) => (q ? s + q * normPdf(v - x[j]) : s), 0) : 0));
  }
  return 1 - step * f.reduce((s, v) => s + v, 0);
}
