import type { Painter } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { compact, int, num } from "@/lib/format";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";
import { DECADES, heightOf, JUMP, lookAt, RANGE, refine, smooth, zoomAt } from "./maths";

const times = (v: number) => `× ${v < 10 ? num(v, 1) : compact(v)}`;
const TRACE = 180;
type Stretch = "root" | "full" | "none";
const stretchOf = (by: Stretch, c: number) => (by === "root" ? Math.sqrt(c) : by === "full" ? c : 1);

interface Microscope {
  levels: Float64Array[];
  zooms: Float64Array;
  heights: Float64Array;
  curve: Float64Array;
}

/** Zoom without end into one path and into one smooth curve. */
const zoom = scene<{ by: Stretch; jump: boolean; seed: number }, Microscope>({
  title: "Zoom without end",
  description:
    "Two windows show a Brownian path and a smooth curve, both around the same moment. The windows cover less and less time, down to a millionth of the start. When the height is stretched by the square root of the zoom, the path looks equally wild at every scale, and new detail keeps appearing, while the smooth curve flattens to a level line. When the height is stretched as much as the time, the smooth curve becomes a straight line and the path becomes a wall of nearly vertical strokes. A third chart on logarithmic scales shows the height that fits into the window: it falls with slope one half for the path and with slope one for the curve. With a jump at the centre, the height of the path stops falling.",
  initial: { by: "root", jump: false, seed: 4 },
  seconds: 14,
  controls: [
    {
      choice: "by",
      label: "Zoom time by c, and the height by",
      options: [
        { value: "root", label: "√c" },
        { value: "full", label: "c, as much as time" },
        { value: "none", label: "nothing" },
      ],
    },
    { toggle: "jump", label: "Hide a small jump at the centre" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 4 / DECADES,
      guess: {
        question: "You zoom into a Brownian path until the window covers a 10,000th of the time. How many times must you stretch the height, so that the path looks as wild as before?",
        min: 0,
        max: 10_000,
        step: 50,
        start: 5000,
        truth: 100,
        format: int,
        why: "A move over a time $h$ has size $\\sqrt h$. In 10,000 times less time, moves are $\\sqrt{10{,}000} = 100$ times smaller. Stretch by 100, and nothing has changed.",
      },
      caption: "Left, the path stays as wild as it was. Right, the smooth curve goes flat. The small frame is a quarter as wide and half as high: it holds the next picture.",
    },
    {
      from: 0,
      to: 2.4 / DECADES,
      params: { by: "full" },
      predict: {
        question: "Now stretch the height as much as the time. This is how one finds the slope of a curve. What will the two windows show?",
        options: ["Two straight lines", "A straight line for the curve, a wall for the path", "A straight line for the path, a wall for the curve"],
        answer: 1,
        reveal: "The curve has a slope at this moment, and the zoom shows it. The path has none.",
      },
      caption: "The curve turns into its **tangent**. The path gets steeper with every step of the zoom and never turns into a line.",
    },
    { from: 4 / DECADES, to: 1, caption: "Back to $\\sqrt c$, and on to a millionth of the time. New detail keeps coming. There is no scale at which a Brownian path becomes smooth." },
    { from: 0, to: 4 / DECADES, params: { jump: true }, caption: "This path hides a small **jump** at the centre. At first it is lost among the ordinary moves. Under the microscope they shrink, and the jump does not. It becomes a cliff." },
  ],
  time: { name: "Zoom in time", text: (t) => times(zoomAt(t)) },
  world: ({ jump, seed }) => {
    const levels = refine(seed);
    const zooms = range(0, 1, TRACE).map(zoomAt);
    const curve = zooms.map((c) => {
      const y = range(-0.5 / c, 0.5 / c, 100).map(smooth);
      return Math.max(...y) - Math.min(...y);
    });
    return { levels, zooms, heights: zooms.map((c) => heightOf(lookAt(levels, c, jump ? JUMP : 0))), curve };
  },
  panels: ({ levels, zooms, heights, curve }, { by, jump }) => {
    const x = { min: -0.5, max: 0.5, ticks: [], label: "One window" };
    const frame = (p: { p: Painter; x: (v: number) => number; y: (v: number) => number }) => {
      const high = by === "root" ? 0.5 : by === "full" ? 0.25 : 1;
      const [top, bottom] = [p.y(1.7 * high), p.y(-1.7 * high)];
      p.p.ctx.strokeStyle = p.p.ink.theory;
      p.p.ctx.lineWidth = 1.5;
      p.p.ctx.strokeRect(p.x(-0.125), top, p.x(0.125) - p.x(-0.125), bottom - top);
    };
    const y = (label: string) => ({ min: -1.7, max: 1.7, ticks: [0], format: () => "", label });
    return [
      chart({
        id: "path",
        label: "A Brownian path through the microscope",
        height: 320,
        span: 5,
        margin: { left: 12 },
        x,
        y: y("Brownian path"),
        draw: (p, t, ink) => {
          const c = zoomAt(t);
          const { x: xs, y: ys } = lookAt(levels, c, jump ? JUMP : 0);
          const k = stretchOf(by, c);
          p.line(xs, ys.map((v) => v * k), { color: ink.random, width: 1.75 });
          frame(p);
        },
      }),
      chart({
        id: "curve",
        label: "A smooth curve through the same microscope",
        height: 320,
        span: 3,
        margin: { left: 12 },
        x,
        y: y("Smooth curve"),
        draw: (p, t, ink) => {
          const c = zoomAt(t);
          const k = stretchOf(by, c);
          const u = range(-0.5, 0.5, 200);
          p.line(u, u.map((v) => smooth(v / c) * k), { color: ink.drift, width: 2.5 });
          frame(p);
        },
      }),
      chart({
        id: "height",
        label: "Height that fits into the window against the zoom, on logarithmic scales",
        height: 320,
        span: 4,
        x: { min: 1, max: 10 ** DECADES, log: true, ticks: [1, 1e3, 1e6], format: (v) => `× ${compact(v)}`, label: "Zoom in time" },
        y: { min: 4e-7, max: 10, log: true, ticks: [1, 1e-2, 1e-4, 1e-6], format: (v) => ({ 1: "1", 0.01: "0.01", 0.0001: "10⁻⁴" })[v] ?? "10⁻⁶", label: "True height in the window" },
        draw: (p, t, ink) => {
          const count = Math.max(2, Math.round(t * TRACE) + 1);
          p.line([1, 1e6], [RANGE, RANGE / 1e3], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(zooms, curve, { color: ink.drift, width: 2.5, count });
          p.line(zooms, heights, { color: ink.random, width: 2.5, count });
        },
        over: (p, t, ink) => {
          const c = zoomAt(t);
          p.dot(c, heights[Math.round(t * TRACE)], ink.random, 5);
          p.dot(c, curve[Math.round(t * TRACE)], ink.drift, 5);
        },
      }),
    ];
  },
  readouts: ({ heights, curve }, { by, jump }, t) => {
    const c = zoomAt(t);
    const k = stretchOf(by, c);
    const at = Math.round(t * TRACE);
    const size = (v: number) => (v >= 100 ? compact(v) : num(v, v < 0.095 ? 4 : 2));
    return [
      { label: "Height stretched by", value: times(k), ink: "theory" },
      { label: "Path: height in the picture", value: size(heights[at] * k), theory: by === "root" && !jump ? `${num(RANGE, 2)} on average` : undefined, ink: "random" },
      { label: "Curve: height in the picture", value: size(curve[at] * k), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Brownian path" },
    { mark: "line", ink: "drift", label: "Smooth curve" },
    { mark: "dash", ink: "theory", label: "Average height over a time h: 1.6 √h" },
    { mark: "line", ink: "theory", label: "Frame: the next picture, at 4 times the zoom" },
  ],
});

const DOGS = 300;
const READINGS = 240;
const TRAIN = 100;
const SCALE = 200;
const windowOf = (t: number) => 3600 ** (1 - t);
const span = (s: number) => (s >= 3599 ? "1 hour" : s >= 60 ? `${num(s / 60, s >= 600 ? 0 : 1)} min` : `${num(s, s >= 10 ? 0 : 1)} s`);

/** Speed, measured over shorter and shorter times. */
const speed = scene<{ all: boolean; seed: number }, { windows: Float64Array; speeds: Float64Array[]; typical: Float64Array }>({
  title: "The speed that never settles",
  description:
    "Two speedometers show the speed measured over the last hour, then over shorter and shorter times, down to one second. The train's needle stays at 100 kilometres per hour. The dog's needle starts near 2 and swings further and further up, without coming to rest. A chart on logarithmic scales shows the same: the train is a level line, and the dogs climb along a straight line. Each time the measuring time is divided by four, the typical speed doubles.",
  initial: { all: false, seed: 31 },
  seconds: 11,
  controls: [{ toggle: "all", label: "Show 40 dogs" }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A dog roams along a beach like a Brownian path. After an hour it is typically 2 km away. Measured over an hour, its speed is about 2 km/h. What speed do you measure over one second?",
        min: 0,
        max: 200,
        start: 2,
        truth: 120,
        format: (v) => `${int(v)} km/h`,
        why: "A second is a 3,600th of an hour, so the distance is $2/\\sqrt{3600}$ km, or 33 metres. That is 120 km/h. The shorter the time, the higher the speed.",
      },
      caption: "Both are measured over shorter and shorter times. The train settles at once. The dog's reading never does.",
    },
    { from: 0, to: 1, params: { all: true }, caption: "Forty dogs. The cloud climbs along a line: **a quarter of the time, twice the speed**. A path without a limit for its speed has no slope at that moment. It is not differentiable." },
    { from: 0.75, to: 1, params: { all: true }, caption: "No dog runs at 120 km/h. Below some seconds the model is wrong about dogs, as it is wrong about prices between two trades. Ask of every model at which scale it stops." },
  ],
  time: { name: "Measured over", text: (t) => span(windowOf(t)) },
  world: ({ seed }) => {
    // Positions at growing times, from one second to one hour, and then read backwards.
    const windows = range(0, 1, READINGS).map(windowOf);
    const speeds = Array.from({ length: DOGS }, (_, d) => {
      const rng = createRng(mixSeed(seed, d));
      const out = new Float64Array(READINGS + 1);
      let [at, before] = [0, 0];
      for (let i = READINGS; i >= 0; i--) {
        const h = windows[i] / 3600;
        at += 2 * Math.sqrt(h - before) * rng.normal();
        before = h;
        out[i] = Math.abs(at) / h;
      }
      return out;
    });
    return { windows, speeds, typical: windows.map((_, i) => Math.sqrt(mean(speeds.map((s) => s[i] ** 2)))) };
  },
  panels: ({ windows, speeds }, { all }) => [
    {
      id: "dials",
      label: "Speedometers of the train and of one dog",
      height: 330,
      span: 5,
      draw({ ctx, w, h, ink }: Painter, t: number) {
        const at = Math.round(t * READINGS);
        const r = Math.min(w / 4 - 6, h - 120);
        const dial = (cx: number, name: string, v: number, color: string) => {
          const cy = h / 2 + r * 0.4;
          const angle = (x: number) => Math.PI * (1 + Math.min(x, SCALE * 1.04) / SCALE);
          ctx.save();
          ctx.lineCap = "round";
          ctx.lineWidth = 8;
          ctx.strokeStyle = ink.line;
          ctx.beginPath();
          ctx.arc(cx, cy, r - 6, Math.PI, 2 * Math.PI);
          ctx.stroke();
          ctx.strokeStyle = color;
          ctx.beginPath();
          ctx.arc(cx, cy, r - 6, Math.PI, Math.min(angle(v), 2 * Math.PI));
          ctx.stroke();
          ctx.fillStyle = ink.ink3;
          ctx.font = `500 12px ${ink.font}`;
          ctx.textAlign = "center";
          for (const m of [0, 200]) ctx.fillText(String(m), cx + (r - 24) * Math.cos(angle(m)), cy + 17);
          ctx.strokeStyle = ink.ink;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + (r - 14) * Math.cos(angle(v)), cy + (r - 14) * Math.sin(angle(v)));
          ctx.stroke();
          ctx.fillStyle = ink.ink;
          ctx.beginPath();
          ctx.arc(cx, cy, 5, 0, 7);
          ctx.fill();
          ctx.font = `650 17px ${ink.font}`;
          ctx.fillText(`${num(v, v < 10 ? 1 : 0)} km/h`, cx, cy + 30);
          ctx.font = `600 13px ${ink.font}`;
          ctx.fillStyle = ink.ink2;
          ctx.fillText(name, cx, cy - r - 12);
          ctx.restore();
        };
        dial(w / 4, "Train", TRAIN, ink.drift);
        dial((3 * w) / 4, "Dog", speeds[0][at], ink.random);
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = `500 13px ${ink.font}`;
        ctx.fillStyle = ink.ink2;
        ctx.fillText(`measured over ${span(windowOf(t))}`, w / 2, h - 12);
        ctx.restore();
      },
    },
    chart({
      id: "ladder",
      label: "Measured speed against the time it is measured over, on logarithmic scales",
      height: 330,
      span: 7,
      scrub: true,
      margin: { left: 50 },
      x: { min: 3600, max: 1, log: true, ticks: [3600, 60, 1], format: (v) => (v === 3600 ? "1 hour" : v === 60 ? "1 minute" : "1 second"), label: "Measured over (shorter to the right)" },
      y: { min: 0.1, max: 1000, log: true, ticks: [0.1, 1, 10, 100, 1000], format: (v) => compact(v), label: "Measured speed, km/h" },
      draw: (p, t, ink) => {
        const count = Math.round(t * READINGS) + 1;
        if (all) for (let d = 1; d < 40; d++) p.line(windows, speeds[d], { color: ink.random, width: 1, alpha: 0.22, count });
        p.line([3600, 1], [2, 120], { color: ink.theory, width: 2.25, dash: [6, 4] });
        p.line([3600, windows[count - 1]], [TRAIN, TRAIN], { color: ink.drift, width: 2.75 });
        p.line(windows, speeds[0], { color: ink.random, width: 2.5, count });
      },
      over: (p, t, ink) => {
        const at = Math.round(t * READINGS);
        p.dot(windows[at], TRAIN, ink.drift, 5);
        p.dot(windows[at], Math.max(speeds[0][at], 0.1), ink.random, 5);
      },
    }),
  ],
  readouts: ({ speeds, typical }, _, t) => {
    const at = Math.round(t * READINGS);
    const kmh = (v: number) => `${num(v, v < 10 ? 1 : 0)} km/h`;
    return [
      { label: "Train", value: kmh(TRAIN), ink: "drift" },
      { label: "This dog", value: kmh(speeds[0][at]), ink: "random" },
      { label: "Typical speed of 300 dogs", value: kmh(typical[at]), theory: kmh(2 * Math.sqrt(3600 / windowOf(t))), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Train" },
    { mark: "line", ink: "random", label: "Dog" },
    { mark: "dash", ink: "theory", label: "Typical speed: 2/√h, h in hours" },
  ],
});

export const scenes = { "zoom-without-end": zoom, "speed-never-settles": speed };
