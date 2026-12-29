"use client";
import { useMemo, useState } from "react";
import { Rich } from "@/components/lesson/Rich";
import type { AnyScene, Params } from "@/lib/engine/scene";
import { Choice, NewPaths, Slider, Toggle } from "./Controls";
import { Stage } from "./Stage";

/** Plays an animation that is written as data (see lib/engine/scene.ts). */
export function SceneView({ spec }: { spec: AnyScene }) {
  const [params, setParams] = useState({ ...spec.initial, ...spec.steps[0].params } as Params);
  const world = useMemo(() => spec.world(params), [spec, params]);
  const panels = useMemo(() => spec.panels(world, params), [spec, world, params]);
  const steps = useMemo(() => spec.steps.map((s) => ({ ...s, caption: <Rich>{s.caption}</Rich> })), [spec]);
  const set = (key: string, v: number | string | boolean) => setParams({ ...params, [key]: v });
  return (
    <Stage
      name={spec.title}
      description={spec.description}
      initial={spec.initial}
      params={params}
      onParams={setParams}
      steps={steps}
      panels={panels}
      seconds={spec.seconds}
      timeName={spec.time.name}
      timeText={(t) => spec.time.text(t, world, params)}
      readouts={(t) => spec.readouts(world, params, t)}
      legend={typeof spec.legend === "function" ? spec.legend(params) : spec.legend}
      controls={spec.controls
        .filter((c) => c.when?.(params) ?? true)
        .map((c) => {
          if ("slider" in c) {
            const v = params[c.slider] as number;
            return <Slider key={c.slider} label={c.label} value={v} min={c.min} max={c.max} step={c.step} text={c.text?.(v)} onChange={(x) => set(c.slider, x)} />;
          }
          if ("choice" in c) return <Choice key={c.choice} label={c.label} value={params[c.choice] as string} options={c.options} onChange={(x) => set(c.choice, x)} />;
          if ("toggle" in c) return <Toggle key={c.toggle} label={c.label} checked={params[c.toggle] as boolean} onChange={(x) => set(c.toggle, x)} />;
          return <NewPaths key="seed" seed={params.seed as number} onSeed={(x) => set("seed", x)} />;
        })}
    />
  );
}
