"use client";
import { useMemo, useState } from "react";
import { NewPaths, Slider } from "@/components/engine/Controls";
import { Stage, type PanelSpec, type StoryStep } from "@/components/engine/Stage";
import { Plot, type Painter } from "@/lib/engine/draw";
import { stockPaths } from "@/lib/engine/sims";
import { int, num, pct } from "@/lib/format";
import { blackScholes, digital } from "@/lib/quant/options";

interface Params {
  paths: number;
  sigma: number;
  seed: number;
}

const [S, K, R] = [100, 100, 0.05];
const N = 150;
const DRAWN = 350;
const LEFT = 44;
const RIGHT = 14;
const INITIAL: Params = { paths: 60, sigma: 0.2, seed: 4 };

const STEPS: StoryStep<Params>[] = [
  {
    from: 0,
    to: 1,
    guess: {
      question: "A stock costs 100 today. A call lets you buy it for 100 a year from now. What is the call worth today, if volatility is 20% and interest is 5%?",
      min: 0.5,
      max: 50,
      step: 0.5,
      start: 25,
      truth: 10.45,
      format: (v) => num(v),
      why: "That is the average payoff over all the futures, discounted to today.",
    },
    caption: "Each line is one possible year for the stock. Above the strike it glows orange, because the call would pay the difference. Below, it pays nothing. On the right is the average of those payoffs, discounted: the simulated price.",
  },
  { from: 0, to: 1, params: { paths: 2000 }, caption: "With 2,000 futures the simulated price stays close to the exact one at every expiry. The band is the error that is left, and the law of large numbers says how fast it shrinks." },
  {
    from: 0,
    to: 1,
    params: { paths: 2000, sigma: 0.4 },
    predict: {
      question: "Volatility doubles to 40%. The stock's average future price does not change. What happens to the price of the call?",
      options: ["It falls, because the stock is riskier", "It stays the same, ups and downs cancel", "It rises by about 70%"],
      answer: 2,
      reveal: "Bigger rises pay more, and bigger falls cost nothing extra, because the payoff cannot go below zero.",
    },
    caption: "The cloud is wider on both sides, but only the top side pays. The exact price goes from 10.45 to 18.02. That is why option traders argue about volatility.",
  },
];

export function OptionPaths() {
  const [params, setParams] = useState(INITIAL);
  const { paths, sigma, seed } = params;

  const world = useMemo(() => {
    const prices = stockPaths({ S, r: R, sigma, T: 1, paths, steps: N, seed });
    const at = Float64Array.from({ length: N + 1 }, (_, i) => i / N);
    const average = new Float64Array(N + 1);
    const error = new Float64Array(N + 1);
    const paying = new Float64Array(N + 1);
    for (let i = 0; i <= N; i++) {
      const D = Math.exp(-R * at[i]);
      let [sum, squares, count] = [0, 0, 0];
      for (let p = 0; p < paths; p++) {
        const x = D * Math.max(prices[p * (N + 1) + i] - K, 0);
        sum += x;
        squares += x * x;
        if (x > 0) count++;
      }
      average[i] = sum / paths;
      error[i] = Math.sqrt(Math.max(squares / paths - average[i] ** 2, 0) / (paths - 1));
      paying[i] = count / paths;
    }
    const exact = at.map((T) => (T === 0 ? 0 : blackScholes({ S, K, T, r: R, sigma })));
    return { prices, at, average, error, paying, exact };
  }, [paths, sigma, seed]);

  const panels = useMemo<PanelSpec[]>(() => {
    const { prices, at, average, error, exact } = world;
    const futures = (p: Painter, t: number) => {
      const plot = new Plot(p, { min: 0, max: 1, label: "Years from now" }, { min: Math.max(0, S * Math.exp(-2.7 * sigma) - 5), max: S * Math.exp(2.7 * sigma), label: "Stock price" }, { left: LEFT, right: RIGHT });
      plot.axes();
      const strike = plot.y(K);
      const shown = Math.min(paths, DRAWN);
      p.layer(
        "futures",
        (ctx) => {
          for (const [color, from, to] of [
            [p.ink.ink3, strike, plot.box.bottom],
            [p.ink.random, plot.box.top, strike],
          ] as const) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(plot.box.left, from, plot.box.right - plot.box.left, to - from);
            ctx.clip();
            for (let i = 0; i < shown; i++) plot.line(at, prices.subarray(i * (N + 1), (i + 1) * (N + 1)), { color, width: 1.1, alpha: Math.max(0.2, Math.min(0.75, 34 / shown)) }, ctx);
            ctx.restore();
          }
        },
        plot.x(t),
      );
      plot.line([0, 1], [K, K], { color: p.ink.ink, width: 1.5 });
      plot.text("strike 100", plot.box.right, strike - 7, { align: "right" });
      p.ctx.fillStyle = p.ink.ink3;
      p.ctx.fillRect(plot.x(t), plot.box.top, 1, plot.box.bottom - plot.box.top);
    };
    const price = (p: Painter, t: number) => {
      const plot = new Plot(p, { min: 0, max: 1, label: "Expiry in years" }, { min: 0, max: exact[N] * 1.6, label: "Average discounted payoff" }, { left: 34, right: RIGHT });
      plot.axes();
      const count = Math.round(t * N) + 1;
      const cut = at.subarray(0, count);
      plot.clip(() => plot.band(cut, average.subarray(0, count).map((v, i) => Math.max(v - 1.96 * error[i], 0)), average.subarray(0, count).map((v, i) => v + 1.96 * error[i]), p.ink.random, 0.2));
      plot.line(at, exact, { color: p.ink.theory, width: 1.75, dash: [6, 4] });
      plot.line(at, average, { color: p.ink.random, width: 2.5, count });
      plot.dot(at[count - 1], average[count - 1], p.ink.random);
    };
    return [
      { id: "futures", span: 7, height: 380, label: "Possible stock prices over one year, orange where the call would pay", draw: futures, scrub: { left: LEFT, right: RIGHT } },
      { id: "price", span: 5, height: 380, label: "The simulated price against the exact one, for every expiry up to a year", draw: price, scrub: { left: 34, right: RIGHT } },
    ];
  }, [world, paths, sigma]);

  return (
    <Stage
      name="Futures that pay, and their average"
      description="Many possible stock prices fan out from 100 over a year. The parts above the strike are orange, because there a call would pay. A second chart averages the discounted payoffs and compares the result with the exact price. With 60 futures the two differ visibly. With 2,000 they almost agree. Doubling the volatility raises the price from about 10 to about 18."
      initial={INITIAL}
      params={params}
      onParams={setParams}
      steps={STEPS}
      panels={panels}
      seconds={9}
      timeName="Time"
      timeText={(t) => `${num(t)} years`}
      readouts={(t) => {
        const i = Math.round(t * N);
        const T = world.at[i];
        return [
          { label: "Average discounted payoff", value: `${num(world.average[i])} ± ${num(1.96 * world.error[i])}`, theory: num(world.exact[i]), ink: "random" },
          { label: "Futures that pay", value: pct(world.paying[i], 0), theory: T > 0 ? pct(digital({ S, K, T, r: R, sigma }) * Math.exp(R * T), 0) : undefined, ink: "random" },
          { label: "Futures simulated", value: int(paths) },
        ];
      }}
      legend={[
        { mark: "line", ink: "random", label: paths > DRAWN ? `Above the strike (${DRAWN} of ${int(paths)} drawn)` : "Above the strike" },
        { mark: "band", ink: "random", label: "95% range of the average" },
        { mark: "dash", ink: "theory", label: "Exact price" },
      ]}
      controls={
        <>
          <Slider label="Futures" value={Math.log10(paths)} min={1} max={3.7} step={0.05} text={int(paths)} onChange={(v) => setParams({ ...params, paths: Math.round(10 ** v) })} />
          <Slider label="Volatility" value={sigma} min={0.05} max={0.6} step={0.05} text={pct(sigma, 0)} onChange={(v) => setParams({ ...params, sigma: v })} />
          <NewPaths seed={seed} onSeed={(s) => setParams({ ...params, seed: s })} />
        </>
      }
    />
  );
}
