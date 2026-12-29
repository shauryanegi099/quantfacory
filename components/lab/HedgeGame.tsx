"use client";
import { useMemo, useState } from "react";
import { Chart } from "@/components/engine/Chart";
import { Slider, Toggle } from "@/components/engine/Controls";
import type { PanelSpec, Readout } from "@/components/engine/Stage";
import { Lab } from "@/components/research/Lab";
import { Plot, type Painter } from "@/lib/engine/draw";
import { num, pct } from "@/lib/format";
import { deal, GAME, modelShares, premium, profit } from "@/lib/quant/hedge-game";
import { mean, std } from "@/lib/quant/stats";

interface Result {
  mine: number;
  model: number;
}
const newSeed = () => Math.floor(Math.random() * 1e9);
const signed = (x: number) => `${x > 0 ? "+" : ""}${num(x, 0)}`;

export function HedgeGame() {
  const [seed, setSeed] = useState(7);
  const [held, setHeld] = useState<number[]>([]);
  const [shares, setShares] = useState(0);
  const [hint, setHint] = useState(false);
  const [results, setResults] = useState<Result[]>([]);

  const game = useMemo(() => deal(seed), [seed]);
  const day = held.length;
  const over = day === GAME.days;
  const S = game.prices[day];
  const byModel = useMemo(() => game.prices.slice(0, GAME.days).map((s, i) => modelShares(s, i)), [game]);
  const mine = profit(game.prices, held, day);
  const atEnd = { model: profit(game.prices, byModel, GAME.days), nothing: profit(game.prices, Array<number>(GAME.days).fill(0), GAME.days) };

  function next(days: number) {
    const after = [...held, ...Array<number>(Math.min(days, GAME.days - day)).fill(shares)];
    setHeld(after);
    if (after.length === GAME.days) setResults((r) => [...r, { mine: profit(game.prices, after, GAME.days).total, model: atEnd.model.total }]);
  }
  function again() {
    setSeed(newSeed());
    setHeld([]);
    setShares(0);
  }

  const panels = useMemo<PanelSpec[]>(() => {
    const seen = game.prices.slice(0, day + 1);
    const x = { min: 0, max: GAME.days, ticks: [0, 5, 10, 15, 20], label: "Trading day" };
    const reach = Math.max(6, ...seen.map((s) => Math.abs(s - GAME.strike))) * 1.2;
    const price = (p: Painter) => {
      const plot = new Plot(p, x, { min: GAME.strike - reach, max: GAME.strike + reach, label: "Share price" });
      plot.axes();
      plot.rule("y", GAME.strike, { color: p.ink.ink3 });
      plot.line(seen.map((_, i) => i), seen, { color: p.ink.random, width: 2.5 });
      plot.dot(day, S, p.ink.random, 6);
    };
    const steps = (list: number[]) => list.flatMap((h, i) => [[i, h], [i + 1, h]]);
    const hedge = (p: Painter) => {
      const plot = new Plot(p, x, { min: -5, max: 105, ticks: [0, 25, 50, 75, 100], label: "Shares held" });
      plot.axes();
      if (over || hint) {
        const m = steps(byModel.slice(0, over ? GAME.days : day + 1));
        plot.line(m.map((q) => q[0]), m.map((q) => q[1]), { color: p.ink.theory, dash: [6, 4] });
      }
      const s = steps(held);
      if (s.length) plot.line(s.map((q) => q[0]), s.map((q) => q[1]), { color: p.ink.drift, width: 2.5 });
      if (!over) plot.dot(day, shares, p.ink.drift, 6);
    };
    return [
      { id: "price", span: 6, height: 300, label: `The share price up to day ${day}`, draw: price },
      { id: "hedge", span: 6, height: 300, label: "How many shares you held", draw: hedge },
    ];
  }, [game, day, S, held, shares, over, hint, byModel]);

  const running: Readout[] = [
    { label: "Day", value: `${day} of ${GAME.days}` },
    { label: "Share price", value: num(S, 2), ink: "random" },
    { label: "Your profit so far", value: signed(mine.total), theory: `of which costs ${num(mine.costs, 0)}`, ink: "drift" },
  ];
  const final: Readout[] = [
    { label: "Your profit", value: signed(mine.total), theory: `costs ${num(mine.costs, 0)}`, ink: "drift" },
    { label: "Following the model every day", value: signed(atEnd.model.total), theory: `costs ${num(atEnd.model.costs, 0)}`, ink: "theory" },
    { label: "Doing nothing", value: signed(atEnd.nothing.total) },
    { label: "True volatility of the share", value: pct(game.sigma, 0), theory: `sold at ${pct(GAME.implied, 0)}`, ink: "random" },
    ...(results.length > 1
      ? [
          { label: `Your ${results.length} games: average and spread`, value: `${signed(mean(results.map((r) => r.mine)))}, ${num(std(results.map((r) => r.mine)), 0)}`, ink: "drift" as const },
          { label: "The model in the same games", value: `${signed(mean(results.map((r) => r.model)))}, ${num(std(results.map((r) => r.model)), 0)}`, ink: "theory" as const },
        ]
      : []),
  ];

  return (
    <Lab
      banner={
        <>
          <strong>You sold a call.</strong>{" "}
          <span className="text-ink-2">
            Somebody paid you {num(premium, 0)} for the right to buy {GAME.shares} shares at {GAME.strike} in {GAME.days} trading days. Hold shares to protect yourself. Every trade costs {pct(GAME.cost, 2)} of its value. The market is made up.
          </span>
        </>
      }
      controls={
        <>
          {!over && <Slider label="Shares to hold until tomorrow" value={shares} min={0} max={GAME.shares} onChange={setShares} />}
          <div className="flex flex-wrap items-end gap-2">
            {over ? (
              <button type="button" className="btn btn-main" onClick={again}>
                Play a new month
              </button>
            ) : (
              <>
                <button type="button" className="btn btn-main" onClick={() => next(1)}>
                  Next day
                </button>
                <button type="button" className="btn" onClick={() => next(5)}>
                  Hold for 5 days
                </button>
              </>
            )}
          </div>
          <Toggle label="Show what the model would hold" checked={hint} onChange={setHint} />
        </>
      }
      charts={panels.map((p) => <Chart key={p.id} panel={p} />)}
      legend={[
        { mark: "line", ink: "random", label: "Share price. The level line is the strike" },
        { mark: "line", ink: "drift", label: "Your shares" },
        { mark: "dash", ink: "theory", label: over || hint ? "The model's shares" : "The model's shares, shown at the end" },
      ]}
      readouts={over ? final : running}
      note={
        over ? (
          <>
            <p className="font-semibold">What happened</p>
            <p className="mt-2">
              You sold the option as if the share moved {pct(GAME.implied, 0)} a year. It really moved {pct(game.sigma, 0)} a year. {game.sigma < GAME.implied ? "A calm month helps the seller of an option." : game.sigma > GAME.implied ? "A wild month hurts the seller of an option, even one who hedges every day." : "The price was fair, so what is left is luck and costs."} One game says little. Play five, then compare the spread of your results with the spread of the model.
            </p>
          </>
        ) : (
          <>
            <p className="font-semibold">How to play</p>
            <ol className="mt-2 list-decimal space-y-2 pl-5">
              <li>If the share ends above {GAME.strike}, you must hand over {GAME.shares} shares. If it ends below, you need none. How many would you hold today, when both are about equally likely?</li>
              <li>Move the slider when the price moves. Up means more shares, down means fewer. You always trade after the move, and that is the price of protection.</li>
              <li>Your profit so far uses the model&apos;s value of the option that you still owe.</li>
            </ol>
          </>
        )
      }
    />
  );
}
