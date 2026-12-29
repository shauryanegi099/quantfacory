"use client";
/**
 * The light behind the glass: computed random paths, out of focus. It is drawn once per page and
 * then left alone, so it costs nothing while an animation runs in front of it.
 */
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { readInk } from "@/lib/engine/draw";
import { brownianPath } from "@/lib/engine/sims";
import { mixSeed } from "@/lib/quant/rng";
import { useTheme } from "@/lib/theme";

const [W, H] = [480, 300];
const STEPS = 60;

export function Backdrop() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const path = usePathname();

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const ink = readInk(el);
    const seed = [...path].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    // Two fans of futures: randomness from the left, and the theory that holds it from the right.
    for (const [colour, flip, paths, salt] of [[ink.random, false, 26, 1], [ink.theory, true, 22, 2]] as const) {
      const from = H * (0.25 + 0.5 * ((mixSeed(seed, salt) % 1000) / 1000));
      ctx.strokeStyle = colour;
      ctx.lineWidth = 9;
      ctx.globalAlpha = 0.16;
      for (let p = 0; p < paths; p++) {
        const b = brownianPath(STEPS, 1, mixSeed(seed, 10 * p + salt));
        ctx.beginPath();
        for (let i = 0; i <= STEPS; i++) {
          const x = (i / STEPS) * W * 0.78;
          ctx.lineTo(flip ? W - x : x, from + b[i] * H * 0.3);
        }
        ctx.stroke();
      }
    }
  }, [theme, path]);

  return (
    <div aria-hidden data-backdrop className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <canvas ref={canvas} width={W} height={H} className="size-full scale-110" />
    </div>
  );
}
