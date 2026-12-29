"use client";
import { useMemo, useState } from "react";
import { Chart } from "@/components/engine/Chart";
import { Choice, Slider } from "@/components/engine/Controls";
import type { PanelSpec } from "@/components/engine/Stage";
import { Plot, type Painter } from "@/lib/engine/draw";
import { num, pct } from "@/lib/format";
import { FORWARD, HESTON, impliedVol, JUMPS, smile, wing, type Market } from "@/lib/quant/research";
import { Lab } from "./Lab";

const DAYS = [3, 5, 7, 10, 14, 21, 30, 45, 60, 91, 120];
type Unit = "sd" | "percent";

export function SmileLab() {
  const [days, setDays] = useState(7);
  const [unit, setUnit] = useState<Unit>("percent");
  const [jumpMean, setJumpMean] = useState(5);
  const [jumpRate, setJumpRate] = useState(1);
  const [volOfVol, setVolOfVol] = useState(0.5);

  const { jumps, heston } = useMemo(
    () => ({ jumps: { ...JUMPS, jumpMean: -jumpMean / 100, jumpStd: (0.8 * jumpMean) / 100, jumpRate } as Market, heston: { ...HESTON, volOfVol } as Market }),
    [jumpMean, jumpRate, volOfVol],
  );
  const [j, h] = [smile(jumps, days), smile(heston, days)];

  const panels = useMemo<PanelSpec[]>(() => {
    const ratios = Float64Array.from({ length: 67 }, (_, i) => 0.92 + i * 0.002);
    const curves = [jumps, heston].map((m) => ratios.map((x) => 100 * impliedVol(m, x * FORWARD, days / 365)));
    const measure = (m: Market, d: number) => (unit === "sd" ? smile(m, d).skew : wing(m, d));
    const fades = [jumps, heston].map((m) => DAYS.map((d) => measure(m, d)));
    const smiles = (p: Painter) => {
      const plot = new Plot(p, { min: 0.92, max: 1.052, ticks: [0.92, 0.94, 0.96, 0.98, 1, 1.02, 1.04], format: (v) => pct(v, 0), label: "Strike as a share of the forward" }, { min: 8, max: 1.04 * Math.max(22, ...curves.flatMap((c) => [...c])), label: "Implied volatility (%)" });
      plot.axes();
      plot.clip(() => {
        [p.ink.random, p.ink.drift].forEach((color, i) => {
          plot.line(ratios, curves[i], { color });
          const m = [jumps, heston][i];
          const s = smile(m, days);
          if (unit === "sd") {
            const step = (s.level / 100) * Math.sqrt(days / 365);
            for (const [k, v] of [[-1, s.low], [0, s.level], [1, s.high]]) plot.dot(Math.exp(k * step), v, color, 5);
          } else {
            plot.dot(0.94, s.level + wing(m, days), color, 5);
            plot.dot(1, s.level, color, 5);
          }
        });
      });
    };
    const fade = (p: Painter) => {
      const top = Math.max(4, ...fades.flat()) * 1.08;
      const plot = new Plot(p, { min: 3, max: 120, log: true, ticks: [3, 7, 14, 30, 60, 120], label: "Days to expiry (log scale)" }, { min: Math.min(0, ...fades.flat()), max: top, label: unit === "sd" ? "Skew, one standard deviation each side (points)" : "6% below the forward minus at the forward (points)" });
      plot.axes();
      [p.ink.random, p.ink.drift].forEach((color, i) => {
        plot.line(DAYS, fades[i], { color });
        plot.dot(days, measure([jumps, heston][i], days), color, 5);
      });
    };
    return [
      { id: "smiles", span: 7, height: 340, label: `Smiles of the two markets with ${days} days to expiry`, draw: smiles },
      { id: "fade", span: 5, height: 340, label: "How the skew of each market changes with time to expiry", draw: fade },
    ];
  }, [jumps, heston, days, unit]);

  return (
    <Lab
      controls={
        <>
          <Slider label="Days to expiry" value={days} min={3} max={120} onChange={setDays} />
          <Choice
            label="Measure the skew"
            value={unit}
            options={[
              { value: "percent", label: "At a fixed 6% below the forward" },
              { value: "sd", label: "One standard deviation each side (Paper 1)" },
            ]}
            onChange={setUnit}
          />
          <Slider label="Jump market: average jump" value={jumpMean} min={1} max={10} step={0.5} text={`−${jumpMean}%`} onChange={setJumpMean} />
          <Slider label="Jump market: jumps a year" value={jumpRate} min={0.2} max={10} step={0.2} text={num(jumpRate, 1)} onChange={setJumpRate} />
          <Slider label="Diffusion market: volatility of volatility" value={volOfVol} min={0.1} max={1.2} step={0.05} text={num(volOfVol)} onChange={setVolOfVol} />
        </>
      }
      charts={panels.map((p) => <Chart key={p.id} panel={p} />)}
      legend={[
        { mark: "line", ink: "random", label: "Jumps (Merton)" },
        { mark: "line", ink: "drift", label: "Diffusion with random volatility (Heston)" },
      ]}
      readouts={[
        { label: "Jumps: level, skew, curvature", value: `${num(j.level, 1)}, ${num(j.skew, 1)}, ${num(j.curvature, 1)}`, ink: "random" },
        { label: "Diffusion: level, skew, curvature", value: `${num(h.level, 1)}, ${num(h.skew, 1)}, ${num(h.curvature, 1)}`, ink: "drift" },
        { label: "6% below minus at the forward", value: `${num(wing(jumps, days), 1)} against ${num(wing(heston, days), 1)}`, theory: "points" },
      ]}
      note={
        <>
          <p className="font-semibold">Try this</p>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            <li>Slide the days from 7 to 91. At a fixed 6% below the forward, the jump skew collapses and the diffusion skew hardly moves.</li>
            <li>Now switch to one standard deviation, the unit in the Paper 1 plan. The story changes: the jump skew stays nearly level, and the diffusion skew grows. The dots on the left show why. Near expiry, one standard deviation is less than 2% from the forward, where rare big jumps hardly matter.</li>
            <li>So the unit decides what your skew can see. Which of the two do you mean when you say that the smile changed? That is yours to settle before the plan is frozen.</li>
          </ol>
        </>
      }
    />
  );
}
