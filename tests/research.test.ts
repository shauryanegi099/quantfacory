import { describe, expect, it } from "vitest";
import { CALM, decay, detectionRate, gapSeries, HESTON, JUMPS, smile, wing } from "@/lib/quant/research";
import { shiftTest, std } from "@/lib/quant/stats";

describe("decay lab", () => {
  // Medians from the research project's own simulation, RESEARCH_LOG.md, 28 December 2026.
  it.each([
    ["Black-Scholes", CALM, 1.16, 4.52],
    ["Heston", HESTON, 0.75, 2.67],
    ["Heston, wild", { model: "heston", v0: 0.0196, kappa: 8, theta: 0.0225, volOfVol: 1.2, rho: -0.7 } as const, 0.43, 1.71],
    ["rare big jumps", JUMPS, 0.56, 0.29],
    ["many small jumps", { model: "merton", sigma: 0.1, jumpRate: 20, jumpMean: -0.008, jumpStd: 0.015 } as const, 0.65, 1.75],
  ])("%s: slopes one week from expiry match the project's simulation", (_, market, at3, at6) => {
    expect(Math.abs((decay(market, 0.03).slope ?? NaN) - at3)).toBeLessThan(0.05);
    expect(Math.abs((decay(market, 0.06).slope ?? NaN) - at6)).toBeLessThan(0.05);
  });
  it("the lab's four experiments do what the page says", () => {
    const wild = { model: "heston", v0: 0.0196, kappa: 8, theta: 0.0225, volOfVol: 1.2, rho: -0.7 } as const;
    const slope = (...a: Parameters<typeof decay>) => decay(...a).slope ?? NaN;
    expect(slope(HESTON, 0.03) - slope(JUMPS, 0.03)).toBeLessThan(0.3);
    expect(slope(HESTON, 0.06) - slope(JUMPS, 0.06)).toBeGreaterThan(2);
    expect(slope(wild, 0.03)).toBeLessThan(slope(JUMPS, 0.03));
    expect(decay(HESTON, 0.06, 2).points[0].kept).toBe(false);
    expect(decay(JUMPS, 0.06, 2).points[0].kept).toBe(true);
    const small = { model: "merton", sigma: 0.12, jumpRate: 30, jumpMean: -0.01, jumpStd: 0.008 } as const;
    expect(slope(small, 0.06)).toBeGreaterThan(1.5);
  });
  it("a one-rupee floor removes the nearest expiry without jumps, and keeps it with them", () => {
    expect(decay(CALM, 0.06, 1).points[0].kept).toBe(false);
    expect(decay(JUMPS, 0.06, 1).points[0].kept).toBe(true);
  });
});

describe("smile lab", () => {
  it("6% below the forward, matches the table in Section 5 of the research prompt", () => {
    expect([7, 30, 91].map((d) => wing(JUMPS, d).toFixed(1))).toEqual(["9.0", "2.0", "0.6"]);
    expect([7, 30, 91].map((d) => wing(HESTON, d).toFixed(1))).toEqual(["3.3", "3.2", "2.7"]);
  });
  it("in Paper 1's units the picture is different: jump skew stays level and Heston skew grows", () => {
    const ratio = (m: typeof JUMPS) => smile(m, 91).skew / smile(m, 7).skew;
    expect(ratio(JUMPS)).toBeGreaterThan(0.8);
    expect(ratio(JUMPS)).toBeLessThan(1.2);
    expect(ratio(HESTON)).toBeGreaterThan(2);
  });
  it("Black-Scholes has a flat smile", () => {
    expect(Math.abs(smile(CALM, 30).skew)).toBeLessThan(1e-6);
    expect(Math.abs(smile(CALM, 30).curvature)).toBeLessThan(1e-6);
  });
});

describe("reform test lab", () => {
  const none = { days: 100, effect: 0, persistence: 0.6, spread: 1 };
  it("the hand-worked example gives √(2/9 + 2/4)", () => {
    const r = shiftTest([1, 2, 3, 10, 12], 3, 0);
    expect(r.estimate).toBeCloseTo(9, 12);
    expect(r.se).toBeCloseTo(Math.sqrt(2 / 9 + 2 / 4), 12);
  });
  it("ignoring repetition gives many false alarms, correcting for it gives far fewer", () => {
    const r = detectionRate(none, 12, 1500, 3);
    expect(r.plain).toBeGreaterThan(0.2);
    expect(r.corrected).toBeLessThan(0.13);
  });
  it("the made-up gap has the spread it claims", () => {
    expect(std(gapSeries({ ...none, days: 60_000, spread: 1.4 }, 1))).toBeCloseTo(1.4, 1);
  });
});
