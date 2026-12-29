import { chart, phase, range, scene, ease } from "@/lib/engine/scene";
import type { Ink, Painter } from "@/lib/engine/draw";
import { int, num, pct } from "@/lib/format";
import { arrives, COURIERS, couriers, flights, HOURS, leaky, leakyDraws, PRICES, RATE, ROWS, SHOWN, STEPS, STRIKE, surface, TICKS, TIMES, VOL, type Couriers, type Flight } from "./maths";

const POINTS = PRICES.length * TIMES.length;
/** The first three flights are slow, the others follow quickly. */
const ENDS = [0.16, 0.27, 0.36];
function slot(t: number) {
  if (t <= ENDS[2]) {
    const k = ENDS.findIndex((e) => t <= e);
    const from = k ? ENDS[k - 1] : 0;
    return { k, f: (t - from) / (ENDS[k] - from) };
  }
  const at = ((t - ENDS[2]) / (1 - ENDS[2])) * (POINTS - 3);
  const k = Math.max(Math.ceil(at) - 1, 0);
  return { k: k + 3, f: Math.min(at - k, 1) };
}

/** The floor, the points that are filled, and the solution of the equation as a net. */
function drawFloor(p: Painter, ink: Ink, all: Flight[], net: number[][], solved: number, k: number, f: number) {
  const { ctx, w, h } = p;
  const a = (-28 * Math.PI) / 180;
  const size = Math.min(w * 0.72, h * 1.05);
  const at = (col: number, time: number, z: number) => {
    const [u, v] = [col / (PRICES.length - 1) - 0.5, 0.5 - time];
    return [w / 2 + (u * Math.cos(a) - v * Math.sin(a)) * size, h * 0.63 + (u * Math.sin(a) + v * Math.cos(a)) * size * 0.45 - (z / 45) * h * 0.36] as const;
  };
  const line = (points: (readonly [number, number])[], color: string, width: number, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  ctx.save();
  const last = PRICES.length - 1;
  for (const time of [...TIMES, 1]) line([at(0, time, 0), at(last, time, 0)], ink.ink3, 1, 0.4);
  for (let c = 0; c <= last; c++) line([at(c, 0, 0), at(c, 1, 0)], ink.ink3, 1, 0.4);
  // the known values at the end
  line(PRICES.map((s, c) => at(c, 1, Math.max(s - STRIKE, 0))), ink.ink2, 2.5);
  // the solution, as far as it has come back from the end
  const times = Array.from({ length: ROWS + 1 }, (_, i) => i / ROWS).filter((time) => time > 1 - solved - 1e-9);
  if (solved > 0) {
    const row = (time: number) => net[Math.round(time * ROWS)];
    for (const time of times) line(row(time).map((z, c) => at(c, time, z)), ink.theory, 1.6, 0.85);
    for (let c = 0; c <= last; c++) line(times.map((time) => at(c, time, row(time)[c])), ink.theory, 1.6, 0.85);
  }
  all.forEach((flight, i) => {
    if (i > k) return;
    const grow = i < k ? 1 : ease(phase(f, 0.7, 1));
    const [x, foot] = at(flight.col, TIMES[flight.row], 0);
    const [, top] = at(flight.col, TIMES[flight.row], flight.average * grow);
    line([[x, foot], [x, top]], ink.drift, 1.5, 0.55);
    ctx.fillStyle = ink.drift;
    ctx.beginPath();
    ctx.arc(x, top, i === k ? 5 : 3.4, 0, 2 * Math.PI);
    ctx.fill();
  });
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = ink.ink2;
  ctx.textAlign = "left";
  ctx.fillText("Value at each start", 2, 13);
  const words = (text: string, [x, y]: readonly [number, number], dx: number, dy: number, align: CanvasTextAlign) => {
    ctx.textAlign = align;
    ctx.fillStyle = ink.ink3;
    const wide = ctx.measureText(text).width;
    const px = align === "center" ? Math.min(Math.max(x + dx, wide / 2 + 2), w - wide / 2 - 2) : align === "right" ? Math.max(x + dx, wide + 2) : Math.min(x + dx, w - wide - 2);
    ctx.fillText(text, px, Math.min(y + dy, h - 5));
  };
  words("price 60, today", at(0, 0, 0), 0, 18, "center");
  words("the end", at(0, 1, 0), 14, 20, "right");
  words("price 140", at(last, 0, 0), 0, 18, "center");
  ctx.restore();
}

/** The signature scene. */
const flying = scene<{ how: string; rate: number; vol: number; seed: number }, { all: Flight[]; net: number[][] }>({
  title: "Paths fly out, their average flies back",
  description:
    "On the left, a point is chosen: a day and a price. Fifty random price paths fly from it to the last day. Those that end above 100 are paid the difference, the others nothing. The average of the discounted payments flies back to the point. On the right it becomes the height of a dot over that point on a floor of days and prices. One start after another is treated in this way, slowly at first and then quickly, until sixty-three dots form a curved surface. In a second run all dots are there from the beginning, and a net grows from the last day back to today. It is the solution of an equation that uses no path, and the dots lie on it.",
  initial: { how: "paths", rate: RATE, vol: VOL, seed: 1 },
  seconds: 16,
  controls: [
    {
      choice: "how",
      label: "Fill the surface",
      options: [
        { value: "paths", label: "with averages of paths" },
        { value: "equation", label: "with the equation" },
      ],
    },
    { slider: "vol", label: "Volatility", min: 0.1, max: 0.4, step: 0.05, text: (v) => pct(v, 0) },
    { slider: "rate", label: "Interest, and growth under Q", min: 0, max: 0.1, step: 0.01, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.16,
      guess: {
        question:
          "A contract pays in one year what a price is above 100 then, and nothing if it is below. The price is 100 today, grows by 5% a year on average and has a volatility of 20%. The interest is 5%. What is the average payment worth today?",
        min: 0,
        max: 25,
        step: 0.25,
        start: 5,
        truth: 10.45,
        format: (v) => num(v, 2),
        why: "The price ends near 105 on average, and it is tempting to answer 5. But a price that ends at 80 does not take 20 away. It pays zero, so the high ends count and the low ends do not.",
      },
      caption: "Fifty of the 3,000 paths are drawn. Orange ends are paid, grey ones are not. The average comes back to the start and becomes **one point** of a surface.",
    },
    {
      from: 0.16,
      to: 0.36,
      caption: "Another day and another price: new paths, a new average, a new point. No point needs its neighbours.",
    },
    { from: 0.36, to: 1, caption: "And so on for sixty more. The dots begin to look like a smooth sheet that ends in the payoff, the thick line at the back." },
    {
      from: 0,
      to: 1,
      params: { how: "equation" },
      predict: {
        question: "Now an equation is solved on a grid, backward from the payoff, without a single random number. Where will its solution lie?",
        options: ["Above the dots, because it knows no risk", "Through the dots", "Below the dots"],
        answer: 1,
        reveal: "It is the same function. What is left between line and dots is the sampling error of 3,000 paths, about 0.3 at the price 100.",
      },
      caption: "The equation starts with the payoff and works its way back to today. The dots were there before. **Two very different calculations give one surface.**",
    },
  ],
  time: { name: "Progress", text: (t, _, { how }) => (how === "equation" ? `back to year ${num(1 - t, 2)}` : `point ${slot(t).k + 1} of ${POINTS}`) },
  world: ({ rate, vol, seed }) => ({ all: flights(rate, vol, seed), net: surface(rate, vol) }),
  panels: ({ all, net }, { how, rate }) => [
    how === "equation"
      ? chart({
          id: "melting",
          label: "The solution at one time, and the averages at the nearest day",
          height: 330,
          span: 6,
          x: { min: 60, max: 140, ticks: [60, 80, 100, 120, 140], label: "Price" },
          y: { min: 0, max: 45, ticks: [0, 10, 20, 30, 40], label: "Value on the day that is reached" },
          draw: (plot, t, ink) => {
            plot.line(PRICES, net[ROWS], { color: ink.ink3, width: 1.5, dash: [5, 4] });
            const at = (1 - t) * ROWS;
            const i = Math.min(Math.floor(at), ROWS - 1);
            plot.line(PRICES, net[i].map((v, c) => v + (at - i) * (net[i + 1][c] - v)), { color: ink.theory, width: 3 });
            const row = TIMES.findIndex((time) => Math.abs(time - (1 - t)) < 0.03);
            if (row >= 0) for (const a of all) if (a.row === row) plot.dot(PRICES[a.col], a.average, ink.drift, 5);
          },
        })
      : chart({
      id: "flight",
      label: "Fifty paths from the chosen point to the last day",
      height: 330,
      span: 6,
      x: { min: 0, max: 1.02, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Years" },
      y: { min: 40, max: 190, ticks: [50, 100, 150], label: "Price" },
      draw: (plot, t, ink) => {
        const { k, f } = slot(t);
        const { row, col, paths, average } = all[k];
        const from = TIMES[row];
        const xs = range(from, 1, STEPS);
        const out = phase(f, 0, 0.55);
        const upTo = Math.max(2, Math.ceil(out * STEPS) + 1);
        plot.rule("y", STRIKE, { color: ink.ink3, width: 1.5 });
        for (const p of paths) {
          const paid = out < 1 || p[STEPS] > STRIKE;
          plot.line(xs, p, { color: paid ? ink.random : ink.ink3, width: 1.2, alpha: paid ? 0.55 : 0.3, count: upTo });
        }
        if (out === 1) for (const p of paths) plot.dot(1, p[STEPS], p[STEPS] > STRIKE ? ink.random : ink.ink3, 3);
        const home = ease(phase(f, 0.6, 0.95));
        if (f > 0.58) {
          const paid = average * Math.exp(rate * (1 - from));
          const [x, y] = [1 + home * (from - 1), STRIKE + paid + home * (PRICES[col] - STRIKE - paid)];
          plot.line([1, x], [STRIKE + paid, y], { color: ink.drift, width: 2, dash: [5, 4] });
          plot.dot(x, y, ink.drift, 7);
        } else plot.dot(from, PRICES[col], ink.drift, 7);
      },
    }),
    {
      id: "sheet",
      label: "The averages as heights over days and prices",
      height: 330,
      span: 6,
      draw: (p, t) => {
        const { k, f } = how === "equation" ? { k: POINTS, f: 1 } : slot(t);
        drawFloor(p, p.ink, all, net, how === "equation" ? t : 0, k, f);
      },
    },
  ],
  readouts: ({ all, net }, { how }, t) => {
    if (how === "equation") {
      const gaps = all.filter((a) => TIMES[a.row] >= 1 - t - 1e-9).map((a) => Math.abs(a.average - net[Math.round(TIMES[a.row] * ROWS)][a.col]));
      return [
        { label: "Value at 100, solved back to here", value: num(net[Math.round((1 - t) * ROWS)][4], 2), ink: "theory" },
        { label: "Average distance to the dots passed", value: gaps.length ? num(gaps.reduce((x, y) => x + y, 0) / gaps.length, 2) : "none passed yet", ink: "drift" },
      ];
    }
    const { k, f } = slot(t);
    const { row, col, average } = all[k];
    return [
      { label: "Start", value: `price ${PRICES[col]}, year ${num(TIMES[row], 2)}` },
      { label: "Average payment, discounted", value: f > 0.58 ? num(average, 2) : "not yet", ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: `${SHOWN} of 3,000 paths` },
    { mark: "dot", ink: "drift", label: "Their average" },
    { mark: "line", ink: "theory", label: "Solution of the equation" },
  ],
});

const DRAWN = 30;
const hours = range(0, HOURS, TICKS);

/** Discounting as a slow loss, and as a chance to disappear. */
const ice = scene<{ how: string; rate: number; seed: number }, Couriers & { melted: Float64Array; kept: Float64Array }>({
  title: "Ice that melts, trays that are stolen",
  description:
    "Couriers with trays of ice wander over a market for two hours. In the upper half of the chart there is sun, in the lower half there is shade. In the first setting the ice melts while a courier is in the sun, and the line of that courier fades. In the second setting nothing melts, but in the sun a thief may take the whole tray, and then the line ends in a dot. A second chart shows how much ice is left of all trays together. In both settings it follows the same curve, and it stays well above the curve for a courier with an average time in the sun.",
  initial: { how: "melt", rate: 1, seed: 11 },
  seconds: 11,
  controls: [
    {
      choice: "how",
      label: "What the sun brings",
      options: [
        { value: "melt", label: "the ice melts" },
        { value: "steal", label: "thieves" },
      ],
    },
    { slider: "rate", label: "Loss per hour of sun", min: 0.25, max: 3, step: 0.25, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "A courier with a tray of ice wanders over a market for two hours, by chance now in the sun, now in the shade. One hour of sun leaves 37% of the ice. On average a courier spends one of the two hours in the sun. How much of all the ice arrives, in percent?",
        min: 0,
        max: 100,
        step: 1,
        start: 37,
        truth: 47,
        format: (v) => `${int(v)}%`,
        why: "Couriers differ. Those who stayed in the shade keep nearly everything, and they make up for more than what the sunny ones lose. The average of $e^{-A}$ is larger than $e^{-\\text{average of }A}$ (Jensen's inequality, lesson 2.12).",
      },
      caption: "Each line fades with the ice that is left on the tray. Lines that stay in the shade stay bright.",
    },
    {
      from: 0,
      to: 1,
      params: { how: "steal" },
      predict: {
        question: "Now nothing melts. But in the sun, thieves take whole trays, at the same rate of 1 per hour of sun. How much of the ice arrives?",
        options: ["Less, since a stolen tray is lost completely", "The same", "More, since the others lose nothing"],
        answer: 1,
        reveal: "A courier with $A$ hours in the sun keeps the tray with chance $e^{-A}$. In the other market the same courier kept the share $e^{-A}$. The averages are equal.",
      },
      caption: "Dots mark thefts. Every tray is now full or gone, and the total runs along the same curve. **A discount and a chance to disappear are the same thing on average.**",
    },
    {
      from: 0,
      to: 1,
      params: { how: "steal", rate: 3 },
      caption: "Three thefts per hour of sun. One hour in the sun leaves 5%, but 24% of the trays arrive. Nine out of ten of them belong to couriers who saw less than half an hour of sun.",
    },
  ],
  time: { name: "Hours", text: (t) => `${num(t * HOURS, 2)} hours` },
  world: ({ rate, seed }) => {
    const all = couriers(seed);
    const melted = new Float64Array(TICKS + 1);
    const kept = new Float64Array(TICKS + 1);
    for (let k = 0; k < COURIERS; k++)
      for (let i = 0; i <= TICKS; i++) {
        const loss = rate * all.sun[k][i];
        melted[i] += Math.exp(-loss) / COURIERS;
        if (loss < all.patience[k]) kept[i] += 1 / COURIERS;
      }
    return { ...all, melted, kept };
  },
  panels: ({ paths, sun, patience, melted, kept }, { how, rate }) => [
    chart({
      id: "market",
      label: "Thirty of the couriers on the market",
      height: 330,
      span: 7,
      x: { min: 0, max: HOURS, ticks: [0, 0.5, 1, 1.5, 2], label: "Hours" },
      y: { min: -3, max: 3, ticks: [], label: "Sun above the line, shade below" },
      margin: { left: 24 },
      draw: (plot, t, ink) => {
        plot.band([0, HOURS], [0, 0], [3, 3], ink.random, 0.07);
        plot.rule("y", 0, { color: ink.ink3, width: 1.5, dash: [] });
        const now = Math.round(t * TICKS);
        for (let k = 0; k < DRAWN; k++) {
          if (how === "steal") {
            const gone = sun[k].findIndex((s) => rate * s >= patience[k]);
            const to = gone < 0 ? now : Math.min(gone, now);
            plot.line(hours, paths[k], { color: ink.random, width: 1.6, alpha: 0.8, count: to + 1 });
            if (gone >= 0 && gone <= now) plot.dot(hours[gone], paths[k][gone], ink.ink2, 4.5);
          } else
            for (let i = 0; i < now; i += 5) {
              const to = Math.min(i + 5, now);
              plot.line(hours.slice(i, to + 1), paths[k].slice(i, to + 1), { color: ink.random, width: 1.8, alpha: 0.06 + 0.88 * Math.exp(-rate * sun[k][to]) });
            }
        }
      },
    }),
    chart({
      id: "left",
      label: "Share of all the ice that is left",
      height: 330,
      span: 5,
      x: { min: 0, max: HOURS, ticks: [0, 0.5, 1, 1.5, 2], label: "Hours" },
      y: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Ice left, all trays", format: (v) => pct(v, 0) },
      draw: (plot, t, ink) => {
        const now = Math.max(t * HOURS, 0.01);
        plot.curve((h) => Math.exp((-rate * h) / 2), { to: now, color: ink.ink3, width: 1.8, dash: [5, 4] });
        plot.curve((h) => arrives(rate, h), { to: now, color: ink.theory, width: 5, alpha: 0.35 });
        plot.line(hours, how === "steal" ? kept : melted, { color: ink.drift, width: 2.2, count: Math.round(t * TICKS) + 1 });
      },
    }),
  ],
  readouts: ({ melted, kept }, { how, rate }, t) => {
    const i = Math.round(t * TICKS);
    return [
      { label: how === "steal" ? "Trays still there" : "Ice left, all trays", value: pct((how === "steal" ? kept : melted)[i]), theory: pct(arrives(rate, hours[i])), ink: "drift" },
      { label: "With the average time in the sun", value: pct(Math.exp((-rate * hours[i]) / 2)) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "30 of 1,000 couriers" },
    { mark: "line", ink: "drift", label: "Average of all" },
    { mark: "line", ink: "theory", label: "Solution of the equation" },
    { mark: "dash", ink: "ink", label: "Average time in the sun" },
  ],
});

const starts = range(0.25, 4, 15);
const REACH = 2;

/** An equation with two solutions. */
const two = scene<{ paths: boolean; seed: number }, { at: (t: number, x: number) => number }>({
  title: "Two solutions, one average",
  description:
    "The horizontal axis shows today's price, the vertical one a value. A straight dashed line says that the value is today's price. A solid curve starts on the same line and bends down as more time is allowed, and for high prices it goes nearly flat. Both solve the same equation with the same final values. When the averages of simulated paths are added as dots, they all lie on the lower curve.",
  initial: { paths: false, seed: 5 },
  seconds: 9,
  controls: [{ toggle: "paths", label: "Show averages of 4,000 paths" }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.5,
      caption: "The path is $dX = X^2\\,dB$: no push, and luck that grows with the *square* of the price. The value $x$ solves the equation. The solid curve solves it too, and at the end both are equal to the price.",
    },
    {
      from: 0,
      to: 0.5,
      params: { paths: true },
      predict: {
        question: "Every single step of the path is fair. Where will the averages of 4,000 paths lie?",
        options: ["On the dashed line: a fair game keeps its average", "On the lower curve", "Somewhere between the two"],
        answer: 1,
        reveal: "From 2, the average after one year is 0.77 and not 2. Fair steps give only a local martingale, and this one loses its average (lesson 7.7).",
      },
      caption: "The paths know only one of the two solutions. **The formula needs a condition that rules out the other one**, and here the luck grows too fast for it.",
    },
    {
      from: 0.5,
      to: 1,
      params: { paths: true },
      caption: "With more time the curve sinks further. After $t$ years the average stays below $\\sqrt{2/(\\pi t)}$, however high the price is today.",
    },
  ],
  time: { name: "Years left", text: (t) => `${num(t * REACH, 2)} years` },
  world: ({ seed }) => ({ at: leakyDraws(seed, 4000) }),
  panels: ({ at }, { paths }) => [
    chart({
      id: "curves",
      label: "Two solutions of one equation, and the averages of paths",
      height: 340,
      span: 12,
      x: { min: 0, max: 4, ticks: [0, 1, 2, 3, 4], label: "Price today" },
      y: { min: 0, max: 4, ticks: [0, 1, 2, 3, 4], label: "Value of each solution" },
      draw: (plot, t, ink) => {
        const time = t * REACH;
        plot.line([0, 4], [0, 4], { color: ink.ink2, width: 2, dash: [6, 4] });
        plot.curve((x) => leaky(time, x), { from: 0.001, color: ink.theory, width: 3 });
        if (paths) for (const x of starts) plot.dot(x, at(time, x), ink.random, 5);
      },
    }),
  ],
  readouts: ({ at }, { paths }, t) => [
    { label: "From 2: lower curve", value: num(leaky(t * REACH, 2), 2), ink: "theory" },
    { label: "From 2: average of the paths", value: paths ? num(at(t * REACH, 2), 2) : "not shown", ink: "random" },
    { label: "From 2: dashed line", value: "2.00" },
  ],
  legend: [
    { mark: "dash", ink: "ink", label: "Solution 1: the value is the price" },
    { mark: "line", ink: "theory", label: "Solution 2" },
    { mark: "dot", ink: "random", label: "Averages of paths" },
  ],
});

export const scenes = { "average-flies-back": flying, "melt-or-steal": ice, "which-solution": two };
