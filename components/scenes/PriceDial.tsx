"use client";
import { useDeferredValue, useMemo, useState } from "react";
import { Slider } from "@/components/engine/Controls";
import { int, num } from "@/lib/format";
import { blackScholes } from "@/lib/quant/options";
import { mixSeed } from "@/lib/quant/rng";
import { monteCarloCall } from "@/lib/quant/simulate";

const CALL = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };
const EXACT = blackScholes(CALL);
const DESKS = 30;
const [LOW, HIGH] = [6, 15];

/** Thirty independent simulations of one price, each with its 95% range. */
export function PriceDial() {
  const [power, setPower] = useState(3);
  const [seed, setSeed] = useState(1);
  const paths = Math.round(10 ** useDeferredValue(power));
  const desks = useMemo(
    () =>
      Array.from({ length: DESKS }, (_, i) => {
        const r = monteCarloCall(CALL, paths, mixSeed(seed, i));
        const half = 1.96 * r.standardError;
        return { price: r.price, half, hit: Math.abs(r.price - EXACT) <= half };
      }),
    [paths, seed],
  );
  const hits = desks.filter((d) => d.hit).length;
  const typical = desks.reduce((s, d) => s + d.half, 0) / DESKS;
  // Rounded, because the server and the browser differ in the last decimals of exp and log.
  const x = (v: number) => Math.round(1400 + ((v - LOW) / (HIGH - LOW)) * 67200) / 100;
  const clamp = (v: number) => Math.min(Math.max(v, LOW), HIGH);

  return (
    <figure className="wide tool my-8 glass rounded-2xl font-sans">
      <figcaption className="tool-head flex items-center border-b border-line px-5 py-3 text-[1.02rem] font-semibold">Thirty desks price the same call</figcaption>
      <div className="tool-fill px-3 pt-4 sm:px-5">
        <svg viewBox="0 0 700 330" className="block w-full" role="img" aria-label={`Thirty simulated prices with 95% ranges. ${hits} of the ranges contain the exact price.`}>
          <line x1={x(EXACT)} x2={x(EXACT)} y1={20} y2={302} stroke="var(--theory)" strokeWidth={2} strokeDasharray="6 4" />
          <text x={x(EXACT) + 7} y={15} fontSize={13} fontWeight={600} fill="var(--ink)">
            exact price {num(EXACT, 4)}
          </text>
          {desks.map((d, i) => {
            const y = 31 + i * 9;
            const c = d.hit ? "var(--random)" : "var(--ink)";
            return (
              <g key={i} stroke={c} fill={c}>
                <line x1={x(clamp(d.price - d.half))} x2={x(clamp(d.price + d.half))} y1={y} y2={y} strokeWidth={d.hit ? 2 : 3} />
                <circle cx={x(clamp(d.price))} cy={y} r={3.2} stroke="none" />
                {!d.hit && (
                  <text x={x(clamp(d.price + d.half)) + 7} y={y + 4} fontSize={12} stroke="none">
                    misses
                  </text>
                )}
              </g>
            );
          })}
          <line x1={14} x2={686} y1={302.5} y2={302.5} stroke="var(--ink-3)" />
          {[6, 8, 10, 12, 14].map((v) => (
            <text key={v} x={x(v)} y={321} textAnchor="middle" fontSize={13} fill="var(--ink-3)">
              {v}
            </text>
          ))}
        </svg>
      </div>
      <div className="grid items-end gap-x-8 gap-y-4 px-4 pb-4 pt-2 sm:grid-cols-[1fr_auto] sm:px-5">
        <Slider label="Paths each desk simulates" value={power} min={2} max={5} step={0.1} text={int(10 ** power)} onChange={setPower} />
        <button type="button" className="btn" onClick={() => setSeed(seed + 1)}>
          New random numbers
        </button>
      </div>
      <p className="border-t border-line px-5 py-3 text-[1rem] text-ink-2" role="status">
        <strong className="text-ink">
          {hits} of {DESKS}
        </strong>{" "}
        ranges contain the exact price. Theory says 95%, so expect one or two misses. The typical range is <strong className="text-ink">±{num(typical)}</strong>.
      </p>
    </figure>
  );
}
