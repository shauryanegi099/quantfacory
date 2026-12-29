"use client";
import { useId, type ReactNode } from "react";

export function Slider({ label, value, min, max, step = 1, text, onChange }: { label: string; value: number; min: number; max: number; step?: number; text?: string; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="flex justify-between gap-3 text-[0.92rem]">
        <span className="text-ink-2">{label}</span>
        <span className="font-semibold tabular-nums">{text ?? value}</span>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={text} onChange={(e) => onChange(Number(e.target.value))} className="h-8 w-full accent-link" />
    </div>
  );
}

export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly { value: T; label: string }[]; onChange: (v: T) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[0.92rem] text-ink-2">
        {label}
      </label>
      <select id={id} className="field w-full" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Toggle({ label, checked, onChange, children }: { label: string; checked: boolean; onChange: (v: boolean) => void; children?: ReactNode }) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-3 self-end text-[0.94rem]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 shrink-0 accent-link" />
      <span>
        {label}
        {children}
      </span>
    </label>
  );
}

export function NewPaths({ seed, onSeed }: { seed: number; onSeed: (s: number) => void }) {
  return (
    <div className="flex items-end gap-3 self-end">
      <button type="button" className="btn" onClick={() => onSeed(seed + 1)}>
        New random paths
      </button>
      <span className="pb-2 text-[0.9rem] tabular-nums text-ink-2">Seed {seed}</span>
    </div>
  );
}
