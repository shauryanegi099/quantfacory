"use client";
/**
 * The home page picture: the course as a random walk. The line behind you is fixed.
 * Ahead, possible futures fan out from where you are, as they do for a martingale.
 */
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { PanelView, type PanelSpec } from "@/components/engine/Stage";
import { hrefOf, LESSONS, MODULES, PARTS } from "@/content/curriculum";
import { Plot, type Painter } from "@/lib/engine/draw";
import { brownianPath, futures } from "@/lib/engine/sims";

const N = LESSONS.length;
const FUTURES = 140;
const REACH = 2.9;
const HEIGHT = 430;

/** Lessons at which each part begins. */
export const PART_STARTS = PARTS.map((_, i) => MODULES.filter((m) => m.part <= i).reduce((s, m) => s + m.lessons.length, 0));

export function CourseFan({ done }: { done: number }) {
  const router = useRouter();
  const [t, setT] = useState(0);
  const [hover, setHover] = useState<{ index: number; x: number }>();

  // One orchestrated moment: the futures open out once, when the page loads.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const still = requestAnimationFrame(() => setT(1));
      return () => cancelAnimationFrame(still);
    }
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const f = Math.min((now - start) / 2200, 1);
      setT(1 - (1 - f) ** 3);
      if (f < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const panel = useMemo<PanelSpec>(() => {
    const past = brownianPath(N, 1, 20).subarray(0, done + 1);
    const here = past[done];
    const left = N - done;
    const ahead = left > 0 ? futures(here, FUTURES, left, left / N, 77) : [];
    const xs = Float64Array.from({ length: left + 1 }, (_, i) => done + i);
    const draw = (p: Painter, time: number) => {
      const plot = new Plot(p, { min: 0, max: N }, { min: -REACH, max: REACH }, { left: 10, right: 0, top: 4, bottom: 4 });
      p.layer(
        "fan",
        (ctx) => {
          for (const f of ahead) plot.line(xs, f, { color: p.ink.random, width: 1, alpha: 0.2 }, ctx);
        },
        plot.x(done + time * left),
      );
      if (left > 0) {
        const edge = Float64Array.from({ length: 80 }, (_, i) => done + (left * i) / 79);
        const spread = edge.map((x) => 1.96 * Math.sqrt((x - done) / N));
        plot.clip(() => {
          for (const s of [-1, 1]) plot.line(edge, spread.map((v) => here + s * v), { color: p.ink.theory, width: 1.75 });
          plot.line([done, N], [here, here], { color: p.ink.theory, width: 1.75, dash: [6, 4] });
        }, plot.x(done + time * left));
      }
      plot.line(Float64Array.from(past, (_, i) => i), past, { color: p.ink.ink, width: 2.75 });
      plot.dot(done, here, p.ink.ink, 6.5);
    };
    return { id: "course", height: HEIGHT, label: `The course as a random walk. ${done} of ${N} lessons are behind you. ${FUTURES} simulated futures fan out ahead.`, draw };
  }, [done]);

  const at = (e: React.PointerEvent | React.MouseEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left;
    return { index: Math.min(Math.max(Math.floor(((x - 10) / (box.width - 10)) * N), 0), N - 1), x };
  };
  const l = hover && LESSONS[hover.index];

  return (
    <div className="relative">
      <div className="cursor-pointer" onPointerMove={(e) => e.pointerType === "mouse" && setHover(at(e))} onPointerLeave={() => setHover(undefined)} onClick={(e) => router.push(hrefOf(LESSONS[at(e).index].id))}>
        <PanelView panel={panel} t={t} />
      </div>
      {hover && l && (
        <>
          <i aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-ink-3" style={{ left: hover.x }} />
          <p className="glass-over pointer-events-none absolute bottom-2 max-w-64 rounded-xl px-3 py-1.5 text-[0.92rem] leading-snug" style={hover.index > N / 2 ? { right: `calc(100% - ${hover.x - 10}px)` } : { left: hover.x + 10 }}>
            {l.id} {l.title}
          </p>
        </>
      )}
      {/* Two rows, so that neighbouring names never run into each other. The last name stands at the right edge, and the one before it in its row leaves room for it. */}
      <ul data-part-names className="relative mx-2.5 hidden h-[5.4rem] text-[0.9rem] leading-tight md:block">
        {PARTS.map((name, i) => {
          const last = i === PARTS.length - 1;
          const low = i % 2 === 1;
          return (
            <li key={name} className={`absolute top-0 ${low ? "pt-[2.9rem]" : "pt-1"} ${last ? "right-0 w-[4rem] border-r border-line pr-2 text-right" : "border-l border-line pl-2"}`} style={last ? undefined : { left: `${(100 * PART_STARTS[i]) / N}%`, right: i === PARTS.length - 3 ? "4.5rem" : 0 }}>
              <a href={`/map/#part-${i + 1}`} className="relative z-10 text-ink-2 no-underline hover:underline">
                {name}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
