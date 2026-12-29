import { describe, expect, it } from "vitest";
import { heston76 } from "@/lib/quant/heston";
import { merton76 } from "@/lib/quant/jumps";
import { normCdf, normInv } from "@/lib/quant/normal";
import * as o from "@/lib/quant/options";
import { cirZero, vasicekZero } from "@/lib/quant/rates";
import { gamblersRuin, normalES, normalVaR } from "@/lib/quant/risk";
import { hedgingErrors, monteCarloCall } from "@/lib/quant/simulate";
import { american, crrTree } from "@/lib/quant/trees";

const base = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };
const D = Math.exp(-0.05);

/** Matches to the digits shown in the brief. */
function matches(value: number, shown: string) {
  const digits = shown.split(".")[1]?.length ?? 0;
  expect(value.toFixed(digits)).toBe(shown);
}

describe("reference values from Section 8 of the brief", () => {
  it.each<[string, number, string]>([
    ["call", o.blackScholes(base), "10.4506"],
    ["put", o.blackScholes({ ...base, kind: "put" }), "5.5735"],
    ["delta", o.greeks(base).delta, "0.6368"],
    ["gamma", o.greeks(base).gamma, "0.01876"],
    ["vega", o.greeks(base).vega, "37.524"],
    ["theta", o.greeks(base).theta, "-6.4140"],
    ["rho", o.greeks(base).rho, "53.232"],
    ["digital call", o.digital(base), "0.5323"],
    ["three-step tree", crrTree(base, { steps: 3 }), "11.0439"],
    ["put, spot 36, strike 40", o.blackScholes({ ...base, S: 36, K: 40, r: 0.06, kind: "put" }), "3.8443"],
    ["dividend call", o.blackScholes({ S: 100, K: 105, T: 0.5, r: 0.05, q: 0.03, sigma: 0.25 }), "5.2966"],
    ["dividend put", o.blackScholes({ S: 100, K: 105, T: 0.5, r: 0.05, q: 0.03, sigma: 0.25, kind: "put" }), "9.1929"],
    ["Black-76", o.black76(100, 100, 1, 0.2, D, "call"), "7.5771"],
    ["Bachelier", o.bachelier(100, 100, 1, 20, D, "call"), "7.5897"],
    ["down-and-out", o.downAndOutCall({ ...base, H: 90 }), "8.6655"],
    ["geometric Asian", o.geometricAsianCall(base), "5.5468"],
    ["exchange", o.exchangeOption(100, 100, 1, 0.2, 0.3, 0.5), "10.5243"],
    ["Merton", merton76(100 / D, 100, 1, D, "call", { sigma: 0.2, jumpRate: 0.5, jumpMean: -0.1, jumpStd: 0.15 }), "11.6617"],
    ["Heston", heston76(100 / D, 100, 1, D, "call", { v0: 0.04, kappa: 2, theta: 0.04, volOfVol: 0.3, rho: -0.7 }), "10.3942"],
    ["Vasicek", vasicekZero(5, { r0: 0.03, kappa: 0.5, theta: 0.04, sigma: 0.01 }), "0.834287"],
    ["CIR", cirZero(5, { r0: 0.03, kappa: 0.5, theta: 0.04, sigma: 0.1 }), "0.835234"],
    ["gambler's ruin", gamblersRuin(50, 100, 0.49), "0.1192"],
    ["VaR 99%", normalVaR(10_000, 0.99), "23263"],
    ["ES 97.5%", normalES(10_000, 0.975), "23378"],
    ["ES 99%", normalES(10_000, 0.99), "26652"],
  ])("%s", (_, value, shown) => matches(value, shown));

  it("American puts, within 0.001", () => {
    expect(Math.abs(american({ ...base, kind: "put" }) - 6.0904)).toBeLessThan(0.001);
    expect(Math.abs(american({ ...base, S: 36, K: 40, r: 0.06, kind: "put" }) - 4.4867)).toBeLessThan(0.001);
  });

  it.each([[21, 1.4], [84, 0.71], [252, 0.42]])("hedging error with %i rebalances, within 5%%", (n, sd) => {
    const run = hedgingErrors(base, n, 20_000, 7);
    expect(Math.abs(run.sd / sd - 1)).toBeLessThan(0.05);
  });
});

describe("the research project's reference smiles", () => {
  const F = 25_000;
  const ratios = [0.94, 0.97, 1, 1.03];
  const merton = { sigma: 0.12, jumpRate: 1, jumpMean: -0.05, jumpStd: 0.04 };
  const heston = { v0: 0.0196, kappa: 3, theta: 0.0225, volOfVol: 0.5, rho: -0.65 };
  const table: [string, number, string[]][] = [
    ["Merton", 7, ["21.680", "15.253", "12.710", "12.361"]],
    ["Merton", 30, ["15.134", "13.817", "13.116", "12.771"]],
    ["Merton", 91, ["13.968", "13.622", "13.356", "13.154"]],
    ["Heston", 7, ["17.159", "15.592", "13.895", "12.274"]],
    ["Heston", 30, ["16.768", "15.242", "13.594", "12.038"]],
    ["Heston", 91, ["15.904", "14.547", "13.165", "11.913"]],
  ];
  it.each(table)("%s, %i days", (model, days, row) => {
    const T = days / 365;
    const d = Math.exp(-0.065 * T);
    ratios.forEach((x, i) => {
      const kind = x < 1 ? "put" : "call";
      const price = model === "Merton" ? merton76(F, x * F, T, d, kind, merton) : heston76(F, x * F, T, d, kind, heston);
      matches(100 * o.impliedVol76(price, F, x * F, T, d, kind), row[i]);
    });
  });
  it("Black-76", () => {
    const T = 7 / 365;
    const d = Math.exp(-0.065 * T);
    matches(o.black76(F, 25_000, T, 0.13, d, "call"), "179.3283");
    matches(o.black76(F, 24_500, T, 0.13, d, "put"), "29.2192");
  });
});

describe("relationships that must always hold", () => {
  const cases = [80, 100, 125].flatMap((K) => [0.1, 0.35].flatMap((sigma) => [0.1, 2].map((T) => ({ S: 100, K, T, r: 0.04, q: 0.02, sigma }))));

  it("put-call parity", () => {
    for (const c of cases) {
      const gap = o.blackScholes(c) - o.blackScholes({ ...c, kind: "put" });
      expect(gap).toBeCloseTo(c.S * Math.exp(-c.q * c.T) - c.K * Math.exp(-c.r * c.T), 9);
    }
  });
  it("prices rise with volatility", () => {
    for (const c of cases) expect(o.blackScholes({ ...c, sigma: c.sigma + 0.01 })).toBeGreaterThan(o.blackScholes(c));
  });
  it("American is worth at least European", () => {
    for (const c of cases) {
      for (const kind of ["call", "put"] as const) {
        expect(crrTree({ ...c, kind }, { steps: 200, american: true })).toBeGreaterThanOrEqual(crrTree({ ...c, kind }, { steps: 200 }) - 1e-12);
      }
    }
  });
  it("the tree converges to Black-Scholes", () => {
    const error = (steps: number) => Math.abs(crrTree(base, { steps }) - o.blackScholes(base));
    expect(error(1000)).toBeLessThan(0.0025);
    expect(error(1000)).toBeLessThan(error(100) / 5);
  });
  it("Heston approaches Black-Scholes as vol of vol goes to zero", () => {
    // The leading correction is proportional to vol of vol, so ten times less of it means a gap ten times smaller.
    const limit = o.black76(100 / D, 110, 1, 0.2, D, "call");
    const gap = (volOfVol: number) => Math.abs(heston76(100 / D, 110, 1, D, "call", { v0: 0.04, kappa: 2, theta: 0.04, volOfVol, rho: -0.7 }) - limit);
    expect(gap(0.01) / gap(0.1)).toBeCloseTo(0.1, 1);
    expect(gap(0.001) / gap(0.01)).toBeCloseTo(0.1, 2);
    expect(gap(0.0001)).toBeLessThan(2e-4);
  });
  it("Merton without jumps is Black-76", () => {
    expect(merton76(100, 95, 0.3, 1, "put", { sigma: 0.2, jumpRate: 0, jumpMean: -0.1, jumpStd: 0.1 })).toBeCloseTo(o.black76(100, 95, 0.3, 0.2, 1, "put"), 12);
  });
  it("implied volatility inverts the price", () => {
    for (const s of [0.05, 0.2, 0.9]) expect(o.impliedVol76(o.black76(100, 108, 0.25, s, 1, "call"), 100, 108, 0.25, 1, "call")).toBeCloseTo(s, 8);
    expect(o.impliedVol76(9.9, 110, 100, 1, 1, "call")).toBeNaN();
  });
  it("each Greek matches a finite difference", () => {
    for (const c of cases) {
      for (const kind of ["call", "put"] as const) {
        const g = o.greeks({ ...c, kind });
        const f = (change: Partial<o.Contract>) => o.blackScholes({ ...c, kind, ...change });
        const h = 1e-4;
        expect(g.delta).toBeCloseTo((f({ S: 100 + h }) - f({ S: 100 - h })) / (2 * h), 6);
        expect(g.gamma).toBeCloseTo((f({ S: 100.05 }) - 2 * f({}) + f({ S: 99.95 })) / 0.0025, 4);
        expect(g.vega).toBeCloseTo((f({ sigma: c.sigma + h }) - f({ sigma: c.sigma - h })) / (2 * h), 4);
        expect(g.theta).toBeCloseTo(-(f({ T: c.T + h / 10 }) - f({ T: c.T - h / 10 })) / (h / 5), 3);
        expect(g.rho).toBeCloseTo((f({ r: c.r + h }) - f({ r: c.r - h })) / (2 * h), 4);
      }
    }
  });
  it("Monte Carlo lands inside its own error bars", () => {
    // 200 independent runs: about 95% of the 95% intervals should contain the exact price.
    const exact = o.blackScholes(base);
    let hits = 0;
    for (let seed = 0; seed < 200; seed++) {
      const mc = monteCarloCall(base, 4000, seed);
      if (Math.abs(mc.price - exact) < 1.96 * mc.standardError) hits++;
    }
    expect(hits).toBeGreaterThanOrEqual(180);
    expect(hits).toBeLessThanOrEqual(199);
  });
  it("the normal distribution inverts", () => {
    for (const p of [1e-8, 0.001, 0.2, 0.5, 0.975, 0.9999]) expect(normCdf(normInv(p))).toBeCloseTo(p, 13);
    expect(normCdf(1.96)).toBeCloseTo(0.9750021048517795, 13);
  });
});
