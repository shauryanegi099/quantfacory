"use client";
import { useMemo, useState } from "react";
import { NewPaths, Slider } from "@/components/engine/Controls";
import { Stage, type PanelSpec, type StoryStep } from "@/components/engine/Stage";
import { Plot, type Painter } from "@/lib/engine/draw";
import { CoinWalks } from "@/lib/engine/sims";
import { int, num } from "@/lib/format";

interface Params {
  people: number;
  /** heads in a row before the counting starts */
  lead: number;
  seed: number;
}

const FLIPS = 10_000;
const POINTS = 400;
const LEFT = 52;
const RIGHT = 14;
const INITIAL: Params = { people: 1, lead: 0, seed: 5 };
const share = (v: number) => `${num(100 * v, 0)}%`;

const STEPS: StoryStep<Params>[] = [
  {
    from: 0,
    to: 1,
    guess: {
      question: "Flip a fair coin 10,000 times. On average, how many heads away from 5,000 will you land?",
      min: 1,
      max: 5000,
      log: true,
      start: 1000,
      truth: 40,
      format: int,
      why: "Luck grows only like the square root of the number of flips.",
    },
    caption: "Top: how many heads you are ahead of half. It wanders, and it can wander far. Bottom: the same flips as a share of the total. It settles on 50%.",
  },
  { from: 0, to: 1, params: { people: 40 }, caption: "Forty people flip at once. Their totals drift apart, inside a green curve that opens like √n. Their shares close in, inside one that narrows like 1/√n. Both charts show the same flips." },
  {
    from: 0,
    to: 1,
    params: { people: 40, lead: 10 },
    predict: {
      question: "You start with ten heads in a row, so you are five ahead of half. After 10,000 more flips, how far ahead should you expect to be?",
      options: ["About 0, the tails catch up", "About 5, it stays", "Far more than 5, you are on a run"],
      answer: 1,
      reveal: "The coin has no memory, so nothing pays the five back and nothing adds to them.",
    },
    caption: "Follow the dashed line. In the top chart it stays at five for ever. In the bottom chart the same five is divided by a growing number, and it fades.",
  },
];

export function CoinLuck() {
  const [params, setParams] = useState(INITIAL);
  const { people, lead, seed } = params;
  const coins = useMemo(() => new CoinWalks(100, FLIPS, seed), [seed]);

  const world = useMemo(() => {
    const at = Float64Array.from({ length: POINTS + 1 }, (_, i) => Math.max(1, Math.round((i * FLIPS) / POINTS)));
    const ahead = Array.from({ length: people }, (_, w) => at.map((k) => (lead + coins.position(w, k)) / 2));
    return { at, ahead, shares: ahead.map((a) => a.map((v, i) => 0.5 + v / (at[i] + lead))) };
  }, [coins, people, lead]);

  const index = (t: number) => Math.round(t * POINTS);

  const panels = useMemo<PanelSpec[]>(() => {
    const { at, ahead, shares } = world;
    const x = { min: 0, max: FLIPS, format: int };
    const panel = (lines: Float64Array[], y: { min: number; max: number; label: string; ticks: number[]; format: (v: number) => string }, middle: (k: number) => number, half: (k: number) => number, label?: string) => (p: Painter, t: number) => {
      const plot = new Plot(p, { ...x, label }, y, { left: LEFT, right: RIGHT });
      plot.axes();
      const mid = at.map(middle);
      const wide = at.map(half);
      plot.clip(() => {
        plot.band(at, mid.map((m, i) => m - wide[i]), mid.map((m, i) => m + wide[i]), p.ink.theory, 0.14);
        plot.line(at, mid, { color: p.ink.theory, width: 1.75, dash: [6, 4] });
      });
      const now = plot.x(t * FLIPS);
      p.layer(
        "lines",
        (ctx) => {
          ctx.beginPath();
          ctx.rect(plot.box.left, plot.box.top, plot.box.right - plot.box.left, plot.box.bottom - plot.box.top);
          ctx.clip();
          for (let i = lines.length - 1; i > 0; i--) plot.line(at, lines[i], { color: p.ink.random, width: 1, alpha: 0.32 }, ctx);
          plot.line(at, lines[0], { color: p.ink.random, width: 2.25 }, ctx);
        },
        now,
      );
      const i = index(t);
      const v = lines[0][i];
      if (v >= y.min && v <= y.max) plot.dot(at[i], v, p.ink.random);
    };
    const scrub = { left: LEFT, right: RIGHT };
    return [
      { id: "ahead", height: 250, label: "Heads ahead of half, against the number of flips", scrub, draw: panel(ahead, { min: -160, max: 160, ticks: [-100, 0, 100], format: int, label: "Heads ahead of half" }, () => lead / 2, (k) => 0.98 * Math.sqrt(k)) },
      { id: "share", height: 250, label: "Share of heads, against the number of flips", scrub, draw: panel(shares, { min: 0.44, max: 0.56, ticks: [0.45, 0.5, 0.55], format: share, label: "Share of heads" }, (k) => 0.5 + lead / 2 / (k + lead), (k) => (0.98 * Math.sqrt(k)) / (k + lead), "Number of flips") },
    ];
  }, [world, lead]);

  return (
    <Stage
      name="Luck grows, the average settles"
      description="Two charts of the same coin flips. The top one shows how many heads a person is ahead of half. Its lines spread further and further apart. The bottom one shows the share of heads. Its lines close in on 50 percent. A run of ten heads at the start is never paid back, but it stops mattering."
      initial={INITIAL}
      params={params}
      onParams={setParams}
      steps={STEPS}
      panels={panels}
      seconds={10}
      timeName="Number of flips"
      timeText={(t) => `${int(world.at[index(t)])} flips`}
      readouts={(t) => {
        const i = index(t);
        const k = world.at[i];
        return [
          { label: "Flips", value: int(k) },
          { label: "Heads ahead of half", value: num(world.ahead[0][i], world.ahead[0][i] % 1 ? 1 : 0), theory: `${num(lead / 2, 0)} ± ${int(0.98 * Math.sqrt(k))}`, ink: "random" },
          { label: "Share of heads", value: `${num(100 * world.shares[0][i], 2)}%`, theory: "50%", ink: "theory" },
        ];
      }}
      legend={[
        { mark: "line", ink: "random", label: people > 1 ? "One person's flips" : "Your flips" },
        { mark: "band", ink: "theory", label: "Where 95% of people should be" },
        { mark: "dash", ink: "theory", label: "What to expect" },
      ]}
      controls={
        <>
          <Slider label="People flipping" value={people} min={1} max={100} onChange={(v) => setParams({ ...params, people: v })} />
          <Slider label="Heads in a row to start with" value={lead} min={0} max={100} step={10} onChange={(v) => setParams({ ...params, lead: v })} />
          <NewPaths seed={seed} onSeed={(s) => setParams({ ...params, seed: s })} />
        </>
      }
    />
  );
}
