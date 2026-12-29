"use client";
import { useMemo, useState } from "react";
import { Chart } from "@/components/engine/Chart";
import { Choice, Slider } from "@/components/engine/Controls";
import type { PanelSpec } from "@/components/engine/Stage";
import { Plot, type Painter } from "@/lib/engine/draw";
import { int, num } from "@/lib/format";
import { CALM, decay, EXPIRIES, HESTON, JUMPS, type Decay, type Market } from "@/lib/quant/research";
import { Lab } from "./Lab";

const DIFFUSIONS = { calm: "Random volatility, calm", wild: "Random volatility, wild", black: "Constant volatility (Black-Scholes)" } as const;
const FLOORS = [0, 0.05, 0.5, 1, 2, 5];

const slopeText = (d: Decay) => (d.slope === undefined ? "Too few expiries left" : num(d.slope));

export function DecayLab() {
  const [below, setBelow] = useState(6);
  const [floor, setFloor] = useState(1);
  const [kind, setKind] = useState<keyof typeof DIFFUSIONS>("calm");
  const [jumpMean, setJumpMean] = useState(5);
  const [jumpRate, setJumpRate] = useState(1);
  const lowest = FLOORS[floor];

  const { jump, diffusion } = useMemo(() => {
    const smooth: Market = kind === "black" ? CALM : kind === "calm" ? HESTON : { model: "heston", v0: 0.0196, kappa: 8, theta: 0.0225, volOfVol: 1.2, rho: -0.7 };
    return {
      jump: decay({ ...JUMPS, jumpMean: -jumpMean / 100, jumpStd: (0.8 * jumpMean) / 100, jumpRate } as Market, below / 100, lowest),
      diffusion: decay(smooth, below / 100, lowest),
    };
  }, [below, lowest, kind, jumpMean, jumpRate]);

  const panels = useMemo<PanelSpec[]>(() => {
    const draw = (p: Painter) => {
      // Shift both curves to 0 at 28 days, so that only their slopes differ.
      const all = [jump, diffusion].map((d) => ({ d, zero: d.points[3].y }));
      const ys = all.flatMap(({ d, zero }) => d.points.map((q) => q.y - zero)).filter((v) => v > -9);
      const [min, max] = [Math.min(-1, ...ys) - 0.3, Math.max(1, ...ys) + 0.3];
      const plot = new Plot(p, { min: 6, max: 100, log: true, ticks: EXPIRIES, format: int, label: "Days to expiry (log scale)" }, { min, max, label: "ln(price ÷ time), shifted to 0 at 28 days" });
      plot.axes();
      plot.clip(() => {
        all.forEach(({ d, zero }, i) => {
          const color = i === 0 ? p.ink.random : p.ink.drift;
          const days = Float64Array.from({ length: 70 }, (_, k) => 7 * (91 / 7) ** (k / 69));
          if (d.fit) {
            const { a, b, c } = d.fit;
            plot.line(days, days.map((x) => { const u = Math.log(x / 365); return a * u * u + b * u + c - zero; }), { color });
          }
          for (const q of d.points) {
            if (q.kept) plot.dot(q.days, q.y - zero, color, 5);
            else {
              p.ctx.strokeStyle = color;
              p.ctx.lineWidth = 2;
              const [x, y] = [plot.x(q.days), Math.min(plot.y(q.y - zero), plot.box.bottom - 9)];
              p.ctx.beginPath();
              p.ctx.moveTo(x - 4, y - 4);
              p.ctx.lineTo(x + 4, y + 4);
              p.ctx.moveTo(x + 4, y - 4);
              p.ctx.lineTo(x - 4, y + 4);
              p.ctx.stroke();
            }
          }
        });
      });
    };
    return [{ id: "decay", span: 12, height: 390, label: "Log of price over time against log of time to expiry, for a jump market and a diffusion market", draw }];
  }, [jump, diffusion]);

  const lost = diffusion.points.filter((p) => !p.kept).length;
  const lostJump = jump.points.filter((p) => !p.kept).length;
  return (
    <Lab
      controls={
        <>
          <Slider label="Put strike below the forward" value={below} min={1} max={9} step={0.5} text={`${num(below, 1)}%`} onChange={setBelow} />
          <Slider label="Lowest price you keep" value={floor} min={0} max={FLOORS.length - 1} text={lowest ? `${num(lowest)} rupees` : "no limit"} onChange={setFloor} />
          <Choice label="Diffusion market" value={kind} options={(Object.keys(DIFFUSIONS) as (keyof typeof DIFFUSIONS)[]).map((k) => ({ value: k, label: DIFFUSIONS[k] }))} onChange={setKind} />
          <Slider label="Jump market: average jump" value={jumpMean} min={1} max={10} step={0.5} text={`−${jumpMean}%`} onChange={setJumpMean} />
          <Slider label="Jump market: jumps a year" value={jumpRate} min={0.5} max={30} step={0.5} text={num(jumpRate, 1)} onChange={setJumpRate} />
        </>
      }
      charts={panels.map((p) => <Chart key={p.id} panel={p} />)}
      legend={[
        { mark: "line", ink: "random", label: "Jump market" },
        { mark: "line", ink: "drift", label: "Diffusion market" },
        { mark: "cross", ink: "ink", label: "Price below your limit, which the test never sees" },
      ]}
      readouts={[
        { label: "Jump market, slope a week from expiry", value: slopeText(jump), theory: "near 0 means big jumps are priced", ink: "random" },
        { label: "Diffusion market, slope a week from expiry", value: slopeText(diffusion), theory: "large means no big jumps", ink: "drift" },
        { label: "Expiries lost to the price limit", value: `${lostJump} and ${lost} of 7`, theory: "jump and diffusion market" },
      ]}
      note={
        <>
          <p className="font-semibold">Try this</p>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            <li>Set the lowest price to “no limit” and slide the strike from 3% to 6%. At 3% the two slopes are close. At 6% they are far apart.</li>
            <li>Choose “Random volatility, wild” at 3%. The market without jumps now looks more like jumps than the jump market does. That is a false alarm waiting to happen.</li>
            <li>Go back to the calm market at 6% and raise the lowest price you keep. The diffusion market loses its nearest expiry first, which is the point that would have shown the steep slope.</li>
            <li>Make jumps small and frequent: −1% and 30 a year. The line turns steep, although this market jumps 30 times a year. A steep line rules out big jumps, not small ones.</li>
          </ol>
          <p className="mt-3">
            These prices have no noise. Yours will. The project&apos;s own script, <code className="font-mono text-[0.92em]">scripts/decay_simulation.py</code>, adds it.
          </p>
        </>
      }
    />
  );
}
