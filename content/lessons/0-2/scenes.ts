import { chart, phase, scene } from "@/lib/engine/scene";
import { Plot, type Painter } from "@/lib/engine/draw";
import { blackScholes, greeks } from "@/lib/quant/options";
import { num } from "@/lib/format";
import { BRAKE, stopping, stoppingSlope } from "./maths";

/** Metres covered by a car that started braking at v km/h, after `s` seconds. */
const covered = (v: number, s: number) => {
  const u = v / 3.6;
  const until = Math.min(s, u / BRAKE);
  return u * until - (BRAKE * until * until) / 2;
};

function drawCar(p: Painter, front: number, floor: number, length: number, color: string) {
  const { ctx, ink } = p;
  const h = Math.min(Math.max(length * 0.32, 11), 22);
  const wheel = h * 0.27;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(front - length, floor - wheel - h * 0.62, length, h * 0.62, h * 0.2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(front - length * 0.8, floor - wheel - h * 1.12, length * 0.52, h * 0.7, h * 0.24);
  ctx.fill();
  ctx.fillStyle = ink.ink;
  ctx.strokeStyle = ink.sheet;
  ctx.lineWidth = 1.5;
  for (const at of [0.22, 0.78]) {
    ctx.beginPath();
    ctx.arc(front - length * at, floor - wheel, wheel, 0, 7);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/** Two cars brake side by side. */
const brakingCars = scene<{ speed: number; extra: number }, { first: number; second: number; slope: number; seconds: number }>({
  title: "Two cars brake",
  description: "Two cars start braking at the same line, one a little faster than the other. Beside the road, a curve shows the stopping distance for every speed. A dot for each car climbs as the car uses up metres, until it reaches the curve. A straight line touches the curve at the first car's speed and predicts how many more metres the second car needs.",
  initial: { speed: 50, extra: 50 },
  seconds: 6,
  controls: [
    { slider: "speed", label: "Speed of the first car", min: 30, max: 150, step: 5, text: (v) => `${num(v, 0)} km/h` },
    { slider: "extra", label: "The second car is faster by", min: 1, max: 50, step: 1, text: (v) => `${num(v, 0)} km/h` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A car at 50 km/h brakes and stops after 14 metres. The same car, with the same brakes, does 100 km/h. After how many metres does it stop?",
        min: 14,
        max: 100,
        start: 28,
        truth: 55,
        format: (v) => `${num(v, 0)} m`,
        why: "Twice the speed takes twice as long to lose, and the car is twice as fast while it does. Two times two is four.",
      },
      caption: "Both cars lose speed at the same rate. The first dot stops at 14 metres. The second one climbs to **55**, four times as high.",
    },
    { from: 0, to: 1, params: { speed: 100, extra: 1 }, caption: "Now 100 against 101. One extra km/h costs **1.1 metres**. The blue line touches the curve at 100 and has that slope. It hits the second dot almost exactly." },
    { from: 0, to: 1, params: { speed: 50, extra: 1 }, caption: "The same extra km/h at 50. It costs **0.55 metres**, half as much. The slope depends on where you stand." },
    { from: 0, to: 1, params: { speed: 100, extra: 50 }, caption: "A large step. The line says 55 extra metres and the car needs 69. A slope is a promise about **small** moves only." },
  ],
  time: { name: "Time since the brakes went on", text: (t, w) => `${num(t * w.seconds, 1)} s` },
  world: ({ speed, extra }) => ({ first: stopping(speed), second: stopping(speed + extra), slope: stoppingSlope(speed), seconds: ((speed + extra) / 3.6 / BRAKE) * 1.12 }),
  panels: ({ first, second, slope, seconds }, { speed, extra }) => {
    const far = second * 1.12;
    const predicted = first + slope * extra;
    const [lo, hi] = [Math.max(0, speed - 2.6 * extra), speed + 1.7 * extra];
    const small = extra < 8;
    return [
      {
        id: "road",
        label: "Two cars braking on a road, from the same line",
        height: 310,
        span: 6,
        draw: (p, t) => {
          const { ctx, ink } = p;
          const road = new Plot(p, { min: -far * 0.17, max: far * 1.02, label: "Metres after the brakes go on", ticks: [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(second * f)) }, { min: 0, max: 1, label: "The road" }, { left: 8, right: 8 });
          const { left, right, top, bottom } = road.box;
          const edge = [top + (bottom - top) * 0.12, top + (bottom - top) * 0.94];
          const middle = (edge[0] + edge[1]) / 2;
          ctx.save();
          ctx.fillStyle = ink.ink3;
          ctx.globalAlpha = 0.13;
          ctx.fillRect(left, edge[0], right - left, edge[1] - edge[0]);
          ctx.globalAlpha = 0.6;
          ctx.strokeStyle = ink.ink3;
          ctx.lineWidth = 2;
          ctx.setLineDash([14, 12]);
          ctx.beginPath();
          ctx.moveTo(left, middle);
          ctx.lineTo(right, middle);
          ctx.stroke();
          ctx.restore();
          road.axes({ yTicks: false });
          road.rule("x", 0, { color: ink.ink2, width: 1.5, dash: [3, 4] });
          const length = Math.min(Math.max(road.x(4.4) - road.x(0), 30), 62);
          [speed, speed + extra].forEach((v, i) => {
            const at = covered(v, t * seconds);
            const now = Math.max(0, v - 3.6 * BRAKE * t * seconds);
            const color = i ? ink.theory : ink.ink2;
            const floor = (i ? edge[1] : middle) - 14;
            ctx.save();
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.35;
            ctx.fillRect(road.x(0), floor - 2, road.x(at) - road.x(0), 4);
            ctx.restore();
            drawCar(p, road.x(at), floor, length, color);
            road.text(now > 0 ? `${num(now, 0)} km/h` : `${num(at, 1)} m`, Math.min(road.x(at) - length / 2, right - 26), floor - 40, { align: "center", color: now > 0 ? ink.ink2 : ink.ink });
          });
        },
      },
      chart({
        id: "curve",
        label: "Stopping distance for every speed, with the tangent line at the first car's speed",
        height: 310,
        span: 6,
        x: { min: lo, max: hi, label: "Speed at the start, km/h", ticks: small ? [speed - 2 * extra, speed - extra, speed, speed + extra] : undefined },
        y: { min: small ? stopping(lo) * 0.985 : 0, max: stopping(hi) * 1.02, label: "Metres used", format: (v) => num(v, small ? 1 : 0) },
        draw: (p, t, ink) => {
          p.curve(stopping, { color: ink.theory, width: 2.5 });
          const shown = phase(t, 0.45, 0.8);
          if (shown > 0) p.curve((v) => first + slope * (v - speed), { color: ink.drift, width: 2, dash: [7, 5], alpha: shown });
          [speed, speed + extra].forEach((v, i) => p.line([v, v], [p.ys.min, Math.max(covered(v, t * seconds), p.ys.min)], { color: i ? ink.theory : ink.ink2, width: 1.5, alpha: 0.6 }));
        },
        over: (p, t, ink) => {
          [speed, speed + extra].forEach((v, i) => {
            const at = covered(v, t * seconds);
            if (at >= p.ys.min) p.dot(v, at, i ? ink.theory : ink.ink2);
          });
          if (t > 0.8 && predicted < p.ys.max) p.dot(speed + extra, predicted, ink.drift, 3.5);
        },
      }),
    ];
  },
  readouts: ({ first, second, slope, seconds }, { speed, extra }, t) => [
    { label: "First car has used", value: `${num(covered(speed, t * seconds), 1)} m`, theory: `${num(first, 1)} m` },
    { label: "Second car has used", value: `${num(covered(speed + extra, t * seconds), 1)} m`, theory: `${num(second, 1)} m`, ink: "theory" },
    { label: "Extra metres, by the slope", value: `${num(slope * extra, 2)} m`, theory: `${num(second - first, 2)} m`, ink: "drift" },
  ],
  legend: [
    { mark: "line", ink: "ink", label: "First car" },
    { mark: "line", ink: "theory", label: "Second car, and the exact curve" },
    { mark: "dash", ink: "drift", label: "Straight line with the slope at the first speed" },
  ],
});

/** A curve that is rough at every scale: halve the height and quarter the width, for ever (here 11 layers). */
const rough = (x: number) => {
  let sum = 0;
  for (let n = 0; n < 11; n++) sum += 0.5 ** n * Math.cos(4 ** n * Math.PI * (x / 100 - 0.27));
  return 82 + 28 * sum;
};

const SHAPES: Record<string, { f: (x: number) => number; top: number; unit: string }> = {
  smooth: { f: stopping, top: 230, unit: "Metres to stop" },
  corner: { f: (x) => Math.max(x - 100, 0), top: 105, unit: "What the option pays" },
  rough: { f: rough, top: 150, unit: "Height" },
};

/** One point, seen closer and closer. */
const zoomUntilStraight = scene<{ shape: string }, { f: (x: number) => number; top: number; unit: string }>({
  title: "Zoom in until it is straight",
  description: "On the left, a whole curve with a small window around the point at 100. On the right, what is inside the window, enlarged until it is a thousand times narrower. The smooth curve becomes a straight line and the slopes on both sides of the point agree. A line with a corner keeps its corner. A rough curve stays rough.",
  initial: { shape: "smooth" },
  seconds: 8,
  controls: [
    {
      choice: "shape",
      label: "Curve",
      options: [
        { value: "smooth", label: "Smooth: metres to stop" },
        { value: "corner", label: "A corner: what a call pays at expiry" },
        { value: "rough", label: "Rough at every scale" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "From 100 to 200 km/h the stopping distance grows by 165 metres, which is 1.65 for each km/h. How many metres does the very next km/h cost, right at 100?",
        min: 0.5,
        max: 2.5,
        step: 0.05,
        start: 1.65,
        truth: 1.1,
        format: (v) => `${num(v, 2)} m`,
        why: "1.65 is an average over a long climb that gets steeper. Zoom in, and the slope at 100 itself is 1.10.",
      },
      caption: "Watch the two slopes under the chart. Wide open they are 0.55 and 1.65. As the window closes, both go to **1.10**, and the curve in it turns into a line.",
    },
    {
      from: 0,
      to: 1,
      params: { shape: "corner" },
      predict: { question: "This is what a call option with strike 100 pays on its last day. What happens to the corner when you zoom in 1,000 times?", options: ["It becomes round", "It stays as sharp as it was", "It becomes a straight line"], answer: 1, reveal: "The picture is the same at every zoom." },
      caption: "The slope is 0 on the left and 1 on the right, however close you look. The two never agree, so **there is no derivative at 100**. Everywhere else there is one.",
    },
    {
      from: 0,
      to: 1,
      params: { shape: "rough" },
      predict: { question: "And a curve that is rough at every scale?", options: ["It becomes a line, only later", "New roughness keeps appearing"], answer: 1, reveal: "Every zoom brings up detail that was too small to see before." },
      caption: "The slopes on both sides jump about and grow. This curve is connected and still has no slope **anywhere**. Prices in continuous time are modelled by paths like this one, which is why lesson 7.1 has to start calculus again.",
    },
  ],
  time: { name: "Zoom", text: (t) => `${num(1000 ** t, 0)}×` },
  world: ({ shape }) => SHAPES[shape],
  panels: ({ f, top, unit }, { shape }) => {
    const half = (t: number) => 100 / 1000 ** t;
    const slopes = (t: number) => {
      const w = half(t);
      return { left: (f(100) - f(100 - w)) / w, right: (f(100 + w) - f(100)) / w };
    };
    return [
      chart({
        id: "whole",
        label: "The whole curve, with the window around 100",
        height: 320,
        span: 5,
        x: { min: 0, max: 200, label: shape === "smooth" ? "Speed, km/h" : shape === "corner" ? "Stock price on the last day" : "Position" },
        y: { min: shape === "corner" ? -8 : 0, max: top, label: unit },
        draw: (p, t, ink) => {
          p.curve(f, { color: ink.theory, width: 2, points: 500 });
          const w = half(t);
          const [a, b] = [p.x(100 - w), p.x(100 + w)];
          const size = Math.max(b - a, 12);
          const { ctx } = p.p;
          ctx.save();
          ctx.strokeStyle = ink.random;
          ctx.lineWidth = 2;
          const tall = Math.max(Math.min(size, p.box.bottom - p.box.top - 2), 12);
          const y = Math.min(Math.max(p.y(f(100)) - tall / 2, p.box.top + 1), p.box.bottom - tall - 1);
          ctx.strokeRect(p.x(100) - size / 2 + 1, y, size - 2, tall);
          ctx.restore();
        },
      }),
      {
        id: "lens",
        label: "The inside of the window, enlarged",
        height: 320,
        span: 7,
        draw: (p, t) => {
          const w = half(t);
          const ink = p.ink;
          const at = f(100);
          const n = 420;
          const xs = Float64Array.from({ length: n + 1 }, (_, i) => 100 + w * ((2 * i) / n - 1));
          const ys = xs.map(f);
          let reach = 0;
          for (const y of ys) reach = Math.max(reach, Math.abs(y - at));
          reach *= 1.12;
          const digits = w > 20 ? 0 : w > 2 ? 1 : 2;
          const plot = new Plot(p, { min: 100 - w, max: 100 + w, label: "The same point, enlarged", ticks: [100 - w, 100, 100 + w], format: (v) => num(v, digits) }, { min: at - reach, max: at + reach, label: "Through the window", format: (v) => num(v, reach > 20 ? 0 : reach > 1.5 ? 1 : 2), ticks: [at - reach * 0.8, at, at + reach * 0.8] }, { left: 52 });
          plot.axes();
          const { left, right } = slopes(t);
          plot.clip(() => {
            const middle = shape === "smooth" ? stoppingSlope(100) : (left + right) / 2;
            if (shape !== "rough") plot.line([100 - w, 100 + w], [at - middle * w, at + middle * w], { color: ink.drift, width: 2, dash: [7, 5] });
            plot.line(xs, ys, { color: ink.theory, width: 2.5 });
          });
          plot.dot(100, at, ink.random);
        },
      },
    ];
  },
  readouts: ({ f }, { shape }, t) => {
    const w = 100 / 1000 ** t;
    const digits = shape === "rough" ? 1 : 3;
    return [
      { label: "Slope from the left edge to 100", value: num((f(100) - f(100 - w)) / w, digits), theory: shape === "smooth" ? num(stoppingSlope(100), 3) : undefined, ink: "theory" },
      { label: "Slope from 100 to the right edge", value: num((f(100 + w) - f(100)) / w, digits), theory: shape === "smooth" ? num(stoppingSlope(100), 3) : undefined, ink: "theory" },
      { label: "Width of the window", value: num(2 * w, w > 5 ? 0 : 1), ink: "random" },
    ];
  },
  legend: ({ shape }) => [
    { mark: "line", ink: "theory", label: "The curve" },
    { mark: "line", ink: "random", label: "The window" },
    ...(shape === "rough" ? [] : [{ mark: "dash" as const, ink: "drift" as const, label: shape === "smooth" ? "Line with slope 1.10" : "The best a single line can do" }]),
  ],
});

const LOW = 60;
const HIGH = 140;

/** A tangent rolls along the price of a call and its slope is written down. */
const slopeTraced = scene<{ years: number; sigma: number }, { value: (S: number) => number; delta: (S: number) => number }>({
  title: "The slope has a curve of its own",
  description: "On the left, the price of a call option for every stock price, with a straight line rolling along it. On the right, the slope of that line is drawn for each stock price. It climbs from 0 to 1. With little time left, the price curve is almost a corner and the slope climbs in one steep step.",
  initial: { years: 1, sigma: 0.2 },
  seconds: 7,
  controls: [
    { slider: "years", label: "Time to expiry", min: 0.02, max: 2, step: 0.02, text: (v) => `${num(v, 2)} years` },
    { slider: "sigma", label: "Volatility", min: 0.1, max: 0.6, step: 0.01, text: (v) => `${num(100 * v, 0)}%` },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "An option gives you the right to buy a stock at 100 in a year. The stock is at 100 and the option costs 10.45. The stock rises by 1. By about how much does the option rise?",
        min: 0,
        max: 1.5,
        step: 0.01,
        start: 1,
        truth: 0.64,
        format: (v) => num(v, 2),
        why: "The stock may still end below 100, and then the option pays nothing. So the option takes over only a part of the move.",
      },
      caption: "The line rolls up to a stock price of 100. For a run of 10 it rises by 6.4. Its slope, **0.64**, is the height of the dot on the right.",
    },
    { from: 0.5, to: 1, caption: "Higher up, the option is almost sure to be used, and it moves nearly one for one with the stock. Its slope goes to 1. The slope is never fixed: it is a curve too." },
    { from: 0, to: 1, params: { years: 0.02 }, caption: "One week left. The price curve is close to a corner, and the slope jumps from 0.04 at 95 to 0.96 at 105. A trader who follows this slope has to trade hard near 100." },
  ],
  time: { name: "Stock price", text: (t) => num(LOW + t * (HIGH - LOW), 1) },
  world: ({ years, sigma }) => ({
    value: (S) => blackScholes({ S, K: 100, T: years, r: 0.05, sigma }),
    delta: (S) => greeks({ S, K: 100, T: years, r: 0.05, sigma }).delta,
  }),
  panels: ({ value, delta }) => {
    const at = (t: number) => LOW + t * (HIGH - LOW);
    const x = { min: LOW, max: HIGH, label: "Stock price" };
    return [
      chart({
        id: "price",
        label: "Price of the call for every stock price, with a tangent line",
        height: 320,
        span: 6,
        scrub: true,
        x,
        y: { min: -4, max: 50, label: "Option price" },
        draw: (p, t, ink) => {
          const S = at(t);
          const [v, d] = [value(S), delta(S)];
          p.curve(value, { color: ink.theory, width: 2.5 });
          p.curve((s) => v + d * (s - S), { color: ink.drift, width: 2, from: Math.max(S - 24, LOW), to: Math.min(S + 24, HIGH) });
          const step = S + 10 <= HIGH ? 10 : -10;
          p.line([S, S + step, S + step], [v, v, v + d * step], { color: ink.random, width: 2 });
        },
        over: (p, t, ink) => {
          const S = at(t);
          p.dot(S, value(S), ink.drift);
          const step = S + 10 <= HIGH ? 10 : -10;
          p.note(num(Math.abs(delta(S) * step), 1), S + step, value(S) + (delta(S) * step) / 2, { dx: step > 0 ? 7 : -7, dy: 4, align: step > 0 ? "left" : "right", color: ink.random });
        },
      }),
      chart({
        id: "slope",
        label: "Slope of the option price for every stock price",
        height: 320,
        span: 6,
        scrub: true,
        x,
        y: { min: 0, max: 1.08, label: "Slope of the option price", format: (v) => num(v, v % 1 ? 1 : 0) },
        draw: (p, t, ink) => {
          const S = at(t);
          p.curve(delta, { color: ink.theory, dash: [6, 4], width: 1.75, alpha: 0.7 });
          p.curve(delta, { color: ink.drift, width: 3, from: LOW, to: S });
          p.line([S, S], [0, delta(S)], { color: ink.drift, width: 1.5, alpha: 0.5 });
        },
        over: (p, t, ink) => p.dot(at(t), delta(at(t)), ink.drift),
      }),
    ];
  },
  readouts: ({ value, delta }, _, t) => {
    const S = LOW + t * (HIGH - LOW);
    return [
      { label: "Option price", value: num(value(S), 2), ink: "theory" },
      { label: "Rise for one more in the stock", value: num(value(S + 1) - value(S), 3), ink: "random" },
      { label: "Slope right here", value: num((value(S + 0.01) - value(S - 0.01)) / 0.02, 3), theory: num(delta(S), 3), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Option price" },
    { mark: "line", ink: "drift", label: "Tangent line, and its slope" },
    { mark: "line", ink: "random", label: "Rise for a run of 10" },
  ],
});

export const scenes = { "braking-cars": brakingCars, "zoom-until-straight": zoomUntilStraight, "slope-traced": slopeTraced };
