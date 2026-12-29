"use client";
import { useMemo, useState } from "react";
import { Chart } from "@/components/engine/Chart";
import { Choice, NewPaths, Slider } from "@/components/engine/Controls";
import type { PanelSpec } from "@/components/engine/Stage";
import { Lab } from "@/components/research/Lab";
import { Plot, type Painter } from "@/lib/engine/draw";
import { int, num, pct } from "@/lib/format";
import { endDensity, endMean, HOME, JUMP, simulatePaths, type PathModel, type PathSetup } from "@/lib/quant/paths";
import { mean, quantile, std } from "@/lib/quant/stats";

const MODELS: Record<PathModel, { label: string; says: string }> = {
  gbm: { label: "Geometric Brownian motion", says: "The model of Black-Scholes. Growth and volatility never change, and the path never jumps." },
  reverting: { label: "Pulled back to 100", says: "The further away it is, the harder the pull towards 100. Used for spreads, interest rates and volatility." },
  jumps: { label: "With sudden jumps", says: `The same as the first, with about ${JUMP.rate} jumps a year added, mostly downwards. The average growth is kept the same.` },
  "random-volatility": { label: "With random volatility", says: "Volatility itself moves, and rises when the share falls. The average growth is kept the same." },
};
const PATHS = 2000;
const STEPS = 126;
const SHOWN = 40;

export function PathsLab() {
  const [model, setModel] = useState<PathModel>("gbm");
  const [growth, setGrowth] = useState(8);
  const [pull, setPull] = useState(3);
  const [vol, setVol] = useState(25);
  const [start, setStart] = useState(130);
  const [years, setYears] = useState(1);
  const [seed, setSeed] = useState(1);
  const reverting = model === "reverting";

  const setup = useMemo<PathSetup>(
    () => ({ model, start: reverting ? start : 100, drift: reverting ? pull : growth / 100, sigma: vol / 100, years, steps: STEPS, paths: PATHS }),
    [model, reverting, start, pull, growth, vol, years],
  );
  const { ends, low, high, all } = useMemo(() => {
    const all = simulatePaths(setup, seed);
    const at = (i: number) => Float64Array.from({ length: PATHS }, (_, p) => all[p * (STEPS + 1) + i]);
    const [low, high] = [new Float64Array(STEPS + 1), new Float64Array(STEPS + 1)];
    for (let i = 0; i <= STEPS; i++) {
      const x = at(i);
      low[i] = quantile(x, 0.05);
      high[i] = quantile(x, 0.95);
    }
    return { all, low, high, ends: at(STEPS) };
  }, [setup, seed]);

  const top = Math.ceil((quantile(ends, 0.995) * 1.05) / 20) * 20;
  const bottom = Math.min(80, Math.floor((quantile(ends, 0.005) * 0.95) / 20) * 20);

  const panels = useMemo<PanelSpec[]>(() => {
    const times = Float64Array.from({ length: STEPS + 1 }, (_, i) => (i * years) / STEPS);
    const lines = (p: Painter) => {
      const plot = new Plot(p, { min: 0, max: years, label: "Years" }, { min: bottom, max: top, label: "Value" });
      plot.axes();
      plot.clip(() => {
        plot.band(times, low, high, p.ink.random, 0.16);
        for (let k = 0; k < SHOWN; k++) plot.line(times, all.subarray(k * (STEPS + 1), (k + 1) * (STEPS + 1)), { color: p.ink.random, width: 1.1, alpha: 0.5 });
        plot.line(times, times.map((t) => endMean({ ...setup, years: t })), { color: p.ink.drift, width: 2.5 });
      });
    };
    const bins = 34;
    const width = (top - bottom) / bins;
    const counts = new Float64Array(bins);
    for (const x of ends) if (x >= bottom && x < top) counts[Math.floor((x - bottom) / width)]++;
    const share = counts.map((c) => c / PATHS / width);
    const density = endDensity(setup);
    // Without a simple density of its own, the model is compared with the plain one of the same mean and volatility.
    const compare = density ?? endDensity({ ...setup, model: "gbm" })!;
    const histogram = (p: Painter) => {
      const tall = Math.max(...share, compare(endMean(setup)));
      const plot = new Plot(p, { min: bottom, max: top, label: `Value after ${num(years, 2)} years` }, { min: 0, max: tall * 1.12, label: "How often" }, { left: 14 });
      plot.axes({ yTicks: false });
      plot.bars(Float64Array.from({ length: bins }, (_, i) => bottom + i * width), width, share, p.ink.random, { alpha: 0.75 });
      plot.curve(compare, { color: p.ink.theory, width: 2.5, dash: density ? [] : [6, 4] });
      plot.rule("x", endMean(setup), { color: p.ink.drift });
    };
    return [
      { id: "paths", span: 7, height: 340, label: `${SHOWN} of ${PATHS} simulated paths, with the band that holds 90% of them`, draw: lines },
      { id: "ends", span: 5, height: 340, label: "Where all paths end", draw: histogram },
    ];
  }, [all, ends, low, high, setup, years, top, bottom]);

  const error = std(ends) / Math.sqrt(PATHS);
  const known = Boolean(endDensity(setup));
  return (
    <Lab
      banner={
        <>
          <strong>Synthetic.</strong> <span className="text-ink-2">{MODELS[model].says}</span>
        </>
      }
      controls={
        <>
          <Choice label="Model" value={model} options={(Object.keys(MODELS) as PathModel[]).map((m) => ({ value: m, label: MODELS[m].label }))} onChange={setModel} />
          {reverting ? (
            <>
              <Slider label="Start" value={start} min={60} max={160} step={5} onChange={setStart} />
              <Slider label="Strength of the pull, a year" value={pull} min={0} max={15} step={0.5} text={num(pull, 1)} onChange={setPull} />
            </>
          ) : (
            <Slider label="Growth rate a year" value={growth} min={-20} max={30} text={`${num(growth, 0)}%`} onChange={setGrowth} />
          )}
          <Slider label="Volatility" value={vol} min={5} max={60} text={reverting ? `${vol} points` : `${vol}%`} onChange={setVol} />
          <Slider label="Years" value={years} min={0.25} max={5} step={0.25} text={num(years, 2)} onChange={setYears} />
          <NewPaths seed={seed} onSeed={setSeed} />
        </>
      }
      charts={panels.map((p) => <Chart key={p.id} panel={p} />)}
      legend={[
        { mark: "line", ink: "random", label: `${SHOWN} of ${int(PATHS)} paths` },
        { mark: "band", ink: "random", label: "Holds 90% of the paths" },
        { mark: "line", ink: "drift", label: "Mean of the model" },
        known ? { mark: "line", ink: "theory", label: "Exact density" } : { mark: "dash", ink: "theory", label: "Geometric Brownian motion with the same growth and volatility setting" },
      ]}
      readouts={[
        { label: "Average at the end", value: num(mean(ends), 2), theory: `theory ${num(endMean(setup), 2)}, give or take ${num(2 * error, 2)}`, ink: "random" },
        { label: "Middle value at the end", value: num(quantile(ends, 0.5), 2), ink: "random" },
        { label: "Nine out of ten end between", value: `${num(low[STEPS], 0)} and ${num(high[STEPS], 0)}`, ink: "random" },
        { label: `Ended below ${reverting ? HOME : 100}`, value: pct(ends.filter((x) => x < 100).length / PATHS, 0), ink: "random" },
      ]}
      note={
        <>
          <p className="font-semibold">Try this</p>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            <li>Take the first model with growth 8%, volatility 60% and 5 years. The average is far above the middle value. A few very lucky paths pull the average up, and most investors end below it.</li>
            <li>Keep growth and volatility, and change only the model to jumps. Compare the left end of the bars with the dashed curve. Which of the two would you trust for the price of a far put?</li>
            <li>In the model with a pull, set the pull to 0 and lengthen the years. Then set it to 5. In one case the band keeps growing. In the other it stops. Which data would you rather trade?</li>
          </ol>
        </>
      }
    />
  );
}
