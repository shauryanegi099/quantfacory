/**
 * An animation as plain data. A lesson folder holds these in scenes.ts, `SceneView` plays them,
 * and the tests draw them without a browser.
 */
import type { LegendItem, PanelSpec, Readout, StoryStep } from "@/components/engine/Stage";
import { Plot, type Box, type Ink, type Scale } from "./draw";

export type Params = Record<string, number | string | boolean>;
type KeysOf<P, V> = { [K in keyof P]: P[K] extends V ? K : never }[keyof P] & string;

export type Control<P> = { when?: (p: P) => boolean } & (
  | { slider: KeysOf<P, number>; label: string; min: number; max: number; step?: number; text?: (v: number) => string }
  | { choice: KeysOf<P, string>; label: string; options: readonly { value: string; label: string }[] }
  | { toggle: KeysOf<P, boolean>; label: string }
  /** a "New random paths" button. The parameters need a number called seed */
  | { seed: true }
);

export interface SceneSpec<P, W> {
  title: string;
  /** what the pictures show and what happens in them, for someone who cannot see them */
  description: string;
  initial: P;
  controls: Control<P>[];
  /** captions may use $maths$ and **bold** */
  steps: (Omit<StoryStep<P>, "caption"> & { caption: string })[];
  /** seconds for t to run from 0 to 1 */
  seconds?: number;
  time: { name: string; text: (t: number, w: W, p: P) => string };
  /** the calculation. Runs again when a parameter changes, so keep it under about 30 ms */
  world: (p: P) => W;
  panels: (w: W, p: P) => PanelSpec[];
  readouts: (w: W, p: P, t: number) => Readout[];
  legend: LegendItem[] | ((p: P) => LegendItem[]);
}

export type AnyScene = SceneSpec<Params, unknown>;

/** Checks the types of one animation, then forgets them so that all animations can share a list. */
export const scene = <P extends Params, W>(spec: SceneSpec<P, W>) => spec as unknown as AnyScene;

export interface ChartSpec {
  id: string;
  /** what the chart shows, for screen readers */
  label: string;
  height?: number;
  /** columns out of 12 */
  span?: number;
  x: Scale;
  y: Scale;
  margin?: Partial<Box>;
  /** dragging across moves time. Use it when x is time */
  scrub?: boolean;
  /** drawn once and kept, for anything heavy that does not change with t */
  still?: (plot: Plot, ink: Ink) => void;
  /** uncovers the still picture from left to right as t grows */
  reveal?: boolean;
  /** drawn every frame, inside the axes */
  draw?: (plot: Plot, t: number, ink: Ink) => void;
  /** drawn last and never cut off at the axes: labels and dots */
  over?: (plot: Plot, t: number, ink: Ink) => void;
}

/** One pair of axes with marks on them. */
export function chart({ id, label, height = 250, span, x, y, margin, scrub, still, reveal, draw, over }: ChartSpec): PanelSpec {
  const edges = { left: margin?.left ?? 46, right: margin?.right ?? 14 };
  return {
    id,
    label,
    height,
    span,
    scrub: scrub ? edges : undefined,
    draw(p, t) {
      const plot = new Plot(p, x, y, margin);
      plot.axes();
      if (still)
        p.layer(
          "still",
          (ctx) => {
            const kept = new Plot({ ...p, ctx }, x, y, margin);
            kept.clip(() => still(kept, p.ink));
          },
          reveal ? plot.box.left + t * (plot.box.right - plot.box.left) : undefined,
        );
      if (draw) plot.clip(() => draw(plot, t, p.ink));
      over?.(plot, t, p.ink);
    },
  };
}

/** Evenly spaced numbers from a to b, both included. */
export const range = (a: number, b: number, n: number) => Float64Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/** Share of the values in each of `bins` equal boxes, as a density, so it can sit under a density curve. */
export function histogram(values: ArrayLike<number>, min: number, max: number, bins: number): { left: Float64Array; width: number; density: Float64Array } {
  const width = (max - min) / bins;
  const density = new Float64Array(bins);
  for (let i = 0; i < values.length; i++) {
    const k = Math.floor((values[i] - min) / width);
    if (k >= 0 && k < bins) density[k] += 1 / (values.length * width);
  }
  return { left: Float64Array.from({ length: bins }, (_, i) => min + i * width), width, density };
}

/** Runs from 0 to 1 while t runs from a to b. For stages within one step. */
export const phase = (t: number, a: number, b: number) => Math.min(Math.max((t - a) / (b - a), 0), 1);
/** Slow at both ends. */
export const ease = (f: number) => f * f * (3 - 2 * f);
