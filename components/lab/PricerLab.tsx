"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Chart } from "@/components/engine/Chart";
import { Choice, Slider } from "@/components/engine/Controls";
import type { PanelSpec } from "@/components/engine/Stage";
import { Lab } from "@/components/research/Lab";
import { Plot, type Painter } from "@/lib/engine/draw";
import { num, pct } from "@/lib/format";
import { blackScholes, greeks, type Greeks, type Kind } from "@/lib/quant/options";

type Name = keyof Greeks;
/** What each Greek is counted in on this page, and how to get there from the library's units. */
const GREEKS: Record<Name, { label: string; unit: string; scale: number; digits: number }> = {
  delta: { label: "Delta", unit: "per 1 move in the share", scale: 1, digits: 3 },
  gamma: { label: "Gamma", unit: "change of delta per 1 move", scale: 1, digits: 4 },
  vega: { label: "Vega", unit: "per volatility point", scale: 0.01, digits: 3 },
  theta: { label: "Theta", unit: "per calendar day", scale: 1 / 365, digits: 4 },
  rho: { label: "Rho", unit: "per point of the rate", scale: 0.01, digits: 3 },
};
const K = 100;
const SPOTS = Float64Array.from({ length: 161 }, (_, i) => 60 + i / 2);

export function PricerLab() {
  const [kind, setKind] = useState<Kind>("call");
  const [S, setS] = useState(100);
  const [days, setDays] = useState(90);
  const [vol, setVol] = useState(20);
  const [rate, setRate] = useState(5);
  const [yieldPct, setYield] = useState(0);
  const [greek, setGreek] = useState<Name>("delta");

  const base = useMemo(() => ({ K, T: days / 365, r: rate / 100, sigma: vol / 100, q: yieldPct / 100, kind }), [days, rate, vol, yieldPct, kind]);
  const price = blackScholes({ ...base, S });
  const all = greeks({ ...base, S });

  const panels = useMemo<PanelSpec[]>(() => {
    const now = SPOTS.map((s) => blackScholes({ ...base, S: s }));
    const later = SPOTS.map((s) => Math.max(kind === "call" ? s - K : K - s, 0));
    const g = GREEKS[greek];
    const slope = SPOTS.map((s) => greeks({ ...base, S: s })[greek] * g.scale);
    const x = { min: 60, max: 140, label: "Share price" };
    const value = (p: Painter) => {
      const plot = new Plot(p, x, { min: 0, max: Math.max(...now, ...later) * 1.05, label: "Value of the option" });
      plot.axes();
      plot.rule("x", K, { color: p.ink.ink3 });
      plot.line(SPOTS, later, { color: p.ink.ink3, dash: [6, 4] });
      plot.line(SPOTS, now, { color: p.ink.theory, width: 2.5 });
      plot.dot(S, blackScholes({ ...base, S }), p.ink.theory, 6);
    };
    const change = (p: Painter) => {
      const [low, high] = [Math.min(0, ...slope), Math.max(0, ...slope)];
      const room = (high - low || 1) * 0.08;
      const plot = new Plot(p, x, { min: low - (low < 0 ? room : 0), max: high + (high > 0 ? room : 0), label: `${g.label}, ${g.unit}` }, { left: 56 });
      plot.axes();
      plot.rule("x", K, { color: p.ink.ink3 });
      plot.line(SPOTS, slope, { color: p.ink.theory, width: 2.5 });
      plot.dot(S, greeks({ ...base, S })[greek] * g.scale, p.ink.theory, 6);
    };
    return [
      { id: "value", span: 6, height: 320, label: `Value of the ${kind} against the share price, now and at expiry`, draw: value },
      { id: "greek", span: 6, height: 320, label: `${g.label} of the ${kind} against the share price`, draw: change },
    ];
  }, [base, greek, kind, S]);

  return (
    <Lab
      banner={
        <>
          <strong>Black-Scholes, strike 100.</strong> <span className="text-ink-2">You see numbers here, not the code. You write your own pricer in the </span>
          <Link href="/research/workshop/">workshop</Link>
          <span className="text-ink-2">, and can compare it with this one.</span>
        </>
      }
      controls={
        <>
          <Choice label="Option" value={kind} options={[{ value: "call", label: "Call: the right to buy at 100" }, { value: "put", label: "Put: the right to sell at 100" }]} onChange={setKind} />
          <Slider label="Share price" value={S} min={60} max={140} step={0.5} text={num(S, 1)} onChange={setS} />
          <Slider label="Days to expiry" value={days} min={1} max={730} onChange={setDays} />
          <Slider label="Volatility" value={vol} min={5} max={80} text={`${vol}%`} onChange={setVol} />
          <Slider label="Interest rate" value={rate} min={0} max={12} step={0.25} text={pct(rate / 100, 2)} onChange={setRate} />
          <Slider label="Dividend yield" value={yieldPct} min={0} max={8} step={0.25} text={pct(yieldPct / 100, 2)} onChange={setYield} />
          <Choice label="Second chart" value={greek} options={(Object.keys(GREEKS) as Name[]).map((n) => ({ value: n, label: GREEKS[n].label }))} onChange={setGreek} />
        </>
      }
      charts={panels.map((p) => <Chart key={p.id} panel={p} />)}
      legend={[
        { mark: "line", ink: "theory", label: "Now" },
        { mark: "dash", ink: "ink3", label: "At expiry. The upright line is the strike" },
      ]}
      readouts={[
        { label: "Price", value: num(price, 4), ink: "theory" },
        ...(Object.keys(GREEKS) as Name[]).map((n) => ({ label: GREEKS[n].label, value: num(all[n] * GREEKS[n].scale, GREEKS[n].digits), theory: GREEKS[n].unit })),
      ]}
      note={
        <>
          <p className="font-semibold">Try this</p>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            <li>Choose gamma as the second chart and take the days from 730 down to 1. The hill becomes a needle at the strike. That needle is why the last day of an option is hard to hedge.</li>
            <li>Choose theta for a put, put the share price at 60 and the rate at 12%. Theta is above zero: the put gains value as time passes. Which part of the price grows here? Lesson 12.2 has the answer.</li>
            <li>Predict before you slide: does a higher interest rate make a call dearer or cheaper? Say why, then look at rho.</li>
          </ol>
        </>
      }
    />
  );
}
