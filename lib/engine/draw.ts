/** Canvas drawing shared by every scene: axes, lines, bands and bars in the site's colours. */
import { compact } from "@/lib/format";

export interface Ink {
  sheet: string;
  ink: string;
  ink2: string;
  ink3: string;
  line: string;
  wash: string;
  drift: string;
  random: string;
  theory: string;
  font: string;
}

export function readInk(el: Element): Ink {
  const css = getComputedStyle(el);
  const v = (name: string) => css.getPropertyValue(name).trim();
  return {
    sheet: v("--sheet"),
    ink: v("--ink"),
    ink2: v("--ink-2"),
    ink3: v("--ink-3"),
    line: v("--line"),
    wash: v("--wash"),
    drift: v("--drift"),
    random: v("--random"),
    theory: v("--theory"),
    font: '"Hanken Grotesk Variable", system-ui, sans-serif',
  };
}

export interface Painter {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  ink: Ink;
  /** Draws once per key and size, then re-uses the picture. For layers that do not move. */
  layer: (key: string, draw: (ctx: CanvasRenderingContext2D) => void, clipRight?: number) => void;
}

export interface Scale {
  min: number;
  max: number;
  log?: boolean;
  label?: string;
  ticks?: number[];
  format?: (x: number) => string;
}

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function niceTicks(min: number, max: number, target: number): number[] {
  const rough = (max - min) / target;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? 10 * power;
  const ticks: number[] = [];
  for (let i = Math.ceil(min / step - 1e-9); i * step <= max + step * 1e-9; i++) ticks.push(Number((i * step).toPrecision(12)));
  return ticks;
}

function logTicks(min: number, max: number): number[] {
  const ticks: number[] = [];
  for (let p = Math.ceil(Math.log10(min) - 1e-9); 10 ** p <= max * 1.0001; p++) ticks.push(10 ** p);
  return ticks;
}

export type LineStyle = { color: string; width?: number; alpha?: number; dash?: number[]; to?: number; count?: number };

/** One set of axes. */
export class Plot {
  readonly box: Box;
  constructor(
    readonly p: Painter,
    readonly xs: Scale,
    readonly ys: Scale,
    margin: Partial<Box> = {},
  ) {
    const m = { left: 46, right: 14, top: ys.label ? 28 : 12, bottom: xs.label ? 42 : 26, ...margin };
    this.box = { left: m.left, right: p.w - m.right, top: m.top, bottom: p.h - m.bottom };
  }

  x = (v: number) => this.at(v, this.xs, this.box.left, this.box.right);
  y = (v: number) => this.at(v, this.ys, this.box.bottom, this.box.top);

  private at(v: number, s: Scale, a: number, b: number) {
    const f = s.log ? Math.log(v / s.min) / Math.log(s.max / s.min) : (v - s.min) / (s.max - s.min);
    return a + f * (b - a);
  }

  axes({ yTicks = true } = {}) {
    const { ctx, ink } = this.p;
    const { left, right, bottom } = this.box;
    ctx.save();
    ctx.font = `500 12px ${ink.font}`;
    ctx.fillStyle = ink.ink3;
    ctx.strokeStyle = ink.line;
    ctx.lineWidth = 1;
    if (yTicks) {
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      const ticks = this.ys.ticks ?? (this.ys.log ? logTicks(this.ys.min, this.ys.max) : niceTicks(this.ys.min, this.ys.max, 4));
      for (const v of ticks) {
        const y = Math.round(this.y(v)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
        ctx.stroke();
        ctx.fillText((this.ys.format ?? tickText)(v), left - 7, y);
      }
    }
    ctx.textBaseline = "alphabetic";
    const ticks = this.xs.ticks ?? (this.xs.log ? logTicks(this.xs.min, this.xs.max) : niceTicks(this.xs.min, this.xs.max, Math.max(2, Math.round((right - left) / 90))));
    for (const v of ticks) {
      const x = this.x(v);
      ctx.textAlign = x > right - 12 ? "right" : x < left + 6 ? "left" : "center";
      ctx.fillText((this.xs.format ?? tickText)(v), x > right - 12 ? right : x, bottom + 17);
    }
    ctx.strokeStyle = ink.ink3;
    ctx.beginPath();
    ctx.moveTo(left, bottom + 0.5);
    ctx.lineTo(right, bottom + 0.5);
    ctx.stroke();
    ctx.fillStyle = ink.ink2;
    if (this.ys.label) {
      ctx.textAlign = "left";
      ctx.fillText(this.ys.label, 2, 13);
    }
    if (this.xs.label) {
      ctx.textAlign = "right";
      ctx.fillText(this.xs.label, right, bottom + 35);
    }
    ctx.restore();
  }

  clip(draw: () => void, right = this.box.right) {
    const { ctx } = this.p;
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.box.left, this.box.top, Math.max(right - this.box.left, 0), this.box.bottom - this.box.top);
    ctx.clip();
    draw();
    ctx.restore();
  }

  line(xs: ArrayLike<number>, ys: ArrayLike<number>, { color, width = 2, alpha = 1, dash = [], count }: LineStyle, ctx = this.p.ctx) {
    const n = Math.min(count ?? xs.length, xs.length);
    if (n < 2) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.lineCap = dash.length ? "butt" : "round";
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(this.x(xs[0]), this.y(ys[0]));
    for (let i = 1; i < n; i++) ctx.lineTo(this.x(xs[i]), this.y(ys[i]));
    ctx.stroke();
    ctx.restore();
  }

  /** A shaded band between two curves. */
  band(xs: ArrayLike<number>, low: ArrayLike<number>, high: ArrayLike<number>, color: string, alpha = 0.12) {
    const { ctx } = this.p;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < xs.length; i++) ctx.lineTo(this.x(xs[i]), this.y(high[i]));
    for (let i = xs.length - 1; i >= 0; i--) ctx.lineTo(this.x(xs[i]), this.y(low[i]));
    ctx.fill();
    ctx.restore();
  }

  /** The curve y = f(x), from `from` to `to`. */
  curve(f: (x: number) => number, { from = this.xs.min, to = this.xs.max, points = 240, ...style }: Omit<LineStyle, "to"> & { from?: number; to?: number; points?: number }) {
    if (to <= from) return;
    const at = (i: number) => (this.xs.log ? from * (to / from) ** (i / points) : from + ((to - from) * i) / points);
    const xs = Float64Array.from({ length: points + 1 }, (_, i) => at(i));
    this.line(xs, xs.map((x) => f(x)), style); // only x, so that f may have other parameters with defaults
  }

  /** Bars standing on `base`, each starting at left[i] and `width` wide. */
  bars(left: ArrayLike<number>, width: number, heights: ArrayLike<number>, color: string, { alpha = 1, gap = 1, base = 0 } = {}) {
    const { ctx } = this.p;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    for (let i = 0; i < left.length; i++) {
      const a = this.x(left[i]);
      const b = this.x(left[i] + width);
      const top = this.y(heights[i]);
      const foot = this.y(base);
      ctx.fillRect(a + gap / 2, Math.min(top, foot), Math.max(b - a - gap, 0.5), Math.abs(foot - top));
    }
    ctx.restore();
  }

  /** The area between a curve and a level. */
  area(xs: ArrayLike<number>, ys: ArrayLike<number>, color: string, alpha = 0.2, base = 0) {
    this.band(xs, Float64Array.from({ length: xs.length }, () => base), ys, color, alpha);
  }

  /** A straight line across the whole chart: "x" stands at one x, "y" lies at one y. */
  rule(axis: "x" | "y", v: number, { color, width = 1.5, alpha = 1, dash = [6, 4] }: Omit<LineStyle, "to" | "count">) {
    const { left, right, top, bottom } = this.box;
    const { ctx } = this.p;
    const at = axis === "x" ? this.x(v) : this.y(v);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    if (axis === "x") {
      ctx.moveTo(at, top);
      ctx.lineTo(at, bottom);
    } else {
      ctx.moveTo(left, at);
      ctx.lineTo(right, at);
    }
    ctx.stroke();
    ctx.restore();
  }

  /** Text at a point of the chart. `dx` and `dy` move it by pixels. */
  note(text: string, x: number, y: number, { dx = 0, dy = 0, ...style }: { dx?: number; dy?: number; align?: CanvasTextAlign; color?: string; weight?: number } = {}) {
    this.text(text, this.x(x) + dx, this.y(y) + dy, style);
  }

  dot(x: number, y: number, color: string, r = 4.5) {
    const { ctx, ink } = this.p;
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x(x), this.y(y), r, 0, 7);
    ctx.fillStyle = color;
    ctx.strokeStyle = ink.sheet;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }

  text(text: string, px: number, py: number, { align = "left", color, weight = 600 }: { align?: CanvasTextAlign; color?: string; weight?: number } = {}) {
    const { ctx, ink } = this.p;
    ctx.save();
    ctx.font = `${weight} 12.5px ${ink.font}`;
    ctx.textAlign = align;
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.strokeStyle = ink.sheet;
    ctx.strokeText(text, px, py);
    ctx.fillStyle = color ?? ink.ink;
    ctx.fillText(text, px, py);
    ctx.restore();
  }
}

const tickText = (v: number) => compact(v).replace("-", "−");
