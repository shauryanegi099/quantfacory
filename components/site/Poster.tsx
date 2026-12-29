"use client";
/** The picture behind a title: computed paths, drawn like light on film. Decoration, so hidden from screen readers. */
import { useEffect, useRef } from "react";
import { readInk } from "@/lib/engine/draw";
import { posterPicture, type PosterKind } from "@/lib/engine/posters";
import { useTheme } from "@/lib/theme";

export function Poster({ kind, seed = 11 }: { kind: PosterKind; seed?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const { lines, guides } = posterPicture(kind, seed);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const film = document.createElement("canvas");
    let frame = 0;
    let start = 0;

    const develop = () => {
      const { width, height } = el.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      if (!width) return;
      for (const c of [el, film]) [c.width, c.height] = [width * dpr, height * dpr];
      const f = film.getContext("2d");
      if (!f) return;
      const ink = readInk(el);
      f.scale(dpr, dpr);
      f.lineWidth = 1;
      f.strokeStyle = ink.random;
      // Crossing lines add up, like a long exposure.
      if (theme === "dark") f.globalCompositeOperation = "lighter";
      f.globalAlpha = theme === "dark" ? 0.17 : 0.2;
      for (const { xs, ys } of lines) {
        f.beginPath();
        for (let i = 0; i < xs.length; i++) f.lineTo(xs[i] * width, height / 2 - (ys[i] * height) / 2);
        f.stroke();
      }
      f.globalCompositeOperation = "source-over";
      f.globalAlpha = 1;
      f.strokeStyle = ink.theory;
      f.lineWidth = 1.75;
      for (const { xs, ys } of guides) {
        f.beginPath();
        for (let i = 0; i < xs.length; i++) f.lineTo(xs[i] * width, height / 2 - (ys[i] * height) / 2);
        f.stroke();
      }
    };
    const show = (now: number) => {
      start ||= now;
      const done = still ? 1 : Math.min((now - start) / 5200, 1);
      const w = Math.round(film.width * (1 - (1 - done) ** 2));
      ctx.clearRect(0, 0, el.width, el.height);
      if (w > 0) ctx.drawImage(film, 0, 0, w, film.height, 0, 0, w, film.height);
      frame = done < 1 ? requestAnimationFrame(show) : 0;
    };
    const observer = new ResizeObserver(() => {
      develop();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(show);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [kind, seed, theme]);

  return <canvas ref={canvas} aria-hidden data-poster className="block size-full" />;
}
