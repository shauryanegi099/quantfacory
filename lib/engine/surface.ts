/** A surface seen from an angle, drawn on a plain canvas. For prices, Greeks and volatilities over two inputs. */
import type { Painter } from "./draw";

export interface SurfaceSpec {
  /** z[row][column]: rows run along y, columns along x */
  z: ArrayLike<number>[];
  zMin: number;
  zMax: number;
  xLabel: string;
  yLabel: string;
  zLabel: string;
  /** text at both ends of each floor axis */
  xEnds: [string, string];
  yEnds: [string, string];
  /** angle of the view in degrees. 0 looks along y */
  turn: number;
  /** share of the rows to draw, from 0 to 1, so that a surface can grow with time */
  shown?: number;
  color: string;
  /** a path over the surface, as points in [0,1] × [0,1] with a height */
  path?: { x: number; y: number; z: number }[];
  pathColor?: string;
}

export function drawSurface(p: Painter, s: SurfaceSpec) {
  const { ctx, w, h, ink } = p;
  const a = (s.turn * Math.PI) / 180;
  const [sin, cos] = [Math.sin(a), Math.cos(a)];
  const size = Math.min(w * 0.62, h * 0.95);
  // The corner at the back is drawn highest. The surface gets as much height as is left above it.
  const back = Math.SQRT1_2 * size * 0.42;
  const rise = Math.min(h * 0.46, h * 0.66 - back - 20);
  const at = (x: number, y: number, z: number) => {
    const [u, v] = [x - 0.5, y - 0.5];
    const f = (z - s.zMin) / (s.zMax - s.zMin || 1);
    return { x: w / 2 + (u * cos - v * sin) * size, y: h * 0.66 + (u * sin + v * cos) * size * 0.42 - f * rise, deep: u * sin + v * cos };
  };
  const rows = Math.max(1, Math.round((s.z.length - 1) * (s.shown ?? 1)));
  const cols = s.z[0].length - 1;
  const all = s.z.length - 1;

  ctx.save();
  ctx.strokeStyle = ink.line;
  ctx.lineWidth = 1;
  const floor = [at(0, 0, s.zMin), at(1, 0, s.zMin), at(1, 1, s.zMin), at(0, 1, s.zMin)];
  ctx.beginPath();
  floor.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
  ctx.closePath();
  ctx.stroke();

  const quads: { deep: number; tone: number; points: { x: number; y: number }[] }[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const corner = (i: number, j: number) => at(j / cols, i / all, s.z[i][j]);
      const points = [corner(r, c), corner(r, c + 1), corner(r + 1, c + 1), corner(r + 1, c)];
      const mid = (s.z[r][c] + s.z[r + 1][c + 1]) / 2;
      quads.push({ deep: points.reduce((t, q) => t + q.deep, 0), tone: (mid - s.zMin) / (s.zMax - s.zMin || 1), points });
    }
  quads.sort((x, y) => x.deep - y.deep);
  for (const q of quads) {
    ctx.beginPath();
    q.points.forEach((v, i) => (i ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y)));
    ctx.closePath();
    // A solid base first, so that what lies behind does not shine through.
    ctx.globalAlpha = 1;
    ctx.fillStyle = ink.sheet;
    ctx.fill();
    ctx.globalAlpha = 0.26 + 0.6 * Math.min(Math.max(q.tone, 0), 1);
    ctx.fillStyle = s.color;
    ctx.fill();
    // The grid has the colour of the surface. In the colour of the sheet it would wipe out cells that are seen edge-on.
    ctx.lineWidth = 0.75;
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = s.color;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (s.path?.length) {
    ctx.strokeStyle = s.pathColor ?? ink.ink;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.beginPath();
    s.path.forEach((q, i) => {
      const v = at(q.x, q.y, q.z);
      if (i) ctx.lineTo(v.x, v.y);
      else ctx.moveTo(v.x, v.y);
    });
    ctx.stroke();
  }

  ctx.font = `500 12px ${ink.font}`;
  const middle = at(0.5, 0.5, s.zMin);
  const taken: { l: number; r: number; y: number }[] = [];
  /** Where a label goes beside a point of the floor, kept inside the panel. */
  const place = (text: string, x: number, y: number) => {
    const q = at(x, y, s.zMin);
    const out = Math.hypot(q.x - middle.x, q.y - middle.y) || 1;
    const px = q.x + ((q.x - middle.x) / out) * 16;
    const wide = ctx.measureText(text).width;
    const start = px < w / 2 - 20 ? px - wide : px > w / 2 + 20 ? px : px - wide / 2;
    const l = Math.max(Math.min(start, w - 2 - wide), 2);
    return { l, r: l + wide, y: Math.min(q.y + ((q.y - middle.y) / out) * 16 + 4, h - 4) };
  };
  /** Draws a label. If it would cover another one, it moves along its edge towards the middle, and up or down as a last resort. */
  const label = (text: string, x: number, y: number, along: "x" | "y", strong = false) => {
    const free = (b: { l: number; r: number; y: number }) => taken.every((o) => b.r + 6 < o.l || o.r + 6 < b.l || Math.abs(b.y - o.y) > 13);
    let box = place(text, x, y);
    for (let k = 1; k <= 8 && !free(box); k++) {
      const slide = (v: number) => v + (0.5 - v) * 0.09 * k;
      box = along === "x" ? place(text, slide(x), y) : place(text, x, slide(y));
    }
    for (let k = 0; k < 4 && !free(box); k++) box = { ...box, y: box.y + 14 <= h - 4 ? box.y + 14 : box.y - 14 * (k + 2) };
    taken.push(box);
    ctx.textAlign = "left";
    ctx.fillStyle = strong ? ink.ink2 : ink.ink3;
    ctx.fillText(text, box.l, box.y);
  };
  // Name the two edges of the floor that face the reader.
  const nearY = cos >= 0 ? 1 : 0;
  const nearX = sin >= 0 ? 1 : 0;
  label(s.xLabel, 0.5, nearY, "x", true);
  label(s.yLabel, nearX, 0.5, "y", true);
  label(s.xEnds[0], 0.04, nearY, "x");
  label(s.xEnds[1], 0.96, nearY, "x");
  label(s.yEnds[0], nearX, 0.04, "y");
  label(s.yEnds[1], nearX, 0.96, "y");
  ctx.textAlign = "left";
  ctx.fillStyle = ink.ink2;
  ctx.fillText(s.zLabel, 2, 13);
  ctx.restore();
}
