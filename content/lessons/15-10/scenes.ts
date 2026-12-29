import type { Painter } from "@/lib/engine/draw";
import type { PanelSpec } from "@/components/engine/Stage";
import { chart, phase, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { backwards, forwards, INPUTS, monthlyVegas, multiplications, type Name, sheet, SIZE, TABLES, TRIP, workFor } from "./maths";

/* ---------- the trip sheet ---------- */

/** Column and row of each line on the picture, and when a walk reaches it. */
const PLACE: Record<Name, { x: number; y: number; there: number; back: number }> = {
  km: { x: 0, y: 0, there: 0, back: 4 },
  perKm: { x: 0, y: 1, there: 0, back: 4 },
  hours: { x: 0, y: 2, there: 0, back: 4 },
  wage: { x: 0, y: 3, there: 0, back: 4 },
  pupils: { x: 1, y: 4, there: 0, back: 2 },
  entry: { x: 2, y: 5, there: 0, back: 1 },
  fuel: { x: 1, y: 0.5, there: 1, back: 3 },
  driver: { x: 1, y: 2.5, there: 1, back: 3 },
  coach: { x: 2, y: 1.5, there: 2, back: 2 },
  share: { x: 3, y: 2.6, there: 3, back: 1 },
  price: { x: 4, y: 3.8, there: 4, back: 0 },
};
const LABEL: Record<Name, string> = {
  km: "km", perKm: "per km", hours: "hours", wage: "wage", pupils: "pupils", entry: "entry",
  fuel: "fuel", driver: "driver", coach: "coach", share: "share", price: "price",
};
const NAMES = Object.keys(PLACE) as Name[];
const short = (v: number) => num(v, Number.isInteger(v) ? 0 : 2);

const trip = scene<{ way: string; moved: Name; pupils: number }, { values: Record<Name, number>; slopes: Partial<Record<Name, number>> }>({
  title: "The trip sheet, read backwards",
  description:
    "A sheet with eleven boxes shows how the price of a school trip is worked out. Six inputs stand on the left and below: kilometres, cost per kilometre, hours, wage, pupils and entry fee. Arrows lead over the fuel, the driver, the coach and the share of each pupil to the price. A walk forwards starts at one input and writes in each box how much it changes. It ends with one slope at the price. A walk backwards starts at the price and writes in each box how much the price changes if this box changes. It ends with six slopes, one at each input.",
  initial: { way: "forwards", moved: "perKm", pupils: 30 },
  seconds: 7,
  controls: [
    { choice: "way", label: "Walk", options: [{ value: "forwards", label: "forwards, from one input" }, { value: "back", label: "back, from the price" }] },
    { when: ({ way }) => way === "forwards", choice: "moved", label: "Input for the walk forwards", options: INPUTS.map((n) => ({ value: n, label: LABEL[n] })) },
    { slider: "pupils", label: "Pupils", min: 10, max: 50, step: 1, text: (v) => `${v}` },
  ],
  steps: [
    { from: 0, to: 1, caption: "Blue: how much each box rises if the cost per km rises by 1. The fuel rises by 200, the coach by 200, the share by 6.67, and so does the price. **One walk, one slope.**" },
    {
      from: 0,
      to: 1,
      params: { way: "back" },
      predict: {
        question: "You want all six slopes: how the price reacts to the kilometres, the cost per km, the hours, the wage, the pupils and the entry fee. How many walks through the sheet do you need?",
        options: ["Six, one for each input", "Two", "One"],
        answer: 2,
        reveal: "Start at the price and ask in each box: if *this* changes by 1, how much does the price change? Each answer uses the one before it.",
      },
      caption: "Now the blue numbers belong to the price. If the coach costs 1 more, the price rises by 0.03, wherever that 1 comes from. So the four inputs behind the coach share this work.",
    },
    { from: 0, to: 1, params: { way: "back", pupils: 15 }, caption: "The same walk with 15 pupils. One more pupil now saves 1.87 instead of 0.47. **Slopes belong to one set of inputs.** If the inputs change, walk again." },
  ],
  time: { name: "Walk", text: (t, _, { way }) => (way === "back" ? `${Math.round(100 * t)}% of the walk back` : `${Math.round(100 * t)}% of the walk forwards`) },
  world: ({ way, moved, pupils }) => {
    const input = { ...TRIP, pupils };
    return { values: sheet(input).values, slopes: way === "back" ? backwards(input) : forwards(input, moved) };
  },
  panels: ({ values, slopes }, { way, pupils }) => {
    const back = way === "back";
    const panel: PanelSpec = {
      id: "sheet",
      label: "The sheet of the trip as boxes and arrows",
      height: 340,
      span: 12,
      draw: (p: Painter, t: number) => {
        const { ctx, ink } = p;
        const wide = p.w > 480;
        const box = { w: Math.min(p.w * 0.165, 118), h: Math.min((p.h - 20) / 6 - 10, 42) };
        const at = (n: Name) => ({
          x: 4 + box.w / 2 + (PLACE[n].x / 4) * (p.w - 8 - box.w),
          y: 10 + box.h / 2 + (PLACE[n].y / 5) * (p.h - 20 - box.h),
        });
        /** How far the walk has come at this box, from 0 to 1. */
        const known = (n: Name) => phase(t * 5, back ? PLACE[n].back : PLACE[n].there, (back ? PLACE[n].back : PLACE[n].there) + 0.8);
        const write = (text: string, x: number, y: number, color: string, size: number, weight = 500) => {
          ctx.font = `${weight} ${size}px ${ink.font}`;
          ctx.fillStyle = color;
          ctx.fillText(text, x, y);
        };
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const { to, from } of sheet({ ...TRIP, pupils }).steps) {
          for (const [n] of from) {
            const [a, b] = [at(n), at(to)];
            const used = known(back ? n : to) * ((slopes[back ? to : n] ?? 0) !== 0 ? 1 : 0);
            for (const [color, alpha, thick] of [[ink.ink3, 0.55, 1.25], [ink.drift, used, 2.75]] as const) {
              if (alpha === 0) continue;
              ctx.globalAlpha = alpha;
              ctx.strokeStyle = color;
              ctx.lineWidth = thick;
              ctx.beginPath();
              ctx.moveTo(a.x + box.w / 2, a.y);
              ctx.lineTo(b.x - box.w / 2, b.y);
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
          }
        }
        for (const n of NAMES) {
          const { x, y } = at(n);
          const seen = known(n);
          const slope = slopes[n] ?? 0;
          ctx.fillStyle = ink.sheet;
          ctx.beginPath();
          ctx.roundRect(x - box.w / 2, y - box.h / 2, box.w, box.h, 8);
          ctx.fill();
          const active = seen > 0 && slope !== 0;
          ctx.globalAlpha = active ? 0.2 * seen : 0.1;
          ctx.fillStyle = active ? ink.drift : ink.ink3;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.lineWidth = n === "price" ? 2 : 1;
          ctx.strokeStyle = n === "price" ? ink.ink2 : ink.line;
          ctx.stroke();
          const size = wide ? 13 : 10.5;
          write(wide ? `${LABEL[n]}  ${short(values[n])}` : LABEL[n], x, y - box.h * 0.22 * (wide ? seen : 1), ink.ink2, size);
          if (!wide && seen < 0.5) write(short(values[n]), x, y + box.h * 0.22, ink.ink, size + 1, 600);
          if (seen >= 0.5) write(slope === 0 ? "0" : num(slope, 2), x, y + box.h * 0.22, slope === 0 ? ink.ink3 : ink.drift, size + 2, 700);
        }
        ctx.restore();
      },
    };
    return [panel];
  },
  readouts: ({ values, slopes }, { way, moved }, t) => [
    { label: "Price per pupil", value: num(values.price, 2) },
    {
      label: "Slopes of the price, so far",
      value: way === "back" ? `${INPUTS.filter((n) => t * 5 >= PLACE[n].back + 0.4).length} of 6` : t * 5 >= PLACE.price.there + 0.4 ? "1 of 6" : "0 of 6",
      ink: "drift",
    },
    way === "back"
      ? { label: "Slope in the pupils", value: t * 5 >= PLACE.pupils.back + 0.4 ? num(slopes.pupils ?? 0, 2) : "not yet" }
      : { label: `Slope in: ${LABEL[moved]}`, value: t * 5 >= PLACE.price.there + 0.4 ? num(slopes.price ?? 0, 2) : "not yet" },
  ],
  legend: ({ way }) => [
    { mark: "line", ink: "drift", label: way === "back" ? "How much the price changes if this box rises by 1" : "How much this box changes if the input rises by 1" },
  ],
});

/* ---------- which end first ---------- */

const SHAPES = { "many-in": { results: 1, inputs: SIZE }, "many-out": { results: SIZE, inputs: 1 }, "many-both": { results: SIZE, inputs: SIZE } };
type Shape = keyof typeof SHAPES;
const doneAt = (t: number) => Math.min(TABLES, Math.floor(t * TABLES + 1e-9));

const order = scene<{ shape: Shape }, { back: number[]; forth: number[] }>({
  title: "Which end first?",
  description:
    "Two rows show the same chain of tables. In the upper row the multiplication starts at the end of the result, in the lower row at the end of the inputs. With one result and a hundred inputs, the finished part of the upper row stays a thin strip, while the finished part of the lower row is a full table of a hundred by a hundred. A chart beside it counts the multiplications on a log axis. The upper way ends at 120 thousand, the lower one at 11 million. With one input and a hundred results, the roles are exchanged.",
  initial: { shape: "many-in" },
  seconds: 7,
  controls: [
    {
      choice: "shape",
      label: "The chain",
      options: [
        { value: "many-in", label: "100 inputs, 1 result" },
        { value: "many-out", label: "1 input, 100 results" },
        { value: "many-both", label: "100 inputs, 100 results" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A row of 100 numbers is multiplied by twelve tables of 100 by 100. If you start at the far end, with table times table, it takes 11,010 thousand multiplications. How many thousand does it take if you start with the row?",
        min: 0,
        max: 12_000,
        step: 10,
        start: 11_010,
        truth: 120,
        format: (v) => `${int(v)} thousand`,
        why: "Row times table is again a row, and costs $100 \\times 100$. That happens twelve times. Table times table costs $100 \\times 100 \\times 100$. **The result is the same, the work differs by a factor of 92.**",
      },
      caption: "Above, the finished part stays a thin strip. Below, it is a full table until the last step.",
    },
    {
      from: 0,
      to: 1,
      params: { shape: "many-out" },
      predict: {
        question: "Now one input moves 100 results, such as one share price and 100 options on it. The first table is 100 by 100, and the last one is a column. Which end should you start from?",
        options: ["From the result, as before", "From the input", "It makes no difference"],
        answer: 1,
        reveal: "Start where the chain is thin. A column stays a column on the whole way.",
      },
      caption: "The two ways have changed places: 120 thousand from the input, 11 million from the results.",
    },
    { from: 0, to: 1, params: { shape: "many-both" }, caption: "100 inputs and 100 results. No end is thin. Both ways cost 12 million, and the two curves lie on top of each other." },
  ],
  time: { name: "Products", text: (t) => `${doneAt(t)} of ${TABLES} products` },
  world: ({ shape }) => {
    const { results, inputs } = SHAPES[shape];
    return { back: multiplications(results, inputs, "result"), forth: multiplications(results, inputs, "inputs") };
  },
  panels: ({ back, forth }, { shape }) => {
    const { results, inputs } = SHAPES[shape];
    /** Sizes on the picture: a side of 100 is a full side, a side of 1 a thin one. */
    const long = (v: number, side: number) => (v === 1 ? Math.max(4, side * 0.16) : side);
    const tables: PanelSpec = {
      id: "tables",
      label: "The chain of tables, multiplied from both ends",
      height: 320,
      span: 7,
      draw: (p: Painter, t: number) => {
        const { ctx, ink } = p;
        const done = doneAt(t);
        const gap = 3;
        const side = Math.min((p.w - 8) / (TABLES + 1) - gap, p.h / 5);
        ctx.save();
        ctx.textBaseline = "middle";
        const block = (x: number, middle: number, w: number, h: number, color: string, alpha: number) => {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.roundRect(x, middle - h / 2, w, h, 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        };
        [
          { name: "From the result", from: "result", y: p.h * 0.27, color: ink.drift, count: back },
          { name: "From the inputs", from: "inputs", y: p.h * 0.77, color: ink.random, count: forth },
        ].forEach(({ name, from, y, color, count }) => {
          ctx.textAlign = "left";
          ctx.font = `600 13px ${ink.font}`;
          ctx.fillStyle = color;
          ctx.fillText(name, 4, y - side / 2 - 30);
          ctx.font = `500 12px ${ink.font}`;
          ctx.fillStyle = ink.ink2;
          ctx.fillText(`${int(count[done])} multiplications`, 4, y - side / 2 - 13);
          // Table k = 0 is the one at the result, table 12 the one at the inputs
          for (let k = 0; k <= TABLES; k++) {
            const h = k === 0 ? long(results, side) : side;
            const w = k === TABLES ? long(inputs, side) : side;
            const merged = from === "result" ? k <= done : k >= TABLES - done;
            if (done > 0 && merged) {
              // What has been multiplied leaves a trace
              ctx.strokeStyle = ink.line;
              ctx.lineWidth = 1;
              ctx.strokeRect(4 + k * (side + gap) + 0.5, y - h / 2 + 0.5, w - 1, h - 1);
              continue;
            }
            block(4 + k * (side + gap), y, w, h, ink.ink3, 0.38);
          }
          if (done === 0) return;
          const [a, b] = from === "result" ? [0, done] : [TABLES - done, TABLES];
          const h = a === 0 ? long(results, side) : side;
          const w = b === TABLES ? long(inputs, side) : side;
          const x = 4 + (from === "result" ? b : a) * (side + gap);
          block(x, y, w, h, color, 0.95);
        });
        ctx.restore();
      },
    };
    const steps = range(1, TABLES, TABLES - 1);
    return [
      tables,
      chart({
        id: "count",
        label: "Multiplications so far, on a log axis",
        height: 320,
        span: 5,
        x: { min: 0, max: TABLES, ticks: [0, 4, 8, 12], label: "Products done" },
        y: { min: 5000, max: 3e7, log: true, ticks: [1e4, 1e5, 1e6, 1e7], format: (v) => (v >= 1e6 ? `${v / 1e6}M` : `${v / 1e3}k`), label: "Multiplications (log scale)" },
        draw: (p, t, ink) => {
          const n = doneAt(t);
          for (const [count, color] of [[forth, ink.random], [back, ink.drift]] as const) {
            p.line(steps, count.slice(1), { color, width: 2.75, count: n });
            if (n > 0) p.dot(n, count[n], color, 5);
          }
        },
      }),
    ];
  },
  readouts: ({ back, forth }, _, t) => {
    const n = doneAt(t);
    return [
      { label: "From the result", value: int(back[n]), ink: "drift" },
      { label: "From the inputs", value: int(forth[n]), ink: "random" },
      { label: "Ratio", value: n === 0 ? "not yet" : num(Math.max(back[n], forth[n]) / Math.min(back[n], forth[n]), 0) },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Finished part, from the result" },
    { mark: "line", ink: "random", label: "Finished part, from the inputs" },
    { mark: "bar", ink: "ink3", label: "Table that still waits" },
  ],
});

/* ---------- the work for all slopes ---------- */

type Way = "bumps" | "forwards" | "back";
const MOST = 100;
const MONTHS = 12;
const COUNT = 2 + MONTHS;
const NAME: Record<Way, string> = { bumps: "bumps up and down", forwards: "walks forwards", back: "one walk back" };
const sizes = Array.from(range(3, MOST, MOST - 3));

const work = scene<{ way: Way; seed: number }, { vegas: Float64Array; lines: Record<Way, number[]> }>({
  title: "All slopes at once",
  description:
    "On the left, twelve bars show how the price of a call on an average reacts to the volatility of each month. With bumps, the bars appear one after the other, each after two more prices. With the walk back, all bars appear within the work of about four prices, the last month first. On the right, the work for all slopes is drawn against the number of inputs. The lines of the bumps and of the walks forwards rise steadily, to 201 and 320 prices for a hundred inputs. The line of the walk back stays flat near four.",
  initial: { way: "back", seed: 9 },
  seconds: 8,
  controls: [
    {
      choice: "way",
      label: "Method",
      options: [
        { value: "back", label: "one walk back" },
        { value: "bumps", label: "bumps up and down" },
        { value: "forwards", label: "walks forwards" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A program needs 1 second for a price that depends on 100 inputs. You want the price and its slopes in all 100 inputs. A bump up and one down for each input takes 201 seconds. How many seconds does a walk back take?",
        min: 1,
        max: 201,
        step: 1,
        start: 100,
        truth: 4,
        format: (v) => `${num(v, 0)} s`,
        why: "Each step of the program is visited once on the way back, with one product and one sum per arrow. **The number of inputs does not appear in that count.**",
      },
      caption: "Right: the work for all slopes as the number of inputs grows. The blue line stays flat.",
    },
    { from: 0, to: 1, params: { way: "bumps" }, caption: "Left: 12 of the 14 slopes of a call on an average. With bumps they come one by one, and the last is there after 29 prices. The walk back needed 4." },
    { from: 0, to: 1, params: { way: "forwards" }, caption: "Walks forwards are exact, but each one follows a single input. By this count 14 of them cost as much as 45 prices, more than bumps." },
  ],
  time: { name: "Work", text: (t, _, { way }) => `${num(1 + t * (workFor(COUNT)[way] - 1), 1)} prices` },
  world: ({ seed }) => {
    const all = sizes.map(workFor);
    return { vegas: monthlyVegas(createRng(seed), 6000), lines: { bumps: all.map((w) => w.bumps), forwards: all.map((w) => w.forwards), back: all.map((w) => w.back) } };
  },
  panels: ({ vegas, lines }, { way }) => [
    chart({
      id: "vegas",
      label: "Slope of the price in the volatility of each month",
      height: 320,
      span: 6,
      x: { min: 0.4, max: MONTHS + 0.6, ticks: [1, 3, 6, 9, 12], label: "Month" },
      y: { min: 0, max: 6, label: "Vega of each month" },
      draw: (p, t, ink) => {
        // Two of the fourteen slopes, share and rate, are found first and not drawn
        const shown = Array.from(vegas, (v, m) => {
          const turn = way === "back" ? (MONTHS - 1 - m) / (MONTHS + 1) : (m + 2) / COUNT;
          return Math.max(0, v) * phase(t, turn, turn + 1 / (MONTHS + 2));
        });
        shown.forEach((v, m) => v > 0 && p.bars([m + 0.6], 0.8, [v], ink.drift, { alpha: 0.75 }));
      },
    }),
    chart({
      id: "work",
      label: "Work for all slopes against the number of inputs",
      height: 320,
      span: 6,
      x: { min: 0, max: MOST, ticks: [0, 25, 50, 75, 100], label: "Number of inputs" },
      y: { min: 0, max: 330, label: "Work, in prices" },
      draw: (p, t, ink) => {
        const n = Math.max(1, Math.round(t * sizes.length));
        for (const [name, color] of [["forwards", ink.theory], ["bumps", ink.random], ["back", ink.drift]] as const) {
          p.line(sizes, lines[name], { color, width: name === way ? 3.5 : 2, alpha: name === way ? 1 : 0.6, count: n });
          if (t > 0) p.dot(sizes[n - 1], lines[name][n - 1], color, name === way ? 5 : 3.5);
        }
      },
    }),
  ],
  readouts: ({ lines }, { way }, t) => [
    { label: "Method", value: NAME[way] },
    { label: "Work for 14 inputs", value: `${num(workFor(COUNT)[way], 0)} prices` },
    { label: "Work for 100 inputs", value: t < 1 ? "not yet" : `${num(lines[way][lines[way].length - 1], 0)} prices` },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "One walk back" },
    { mark: "line", ink: "random", label: "Bumps up and down" },
    { mark: "line", ink: "theory", label: "Walks forwards" },
  ],
});

export const scenes = { "trip-sheet-backwards": trip, "which-end-first": order, "all-slopes-at-once": work };
