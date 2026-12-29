import type { Ink, Plot } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { bachelier } from "@/lib/quant/options";
import { bar, D, exact, MINUTES, width, type Shape } from "./maths";

const ROOM = 20;
const START = 90;

/** A small arrow straight up or down from a point of the curve. */
function push(p: Plot, x: number, y: number, pixels: number, color: string) {
  if (Math.abs(pixels) < 3) return;
  const { ctx } = p.p;
  const [px, py] = [p.x(x), p.y(y)];
  const end = py - pixels;
  const side = Math.sign(pixels);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px, end + side * 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px, end);
  ctx.lineTo(px - 4, end + side * 6);
  ctx.lineTo(px + 4, end + side * 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Coffee follows its rule: the wider the gap to the room, the faster it cools. */
const coffee = scene<{ k: number; stride: string; minutes: number }, { h: number; times: number[]; temps: number[]; low: number; high: number }>({
  title: "A rule for the next moment",
  description: "Short strokes on the left show how fast a cup of coffee would cool at every temperature. A curve starts at 90 degrees and follows the strokes, steeply at first and then more and more gently towards the temperature of the room. On the right, the same cup slides down a straight line that gives the speed of cooling for each gap to the room.",
  initial: { k: 0.05, stride: "none", minutes: 60 },
  seconds: 7,
  controls: [
    {
      choice: "stride",
      label: "Follow the rule in steps of",
      options: [
        { value: "none", label: "No steps, the exact curve" },
        { value: "2", label: "2 minutes" },
        { value: "10", label: "10 minutes" },
        { value: "45", label: "45 minutes" },
      ],
    },
    { slider: "k", label: "Cooling per minute, as a share of the gap", min: 0.02, max: 0.1, step: 0.01, text: (v) => num(v, 2) },
    { slider: "minutes", label: "Minutes shown", min: 20, max: 225, step: 5, text: int },
  ],
  steps: [
    {
      from: 0,
      to: 1 / 3,
      guess: {
        question: "Coffee at 90° stands in a room of 20°. After 10 minutes it has cooled to 62.5°. How warm is it after 10 minutes more?",
        min: 20,
        max: 62,
        step: 0.1,
        start: 34,
        truth: 45.8,
        format: (v) => `${num(v, v % 1 ? 1 : 0)}°`,
        why: "It does not lose another 27.5 degrees. The gap to the room shrank from 70 to 42.5, a factor of 0.607, and it shrinks by the same factor again: 42.5 × 0.607 = 25.8.",
      },
      caption: "Every stroke shows the speed of cooling at that temperature. The curve has no freedom: it starts at 90° and must follow the strokes.",
    },
    { from: 1 / 3, to: 1, caption: "On the right you see the rule itself: speed against the gap to the room, a straight line. The cup slides down it towards zero. It gets slower and slower, and never quite arrives." },
    { from: 0, to: 1, params: { stride: "10" }, caption: "Suppose you only know the rule. Take the speed right now, keep it for 10 minutes, then look again. The first step lands at 55° and not at 62.5°, because the speed should have fallen on the way." },
    {
      from: 0,
      to: 1,
      params: { stride: "45", minutes: 225 },
      predict: { question: "Now you look again only every 45 minutes. What happens?", options: ["The curve is rough but ends near 20°", "It settles at a wrong temperature", "It swings, wider each time"], answer: 2, reveal: "Each step multiplies the gap by 1 − 0.05 × 45 = −1.25. The sign flips, and the size grows." },
      caption: "The coffee is said to fall to $-67.5°$, then to jump to $129°$. The rule is right and the arithmetic is right. The **step** is too long. You will meet this again in every numerical method.",
    },
  ],
  time: { name: "Minutes", text: (t, _, { minutes }) => `${num(t * minutes, 0)} min` },
  world: ({ k, stride, minutes }) => {
    const h = stride === "none" ? 0 : Number(stride);
    const times = [0];
    const temps = [START];
    while (h && times[times.length - 1] < minutes) {
      const T = temps[temps.length - 1];
      times.push(times[times.length - 1] + h);
      temps.push(T - k * (T - ROOM) * h);
    }
    const wild = Math.max(...temps) > START + 1 || Math.min(...temps) < 0;
    const reach = Math.max(...temps.map((v) => Math.abs(v - ROOM))) * 1.1;
    return { h, times, temps, low: wild ? ROOM - reach : 0, high: wild ? ROOM + reach : 100 };
  },
  panels: ({ h, times, temps, low, high }, { k, minutes }) => {
    const truth = (m: number) => ROOM + (START - ROOM) * Math.exp(-k * m);
    const wild = low < 0;
    /** The path in steps, cut off at minute m. */
    const upTo = (m: number) => {
      const n = Math.min(Math.floor(m / h + 1e-9), times.length - 2);
      const last = temps[n] + ((temps[n + 1] - temps[n]) * (m - times[n])) / h;
      return { xs: [...times.slice(0, n + 1), m], ys: [...temps.slice(0, n + 1), last] };
    };
    const temperature = (m: number) => (h ? upTo(m).ys.at(-1)! : truth(m));
    return [
      chart({
        id: "cup",
        label: "Temperature of the coffee over time",
        height: 320,
        span: 7,
        scrub: true,
        x: { min: 0, max: minutes, label: "Minutes" },
        y: { min: low, max: high, label: "Temperature, °C", format: (v) => num(v, 0) },
        still: (p, ink) => {
          for (let i = 0; i < 15; i++)
            for (let j = 0; j < 9; j++) {
              const x = ((i + 0.5) / 15) * minutes;
              const y = low + ((j + 0.5) / 9) * (high - low);
              const slope = -k * (y - ROOM);
              const [dx, dy] = [p.x(1) - p.x(0), p.y(slope) - p.y(0)];
              const f = 8 / Math.hypot(dx, dy);
              p.line([x - f, x + f], [y - f * slope, y + f * slope], { color: ink.ink3, width: 1.5, alpha: 0.55 });
            }
        },
        draw: (p, t, ink) => {
          const m = t * minutes;
          p.rule("y", ROOM, { color: ink.ink2 });
          p.curve(truth, { color: ink.theory, width: h ? 2 : 3, dash: h ? [6, 4] : [], to: h ? minutes : m });
          if (h && m > 0) {
            const { xs, ys } = upTo(m);
            p.line(xs, ys, { color: ink.drift, width: 2.5 });
          }
        },
        over: (p, t, ink) => {
          const m = t * minutes;
          if (h) for (let i = 0; i < times.length && times[i] <= m + 1e-9 && h > 5; i++) if (times[i] <= minutes) p.dot(times[i], temps[i], ink.drift, 3.5);
          p.dot(m, temperature(m), h ? ink.drift : ink.theory, 5.5);
          p.note("room", 0, ROOM, { dx: 6, dy: 16, color: ink.ink2 });
        },
      }),
      chart({
        id: "rule",
        label: "Speed of cooling against the gap to the room",
        height: 320,
        span: 5,
        x: { min: wild ? low - ROOM : 0, max: high - ROOM, label: "Degrees above the room", ticks: wild ? undefined : [0, 20, 40, 60, 80] },
        y: { min: wild ? k * (low - ROOM) * 1.1 : 0, max: k * (high - ROOM) * 1.1, label: "Cooling, degrees a minute" },
        draw: (p, _, ink) => {
          if (wild) p.rule("x", 0, { color: ink.ink3, dash: [] });
          p.curve((g) => k * g, { color: ink.theory, width: 2.5, points: 2 });
        },
        over: (p, t, ink) => {
          const m = t * minutes;
          if (h > 5) for (let i = 0; i < times.length && times[i] <= m + 1e-9; i++) p.dot(temps[i] - ROOM, k * (temps[i] - ROOM), ink.drift, 3.5);
          const gap = temperature(m) - ROOM;
          p.dot(gap, k * gap, h ? ink.drift : ink.theory, 6);
        },
      }),
    ];
  },
  readouts: ({ h, times, temps }, { k, minutes }, t) => {
    const m = t * minutes;
    const truth = ROOM + (START - ROOM) * Math.exp(-k * m);
    let now = truth;
    if (h) {
      const n = Math.min(Math.floor(m / h + 1e-9), times.length - 2);
      now = temps[n] + ((temps[n + 1] - temps[n]) * (m - times[n])) / h;
    }
    return [
      { label: "Temperature", value: `${num(now, 1)}°`, theory: `${num(truth, 1)}°`, ink: h ? "drift" : "theory" },
      { label: "Above the room", value: `${num(now - ROOM, 1)}°`, theory: `${num(truth - ROOM, 1)}°`, ink: h ? "drift" : "theory" },
      { label: "Cooling per minute", value: `${num(k * (now - ROOM), 2)}°`, ink: "drift" },
    ];
  },
  legend: ({ stride }) => [
    { mark: stride === "none" ? "line" : "dash", ink: "theory", label: "Exact temperature" },
    ...(stride === "none" ? [] : [{ mark: "line" as const, ink: "drift" as const, label: "Following the rule in steps" }]),
    { mark: "line", ink: "ink", label: "Speed the rule gives there" },
  ],
});

const drawBar = (p: Plot, x: Float64Array, u: Float64Array, shape: Shape, minutes: number, wild: boolean, ink: Ink) => {
  if (minutes > 0.02) p.curve((v) => exact(shape, v, minutes), { color: ink.theory, width: 2, dash: [6, 4], points: 300 });
  p.line(x, u, { color: ink.drift, width: 2.5 });
  if (wild || minutes < 0.05) return;
  for (let v = -6; v <= 6; v += 1.5) {
    const i = Math.round((v - x[0]) / (x[1] - x[0]));
    const bend = (u[i - 1] - 2 * u[i] + u[i + 1]) / (x[1] - x[0]) ** 2;
    // The square root keeps slow points visible beside fast ones.
    const speed = (D * bend) / Math.max(...u);
    push(p, x[i], u[i], Math.sign(speed) * Math.min(46, 46 * Math.sqrt(Math.abs(speed))), ink.ink2);
  }
};

/** Heat in a metal bar. Every point moves towards its neighbours. */
const heat = scene<{ shape: string; lambda: number }, ReturnType<typeof bar>>({
  title: "Every point follows its neighbours",
  description: "Heat starts in one point of a metal bar. The curve of temperature along the bar sinks where it bulges and rises where it is hollow, and turns into a bell that gets lower and wider. A chart beside it shows the width of the bell, which grows quickly at first and then ever more slowly, like a square root.",
  initial: { shape: "point", lambda: 0.4 },
  seconds: 9,
  controls: [
    {
      choice: "shape",
      label: "The heat starts in",
      options: [
        { value: "point", label: "One point" },
        { value: "block", label: "A block 4 cm wide" },
      ],
    },
    { slider: "lambda", label: "Step size on the grid, λ", min: 0.1, max: 0.54, step: 0.02, text: (v) => num(v, 2) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Heat starts in one point of a metal bar. After 1 minute the warm patch is 1 cm wide. After how many minutes is it 3 cm wide?",
        min: 1,
        max: 20,
        step: 0.5,
        start: 3,
        truth: 9,
        format: (v) => `${num(v, v % 1 ? 1 : 0)} min`,
        why: "The width grows with the square root of time. Three times the width takes 3² = 9 times as long.",
      },
      caption: "The small arrows show where each point goes next. The top sinks, because both its neighbours are cooler. The hollow flanks rise. On the right, the width races ahead and then slows down.",
    },
    { from: 0.004, to: 0.35, params: { shape: "block" }, caption: "Now a block of heat. In the flat middle nothing happens at first, and far outside nothing happens either. Only the **corners** move. The rule looks at the bend of the curve, not at its height." },
    {
      from: 0,
      to: 0.2,
      params: { lambda: 0.52 },
      predict: { question: "The number λ sets how far each point follows its neighbours in one step. So far it was 0.40. What happens at 0.52?", options: ["The bell forms a little faster", "The bell comes out slightly wrong", "The curve breaks into a saw"], answer: 2, reveal: "Above one half, a point overshoots its neighbours. They overshoot back, and every step makes it worse." },
      caption: "Neighbours now jump past each other, up and down, further each time. The exact bell is still there as a dashed line. Nothing is wrong with the equation. The steps in time are too long for a grid this fine.",
    },
  ],
  time: { name: "Minutes", text: (t) => `${num(t * MINUTES, 1)} min` },
  world: ({ shape, lambda }) => bar(shape as Shape, lambda),
  panels: ({ x, frames }, { shape, lambda }) => {
    const wild = lambda > 0.5;
    const at = (t: number) => frames[Math.round(t * (frames.length - 1))];
    const first = shape === "point" ? 0 : width(x, frames[0]);
    return [
      chart({
        id: "bar",
        label: "Temperature along the bar",
        height: 330,
        span: 7,
        x: { min: -8, max: 8, ticks: [-8, -4, 0, 4, 8], label: "Position on the bar, cm" },
        y: wild ? { min: -2.6, max: 2.6, label: "Temperature", format: (v) => num(v, 0) } : { min: 0, max: shape === "point" ? 0.8 : 0.65, label: "Temperature", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          p.line(x, frames[0], { color: ink.ink3, width: 1.25, alpha: 0.7 });
          drawBar(p, x, at(t), shape as Shape, t * MINUTES, wild, ink);
        },
      }),
      chart({
        id: "width",
        label: "Width of the warm patch over time",
        height: 330,
        span: 5,
        scrub: true,
        x: { min: 0, max: MINUTES, ticks: [0, 1, 4, 9], label: "Minutes" },
        y: { min: 0, max: 3.6, ticks: [0, 1, 2, 3], label: "Width, cm" },
        draw: (p, t, ink) => {
          p.curve((m) => Math.sqrt(2 * D * m + first * first), { color: ink.theory, width: 2, dash: [6, 4] });
          const n = Math.round(t * (frames.length - 1));
          const xs = Array.from({ length: n + 1 }, (_, i) => (i * MINUTES) / (frames.length - 1));
          p.line(xs, xs.map((_, i) => width(x, frames[i])), { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => p.dot(t * MINUTES, width(x, at(t)), ink.drift),
      }),
    ];
  },
  readouts: ({ x, frames, dt }, { shape }, t) => {
    const u = frames[Math.round(t * (frames.length - 1))];
    const m = Math.round(t * (frames.length - 1)) * dt;
    const first = shape === "point" ? 0 : width(x, frames[0]);
    return [
      { label: "Width", value: `${num(width(x, u), 2)} cm`, theory: `${num(Math.sqrt(2 * D * m + first * first), 2)} cm`, ink: "drift" },
      { label: "Warmest point", value: num(Math.max(...u), 2), theory: m > 0 ? num(exact(shape as Shape, 0, m), 2) : undefined, ink: "drift" },
      { label: "Heat in the bar", value: num(u.reduce((s, v) => s + v, 0) * (x[1] - x[0]), 2), theory: num(shape === "point" ? 1 : 2, 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Moved step by step" },
    { mark: "dash", ink: "theory", label: "Exact" },
    { mark: "line", ink: "ink", label: "Start, and where each point goes next" },
  ],
});

const STRIKE = 100;
const payoff = (s: number) => Math.max(s - STRIKE, 0);
const worth = (s: number, years: number, move: number) => (years < 1e-9 ? payoff(s) : bachelier(s, STRIKE, years, move, 1, "call"));

/** The payoff of an option is the hot bar. Time to expiry is the time it has had to spread. */
const kink = scene<{ price: number; move: number; beside: string }, { top: number }>({
  title: "The kink melts first",
  description: "The payoff of an option is a line that is flat and then rises, with a sharp corner at 100. With more time to run, the corner rounds off and the whole curve lifts there. Beside it, a bell shows the possible prices at the end. The average of the payoff over this bell is the height of the curve at today's price.",
  initial: { price: 100, move: 20, beside: "bell" },
  seconds: 8,
  controls: [
    {
      choice: "beside",
      label: "Beside it",
      options: [
        { value: "bell", label: "The possible prices at the end" },
        { value: "time", label: "The value as time passes" },
      ],
    },
    { slider: "price", label: "Price today", min: 70, max: 130, step: 1, text: int },
    { slider: "move", label: "Typical move in a year", min: 5, max: 30, step: 1, text: int },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A contract pays whatever a price is above 100 in one year. The price is 100 today and typically moves by 20 in a year, up or down. What does the contract pay on average?",
        min: 0,
        max: 20,
        step: 0.1,
        start: 0,
        truth: 8,
        format: (v) => num(v, 1),
        why: "Half of the time it pays nothing. The other half it pays 16 on average. Together that is 8. The losses you do not share in make it worth something.",
      },
      caption: "On the left is the curve of average payouts for every price today. With no time left it is the payoff, with a sharp corner. Give it time, and the corner melts and lifts, exactly as heat would spread.",
    },
    {
      from: 1,
      to: 0.25,
      params: { beside: "time" },
      predict: { question: "Now run time backwards. The price stays at 100. With a quarter of the year left, what does the contract pay on average?", options: ["2", "4", "6"], answer: 1, reveal: "The width of the bell goes with the square root of time. A quarter of the time leaves half of the width, and half of the value." },
      caption: "The chart on the right is the square root of time. Three quarters of the time are gone and only half of the value. The rest will go faster and faster. This is why an option at the money loses most in its last days.",
    },
    { from: 0, to: 1, params: { price: 75 }, caption: "Today's price is 75, far from the corner. For a long time nothing happens, since the payoff is straight here and a straight line has no bend. Then the melted corner arrives, and the value begins to rise." },
  ],
  time: { name: "Time left", text: (t) => `${num(t, 2)} years` },
  world: ({ price, move }) => ({ top: Math.max(worth(price, 1, move) * 1.25, 2) }),
  panels: ({ top }, { price, move, beside }) => [
    chart({
      id: "values",
      label: "Average payout for every price today",
      height: 330,
      span: 7,
      x: { min: 60, max: 140, ticks: [60, 80, 100, 120, 140], label: "Price today" },
      y: { min: 0, max: 42, label: "Average payout" },
      draw: (p, t, ink) => {
        const xs = range(60, 140, 160);
        p.band(xs, xs.map(payoff), xs.map((s) => worth(s, t, move)), ink.drift, 0.25);
        p.curve(payoff, { color: ink.ink2, width: 1.5, dash: [6, 4], points: 160 });
        p.curve((s) => worth(s, t, move), { color: ink.drift, width: 2.75, points: 160 });
        p.rule("x", price, { color: ink.ink3, dash: [3, 4] });
      },
      over: (p, t, ink) => p.dot(price, worth(price, t, move), ink.random, 6),
    }),
    beside === "bell"
      ? chart({
          id: "weights",
          label: "Possible prices at the end, and what the contract pays there",
          height: 330,
          span: 5,
          x: { min: 40, max: 160, ticks: [40, 70, 100, 130, 160], label: "Price at the end" },
          y: { min: 0, max: 1.15, ticks: [], label: "How likely, and where it pays" },
          margin: { left: 14 },
          draw: (p, t, ink) => {
            const sd = Math.max(move * Math.sqrt(t), 0.4);
            const xs = range(40, 160, 480);
            const ys = xs.map((v) => normPdf((v - price) / sd) / normPdf(0));
            const paid = xs.map((v, i) => (v >= STRIKE ? ys[i] : 0));
            p.area(xs, paid, ink.random, 0.45);
            p.line(xs, ys, { color: ink.random, width: 2.25 });
            p.rule("x", STRIKE, { color: ink.ink2 });
          },
          over: (p, _, ink) => p.note("pays above 100", STRIKE, 1.1, { dx: 6, color: ink.ink2 }),
        })
      : chart({
          id: "melt",
          label: "Average payout at today's price, by time left",
          height: 330,
          span: 5,
          scrub: true,
          x: { min: 0, max: 1, label: "Years left", ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => num(v, v % 0.5 ? 2 : v % 1 ? 1 : 0) },
          y: { min: 0, max: top, label: "Payout at today's price" },
          draw: (p, t, ink) => {
            p.curve((v) => worth(price, v, move), { color: ink.drift, width: 1.75, alpha: 0.4 });
            p.curve((v) => worth(price, v, move), { color: ink.drift, width: 2.75, to: t });
          },
          over: (p, t, ink) => p.dot(t, worth(price, t, move), ink.random, 5.5),
        }),
  ],
  readouts: (_, { price, move }, t) => [
    { label: "Average payout", value: num(worth(price, t, move), 2), theory: price === STRIKE ? `${num((move * Math.sqrt(t)) / Math.sqrt(2 * Math.PI), 2)} = 0.399 × ${num(move * Math.sqrt(t), 1)}` : undefined, ink: "drift" },
    { label: "Width of the bell", value: num(move * Math.sqrt(t), 1), ink: "random" },
    { label: "Payoff if it ended now", value: num(payoff(price), 1) },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Average payout" },
    { mark: "dash", ink: "ink", label: "Payoff at the end" },
    { mark: "line", ink: "random", label: "Possible prices at the end" },
  ],
});

export const scenes = { "coffee-rule": coffee, "heat-neighbours": heat, "kink-melts": kink };
