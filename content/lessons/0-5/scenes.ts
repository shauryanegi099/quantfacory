import { chart, phase, scene } from "@/lib/engine/scene";
import type { PanelSpec } from "@/components/engine/Stage";
import { Plot, type Painter } from "@/lib/engine/draw";
import { int, num, pct } from "@/lib/format";
import { BASE, containers, contour, COST, explain, hill, risk } from "./maths";
import { blackScholes } from "@/lib/quant/options";

type Segments = [number, number, number, number][];

function strokes(plot: Plot, segments: Segments, color: string, width = 1, alpha = 1, ctx = plot.p.ctx) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (const [a, b, c, d] of segments) {
    ctx.moveTo(plot.x(a), plot.y(b));
    ctx.lineTo(plot.x(c), plot.y(d));
  }
  ctx.stroke();
  ctx.restore();
}

function arrow(plot: Plot, x: number, y: number, color: string, width = 2.5) {
  const { ctx } = plot.p;
  const [a, b, c, d] = [plot.x(0), plot.y(0), plot.x(x), plot.y(y)];
  const turn = Math.atan2(d - b, c - a);
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(a, b);
  ctx.lineTo(c - 8 * Math.cos(turn), d - 8 * Math.sin(turn));
  ctx.stroke();
  ctx.translate(c, d);
  ctx.rotate(turn);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-11, -5.5);
  ctx.lineTo(-11, 5.5);
  ctx.fill();
  ctx.restore();
}

const TOP = Math.atan2(4, 3);
const compass = (deg: number) => ["East", "North", "West", "South", "East"][Math.round(deg / 90)];
const climb = (angle: number, reach: number) => (100 * (hill(reach * Math.cos(angle), reach * Math.sin(angle)) - hill(0, 0))) / reach;
const guessed = (angle: number) => 3 * Math.cos(angle) + 4 * Math.sin(angle);

/** Turn around on a hillside. */
const compassWalk = scene<{ reach: number }, { half: number; lines: Segments[]; here: Segments }>({
  title: "Two slopes give all the others",
  description: "On the left, a map of a hillside with contour lines. You stand in the middle, and an arrow turns once around you. On the right, the slope of the path in each direction. It rises and falls like a cosine. It is largest at 53 degrees from east, where it is 5 metres per 100, and it is zero along the contour line, at a right angle to the steepest path.",
  initial: { reach: 1 },
  seconds: 9,
  controls: [
    {
      slider: "reach",
      label: "Length of the walk",
      min: 1,
      max: 300,
      step: 1,
      text: (v) => `${num(v, 0)} m`,
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You stand on a hillside. The path to the east climbs 3 metres per 100, and the path to the north climbs 4. How much does the steepest path climb per 100 metres?",
        min: 0,
        max: 10,
        step: 0.1,
        start: 4,
        truth: 5,
        format: (v) => `${num(v, 1)} m`,
        why: "The two slopes are the sides of a right angle, and the steepest slope is the long side: √(3² + 4²) = 5.",
      },
      caption: "The arrow turns once around you. Two measured slopes, the blue points, already fix the whole curve.",
    },
    { from: 0, to: (TOP + Math.PI / 2) / (2 * Math.PI), caption: "The arrow now lies on your **contour line**, which joins places of the same height, and the path is flat. The steepest path crosses the contour at a right angle." },
    { from: 0, to: 1, params: { reach: 200 }, caption: "The same with a walk of 200 metres. The hill bends on the way, so the true climb leaves the blue forecast. Two slopes describe the hill **near you**, and not the whole hill." },
  ],
  time: { name: "Direction", text: (t) => `${num(t * 360, 0)}° from east` },
  world: ({ reach }) => {
    const half = Math.max(reach * 1.25, 100);
    const wide: [number, number] = [-half * 2.8, half * 2.8];
    const tall: [number, number] = [-half * 1.4, half * 1.4];
    const step = half > 150 ? 2 : 1;
    const levels = Array.from({ length: 61 }, (_, i) => 40 + (i - 30) * step).filter((v) => v !== 40);
    return { half, lines: levels.map((v) => contour(hill, wide, tall, v)), here: contour(hill, wide, tall, 40, 80) };
  },
  panels: ({ half, lines, here }, { reach }) => {
    const map: PanelSpec = {
      id: "map",
      label: "Map of the hillside with contour lines, and an arrow in the direction of the walk",
      height: 320,
      span: 6,
      draw: (p: Painter, t: number) => {
        const margin = { left: 8, right: 8, top: 28, bottom: 26 };
        const [w, h] = [p.w - margin.left - margin.right, p.h - margin.top - margin.bottom];
        const scale = Math.min(w, h) / (2 * half);
        const plot = new Plot(p, { min: -w / 2 / scale, max: w / 2 / scale }, { min: -h / 2 / scale, max: h / 2 / scale }, margin);
        const { ink } = p;
        plot.clip(() => {
          lines.forEach((l) => strokes(plot, l, ink.ink3, 1, 0.55));
          strokes(plot, here, ink.theory, 2, 0.75);
          const angle = 2 * Math.PI * t;
          if (angle >= TOP) {
            arrow(plot, 0.62 * half * Math.cos(TOP), 0.62 * half * Math.sin(TOP), ink.drift);
          }
          const long = Math.max(reach, half * 0.8);
          arrow(plot, long * Math.cos(angle), long * Math.sin(angle), ink.theory, 3);
          plot.dot(0, 0, ink.ink, 5);
        });
        plot.text("Map, north is up", 2, 13, { color: ink.ink2, weight: 500 });
        if (2 * Math.PI * t >= TOP + 0.35 || t > 0.95) plot.note("steepest", 0.62 * half * Math.cos(TOP), 0.62 * half * Math.sin(TOP), { dx: 6, dy: -4, color: ink.drift });
      },
    };
    return [
      map,
      chart({
        id: "slope",
        label: "Slope of the path in each direction",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: 360, ticks: [0, 90, 180, 270, 360], format: compass },
        y: { min: -6.5, max: 6.5, ticks: [-5, 0, 5], label: "Climb, metres per 100" },
        draw: (p, t, ink) => {
          const deg = t * 360;
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          if (reach > 40) p.curve((d) => guessed((d * Math.PI) / 180), { color: ink.drift, width: 2, dash: [5, 4] });
          p.curve((d) => climb((d * Math.PI) / 180, reach), { color: ink.theory, width: 2.75, to: Math.max(deg, 0.5) });
        },
        over: (p, t, ink) => {
          p.dot(0, 3, ink.drift, 5);
          p.dot(90, 4, ink.drift, 5);
          if (t * 360 > 75) p.note("5.0", (TOP * 180) / Math.PI, 5, { dy: -8, align: "center", color: ink.drift });
          p.dot(t * 360, climb(2 * Math.PI * t, reach), ink.theory);
        },
      }),
    ];
  },
  readouts: (_, { reach }, t) => {
    const angle = 2 * Math.PI * t;
    return [
      { label: "Climb per 100 m in this direction", value: `${num(climb(angle, reach), 1)} m`, ink: "theory" },
      { label: "Forecast from the two slopes", value: `${num(guessed(angle), 1)} m`, ink: "drift" },
    ];
  },
  legend: ({ reach }) => [
    { mark: "line", ink: "theory", label: "Your direction, and the true climb" },
    ...(reach > 40 ? [{ mark: "dash" as const, ink: "drift" as const, label: "Forecast from two slopes" }] : [{ mark: "line" as const, ink: "drift" as const, label: "Steepest direction" }]),
  ],
});

type BudgetWorld = {
  f: (x: number, y: number) => number;
  x: [number, number];
  y: [number, number];
  lines: { level: number; at: Segments }[];
  /** the point on the constraint at time t */
  at: (t: number) => [number, number];
  best: number;
  sign: 1 | -1;
};

/** Slide along a constraint. */
const budgetLine = scene<{ story: string; budget: number }, BudgetWorld>({
  title: "Where the best plan touches the budget",
  description: "On the left, a map with crane hours to the right and worker hours upwards. Contour lines join plans that unload the same number of containers. A straight line shows the plans that use the whole budget. A point slides along this line, and the contour through it is drawn. It crosses the budget line everywhere except at the best plan, where it only touches it. On the right, the number of containers along the budget line. The same picture then finds the mix of two investments with the lowest risk.",
  initial: { story: "port", budget: 1600 },
  seconds: 8,
  controls: [
    {
      choice: "story",
      label: "Story",
      options: [
        { value: "port", label: "Containers in a harbour" },
        { value: "money", label: "Risk of two investments" },
      ],
    },
    { slider: "budget", label: "Budget for the night", min: 800, max: 2000, step: 100, text: (v) => int(v), when: (p) => p.story === "port" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A harbour unloads 4 × √(crane hours × worker hours) containers in a night. A crane hour costs 80, a worker hour 20. With a budget of 1,600, how many crane hours are best?",
        min: 1,
        max: 19,
        step: 1,
        start: 16,
        truth: 10,
        format: (v) => `${num(v, 0)} hours`,
        why: "10 crane hours and 40 worker hours. Each kind then costs 800. An equal number of hours, 16 and 16, gives only 64 containers instead of 80.",
      },
      caption: "Every point of the blue line costs 1,600. Sliding along it, the containers go up, reach 80 and fall again.",
    },
    { from: 0, to: 0.5, caption: "Stop at the best plan. Before it, the teal contour **crosses** the budget line, so one side is better. Here it only **touches**. No small step along the budget helps any more." },
    { from: 0, to: 0.5, params: { budget: 2000 }, caption: "A budget of 2,000 instead of 1,600 gives 100 containers instead of 80. Each extra unit of money brings 0.05 containers. This number is the **Lagrange multiplier**." },
    {
      from: 0,
      to: 1,
      params: { story: "money" },
      predict: { question: "Now split your money between two independent investments. One has a volatility of 20%, the other 10%. Which split has the lowest risk?", options: ["All of it in the calm one", "Half in each", "A fifth in the wild one"], answer: 2, reveal: "20% in the wild one and 80% in the calm one give 8.94%." },
      caption: "Same picture, and now lower is better. The best mix has **less** risk than the calm investment alone, because the two seldom go wrong together.",
    },
  ],
  time: {
    name: "Along the line",
    text: (t, { at }, { story }) => {
      const [a, b] = at(t);
      return story === "port" ? `${num(a, 1)} crane, ${num(b, 1)} worker hours` : `${pct(a, 0)} wild, ${pct(b, 0)} calm`;
    },
  },
  world: ({ story, budget }) => {
    const port = story === "port";
    const f = port ? containers : risk;
    const x: [number, number] = port ? [0, 26] : [0, 1.1];
    const y: [number, number] = port ? [0, 104] : [0, 1.1];
    const levels = port ? [20, 40, 60, 80, 100, 120, 140] : [0.04, 0.06, 0.08, 0.1, 0.12, 0.14, 0.16, 0.18, 0.2];
    return {
      f,
      x,
      y,
      lines: levels.map((level) => ({ level, at: contour(f, x, y, level) })),
      at: port ? (t) => [((0.05 + 0.9 * t) * budget) / COST.crane, ((0.95 - 0.9 * t) * budget) / COST.worker] : (t) => [t, 1 - t],
      best: port ? 0.5 : 0.2,
      sign: port ? 1 : -1,
    };
  },
  panels: ({ f, x, y, lines, at, best, sign }, { story }) => {
    const port = story === "port";
    const ends = [at(0), at(1)];
    const [first, last] = [ends[0][0], ends[1][0]];
    const along = (v: number) => f(...at((v - first) / (last - first)));
    const top = port ? 120 : 0.22;
    const share = (v: number) => pct(v, 0);
    return [
      chart({
        id: "plans",
        label: port ? "Plans: crane hours against worker hours, with contour lines" : "Mixes: money in the wild investment against money in the calm one, with contour lines",
        height: 330,
        span: 6,
        x: { min: x[0], max: x[1], label: port ? "Crane hours" : "Share in the wild one", ...(port ? {} : { format: share, ticks: [0, 0.5, 1] }) },
        y: { min: y[0], max: y[1], label: port ? "Worker hours" : "Share in the calm one", ...(port ? {} : { format: share, ticks: [0, 0.5, 1] }) },
        draw: (p, t, ink) => {
          lines.forEach((l) => strokes(p, l.at, ink.ink3, 1, 0.55));
          const [a, b] = at(t);
          strokes(p, contour(f, x, y, f(a, b)), ink.theory, 2.5);
          const whole = port ? [at(-0.0556), at(1.0556)] : ends;
          p.line([whole[0][0], whole[1][0]], [whole[0][1], whole[1][1]], { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => {
          const [a, b] = at(t);
          if (t > best) p.dot(...at(best), ink.theory, 3.5);
          p.dot(a, b, ink.drift, 5.5);
        },
      }),
      chart({
        id: "result",
        label: port ? "Containers for each plan on the budget line" : "Risk of each mix",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: x[0], max: port ? x[1] : 1, label: port ? "Crane hours" : "Share in the wild one", ...(port ? {} : { format: share, ticks: [0, 0.2, 0.5, 1] }) },
        y: { min: 0, max: top, label: port ? "Containers in a night" : "Volatility of the mix", ...(port ? {} : { format: share }) },
        draw: (p, t, ink) => {
          const now = at(t)[0];
          if (now > first) p.curve(along, { color: ink.theory, width: 2.75, from: first, to: now });
        },
        over: (p, t, ink) => {
          const [a, b] = at(best);
          if (t >= best - 1e-9) {
            p.dot(a, f(a, b), ink.theory, 3.5);
            p.note(port ? num(f(a, b), 0) : pct(f(a, b), 2), a, f(a, b), { dy: sign > 0 ? -10 : 22, align: "center", color: ink.theory });
          }
          p.dot(at(t)[0], f(...at(t)), ink.drift, 5.5);
        },
      }),
    ];
  },
  readouts: ({ f, at }, { story }, t) => {
    const [a, b] = at(t);
    if (story === "port")
      return [
        { label: "Containers", value: num(f(a, b), 1), theory: num(f(...at(0.5)), 0), ink: "theory" },
        { label: "One more unit of money on cranes", value: `+${num((2 * Math.sqrt(b / a)) / COST.crane, 3)}`, ink: "drift" },
        { label: "One more unit of money on workers", value: `+${num((2 * Math.sqrt(a / b)) / COST.worker, 3)}`, ink: "drift" },
      ];
    const v = f(a, b);
    return [
      { label: "Volatility of the mix", value: pct(v, 2), theory: pct(f(...at(0.2)), 2), ink: "theory" },
      { label: "Slope of the risk in the wild one", value: num((0.04 * a) / v, 3), ink: "drift" },
      { label: "Slope of the risk in the calm one", value: num((0.01 * b) / v, 3), ink: "drift" },
    ];
  },
  legend: ({ story }) => [
    { mark: "line", ink: "drift", label: story === "port" ? "All plans that use the budget" : "All mixes that add up to 100%" },
    { mark: "line", ink: "theory", label: story === "port" ? "Same number of containers as here" : "Same risk as here" },
  ],
});

const BARS = ["Stock", "Volatility", "Day", "Sum", "Truth"];

/** A day on the book, split by input. */
const pnlParts = scene<{ stock: number; vol: number; days: number }, { lines: Segments[]; reach: number }>({
  title: "Where the money went",
  description: "On the left, a map of the option's price, with the stock price to the right and the volatility upwards. The day moves the point from today's market to this evening's. On the right, bars grow with it: the part of the stock, the part of the volatility, and the part of the passing day, stacked one after the other. Their sum is compared with the true result of pricing the option again.",
  initial: { stock: 1, vol: -3, days: 1 },
  seconds: 6,
  controls: [
    { slider: "stock", label: "The stock moves by", min: -10, max: 10, step: 0.5, text: (v) => num(v, 1) },
    { slider: "vol", label: "Volatility moves by", min: -8, max: 10, step: 0.5, text: (v) => `${num(v, 1)} points` },
    { slider: "days", label: "Trading days that pass", min: 0, max: 20, step: 1, text: (v) => num(v, 0) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You own 1,000 calls with a delta of 0.64. Today the stock rises by 1, and that brings you 637. On the same day the volatility falls from 20% to 17%. How much does that take away?",
        min: 0,
        max: 2000,
        step: 10,
        start: 200,
        truth: 1126,
        format: (v) => int(v),
        why: "The slope in the volatility is 37.5 per option, and the volatility moved by 0.03. You lose money on a day when the stock rose.",
      },
      caption: "On the map, the move to the right climbs and the move down sinks. The day ends on a **lower contour line** than it began.",
    },
    {
      from: 0,
      to: 1,
      params: { stock: -2, vol: 3 },
      predict: { question: "Now the stock falls by 2 and the volatility rises by 3 points. What does the owner of the calls lose?", options: ["About 1,300", "Close to nothing", "About 3,000"], answer: 1, reveal: "Two large parts of opposite sign: −1,274 and +1,126." },
      caption: "The point moves nearly **along** a contour line, so the price hardly changes. This happens often in practice, because volatility tends to rise when stocks fall.",
    },
    { from: 0, to: 1, params: { stock: -10, vol: 8 }, caption: "A bad day. The three parts add up to −3,392, and the truth is −2,534. The gap of 858 is the bend of the price, the second-order term from lesson 0.3." },
  ],
  time: { name: "The day", text: (t) => `${num(100 * t, 0)}% of the move` },
  world: ({ stock, vol }) => {
    const price = (S: number, v: number) => blackScholes({ ...BASE, S, sigma: v / 100 });
    const lines = Array.from({ length: 17 }, (_, i) => contour(price, [86, 114], [8, 34], 2 + i * 1.5, 40));
    let reach = 0;
    const end = explain(stock, vol / 100, 20);
    reach = Math.max(Math.abs(end.stock), Math.abs(end.vol), Math.abs(end.stock + end.vol), Math.abs(end.sum), Math.abs(end.truth), 300) * 1.25;
    return { lines, reach };
  },
  panels: ({ lines, reach }, { stock, vol, days }) => {
    const x = { min: 86, max: 114, ticks: [90, 100, 110], label: "Stock price" };
    const y = { min: 8, max: 34, ticks: [10, 20, 30], label: "Volatility", format: (v: number) => `${v}%` };
    return [
      chart({
        id: "market",
        label: "Map of the option price over stock price and volatility",
        height: 320,
        span: 6,
        x,
        y,
        still: (p, ink) => lines.forEach((l) => strokes(p, l, ink.ink3, 1, 0.5)),
        draw: (p, t, ink) => {
          const here = blackScholes({ ...BASE, S: 100 + t * stock, sigma: 0.2 + (t * vol) / 100 });
          strokes(p, contour((S, v) => blackScholes({ ...BASE, S, sigma: v / 100 }), [86, 114], [8, 34], here, 30), ink.theory, 2.25);
          p.line([100, 100 + t * stock], [20, 20 + t * vol], { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => {
          p.dot(100, 20, ink.ink3, 4);
          p.dot(100 + t * stock, 20 + t * vol, ink.drift, 5.5);
        },
      }),
      chart({
        id: "parts",
        label: "Result split into the part of each input, their sum, and the true result",
        height: 320,
        span: 6,
        x: { min: 0, max: 5, ticks: [] },
        y: { min: -reach, max: reach, label: "Result of 1,000 calls", format: (v) => int(v) },
        margin: { left: 54, bottom: 30 },
        draw: (p, t, ink) => {
          const e = explain(t * stock, (t * vol) / 100, t * days);
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          const bars: [number, number, string][] = [
            [0, e.stock, ink.drift],
            [e.stock, e.stock + e.vol, ink.drift],
            [e.stock + e.vol, e.sum, ink.drift],
            [0, e.sum, ink.drift],
            [0, e.truth, ink.theory],
          ];
          bars.forEach(([a, b, color], i) => p.bars([i + 0.14], 0.72, [b], color, { base: a, alpha: i < 3 ? 0.5 : 0.9, gap: 0 }));
          [e.stock, e.stock + e.vol, e.sum].forEach((v, i) => p.line([i + 0.86, i + 1.14], [v, v], { color: ink.ink3, width: 1 }));
        },
        over: (p, t, ink) => {
          const e = explain(t * stock, (t * vol) / 100, t * days);
          const shown = [e.stock, e.vol, e.time, e.sum, e.truth];
          const edge = [e.stock, e.stock + e.vol, e.sum, e.sum, e.truth];
          shown.forEach((v, i) => {
            p.note(BARS[i], i + 0.5, -reach, { dy: 18, align: "center", color: ink.ink2, weight: 500 });
            if (phase(t, 0.05, 0.06) > 0) p.note(`${v > 0 ? "+" : ""}${int(v)}`, i + 0.5, edge[i], { dy: (i === 2 ? edge[2] < edge[1] : v < 0) ? 16 : -7, align: "center", color: i === 4 ? ink.theory : ink.ink });
          });
        },
      }),
    ];
  },
  readouts: (_, { stock, vol, days }, t) => {
    const e = explain(t * stock, (t * vol) / 100, t * days);
    return [
      { label: "Sum of the three parts", value: int(e.sum), theory: int(e.truth), ink: "drift" },
      { label: "Not explained", value: int(e.gap), ink: "random" },
    ];
  },
  legend: () => [
    { mark: "bar", ink: "drift", label: "Slope times move, for each input" },
    { mark: "line", ink: "theory", label: "The option priced again" },
  ],
});

export const scenes = { "compass-walk": compassWalk, "budget-line": budgetLine, "pnl-parts": pnlParts };
