import { posterPicture, POSTERS } from "@/lib/engine/posters";
import { describe, expect, it } from "vitest";
import { brownianPath, CoinWalks, futures, ITO_FUNCTIONS, itoTerms, partition, runningAverages, variation } from "@/lib/engine/sims";
import { DISTRIBUTIONS, distribution } from "@/lib/quant/distributions";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { mean, quantile, std, variance } from "@/lib/quant/stats";
import { ownTime } from "./own-time";

const last = (a: ReturnType<typeof runningAverages>) => Array.from({ length: a.paths }, (_, p) => a.values[(p + 1) * a.sizes.length - 1]);

describe("running averages (law of large numbers)", () => {
  it.each(DISTRIBUTIONS.filter((d) => Number.isFinite(d.sd)))("$name: the spread of averages is σ/√n and 95% sit in the funnel", (d) => {
    const n = 2000;
    const averages = last(runningAverages({ dist: d.id, paths: 2000, n, seed: 11 }));
    const se = d.sd / Math.sqrt(n);
    expect(std(averages) / se).toBeCloseTo(1, 1);
    const inside = averages.filter((a) => Math.abs(a - d.mean) < 1.96 * se).length / averages.length;
    expect(inside).toBeGreaterThan(0.93);
    expect(inside).toBeLessThan(0.97);
  });

  it("Cauchy averages never settle: the middle half stays 2 wide", () => {
    for (const n of [1, 100, 3000]) {
      const averages = last(runningAverages({ dist: "cauchy", paths: 4000, n, seed: 5 }));
      expect(Math.abs(quantile(averages, 0.75) - quantile(averages, 0.25) - 2)).toBeLessThan(0.2);
    }
  });

  it("the story's claim holds: from about 1,000 policies on, close to 95% of 500 insurers are inside", () => {
    const { values, sizes, paths } = runningAverages({ dist: "insurance", paths: 500, n: 10_000, seed: 7 });
    sizes.forEach((m, i) => {
      if (m < 1000) return;
      let inside = 0;
      for (let p = 0; p < paths; p++) if (Math.abs(values[p * sizes.length + i] - 2000) < (1.96 * 8717.8) / Math.sqrt(m)) inside++;
      expect(inside / paths, `at ${m}`).toBeGreaterThan(0.92);
      expect(inside / paths, `at ${m}`).toBeLessThan(0.98);
    });
  });

  it("uses the insurer from the lesson", () => {
    expect(distribution("insurance").sd).toBeCloseTo(8717.8, 1);
  });
});

describe("scene 2: coin flips become Brownian motion", () => {
  const coins = new CoinWalks(20_000, 10_000, 3);

  it("counts flips correctly at word boundaries", () => {
    for (const k of [1, 31, 32, 33, 64, 9999]) {
      expect(Math.abs(coins.position(0, k + 1) - coins.position(0, k))).toBe(1);
      expect(Math.abs(coins.position(0, k)) % 2).toBe(k % 2);
    }
  });
  it.each([10, 100, 10_000])("variance at time 1 is 1 with n = %i", (n) => {
    const ends = Array.from({ length: coins.walks }, (_, w) => coins.scaled(w, n, 1));
    expect(Math.abs(variance(ends) - 1)).toBeLessThan(0.04);
    expect(Math.abs(mean(ends))).toBeLessThan(0.03);
  });
  it("the end point tends to a normal", () => {
    const ends = Array.from({ length: coins.walks }, (_, w) => coins.scaled(w, 10_000, 1)).sort((a, b) => a - b);
    // Kolmogorov distance; 1.63/√N is the 1% critical value.
    const gap = Math.max(...ends.map((x, i) => Math.abs((i + 0.5) / ends.length - normCdf(x))));
    expect(gap).toBeLessThan(1.63 / Math.sqrt(ends.length) + 0.004); // 0.004 allows for the lattice of width 0.02
  });
});

describe("scene 4: quadratic variation", () => {
  const maxLevel = 14;
  it("the sum of squares has mean t and standard deviation t√(2/n)", () => {
    const T = 2;
    const n = 256;
    const cuts = partition(8, 8);
    const sums = Array.from({ length: 4000 }, (_, s) => variation(brownianPath(n, T, s), cuts).squared);
    expect(mean(sums)).toBeCloseTo(T, 1);
    expect(std(sums) / (T * Math.sqrt(2 / n))).toBeCloseTo(1, 1);
  });
  it("on one path the squares settle while the length grows like √n", () => {
    const path = brownianPath(2 ** maxLevel, 1, 4);
    const fine = variation(path, partition(14, maxLevel));
    const coarse = variation(path, partition(10, maxLevel));
    expect(Math.abs(fine.squared - 1)).toBeLessThan(4 * Math.sqrt(2 / 2 ** 14));
    expect(fine.absolute / coarse.absolute).toBeCloseTo(4, 0);
    expect(fine.absolute).toBeCloseTo(Math.sqrt((2 * 2 ** 14) / Math.PI), -1);
  });
  it("a smooth curve does the opposite", () => {
    const smooth = Float64Array.from({ length: 2 ** maxLevel + 1 }, (_, i) => Math.sin((2 * Math.PI * i) / 2 ** maxLevel));
    const v = variation(smooth, partition(14, maxLevel));
    expect(v.squared).toBeLessThan(0.002);
    expect(v.absolute).toBeCloseTo(4, 5);
  });
  it("a partial refinement is a real partition", () => {
    const cuts = partition(3.5, 6);
    expect(cuts).toHaveLength(8 + 4 + 1);
    expect(cuts[0]).toBe(0);
    expect(cuts.at(-1)).toBe(64);
    expect(cuts.every((c, i) => i === 0 || c > cuts[i - 1])).toBe(true);
  });
});

describe("scene 10: Itô's lemma term by term", () => {
  const square = ITO_FUNCTIONS[0];
  it("for B², the two terms rebuild the path exactly", () => {
    const r = itoTerms(square, 64, 1, 8);
    r.actual.forEach((a, i) => expect(r.first[i] + r.second[i]).toBeCloseTo(a, 10));
  });
  it("without the second-order term, the missing amount tends to exactly t", () => {
    const missing = (steps: number, seed: number) => {
      const r = itoTerms(square, steps, 1, seed);
      return r.actual[steps] - r.first[steps];
    };
    for (const steps of [64, 4096]) {
      const gaps = Array.from({ length: 1500 }, (_, s) => missing(steps, s));
      expect(Math.abs(mean(gaps) - 1)).toBeLessThan(0.02);
      expect(std(gaps) / Math.sqrt(2 / steps)).toBeCloseTo(1, 1);
    }
  });
  it.each(ITO_FUNCTIONS)("$id: with fine steps both terms rebuild f(B)", (fn) => {
    const r = itoTerms(fn, 4096, 1, 21);
    const start = r.actual[0];
    expect(r.first[4096] + r.limit[4096] + start).toBeCloseTo(r.actual[4096], 1);
  });
});

describe("the home page fan", () => {
  it("the average of the futures stays level", () => {
    const ends = futures(0.7, 20_000, 1, 1, 9).map((p) => p[1]);
    expect(Math.abs(mean(ends) - 0.7)).toBeLessThan(0.03);
    expect(std(ends)).toBeCloseTo(1, 1);
  });
});

describe("random numbers", () => {
  it("repeat with the same seed and differ with another", () => {
    const draw = (s: number) => Array.from({ length: 5 }, ((r) => () => r.normal())(createRng(s)));
    expect(draw(1)).toEqual(draw(1));
    expect(draw(1)).not.toEqual(draw(2));
  });
});

describe("opening pictures", () => {
  it.each(POSTERS)("%s stays inside its frame and is drawn in time", (kind) => {
    const timed = () => {
      const start = ownTime();
      return { picture: posterPicture(kind, 7), took: ownTime() - start };
    };
    const { picture, took } = timed();
    const { lines, guides } = picture;
    // The computer may have been busy with something else, so a slow result gets two more tries.
    if (took >= 250) expect(Math.min(timed().took, timed().took)).toBeLessThan(250);
    expect(lines.length).toBeGreaterThan(60);
    let outside = 0;
    let all = 0;
    for (const { xs, ys } of [...lines, ...guides]) {
      expect(xs.length).toBe(ys.length);
      for (let i = 0; i < xs.length; i++) {
        if (!Number.isFinite(xs[i]) || !Number.isFinite(ys[i])) throw new Error(`${kind} is not finite`);
        all++;
        if (Math.abs(ys[i]) > 1.02 || xs[i] < 0 || xs[i] > 1.02) outside++;
      }
    }
    expect(outside / all, "share of points outside the frame").toBeLessThan(0.08);
  });
});
