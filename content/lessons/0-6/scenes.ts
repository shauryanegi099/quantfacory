import { chart, phase, scene } from "@/lib/engine/scene";
import type { PanelSpec } from "@/components/engine/Stage";
import { Plot, type Ink, type Painter } from "@/lib/engine/draw";
import { int, num, pct } from "@/lib/format";
import { call, NEED, PRICES, RECIPES, solve2, times, turned } from "./maths";

type Kitchen = { M: number[][]; v: number[]; rows: string[]; cols: string[]; right: string; out: string; order: [number, number][]; result: number[] };

function write(ctx: CanvasRenderingContext2D, ink: Ink, text: string, x: number, y: number, color: string, { align = "center" as CanvasTextAlign, size = 13, weight = 600 } = {}) {
  ctx.font = `${weight} ${size}px ${ink.font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

/** A matrix times a vector, one product at a time. */
const canteenOrder = scene<{ view: string; lasagne: number; soup: number }, Kitchen>({
  title: "A matrix is a table that works",
  description: "A table of recipes has one row for each ingredient and one column for each dish. Beside it stands the list of trays that were ordered. The animation takes one number from the table and one from the list, multiplies them and adds the product to a bar. When a row is finished, one line of the shopping list is ready. The same six products can be done dish by dish. With the table turned on its side, the prices give the cost of one tray.",
  initial: { view: "rows", lasagne: 5, soup: 3 },
  seconds: 8,
  controls: [
    {
      choice: "view",
      label: "Order of the work",
      options: [
        { value: "rows", label: "Row by row" },
        { value: "columns", label: "Dish by dish" },
        { value: "cost", label: "Prices times recipes" },
      ],
    },
    { slider: "lasagne", label: "Trays of lasagne", min: 0, max: 10, step: 1, when: (p) => p.view !== "cost" },
    { slider: "soup", label: "Trays of soup", min: 0, max: 10, step: 1, when: (p) => p.view !== "cost" },
  ],
  steps: [
    { from: 0, to: 1, caption: "Take one row of recipes and lay it over the orders. Multiply pair by pair and add: $2\\times5 + 1\\times3 = 13$ kilos of flour. Each row gives one line of the shopping list." },
    { from: 0, to: 1, params: { view: "columns" }, caption: "The same six products in another order. First everything for the lasagne, then everything for the soup. The result is **5 times the first column plus 3 times the second**." },
    {
      from: 0,
      to: 1,
      params: { view: "cost" },
      predict: { question: "The shopping list costs 13 × 1 + 27 × 2 + 5 × 10 = 117. Another cook first works out the cost of one tray of each dish, and then multiplies by the orders. What does this cook get?", options: ["Less, because soup needs no cheese", "The same 117", "More, because lasagne is counted first"], answer: 1, reveal: "18 for a tray of lasagne and 9 for a tray of soup: 5 × 18 + 3 × 9 = 117." },
      caption: "The table is turned on its side: dishes are now the rows. Prices first or orders first, the total is the same.",
    },
  ],
  time: { name: "Products done", text: (t) => `${Math.floor(6 * t + 1e-9)} of 6` },
  world: ({ view, lasagne, soup }) => {
    const cost = view === "cost";
    const M = cost ? turned(RECIPES) : RECIPES;
    const v = cost ? PRICES : [lasagne, soup];
    const order: [number, number][] = [];
    if (view === "columns") v.forEach((_, j) => M.forEach((_, i) => order.push([i, j])));
    else M.forEach((_, i) => v.forEach((_, j) => order.push([i, j])));
    const [food, dishes] = [["Flour", "Tomatoes", "Cheese"], ["Lasagne", "Soup"]];
    return { M, v, rows: cost ? dishes : food, cols: cost ? food : dishes, right: cost ? "Price" : "Trays", out: cost ? "Per tray" : "Kilos", order, result: times(M, v) };
  },
  panels: ({ M, v, rows, cols, right, out, order, result }) => {
    /** how much of product (i, j) is in at time t */
    const part = (t: number, i: number, j: number) => phase(6 * t, order.findIndex(([a, b]) => a === i && b === j), order.findIndex(([a, b]) => a === i && b === j) + 0.7);
    const table: PanelSpec = {
      id: "table",
      label: "The table, the list beside it, and the result",
      height: 300,
      span: 7,
      draw: (p: Painter, t: number) => {
        const { ctx, ink } = p;
        const n = cols.length;
        const wide = p.w > 420;
        const label = wide ? 86 : 66;
        const cell = Math.min((p.w - label - (wide ? 84 : 52)) / (n + 2), 74);
        const tall = Math.min((p.h - 60) / 3, 58);
        const gap = wide ? 42 : 26;
        const total = label + cell * (n + 2) + 2 * gap;
        const x0 = Math.max((p.w - total) / 2, 0);
        const y0 = 44 + Math.max((p.h - 60 - 3 * tall) / 2, 0) + ((3 - M.length) * tall) / 2;
        const at = (k: number) => x0 + label + k * cell;
        const xv = at(n) + gap;
        const xr = xv + cell + gap;
        const now = order[Math.min(Math.floor(6 * t), 5)];
        const busy = t > 0 && t < 1;
        const small = wide ? 13 : 11.5;
        ctx.save();
        const box = (x: number, y: number, color: string, alpha: number) => {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.roundRect(x + 3, y + 3, cell - 6, tall - 6, 8);
          ctx.fill();
          ctx.globalAlpha = 1;
        };
        cols.forEach((c, j) => write(ctx, ink, c, at(j) + cell / 2, y0 - 16, ink.ink2, { size: small, weight: 500 }));
                write(ctx, ink, out, xr + cell / 2, y0 - 16, ink.theory, { size: small, weight: 600 });
        M.forEach((row, i) => {
          const y = y0 + i * tall;
          write(ctx, ink, rows[i], x0 + label - 8, y + tall / 2, ink.ink2, { align: "right", size: small, weight: 500 });
          row.forEach((m, j) => {
            const active = busy && now[0] === i && now[1] === j;
            box(at(j), y, active ? ink.drift : ink.ink3, active ? 0.75 : 0.12 + 0.18 * part(t, i, j));
            write(ctx, ink, num(m, 0), at(j) + cell / 2, y + tall / 2, active ? ink.sheet : ink.ink, { size: 17 });
          });
          const sum = row.reduce((s, m, j) => s + m * v[j] * (part(t, i, j) >= 1 ? 1 : 0), 0);
          box(xr, y, ink.theory, 0.18);
          write(ctx, ink, num(sum, 0), xr + cell / 2, y + tall / 2, ink.theory, { size: 18, weight: 700 });
        });
        const top = y0 + ((M.length - v.length) * tall) / 2;
        write(ctx, ink, right, xv + cell / 2, top - 16, ink.ink2, { size: small, weight: 500 });
        v.forEach((value, j) => {
          const active = busy && now[1] === j;
          box(xv, top + j * tall, active ? ink.drift : ink.ink3, active ? 0.75 : 0.12);
          write(ctx, ink, num(value, 0), xv + cell / 2, top + (j + 0.5) * tall, active ? ink.sheet : ink.ink, { size: 17 });
        });
        const middle = y0 + (M.length * tall) / 2;
        write(ctx, ink, "×", at(n) + gap / 2, middle, ink.ink2, { size: 18 });
        write(ctx, ink, "=", xv + cell + gap / 2, middle, ink.ink2, { size: 18 });
        ctx.restore();
      },
    };
    const high = Math.max(...result, 5) * 1.18;
    return [
      table,
      chart({
        id: "bars",
        label: "The result, built from its products",
        height: 300,
        span: 5,
        x: { min: 0, max: rows.length, ticks: [] },
        y: { min: 0, max: high, label: out === "Kilos" ? "Shopping list, kilos" : "Cost of one tray" },
        margin: { bottom: 30, left: 34 },
        draw: (p, t, ink) =>
          M.forEach((row, i) => {
            let base = 0;
            row.forEach((m, j) => {
              const top = base + m * v[j] * part(t, i, j);
              if (top > base) p.bars([i + 0.16], 0.68, [top], ink.drift, { base, alpha: [0.95, 0.6, 0.35][j], gap: 0 });
              base = top;
            });
          }),
        over: (p, t, ink) =>
          rows.forEach((r, i) => {
            const sum = M[i].reduce((s, m, j) => s + m * v[j] * part(t, i, j), 0);
            p.note(r, i + 0.5, 0, { dy: 18, align: "center", color: ink.ink2, weight: 500 });
            if (sum > 0) p.note(int(sum), i + 0.5, sum, { dy: -7, align: "center", color: ink.theory });
          }),
      }),
    ];
  },
  readouts: ({ M, v, order }, _, t) => {
    const k = Math.min(Math.floor(6 * t), 5);
    const [i, j] = order[k];
    return [
      { label: "This product", value: `${num(M[i][j], 0)} × ${num(v[j], 0)} = ${num(M[i][j] * v[j], 0)}`, ink: "drift" },
      { label: "This row so far", value: num(M[i].reduce((s, m, c) => s + (t >= 1 || order.findIndex(([a, b]) => a === i && b === c) < k ? m * v[c] : 0), 0), 0), ink: "theory" },
    ];
  },
  legend: ({ view }) => [
    { mark: "bar", ink: "drift", label: view === "cost" ? "One shade for each ingredient" : "Dark: lasagne. Light: soup" },
    { mark: "line", ink: "theory", label: "The result" },
  ],
});

const both = (a: number, b: number, angle: number) => Math.sqrt(Math.max(a * a + b * b + 2 * a * b * Math.cos(angle), 0));

/** Two risks as arrows. */
const riskArrows = scene<{ first: number; second: number }, null>({
  title: "Risks add like arrows",
  description: "On the left, the risk of one investment is drawn as a blue arrow, and the risk of the other is attached to its tip. The teal arrow from the start to the end is the risk of both together. The second arrow turns. When both point the same way, the correlation is 1 and the lengths add. At a right angle the correlation is 0. When the second arrow points backwards, the correlation is −1 and they cancel. On the right, the total risk is drawn against the correlation.",
  initial: { first: 10, second: 10 },
  seconds: 7,
  controls: [
    { slider: "first", label: "Risk of the first", min: 1, max: 15, step: 1, text: (v) => `${num(v, 0)}%` },
    { slider: "second", label: "Risk of the second", min: 1, max: 15, step: 1, text: (v) => `${num(v, 0)}%` },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "Two investments have nothing to do with each other. Each one alone would make your wealth swing by 10% a year. How much does it swing if you hold both?",
        min: 0,
        max: 30,
        step: 0.1,
        start: 20,
        truth: 14.1,
        format: (v) => `${num(v, 1)}%`,
        why: "Nothing in common means a right angle. The total is the long side: √(10² + 10²) = 14.1.",
      },
      caption: "The arrows start in line, with a total of 20%. The second one turns until they stand at a right angle. The cosine of the angle is the correlation.",
    },
    { from: 0, to: 1, caption: "Keep turning. Past the right angle the second risk works **against** the first. At a correlation of −1 the two cancel. Between the ends the risk falls slowly at first and quickly at the end." },
    { from: 0, to: Math.acos(-0.2) / Math.PI, params: { first: 12, second: 4 }, caption: "60% in stocks with 20% volatility is a risk of 12%. 40% in bonds with 10% is a risk of 4%. With a correlation of −0.2 the total is **11.87%**, less than the stocks alone." },
  ],
  time: { name: "Correlation", text: (t) => num(Math.cos(Math.PI * t), 2) },
  world: () => null,
  panels: (_, { first: a, second: b }) => {
    const reach = a + b;
    const arrows: PanelSpec = {
      id: "arrows",
      label: "The two risks as arrows, and their sum",
      height: 320,
      span: 6,
      draw: (p: Painter, t: number) => {
        const { ink } = p;
        const angle = Math.PI * t;
        const [w, h] = [p.w - 24, p.h - 56];
        const [left, right] = [Math.min(0, a - b) - 1, reach * 1.02];
        const scale = Math.min(w / (right - left), h / (b * 1.15 + 1.5));
        const midX = (left + right) / 2;
        const x = { min: midX - w / scale / 2, max: midX + w / scale / 2 };
        const y = { min: -h / scale * 0.14, max: (h / scale) * 0.86 };
        const plot = new Plot(p, x, y, { left: 12, right: 12, top: 28, bottom: 28 });
        const tip: [number, number] = [a + b * Math.cos(angle), b * Math.sin(angle)];
        const { ctx } = p;
        const arrow = (from: [number, number], to: [number, number], color: string, width: number) => {
          const [x1, y1, x2, y2] = [plot.x(from[0]), plot.y(from[1]), plot.x(to[0]), plot.y(to[1])];
          const long = Math.hypot(x2 - x1, y2 - y1);
          if (long < 2) return;
          const turn = Math.atan2(y2 - y1, x2 - x1);
          const head = Math.min(12, long);
          ctx.save();
          ctx.strokeStyle = ctx.fillStyle = color;
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2 - (head - 3) * Math.cos(turn), y2 - (head - 3) * Math.sin(turn));
          ctx.stroke();
          ctx.translate(x2, y2);
          ctx.rotate(turn);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-head, -head / 2);
          ctx.lineTo(-head, head / 2);
          ctx.fill();
          ctx.restore();
        };
        ctx.save();
        ctx.strokeStyle = ink.ink3;
        ctx.globalAlpha = 0.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(plot.x(a), plot.y(0), b * scale, -Math.PI, 0);
        ctx.stroke();
        ctx.restore();
        const lift = t < 0.04 || t > 0.96 ? 0.35 : 0;
        arrow([0, -lift], [tip[0], tip[1] - lift], ink.theory, 4);
        arrow([0, lift * 0.6], [a, lift * 0.6], ink.drift, 3);
        const over = t > 0.96 ? 3 * lift : lift * 0.6;
        arrow([a, over], [tip[0], tip[1] + over], ink.random, 3);
        plot.text("Risks as arrows", 2, 13, { color: ink.ink2, weight: 500 });
        plot.note(`First ${num(a, 0)}%`, a / 2, 0, { dy: 20, align: "center", color: ink.drift });
        plot.note(`Second ${num(b, 0)}%`, a + (b / 2) * Math.cos(angle), (b / 2) * Math.sin(angle), { dx: 10, dy: t > 0.85 ? -28 : t < 0.15 ? -18 : 0, color: ink.random });
      },
    };
    return [
      arrows,
      chart({
        id: "total",
        label: "Total risk against the correlation",
        height: 320,
        span: 6,
        x: { min: -1, max: 1, ticks: [-1, -0.5, 0, 0.5, 1], label: "Correlation", format: (v) => num(v, v % 1 ? 1 : 0) },
        y: { min: 0, max: reach * 1.12, label: "Risk of both together", format: (v) => `${num(v, 0)}%` },
        draw: (p, t, ink) => {
          p.rule("y", reach, { color: ink.ink3, width: 1.25 });
          const rho = Math.cos(Math.PI * t);
          const n = 160;
          const xs = Array.from({ length: n + 1 }, (_, i) => 1 - ((1 - rho) * i) / n);
          p.line(xs, xs.map((r) => both(a, b, Math.acos(Math.min(Math.max(r, -1), 1)))), { color: ink.theory, width: 2.75 });
        },
        over: (p, t, ink) => {
          const rho = Math.cos(Math.PI * t);
          p.note("Risks added up", -1, reach, { dx: 4, dy: 16, color: ink.ink2, weight: 500 });
          p.dot(rho, both(a, b, Math.PI * t), ink.theory);
        },
      }),
    ];
  },
  readouts: (_, { first, second }, t) => [
    { label: "Risk of both together", value: `${num(both(first, second, Math.PI * t), 2)}%`, ink: "theory" },
    { label: "The two risks added up", value: `${num(first + second, 0)}%`, ink: "drift" },
    { label: "Angle", value: `${num(180 * t, 0)}°`, ink: "random" },
  ],
  legend: () => [
    { mark: "line", ink: "drift", label: "First risk" },
    { mark: "line", ink: "random", label: "Second risk" },
    { mark: "line", ink: "theory", label: "Both together" },
  ],
});

const SECOND: Record<string, { K: number; T: number; name: string }> = {
  long: { K: 100, T: 2, name: "2-year calls" },
  half: { K: 100, T: 0.5, name: "6-month calls" },
  same: { K: 110, T: 0.25, name: "3-month calls, strike 110" },
};
const HOPS = 8;
type Lines = { a: number[]; b: number[]; path: [number, number][]; meet: [number, number] | null; x: [number, number]; y: [number, number]; left: { gamma: number; vega: number }[] };

/** Two equations as two lines. */
const twoLinesMeet = scene<{ second: string }, Lines>({
  title: "Two hedges at once",
  description: "The number of 3-month calls runs to the right, the number of a second option upwards. One line holds all mixes that remove the gamma, the other all mixes that remove the vega. A trader who fixes one risk at a time jumps from line to line. If the lines cross, the jumps close in on the crossing point, which a matrix finds in one step. If both options have the same expiry the lines are parallel, and the jumps run away.",
  initial: { second: "long" },
  seconds: 8,
  controls: [
    {
      choice: "second",
      label: "Second option",
      options: [
        { value: "long", label: "2 years, strike 100" },
        { value: "half", label: "6 months, strike 100" },
        { value: "same", label: "3 months, strike 110" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1 / HOPS,
      guess: {
        question: "You sold 1,000 one-year calls. You buy 3-month calls until your gamma is zero. How much of your vega is gone as well?",
        min: 0,
        max: 100,
        step: 1,
        start: 100,
        truth: 25,
        format: (v) => `${num(v, 0)}%`,
        why: "A short option has a lot of gamma and little vega. Removing the gamma takes 478 of them, and they bring only a quarter of the vega you need.",
      },
      caption: "The first jump goes to the blue line: the gamma is gone. The orange line, where the vega is gone, is still far away.",
    },
    { from: 0, to: 1, caption: "Now add 2-year calls until the vega is gone. That spoils the gamma, so sell some 3-month calls, and so on. The jumps close in on **273** and **644**, the one point on both lines." },
    {
      from: 0,
      to: 1,
      params: { second: "same" },
      predict: { question: "Take a second option with the same expiry as the first, 3 months, but another strike. What happens now?", options: ["It closes in, only slower", "It works at once", "It never works"], answer: 2, reveal: "The two lines are parallel. No mix removes both risks." },
      caption: "Every jump repairs one risk and brings the other one back. Nothing is gained. Among options with one expiry, the Black-Scholes vega is always the same multiple of gamma.",
    },
  ],
  time: { name: "Trades", text: (t) => `${Math.floor(HOPS * t + 1e-9)} of ${HOPS}` },
  world: ({ second }) => {
    const [one, two] = [call(100, 0.25), call(SECOND[second].K, SECOND[second].T)];
    const a = [one.gamma, two.gamma];
    const b = [one.vega, two.vega];
    const path: [number, number][] = [[0, 0]];
    for (let k = 0; k < HOPS; k++) {
      const [x, y] = path[k];
      path.push(k % 2 ? [x, (NEED.vega - b[0] * x) / b[1]] : [(NEED.gamma - a[1] * y) / a[0], y]);
    }
    const meet = second === "same" ? null : solve2(a, b, NEED.gamma, NEED.vega);
    const shown = second === "same" ? path.slice(0, 6) : [...path, meet!];
    const span = (k: 0 | 1): [number, number] => {
      const [low, high] = [Math.min(...shown.map((q) => q[k])), Math.max(...shown.map((q) => q[k]))];
      return [low - 0.12 * (high - low), high + 0.18 * (high - low)];
    };
    const left = path.map(([x, y]) => ({ gamma: Math.abs(1 - (a[0] * x + a[1] * y) / NEED.gamma), vega: Math.abs(1 - (b[0] * x + b[1] * y) / NEED.vega) }));
    return { a, b, path, meet, x: span(0), y: span(1), left };
  },
  panels: ({ a, b, path, meet, x, y, left }, { second }) => {
    const top = second === "same" ? 3.4 : second === "half" ? 1.1 : 1.1;
    return [
      chart({
        id: "mixes",
        label: "Mixes of the two options, with a line for each risk",
        height: 330,
        span: 7,
        x: { min: x[0], max: x[1], label: "3-month calls bought", format: (v) => int(v) },
        y: { min: y[0], max: y[1], label: `${SECOND[second].name} bought`, format: (v) => int(v) },
        margin: { left: 54 },
        draw: (p, t, ink) => {
          p.line([x[0], x[1]], x.map((v) => (NEED.gamma - a[0] * v) / a[1]), { color: ink.drift, width: 2.5 });
          p.line([x[0], x[1]], x.map((v) => (NEED.vega - b[0] * v) / b[1]), { color: ink.random, width: 2.5 });
          const k = Math.min(Math.floor(HOPS * t), HOPS - 1);
          const f = phase(HOPS * t - k, 0, 0.75);
          const here: [number, number] = [path[k][0] + (path[k + 1][0] - path[k][0]) * f, path[k][1] + (path[k + 1][1] - path[k][1]) * f];
          const walked = [...path.slice(0, k + 1), here];
          p.line(walked.map((q) => q[0]), walked.map((q) => q[1]), { color: ink.ink, width: 1.75, dash: [5, 4] });
          p.dot(...here, ink.ink, 5);
        },
        over: (p, t, ink) => {
          if (meet && t > 0.5) {
            p.dot(...meet, ink.theory, 5);
            p.note(`${int(meet[0])} and ${int(meet[1])}`, ...meet, { dx: 10, dy: -8, color: ink.theory });
          }
        },
      }),
      chart({
        id: "left",
        label: "How much of each risk is left after each trade",
        height: 330,
        span: 5,
        x: { min: 0, max: HOPS, ticks: [0, 2, 4, 6, 8], label: "Trades" },
        y: { min: 0, max: top, label: "Risk left, share of the start", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const k = Math.floor(HOPS * t + 1e-9);
          const at = Array.from({ length: k + 1 }, (_, i) => i);
          p.line(at, at.map((i) => left[i].gamma), { color: ink.drift, width: 2.25 });
          p.line(at, at.map((i) => left[i].vega), { color: ink.random, width: 2.25 });
        },
        over: (p, t, ink) => {
          const k = Math.floor(HOPS * t + 1e-9);
          for (let i = 0; i <= k; i++) {
            if (left[i].gamma <= top) p.dot(i, left[i].gamma, ink.drift, 3.5);
            if (left[i].vega <= top) p.dot(i, left[i].vega, ink.random, 3.5);
          }
        },
      }),
    ];
  },
  readouts: ({ path, left }, _, t) => {
    const k = Math.floor(HOPS * t + 1e-9);
    return [
      { label: "Mix now", value: `${int(path[k][0])} and ${int(path[k][1])}`, ink: "theory" },
      { label: "Gamma left", value: pct(left[k].gamma, 1), ink: "drift" },
      { label: "Vega left", value: pct(left[k].vega, 1), ink: "random" },
    ];
  },
  legend: () => [
    { mark: "line", ink: "drift", label: "No gamma left" },
    { mark: "line", ink: "random", label: "No vega left" },
    { mark: "dash", ink: "ink", label: "One risk at a time" },
  ],
});

export const scenes = { "canteen-order": canteenOrder, "risk-arrows": riskArrows, "two-lines-meet": twoLinesMeet };
