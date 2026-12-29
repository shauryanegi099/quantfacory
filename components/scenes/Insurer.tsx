"use client";
import { useMemo, useState } from "react";
import { NewPaths, Slider } from "@/components/engine/Controls";
import { Stage, type PanelSpec, type StoryStep } from "@/components/engine/Stage";
import { Plot, type Painter } from "@/lib/engine/draw";
import { countBefore, insuranceYear } from "@/lib/engine/sims";
import { int } from "@/lib/format";
import { mixSeed } from "@/lib/quant/rng";

interface Params {
  policies: number;
  seed: number;
}

const CHANCE = 0.05;
const CLAIM = 40_000;
const YEARS = 30;
const POINTS = 240;
const LEFT = 52;
const RIGHT = 14;
const INITIAL: Params = { policies: 100, seed: 11 };
const sdAt = (t: number, n: number) => CLAIM * Math.sqrt((CHANCE * t * (1 - CHANCE * t)) / n);

const STEPS: StoryStep<Params>[] = [
  {
    from: 0,
    to: 1,
    guess: {
      question: "You insure 100 cars. Each has a 5% chance of a crash this year. In how many years out of 100 will exactly five crash?",
      min: 0,
      max: 100,
      start: 50,
      truth: 18,
      format: int,
      why: "Five is the most likely number, and it still comes up in fewer than one year in five.",
    },
    caption: "Each light is a car you insure. When one turns orange it has crashed, and you pay 40,000. The bold line is your cost per car as the year goes by. The faint lines are thirty other years that could have happened.",
  },
  { from: 0, to: 1, params: { policies: 2500 }, caption: "Now 2,500 cars. Far more of them crash, yet the cost per car stays closer to the dashed line. You still cannot say who will crash." },
  {
    from: 0,
    to: 1,
    params: { policies: 10_000 },
    predict: {
      question: "Go to 10,000 cars, a hundred times more than at the start. How much narrower does the green band get?",
      options: ["10 times", "100 times", "It stays the same"],
      answer: 0,
      reveal: "The typical error is 8,718 divided by √n: 872 with 100 cars, 87 with 10,000.",
    },
    caption: "At this size the bill is nearly known in advance, and every single crash is still a surprise.",
  },
];

export function Insurer() {
  const [params, setParams] = useState(INITIAL);
  const { policies: n, seed } = params;
  const world = useMemo(() => {
    const mine = insuranceYear(n, CHANCE, seed);
    const others = Array.from({ length: YEARS }, (_, i) => insuranceYear(n, CHANCE, mixSeed(seed, i + 1)).times);
    const at = Float64Array.from({ length: POINTS + 1 }, (_, i) => i / POINTS);
    const cost = (times: Float32Array) => at.map((t) => (CLAIM * countBefore(times, t)) / n);
    return { mine, at, line: cost(mine.times), rest: others.map(cost) };
  }, [n, seed]);

  const panels = useMemo<PanelSpec[]>(() => {
    const { mine, at, line, rest } = world;
    const field = (p: Painter, t: number) => {
      const { ctx, w, h } = p;
      const top = 26;
      // Full rows if a nearby number of columns allows it, so that no car is left over.
      const ideal = Math.ceil(Math.sqrt((n * w) / (h - top)));
      const near = Array.from({ length: ideal }, (_, i) => ideal + (i % 2 ? 1 : -1) * Math.ceil(i / 2)).filter((c) => c > ideal * 0.7 && c < ideal * 1.4);
      const columns = near.find((c) => n % c === 0) ?? ideal;
      const rows = Math.ceil(n / columns);
      const cell = Math.min(w / columns, (h - top) / rows);
      const [x0, y0] = [(w - cell * columns) / 2 + cell / 2, top + (h - top - cell * rows) / 2 + cell / 2];
      const r = Math.max(0.55, cell * 0.17);
      const spot = (c: CanvasRenderingContext2D, i: number, size: number) => {
        c.moveTo(x0 + (i % columns) * cell + size, y0 + Math.floor(i / columns) * cell);
        c.arc(x0 + (i % columns) * cell, y0 + Math.floor(i / columns) * cell, size, 0, 7);
      };
      ctx.font = `500 12px ${p.ink.font}`;
      ctx.fillStyle = p.ink.ink2;
      ctx.fillText(`${int(n)} insured cars`, 2, 13);
      p.layer("calm", (c) => {
        c.fillStyle = p.ink.ink3;
        c.beginPath();
        for (let i = 0; i < n; i++) spot(c, i, r);
        c.fill();
      });
      // A crash flares, then stays lit.
      for (const flare of [true, false]) {
        ctx.globalAlpha = flare ? 0.3 : 1;
        ctx.fillStyle = p.ink.random;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const age = t - mine.when[i];
          if (age < 0 || (flare && age > 0.06)) continue;
          spot(ctx, i, flare ? cell * (0.45 + 9 * age) : Math.max(cell * 0.34, 1.3));
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const cost = (p: Painter, t: number) => {
      const top = Math.max(2600, 2000 + 3.4 * sdAt(1, n));
      const plot = new Plot(p, { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => String(12 * v), label: "Month" }, { min: 0, max: top, format: int, label: "Cost per car so far" }, { left: LEFT, right: RIGHT });
      plot.axes();
      const mid = at.map((v) => CLAIM * CHANCE * v);
      const half = at.map((v) => 1.96 * sdAt(v, n));
      plot.clip(() => {
        plot.band(at, mid.map((m, i) => Math.max(m - half[i], 0)), mid.map((m, i) => m + half[i]), p.ink.theory, 0.15);
        plot.line(at, mid, { color: p.ink.theory, width: 1.75, dash: [6, 4] });
      });
      p.layer(
        "years",
        (ctx) => {
          for (const y of rest) plot.line(at, y, { color: p.ink.random, width: 1, alpha: 0.26 }, ctx);
          plot.line(at, line, { color: p.ink.random, width: 2.5 }, ctx);
        },
        plot.x(t),
      );
      const now = line[Math.round(t * POINTS)];
      plot.dot(t, now, p.ink.random);
    };
    return [
      { id: "field", span: 6, height: 380, label: `${int(n)} insured cars as lights. The ones that have crashed are orange`, draw: field },
      { id: "cost", span: 6, height: 380, label: "Cost per car so far, this year and in thirty other possible years", draw: cost, scrub: { left: LEFT, right: RIGHT } },
    ];
  }, [world, n]);

  return (
    <Stage
      name="A year at the insurer"
      description="A field of lights, one for each insured car. Through the year some turn orange: they have crashed. A chart beside it adds up the cost per car. With 100 cars the line jumps far from the expected cost of 2,000. With 10,000 it follows the expected line closely, although nobody can say which car will be next."
      initial={INITIAL}
      params={params}
      onParams={setParams}
      steps={STEPS}
      panels={panels}
      seconds={9}
      timeName="Time of year"
      timeText={(t) => `month ${Math.min(12, Math.floor(12 * t) + 1)}`}
      readouts={(t) => {
        const crashed = countBefore(world.mine.times, t);
        return [
          { label: "Crashes so far", value: int(crashed), theory: int(n * CHANCE * t), ink: "random" },
          { label: "Cost per car so far", value: int((CLAIM * crashed) / n), theory: int(CLAIM * CHANCE * t), ink: "random" },
          { label: "Typical error after a year", value: int(sdAt(1, n)), theory: "8,718 ÷ √n", ink: "theory" },
        ];
      }}
      legend={[
        { mark: "line", ink: "random", label: "This year, and 30 others" },
        { mark: "band", ink: "theory", label: "Where 95% of years should be" },
        { mark: "dash", ink: "theory", label: "Expected cost" },
      ]}
      controls={
        <>
          <Slider label="Cars insured" value={Math.log10(n)} min={1} max={4} step={0.1} text={int(n)} onChange={(v) => setParams({ ...params, policies: Math.round(10 ** v) })} />
          <NewPaths seed={seed} onSeed={(s) => setParams({ ...params, seed: s })} />
        </>
      }
    />
  );
}
