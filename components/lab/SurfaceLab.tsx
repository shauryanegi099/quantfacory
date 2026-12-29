"use client";
import { useMemo, useState } from "react";
import { Chart } from "@/components/engine/Chart";
import { Choice, Slider } from "@/components/engine/Controls";
import type { PanelSpec } from "@/components/engine/Stage";
import { Lab } from "@/components/research/Lab";
import { Plot, type Painter } from "@/lib/engine/draw";
import { drawSurface } from "@/lib/engine/surface";
import { num, pct } from "@/lib/format";
import { FORWARD, impliedVol, type Market } from "@/lib/quant/research";

/** Expiries in days, from one week to two years. */
const EXPIRIES = [7, 14, 30, 60, 91, 182, 273, 365, 548, 730];
const RATIOS = Array.from({ length: 17 }, (_, i) => 0.8 + i * 0.025);
const NAMES = ["1 week", "2 weeks", "1 month", "2 months", "3 months", "6 months", "9 months", "1 year", "18 months", "2 years"];

export function SurfaceLab() {
  const [model, setModel] = useState<"heston" | "merton">("heston");
  const [level, setLevel] = useState(20);
  const [lean, setLean] = useState(-0.7);
  const [volOfVol, setVolOfVol] = useState(0.5);
  const [rate, setRate] = useState(1);
  const [jump, setJump] = useState(8);
  const [turn, setTurn] = useState(35);
  const [slice, setSlice] = useState(2);

  const market = useMemo<Market>(() => {
    const s = level / 100;
    return model === "heston"
      ? { model, v0: s * s, kappa: 2, theta: s * s, volOfVol, rho: lean }
      : { model, sigma: s, jumpRate: rate, jumpMean: -jump / 100, jumpStd: 0.6 * (jump / 100) };
  }, [model, level, lean, volOfVol, rate, jump]);
  const z = useMemo(() => EXPIRIES.map((d) => RATIOS.map((x) => 100 * impliedVol(market, x * FORWARD, d / 365))), [market]);

  const flat = z.flat().filter(Number.isFinite);
  const [min, max] = [Math.floor(Math.min(...flat) - 1), Math.ceil(Math.max(...flat) + 1)];
  // Very close to expiry a price far from the forward can be too small to invert. The surface is flat there.
  const filled = useMemo(() => z.map((row) => row.map((v, i) => (Number.isFinite(v) ? v : (row.slice(i).find(Number.isFinite) ?? row.slice(0, i).findLast(Number.isFinite) ?? min)))), [z, min]);

  const panels = useMemo<PanelSpec[]>(() => {
    const row = filled[slice];
    const surface = (p: Painter) =>
      drawSurface(p, {
        z: filled, zMin: min, zMax: max, turn, color: p.ink.theory,
        xLabel: "Strike", yLabel: "Time to expiry", zLabel: `Implied volatility, ${min}% to ${max}%`,
        xEnds: ["80%", "120%"], yEnds: ["1 week", "2 years"],
        path: row.map((v, i) => ({ x: i / (RATIOS.length - 1), y: slice / (EXPIRIES.length - 1), z: v })), pathColor: p.ink.random,
      });
    const cut = (p: Painter) => {
      const plot = new Plot(p, { min: 0.8, max: 1.2, ticks: [0.8, 0.9, 1, 1.1, 1.2], format: (v) => pct(v, 0), label: "Strike as a share of the forward" }, { min, max, label: "Implied volatility (%)" });
      plot.axes();
      plot.rule("x", 1, { color: p.ink.ink3 });
      plot.line(RATIOS, filled[filled.length - 1], { color: p.ink.ink3, dash: [6, 4] });
      plot.line(RATIOS, row, { color: p.ink.random, width: 2.5 });
    };
    return [
      { id: "surface", span: 7, height: 400, label: "Implied volatility over strike and time to expiry", draw: surface },
      { id: "slice", span: 5, height: 400, label: `The smile with ${NAMES[slice]} to expiry`, draw: cut },
    ];
  }, [filled, slice, turn, min, max]);

  const lean90 = (i: number) => z[i][4] - z[i][8];
  return (
    <Lab
      controls={
        <>
          <Choice label="What bends the surface" value={model} options={[{ value: "heston", label: "Random volatility (Heston)" }, { value: "merton", label: "Jumps (Merton)" }]} onChange={setModel} />
          <Slider label="Base volatility" value={level} min={10} max={45} text={`${level}%`} onChange={setLevel} />
          {model === "heston" ? (
            <>
              <Slider label="Volatility of volatility" value={volOfVol} min={0.05} max={1} step={0.05} text={num(volOfVol)} onChange={setVolOfVol} />
              <Slider label="Correlation of share and volatility" value={lean} min={-0.95} max={0.6} step={0.05} text={num(lean)} onChange={setLean} />
            </>
          ) : (
            <>
              <Slider label="Jumps a year" value={rate} min={0.1} max={5} step={0.1} text={num(rate, 1)} onChange={setRate} />
              <Slider label="Average jump" value={jump} min={1} max={20} text={`−${jump}%`} onChange={setJump} />
            </>
          )}
          <Slider label="Turn the picture" value={turn} min={-70} max={70} text={`${num(turn, 0)}°`} onChange={setTurn} />
          <Slider label="Cut the surface at" value={slice} min={0} max={EXPIRIES.length - 1} text={NAMES[slice]} onChange={setSlice} />
        </>
      }
      charts={panels.map((p) => <Chart key={p.id} panel={p} />)}
      legend={[
        { mark: "line", ink: "random", label: `The cut: ${NAMES[slice]}` },
        { mark: "dash", ink: "ink3", label: "2 years, to compare" },
        { mark: "band", ink: "theory", label: "The surface" },
      ]}
      readouts={[
        { label: `At the forward, ${NAMES[slice]}`, value: `${num(z[slice][8], 1)}%`, ink: "random" },
        { label: "Strike 90% minus at the forward, 1 month", value: num(lean90(2), 1), theory: "points" },
        { label: "The same, 1 year", value: num(lean90(7), 1), theory: "points" },
      ]}
      note={
        <>
          <p className="font-semibold">Try this</p>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            <li>With random volatility, set the correlation to 0. The smile becomes nearly even on both sides. Then make it negative: low strikes rise. In words, what does the correlation say about bad days?</li>
            <li>Switch to jumps and slide the cut from 2 years to 1 week. The smile of the jumps is steepest at the short end. Compare that with random volatility.</li>
            <li>Set the volatility of volatility to 0.05. The surface is almost flat at the base volatility. Which older model have you just rebuilt?</li>
          </ol>
        </>
      }
    />
  );
}
