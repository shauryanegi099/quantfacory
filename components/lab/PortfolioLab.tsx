"use client";
import { useMemo, useState } from "react";
import { Chart } from "@/components/engine/Chart";
import { Slider } from "@/components/engine/Controls";
import type { PanelSpec } from "@/components/engine/Stage";
import { Lab } from "@/components/research/Lab";
import { Plot, type Painter } from "@/lib/engine/draw";
import { num, pct } from "@/lib/format";
import { frontierAt, longOnly, minimumVariance, portfolio, riskShares, tangency, type Assets, type Portfolio } from "@/lib/quant/portfolio";

const NAMES = ["A", "B", "C"];
const SAFE = 0.03;
const weightsText = (w: number[]) => w.map((x, i) => `${NAMES[i]} ${pct(x, 0)}`).join(", ");

export function PortfolioLab() {
  const [means, setMeans] = useState([9, 5, 12]);
  const [sds, setSds] = useState([18, 8, 30]);
  const [rho, setRho] = useState(0.2);
  const [a, setA] = useState(40);
  const [b, setB] = useState(30);
  const set = (list: number[], i: number, v: number) => list.map((x, k) => (k === i ? v : x));

  const assets = useMemo<Assets>(() => ({ mean: means.map((m) => m / 100), sd: sds.map((s) => s / 100), rho }), [means, sds, rho]);
  const weights = useMemo(() => [a / 100, b / 100, 1 - a / 100 - b / 100], [a, b]);
  const mine = portfolio(assets, weights);
  const low = minimumVariance(assets);
  const best = tangency(assets, SAFE);
  const shares = riskShares(assets, weights);
  const sharpe = (p: Portfolio) => (p.mean - SAFE) / p.sd;

  const panels = useMemo<PanelSpec[]>(() => {
    const cloud = longOnly(assets);
    const right = Math.max(...assets.sd) * 1.12;
    const top = Math.max(...assets.mean) * 1.2;
    const bottom = Math.min(0, ...assets.mean) - 0.005;
    const edge = Array.from({ length: 121 }, (_, i) => frontierAt(assets, bottom + ((top - bottom) * i) / 120)).filter((p) => p !== undefined);
    const map = (p: Painter) => {
      const plot = new Plot(p, { min: 0, max: right, format: (v) => pct(v, 0), label: "Risk: standard deviation a year" }, { min: bottom, max: top, format: (v) => pct(v, 0), label: "Expected return a year" });
      plot.axes();
      plot.clip(() => {
        p.ctx.globalAlpha = 0.3;
        for (const q of cloud) plot.dot(q.sd, q.mean, p.ink.ink3, 2.6);
        p.ctx.globalAlpha = 1;
        plot.line(edge.map((q) => q.sd), edge.map((q) => q.mean), { color: p.ink.theory, width: 2.5 });
        if (best) plot.line([0, right], [SAFE, SAFE + sharpe(best) * right], { color: p.ink.drift, dash: [6, 4] });
        if (best) plot.dot(best.sd, best.mean, p.ink.drift, 6);
        plot.dot(low.sd, low.mean, p.ink.theory, 6);
        plot.dot(mine.sd, mine.mean, p.ink.random, 7);
      });
      assets.sd.forEach((s, i) => plot.note(NAMES[i], s, assets.mean[i], { dx: 9, dy: 4 }));
    };
    const bars = (p: Painter) => {
      const all = [...weights, ...shares];
      const plot = new Plot(p, { min: -0.5, max: 2.5, ticks: [0, 1, 2], format: (v) => `Asset ${NAMES[v]}` }, { min: Math.min(0, ...all) * 1.15, max: Math.max(...all) * 1.15, format: (v) => pct(v, 0), label: "Share of your money, and of your risk" });
      plot.axes();
      plot.bars([-0.32, 0.68, 1.68], 0.31, weights, p.ink.ink3, { gap: 2 });
      plot.bars([0.01, 1.01, 2.01], 0.31, shares, p.ink.random, { gap: 2 });
    };
    return [
      { id: "map", span: 7, height: 380, label: "Risk and expected return of every mix", draw: map },
      { id: "bars", span: 5, height: 380, label: "Your money and your risk, by asset", draw: bars },
    ];
  }, [assets, weights, shares, mine, low, best]);

  return (
    <Lab
      banner={
        <>
          <strong>Synthetic.</strong> <span className="text-ink-2">Three made-up assets and a safe rate of {pct(SAFE, 0)}. On a real market nobody knows the expected returns, and that is the whole difficulty.</span>
        </>
      }
      controls={
        <>
          {NAMES.map((n, i) => (
            <div key={n}>
              <Slider label={`Asset ${n}: expected return`} value={means[i]} min={-5} max={20} step={0.5} text={pct(means[i] / 100, 1)} onChange={(v) => setMeans(set(means, i, v))} />
              <Slider label={`Asset ${n}: risk`} value={sds[i]} min={3} max={45} text={`${sds[i]}%`} onChange={(v) => setSds(set(sds, i, v))} />
            </div>
          ))}
          <Slider label="Correlation of every pair" value={rho} min={-0.4} max={0.95} step={0.05} text={num(rho)} onChange={setRho} />
          <Slider label="Your money in A" value={a} min={-50} max={150} step={5} text={pct(a / 100, 0)} onChange={setA} />
          <Slider label="Your money in B" value={b} min={-50} max={150} step={5} text={pct(b / 100, 0)} onChange={setB} />
        </>
      }
      charts={panels.map((p) => <Chart key={p.id} panel={p} />)}
      legend={[
        { mark: "dot", ink: "random", label: "You. C gets what is left" },
        { mark: "dot", ink: "ink3", label: "Mixes without short positions" },
        { mark: "line", ink: "theory", label: "Least risk for each return, short positions allowed. The dot is the least of all" },
        { mark: "dash", ink: "drift", label: "Best mix with the safe rate" },
        { mark: "bar", ink: "ink3", label: "Share of money" },
        { mark: "bar", ink: "random", label: "Share of risk" },
      ]}
      readouts={[
        { label: "You: return, risk, Sharpe ratio", value: `${pct(mine.mean)}, ${pct(mine.sd)}, ${num(sharpe(mine))}`, ink: "random" },
        { label: "Least risk", value: `${pct(low.mean)}, ${pct(low.sd)}`, theory: weightsText(low.weights), ink: "theory" },
        best
          ? { label: "Highest Sharpe ratio", value: `${pct(best.mean)}, ${pct(best.sd)}, ${num(sharpe(best))}`, theory: weightsText(best.weights), ink: "drift" }
          : { label: "Highest Sharpe ratio", value: "There is none", theory: "the mix with the least risk earns no more than the safe rate", ink: "drift" },
      ]}
      note={
        <>
          <p className="font-semibold">Try this</p>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            <li>Find the highest Sharpe ratio by hand, with the two money sliders only. Then compare with the blue dot.</li>
            <li>Now change the expected return of one asset by a single point and watch how far the best mix moves. With a risk of 18%, even 25 years of data leave the expected return uncertain by more than 3 points either way. Lesson 18.5 is about this problem.</li>
            <li>Put a third of the money in each asset. Look at the bars. Are the risks equal as well? Lesson 18.6 starts from there.</li>
          </ol>
        </>
      }
    />
  );
}
