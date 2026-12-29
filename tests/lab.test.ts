import { describe, expect, it } from "vitest";
import { deal, GAME, modelShares, premium, profit, REAL } from "@/lib/quant/hedge-game";
import { endDensity, endMean, HOME, JUMP, simulatePaths, type PathModel, type PathSetup } from "@/lib/quant/paths";
import { covariance, frontierAt, longOnly, minimumVariance, portfolio, riskShares, tangency, type Assets } from "@/lib/quant/portfolio";
import { greeks } from "@/lib/quant/options";
import { FORWARD, impliedVol, type Market } from "@/lib/quant/research";
import { mean, quantile, std } from "@/lib/quant/stats";

const setup = (model: PathModel, extra: Partial<PathSetup> = {}): PathSetup => ({ model, start: 100, drift: 0.08, sigma: 0.25, years: 1, steps: 50, paths: 20_000, ...extra });
const known = new Map<string, Float64Array>();
/** The last value of every path. Each setup is simulated once. */
function ends(s: PathSetup, seed: number): Float64Array {
  const key = JSON.stringify([s, seed]);
  if (!known.has(key)) {
    const all = simulatePaths(s, seed);
    known.set(key, Float64Array.from({ length: s.paths }, (_, p) => all[p * (s.steps + 1) + s.steps]));
  }
  return known.get(key)!;
}

describe("path simulator", () => {
  it("every model has the mean it claims", () => {
    for (const s of [setup("gbm"), setup("jumps"), setup("random-volatility"), setup("reverting", { drift: 3, start: 120 })]) {
      const x = ends(s, 11);
      expect(Math.abs(mean(x) - endMean(s)), s.model).toBeLessThan((4 * std(x)) / Math.sqrt(s.paths));
    }
  });
  it("the log returns have the variance of theory", () => {
    const logs = (s: PathSetup) => ends(s, 5).map((x) => Math.log(x / s.start));
    expect(std(logs(setup("gbm")))).toBeCloseTo(0.25, 2);
    const jumpy = Math.sqrt(0.25 ** 2 + JUMP.rate * (JUMP.mean ** 2 + JUMP.sd ** 2));
    expect(std(logs(setup("jumps")))).toBeCloseTo(jumpy, 2);
  });
  it("mean reversion settles at its own spread, and with no pull it is a random walk", () => {
    expect(std(ends(setup("reverting", { drift: 6, years: 3 }), 7))).toBeCloseTo(25 / Math.sqrt(12), 0);
    const free = setup("reverting", { drift: 0 });
    expect(Math.abs(std(ends(free, 8)) - 25)).toBeLessThan(0.6);
    expect(mean(ends(free, 8))).toBeCloseTo(HOME, 0);
  });
  it("the density adds to one and has the right mean", () => {
    for (const s of [setup("gbm"), setup("reverting", { drift: 2, start: 130 })]) {
      const f = endDensity(s)!;
      let [mass, first] = [0, 0];
      for (let x = 0.05; x < 500; x += 0.1) {
        mass += 0.1 * f(x);
        first += 0.1 * x * f(x);
      }
      expect(mass).toBeCloseTo(1, 3);
      expect(first).toBeCloseTo(endMean(s), 1);
    }
  });
});

describe("portfolios", () => {
  const a: Assets = { mean: [0.08, 0.05, 0.11], sd: [0.18, 0.08, 0.28], rho: 0.2 };
  const cloud = longOnly(a, 60);
  it("no portfolio beats the ones that are called best", () => {
    const low = minimumVariance(a);
    const best = tangency(a, 0.03)!;
    const sharpe = (p: { mean: number; sd: number }) => (p.mean - 0.03) / p.sd;
    for (const p of cloud) {
      expect(p.sd).toBeGreaterThanOrEqual(low.sd - 1e-12);
      expect(sharpe(p)).toBeLessThanOrEqual(sharpe(best) + 1e-12);
      expect(p.sd).toBeGreaterThanOrEqual(frontierAt(a, p.mean)!.sd - 1e-12);
    }
    expect(Math.min(...cloud.map((p) => p.sd))).toBeCloseTo(low.sd, 3);
  });
  it("the frontier hits the mean it was asked for, and passes through the best portfolio", () => {
    const best = tangency(a, 0.03)!;
    const same = frontierAt(a, best.mean)!;
    expect(same.mean).toBeCloseTo(best.mean, 10);
    expect(same.sd).toBeCloseTo(best.sd, 10);
    expect(same.weights.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 10);
  });
  it("shares of risk add to one, and equal shares of money are not equal shares of risk", () => {
    const shares = riskShares(a, [1 / 3, 1 / 3, 1 / 3]);
    expect(shares.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 12);
    expect(shares[2]).toBeGreaterThan(0.6);
    expect(covariance(a)[0][1]).toBeCloseTo(0.2 * 0.18 * 0.08, 12);
    expect(portfolio(a, [1, 0, 0]).sd).toBeCloseTo(0.18, 12);
  });
  it("says when no best portfolio exists", () => {
    expect(tangency(a, 0.2)).toBeUndefined();
    expect(frontierAt({ ...a, mean: [0.05, 0.05, 0.05] }, 0.05)).toBeUndefined();
  });
});

describe("hedging game", () => {
  it("the premium is the price of an at-the-money call with 20 days left", () => expect(premium / 100).toBeCloseTo(0.2 * 100 * Math.sqrt(20 / 252) * 0.39894, 1));
  it("doing nothing keeps the premium minus the payoff", () => {
    const g = deal(4);
    expect(profit(g.prices, Array(20).fill(0), 20).total).toBeCloseTo(premium - 100 * Math.max(g.prices[20] - 100, 0), 10);
  });
  it("on day zero nothing has happened yet", () => expect(profit(deal(1).prices, [], 0).total).toBeCloseTo(0, 10));
  const played = Array.from({ length: 4000 }, (_, seed) => {
    const g = deal(seed);
    const held = Array.from({ length: 20 }, (_, day) => modelShares(g.prices[day], day));
    return { sigma: g.sigma, hedged: profit(g.prices, held, 20, 0).total, open: profit(g.prices, Array(20).fill(0), 20, 0).total };
  });
  it("without costs, following the model wins on average when the share is calmer than the price said, and loses when it is wilder", () => {
    for (const sigma of REAL) {
      const x = Float64Array.from(played.filter((p) => p.sigma === sigma).map((p) => p.hedged));
      const said = (GAME.implied - sigma) * 100 * 100 * Math.sqrt(20 / 252) * 0.39894; // difference of two at-the-money prices
      expect(Math.abs(mean(x) - said), String(sigma)).toBeLessThan(4 * (std(x) / Math.sqrt(x.length)) + 2);
    }
  });
  it("hedging makes the result far less random than doing nothing", () => {
    const at = played.filter((p) => p.sigma === 0.2);
    expect(std(at.map((p) => p.hedged))).toBeLessThan(0.4 * std(at.map((p) => p.open)));
  });
});

describe("what the lab pages say", () => {
  const lean = (m: Market, days: number) => impliedVol(m, 0.9 * FORWARD, days / 365) - impliedVol(m, FORWARD, days / 365);
  const heston = (rho: number, volOfVol = 0.5): Market => ({ model: "heston", v0: 0.04, kappa: 2, theta: 0.04, volOfVol, rho });
  it("a deep put can gain value with time", () => expect(greeks({ S: 60, K: 100, T: 90 / 365, r: 0.12, sigma: 0.2, kind: "put" }).theta).toBeGreaterThan(0));
  it("gamma grows into a needle at the strike", () => expect(greeks({ S: 100, K: 100, T: 1 / 365, r: 0.05, sigma: 0.2 }).gamma / greeks({ S: 100, K: 100, T: 2, r: 0.05, sigma: 0.2 }).gamma).toBeGreaterThan(20));
  it("the average of a wild share is far above its middle value, and most end below the average", () => {
    const x = ends(setup("gbm", { sigma: 0.6, years: 5 }), 3);
    expect(mean(x) / quantile(x, 0.5)).toBeGreaterThan(2);
    expect(x.filter((v) => v < mean(x)).length / x.length).toBeGreaterThan(0.7);
  });
  it("jumps leave more paths far below than the plain model", () => {
    const far = (m: PathModel) => ends(setup(m), 21).filter((v) => v < 50).length;
    expect(far("jumps")).toBeGreaterThan(1.5 * far("gbm"));
  });
  it("zero correlation gives a nearly even smile, a negative one lifts low strikes", () => {
    const even = (rho: number) => impliedVol(heston(rho), 0.9 * FORWARD, 0.25) - impliedVol(heston(rho), FORWARD / 0.9, 0.25);
    expect(Math.abs(even(0))).toBeLessThan(0.002);
    expect(even(-0.7)).toBeGreaterThan(0.03);
  });
  it("the jump smile is steepest at the short end, and falls faster with time than the other", () => {
    const jumps: Market = { model: "merton", sigma: 0.2, jumpRate: 1, jumpMean: -0.08, jumpStd: 0.048 };
    const days = [7, 14, 30, 91, 365, 730].map((d) => lean(jumps, d));
    for (let i = 1; i < days.length; i++) expect(days[i]).toBeLessThan(days[i - 1]);
    expect(lean(jumps, 14) / lean(jumps, 365)).toBeGreaterThan(lean(heston(-0.7), 14) / lean(heston(-0.7), 365));
  });
  it("little volatility of volatility leaves an almost level surface", () => {
    for (const d of [30, 365]) for (const k of [0.85, 1, 1.15]) expect(Math.abs(impliedVol(heston(-0.7, 0.05), k * FORWARD, d / 365) - 0.2)).toBeLessThan(0.008);
  });
  it("25 years leave the mean of a share with 18% risk uncertain by more than 3 points", () => expect(18 / Math.sqrt(25)).toBeGreaterThan(3));
});
