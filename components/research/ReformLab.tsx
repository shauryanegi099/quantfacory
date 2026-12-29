"use client";
import { useDeferredValue, useMemo, useState } from "react";
import { Chart } from "@/components/engine/Chart";
import { NewPaths, Slider } from "@/components/engine/Controls";
import type { PanelSpec } from "@/components/engine/Stage";
import { Plot, type Painter } from "@/lib/engine/draw";
import { int, num, pct } from "@/lib/format";
import { detectionRate, gapSeries } from "@/lib/quant/research";
import { shiftTest } from "@/lib/quant/stats";
import { Lab } from "./Lab";

const RUNS = 600;

export function ReformLab() {
  const [effect, setEffect] = useState(0.5);
  const [persistence, setPersistence] = useState(0.6);
  const [days, setDays] = useState(100);
  const [lags, setLags] = useState(12);
  const [seed, setSeed] = useState(4);

  const design = useMemo(() => ({ days, effect, persistence, spread: 1 }), [days, effect, persistence]);
  const gap = useMemo(() => gapSeries(design, seed), [design, seed]);
  const real = shiftTest(gap, days, lags);
  const plain = shiftTest(gap, days, 0);

  const slow = useDeferredValue(useMemo(() => ({ design, lags }), [design, lags]));
  const power = useMemo(() => detectionRate(slow.design, slow.lags, RUNS, 99), [slow]);
  const alarms = useMemo(() => detectionRate({ ...slow.design, effect: 0 }, slow.lags, RUNS, 99), [slow]);

  // Fake dates: the same test inside the stretch before the real one, where nothing happened.
  const fakes = useMemo(() => {
    const half = Math.floor(days / 4);
    const out: number[] = [];
    for (let at = half; at + half <= days; at += 2) out.push(shiftTest(gap.subarray(at - half, at + half), half, 0).estimate);
    return out;
  }, [gap, days]);

  const panels = useMemo<PanelSpec[]>(() => {
    const series = (p: Painter) => {
      const reach = Math.max(3, ...gap.map(Math.abs)) * 1.25;
      const plot = new Plot(p, { min: -days, max: days, label: "Trading days from the reform", format: (v) => num(v, 0) }, { min: -reach, max: reach, label: "Made-up gap (volatility points)" });
      plot.axes();
      const x = Float64Array.from(gap, (_, i) => i - days);
      plot.line(x, gap, { color: p.ink.random, width: 1.25, alpha: 0.85 });
      const mean = (a: Float64Array) => a.reduce((s, v) => s + v, 0) / a.length;
      const [before, after] = [mean(gap.subarray(0, days)), mean(gap.subarray(days))];
      plot.line([-days, -1], [before, before], { color: p.ink.drift, width: 3 });
      plot.line([0, days], [after, after], { color: p.ink.drift, width: 3 });
      p.ctx.fillStyle = p.ink.ink2;
      p.ctx.fillRect(plot.x(0) - 0.75, plot.box.top, 1.5, plot.box.bottom - plot.box.top);
      plot.text("reform", plot.x(0) + 7, plot.box.top + 13);
    };
    const placebo = (p: Painter) => {
      const reach = Math.max(1.5, Math.abs(real.estimate), ...fakes.map(Math.abs)) * 1.1;
      const bins = 24;
      const counts = new Float64Array(bins);
      for (const f of fakes) counts[Math.min(Math.floor(((f + reach) / (2 * reach)) * bins), bins - 1)]++;
      const plot = new Plot(p, { min: -reach, max: reach, label: "Estimated change (volatility points)" }, { min: 0, max: Math.max(4, ...counts) * 1.25, label: "Number of fake dates" });
      plot.axes();
      p.ctx.fillStyle = p.ink.ink3;
      counts.forEach((c, i) => {
        const [x0, x1] = [plot.x(-reach + (2 * reach * i) / bins), plot.x(-reach + (2 * reach * (i + 1)) / bins)];
        if (c) p.ctx.fillRect(x0 + 1, plot.y(c), x1 - x0 - 2, plot.box.bottom - plot.y(c));
      });
      const x = plot.x(real.estimate);
      p.ctx.fillStyle = p.ink.drift;
      p.ctx.fillRect(x - 1.5, plot.box.top + 16, 3, plot.box.bottom - plot.box.top - 16);
      plot.text("real date", x, plot.box.top + 11, { align: x > p.w - 70 ? "right" : x < 80 ? "left" : "center" });
    };
    return [
      { id: "series", span: 7, height: 320, label: "The made-up daily gap before and after the reform, with the average of each side", draw: series },
      { id: "placebo", span: 5, height: 320, label: "Estimates at fake dates compared with the real one", draw: placebo },
    ];
  }, [gap, days, fakes, real.estimate]);

  return (
    <Lab
      controls={
        <>
          <Slider label="True change you hide in the data" value={effect} min={0} max={2} step={0.1} text={`${num(effect, 1)} points`} onChange={setEffect} />
          <Slider label="How much each day repeats the last" value={persistence} min={0} max={0.95} step={0.05} text={num(persistence)} onChange={setPersistence} />
          <Slider label="Days on each side" value={days} min={40} max={250} step={10} onChange={setDays} />
          <Slider label="Newey-West lags" value={lags} min={0} max={30} onChange={setLags} />
          <NewPaths seed={seed} onSeed={setSeed} />
        </>
      }
      charts={panels.map((p) => <Chart key={p.id} panel={p} />)}
      legend={[
        { mark: "line", ink: "random", label: "Daily gap, which wanders by about 1 point" },
        { mark: "line", ink: "drift", label: "Average before and after, and the estimated change" },
      ]}
      readouts={[
        { label: "Estimated change", value: `${num(real.estimate)} ± ${num(1.96 * real.se)}`, theory: `± ${num(1.96 * plain.se)} if you ignore repetition`, ink: "drift" },
        { label: `Finds the change, in ${int(RUNS)} histories`, value: effect ? pct(power.corrected, 0) : "–", theory: effect ? "you usually want 80% or more" : "set a true change first" },
        { label: "False alarms when nothing happened", value: pct(alarms.corrected, 0), theory: `should be 5%. Ignoring repetition: ${pct(alarms.plain, 0)}` },
      ]}
      note={
        <>
          <p className="font-semibold">Try this</p>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            <li>Set the true change to 0 and the lags to 0, then raise the repetition. The false alarms climb far above 5%. That is what an ordinary standard error does to a series like yours.</li>
            <li>Add lags. The false alarms fall, but not all the way to 5%. More lags are not free, because each one is estimated from the same few days.</li>
            <li>Now hide a change. Find the smallest one that your design catches 80% of the time. Would a change that size matter to anybody?</li>
          </ol>
          <p className="mt-3">
            The numbers here are placeholders. Replace the repetition and the spread with what you measure in the pilot files, before the reform. The fake dates here overlap, so they are not separate pieces of evidence, and they use shorter windows than the real date. Your plan has to deal with both.
          </p>
        </>
      }
    />
  );
}
