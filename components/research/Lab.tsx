import type { ReactNode } from "react";
import { Mark, type LegendItem, type Readout } from "@/components/engine/Stage";

/** The frame around a lab: controls, charts, then numbers. */
export function Lab({ banner, controls, charts, legend, readouts, note }: { banner?: ReactNode; controls: ReactNode; charts: ReactNode; legend: LegendItem[]; readouts: Readout[]; note: ReactNode }) {
  return (
    <div className="@container glass rounded-2xl">
      <p className="border-b border-line px-4 py-3 text-[0.96rem] sm:px-5">
        {banner ?? (
          <>
            <strong>Synthetic.</strong> <span className="text-ink-2">Every number here comes from made-up markets. None of it is Nifty data.</span>
          </>
        )}
      </p>
      <div className="grid gap-x-7 gap-y-4 border-b border-line px-4 py-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-3">{controls}</div>
      <div className="grid gap-x-6 gap-y-3 px-3 pt-4 sm:px-5 @xl:grid-cols-12">{charts}</div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1.5 px-4 pb-1 pt-2 text-[0.9rem] text-ink-2 sm:px-5">
        {legend.map((l) => (
          <li key={l.label} className="flex items-center gap-2">
            <Mark mark={l.mark} ink={l.ink} />
            {l.label}
          </li>
        ))}
      </ul>
      <dl className="mx-4 mt-3 grid gap-x-8 gap-y-3 border-t border-line py-4 sm:mx-5 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite" data-readouts>
        {readouts.map((r) => (
          <div key={r.label}>
            <dt className="flex items-center gap-2 text-[0.92rem] text-ink-2">
              {r.ink && <Mark mark="bar" ink={r.ink} />}
              {r.label}
            </dt>
            <dd className="text-[1.16rem] font-semibold tabular-nums">
              {r.value} {r.theory && <span className="text-[0.94rem] font-normal text-ink-2">{r.theory}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <div className="border-t border-line px-4 py-4 text-[1.03rem] leading-relaxed sm:px-5">{note}</div>
    </div>
  );
}
