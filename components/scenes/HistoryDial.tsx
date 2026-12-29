"use client";
import { useState } from "react";
import { Choice, Slider } from "@/components/engine/Controls";
import { num } from "@/lib/format";

const MEAN = 8;
const VOL = 20;
const PER_YEAR = { yearly: 1, monthly: 12, daily: 252 } as const;
const [LOW, HIGH] = [-40, 60];

function Range({ name, centre, half, ink }: { name: string; centre: number; half: number; ink: string }) {
  const at = (v: number) => `${(100 * (Math.min(Math.max(v, LOW), HIGH) - LOW)) / (HIGH - LOW)}%`;
  return (
    <div className="mt-4">
      <p className="!my-0 flex flex-wrap justify-between gap-x-4">
        <span className="text-ink-2">{name}</span>
        <strong className="tabular-nums">
          {num(centre - half, 1)}% to {num(centre + half, 1)}%
        </strong>
      </p>
      <div className="relative mt-2 h-7 rounded bg-wash">
        <div className="absolute inset-y-1.5 min-w-1 rounded-sm" style={{ left: at(centre - half), right: `calc(100% - ${at(centre + half)})`, background: ink }} />
        <div className="absolute inset-y-0 w-0.5 bg-ink" style={{ left: at(centre) }} />
      </div>
    </div>
  );
}

/** How much a price history says about the average return, and about volatility. */
export function HistoryDial() {
  const [years, setYears] = useState(25);
  const [sampling, setSampling] = useState<keyof typeof PER_YEAR>("yearly");
  const meanHalf = (1.96 * VOL) / Math.sqrt(years);
  const volHalf = (1.96 * VOL) / Math.sqrt(2 * PER_YEAR[sampling] * years);
  return (
    <figure className="wide tool my-8 glass rounded-2xl font-sans text-[1rem]">
      <figcaption className="tool-head flex items-center border-b border-line px-5 py-3 font-semibold">What a longer history buys, and what more frequent data buys</figcaption>
      <div className="grid gap-x-8 gap-y-3 px-4 pt-4 sm:grid-cols-2 sm:px-5">
        <Slider label="Years of history" value={years} min={2} max={150} text={`${years} years`} onChange={setYears} />
        <Choice
          label="How often you record the price"
          value={sampling}
          options={[
            { value: "yearly", label: "Once a year" },
            { value: "monthly", label: "Once a month" },
            { value: "daily", label: "Every trading day" },
          ]}
          onChange={setSampling}
        />
      </div>
      <div className="tool-fill px-4 pb-5 pt-1 sm:px-5">
        <Range name="95% range for the average return (true value 8%)" centre={MEAN} half={meanHalf} ink="var(--drift)" />
        <Range name="95% range for the volatility (true value 20%)" centre={VOL} half={volHalf} ink="var(--random)" />
        <p className="!mb-0 !mt-4 text-[0.92rem] text-ink-2">
          Both bars share one scale, from {num(LOW, 0)}% to {HIGH}%. Calculated from σ/√years for the average and σ/√(2 × number of returns) for the volatility, which assumes normal returns and is rough for very short histories.
        </p>
      </div>
    </figure>
  );
}
