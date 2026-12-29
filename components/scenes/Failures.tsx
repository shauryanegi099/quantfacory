"use client";
import { useMemo, useState } from "react";
import { Choice, NewPaths } from "@/components/engine/Controls";
import { Stage, type PanelSpec, type StoryStep } from "@/components/engine/Stage";
import { Plot, type Painter } from "@/lib/engine/draw";
import { failingAverages, honesty, type FailureKind } from "@/lib/engine/sims";
import { int, num, pct } from "@/lib/format";

interface Params {
  kind: FailureKind;
  seed: number;
}

const RUNS = 300;
const DRAWN = 16;
const LEFT = 46;
const RIGHT = 14;
const N = 5000;
const INITIAL: Params = { kind: "none", seed: 9 };

const KINDS: Record<FailureKind, { name: string; y: [number, number]; truth: string }> = {
  none: { name: "There is no mean", y: [-10, 10], truth: "" },
  heavy: { name: "The variance is infinite", y: [1, 6], truth: "true mean 3" },
  shared: { name: "The draws share a shock", y: [-1.2, 1.2], truth: "true mean 0" },
  change: { name: "The world changes halfway", y: [-0.4, 1.3], truth: "today's mean 1" },
};

const STEPS: StoryStep<Params>[] = [
  { from: 0, to: 1, caption: "No mean. The averages keep jumping, however far you follow them. There is nothing to settle on." },
  { from: 0, to: 1, params: { kind: "heavy" }, caption: "Infinite variance. The averages do head for 3, but slowly: long calm stretches, then a jump. The pale band is the 95% range the bold line claims for itself, and such ranges miss too often." },
  { from: 0, to: 1, params: { kind: "shared" }, caption: "A shared shock. Every line settles, but on its own wrong value. The spread stops shrinking: a funnel that ends in a tube." },
  { from: 0, to: 1, params: { kind: "change" }, caption: "The world changes halfway. The averages were flat at 0. Now the truth is 1, and they slide between two worlds and describe neither." },
];

export function Failures() {
  const [params, setParams] = useState(INITIAL);
  const { kind, seed } = params;
  const f = useMemo(() => failingAverages(kind, RUNS, N, seed), [kind, seed]);
  const linear = kind === "change";

  const at = (t: number) => {
    const m = linear ? t * N : 2 * (N / 2) ** t;
    let i = f.sizes.length - 1;
    while (i > 0 && f.sizes[i] > m * 1.0001) i--;
    return i;
  };

  const panels = useMemo<PanelSpec[]>(() => {
    const m = f.sizes.length;
    const draw = (p: Painter, t: number) => {
      const [min, max] = KINDS[kind].y;
      const plot = new Plot(p, linear ? { min: 0, max: N, format: int, label: "Number of draws averaged" } : { min: 2, max: N, log: true, format: int, label: "Number of draws averaged (log scale)" }, { min, max, label: "Running average" }, { left: LEFT, right: RIGHT });
      plot.axes();
      const now = linear ? plot.x(t * N) : plot.x(2 * (N / 2) ** t);
      p.layer(
        "lines",
        (ctx) => {
          ctx.beginPath();
          ctx.rect(plot.box.left, plot.box.top, plot.box.right - plot.box.left, plot.box.bottom - plot.box.top);
          ctx.clip();
          const mean = f.means.subarray(0, m);
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = p.ink.random;
          ctx.beginPath();
          for (let i = 0; i < m; i++) ctx.lineTo(plot.x(f.sizes[i]), plot.y(mean[i] + f.claimed[i]));
          for (let i = m - 1; i >= 0; i--) ctx.lineTo(plot.x(f.sizes[i]), plot.y(mean[i] - f.claimed[i]));
          ctx.fill();
          ctx.globalAlpha = 1;
          for (let r = DRAWN - 1; r > 0; r--) plot.line(f.sizes, f.means.subarray(r * m, (r + 1) * m), { color: p.ink.random, width: 1.1, alpha: 0.42 }, ctx);
          plot.line(f.sizes, mean, { color: p.ink.random, width: 2.75 }, ctx);
        },
        now,
      );
      if (Number.isFinite(f.truth)) {
        const from = linear ? N / 2 : f.sizes[0];
        if (linear) plot.line([0, N / 2], [0, 0], { color: p.ink.theory, width: 1.75, dash: [6, 4] });
        plot.line([from, N], [f.truth, f.truth], { color: p.ink.theory, width: 1.75, dash: [6, 4] });
        plot.text(KINDS[kind].truth, plot.box.right, plot.y(f.truth) - 8, { align: "right" });
      }
      p.ctx.fillStyle = p.ink.ink3;
      p.ctx.fillRect(now, plot.box.top, 1, plot.box.bottom - plot.box.top);
    };
    return [{ id: "lines", height: 400, label: `Running averages when ${KINDS[kind].name.toLowerCase()}`, draw, scrub: { left: LEFT, right: RIGHT } }];
  }, [f, kind, linear]);

  return (
    <Stage
      name="Four ways an average fails"
      description="Four charts of running averages, one for each failure. With no mean the lines jump for ever. With infinite variance they settle slowly, with sudden jumps. With a shared shock each settles on its own wrong value. When the world changes halfway they slide between the old mean and the new one."
      initial={INITIAL}
      params={params}
      onParams={setParams}
      steps={STEPS}
      panels={panels}
      seconds={7}
      timeName="Number of draws"
      timeText={(t) => `n = ${int(f.sizes[at(t)])}`}
      readouts={(t) => {
        const i = at(t);
        return [
          { label: "Draws averaged", value: int(f.sizes[i]) },
          { label: "The bold average", value: `${num(f.means[i])} ± ${num(f.claimed[i])}`, ink: "random" },
          Number.isFinite(f.truth)
            ? { label: "95% ranges that hold the truth", value: pct(honesty(f, i), 0), theory: "95%", ink: "theory" }
            : { label: "95% ranges that hold the truth", value: "No truth to hold", ink: "theory" },
        ];
      }}
      legend={[
        { mark: "line", ink: "random", label: "Running averages, one of them bold" },
        { mark: "band", ink: "random", label: "The 95% range it claims" },
        ...(kind === "none" ? [] : ([{ mark: "dash", ink: "theory", label: "The truth" }] as const)),
      ]}
      controls={
        <>
          <Choice label="What goes wrong" value={kind} options={(Object.keys(KINDS) as FailureKind[]).map((k) => ({ value: k, label: KINDS[k].name }))} onChange={(k) => setParams({ ...params, kind: k })} />
          <NewPaths seed={seed} onSeed={(s) => setParams({ ...params, seed: s })} />
        </>
      }
    />
  );
}
