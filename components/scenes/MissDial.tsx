"use client";
import { useDeferredValue, useMemo, useState } from "react";
import { Slider } from "@/components/engine/Controls";
import { Mark, PanelView, type PanelSpec } from "@/components/engine/Stage";
import { useScreen } from "@/components/lesson/Split";
import { Plot, type Painter } from "@/lib/engine/draw";
import { int, pct } from "@/lib/format";
import { binomialPmf } from "@/lib/quant/binomial";

const [CHANCE, CLAIM, MEAN, TOP] = [0.05, 40_000, 2000, 5000];
const VARIANCE = CLAIM ** 2 * CHANCE * (1 - CHANCE);
const small = (p: number) => (p > 0 && p < 0.001 ? "under 0.1%" : pct(p, p < 0.1 ? 1 : 0));

/** The exact chance that an insurer's average misses 2,000 by at least ε, against Chebyshev's cap. */
export function MissDial() {
  const [power, setPower] = useState(2);
  const [eps, setEps] = useState(1000);
  const n = Math.round(10 ** useDeferredValue(power));
  const wide = useScreen()?.wide ?? false;
  const pmf = useMemo(() => binomialPmf(n, CHANCE), [n]);
  const miss = useMemo(() => pmf.reduce((s, v, k) => s + (Math.abs((CLAIM * k) / n - MEAN) >= eps - 1e-9 ? v : 0), 0), [pmf, n, eps]);
  const cap = Math.min(1, VARIANCE / (n * eps ** 2));

  const panel = useMemo<PanelSpec>(() => {
    const draw = (p: Painter) => {
      const bins = Math.min(110, Math.floor(TOP / (CLAIM / n)) + 1);
      const width = TOP / bins;
      const inside = new Float64Array(bins + 1);
      const outside = new Float64Array(bins + 1);
      const step = CLAIM / n;
      pmf.forEach((v, k) => {
        const cost = step * k;
        const b = Math.floor(cost / width + 1e-9);
        if (b > bins) return;
        (Math.abs(cost - MEAN) >= eps - 1e-9 ? outside : inside)[b] += v;
      });
      const top = Math.max(...inside.map((v, i) => v + outside[i])) * 1.12;
      const plot = new Plot(p, { min: 0, max: TOP, format: int, label: "Average cost per policy" }, { min: 0, max: top, format: (v) => pct(v, v > 0 && v < 0.05 ? 1 : 0), label: "Chance" }, { left: 46, right: 16 });
      plot.clip(() => plot.band([MEAN - eps, MEAN + eps], [0, 0], [top, top], p.ink.theory, 0.12));
      plot.axes();
      const px = Math.max(1.5, plot.x(width) - plot.x(0) - 2);
      for (let b = 0; b <= bins; b++) {
        const x = plot.x(Math.min(b * width + (n > 900 ? width / 2 : 0), TOP)) - px / 2;
        let y = plot.box.bottom;
        for (const [v, color] of [
          [inside[b], p.ink.theory],
          [outside[b], p.ink.random],
        ] as const) {
          const h = plot.box.bottom - plot.y(v);
          p.ctx.fillStyle = color;
          p.ctx.fillRect(Math.max(x, plot.box.left), y - h, px, h);
          y -= h;
        }
      }
      plot.line([MEAN, MEAN], [0, top], { color: p.ink.ink, width: 1.5, dash: [5, 4] });
      plot.text("mean 2,000", plot.x(MEAN) + 7, plot.box.top + 12);
    };
    return { id: "miss", height: 330, label: `Chances of each average cost with ${int(n)} policies. The chance of missing by ${int(eps)} or more is ${small(miss)}.`, draw };
  }, [pmf, n, eps, miss]);

  return (
    <figure className="wide tool my-8 glass rounded-2xl font-sans">
      <figcaption className="tool-head flex items-center border-b border-line px-5 py-3 text-[1.02rem] font-semibold">The chance of a large miss</figcaption>
      <div className="tool-fill px-3 pt-4 sm:px-5">
        <PanelView panel={panel} t={1} scale={wide ? 1.2 : 1} />
        <ul className="flex flex-wrap gap-x-6 gap-y-1 pb-3 pt-2 text-[0.9rem] text-ink-2">
          <li className="flex items-center gap-2">
            <Mark mark="bar" ink="theory" /> Within ε of the mean
          </li>
          <li className="flex items-center gap-2">
            <Mark mark="bar" ink="random" /> A miss
          </li>
        </ul>
      </div>
      <div className="grid gap-x-8 gap-y-2 border-t border-line px-4 py-4 sm:grid-cols-2 sm:px-5">
        <Slider label="Policies, n" value={power} min={1} max={5} step={0.05} text={int(10 ** power)} onChange={setPower} />
        <Slider label="A miss means off by at least, ε" value={eps} min={100} max={2000} step={50} text={int(eps)} onChange={setEps} />
      </div>
      <div className="grid gap-x-8 gap-y-2 border-t border-line px-4 py-4 sm:grid-cols-2 sm:px-5" role="status">
        <p>
          <span className="block text-[0.9rem] text-ink-2">Exact chance of a miss</span>
          <strong className="text-[1.3rem] tabular-nums">{small(miss)}</strong>
        </p>
        <p>
          <span className="block text-[0.9rem] text-ink-2">Chebyshev&apos;s cap, σ²/(nε²)</span>
          <strong className="text-[1.3rem] tabular-nums">{cap >= 1 ? "100%, so it says nothing" : small(cap)}</strong>
        </p>
      </div>
    </figure>
  );
}
