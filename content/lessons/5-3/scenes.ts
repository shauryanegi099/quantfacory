import type { Painter } from "@/lib/engine/draw";
import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { blackScholes } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";
import { above, averageHeight, coinLayers, COINS, coinTotal, curves, RATE, sums } from "./maths";

/** Colour a rectangle given in the units of the chart. */
function box({ ctx }: Painter, [x0, x1]: [number, number], [y0, y1]: [number, number], color: string, alpha: number, edge?: string) {
  if (x1 <= x0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x0, y1, x1 - x0, y0 - y1);
  if (edge) {
    ctx.globalAlpha = 0.95;
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.25;
    ctx.strokeRect(x0 + 0.6, y1 + 0.6, x1 - x0 - 1.2, y0 - y1 - 1.2);
  }
  ctx.restore();
}

const LAYERS = coinLayers();
const WAYS = { order: "one by one", sorted: "sorted by value", layers: "in layers" };

/** 100 coins, counted in the order they lie, by value, or in layers. */
const sortTheCoins = scene<{ way: keyof typeof WAYS; seed: number }, { value: number[]; place: number[]; steps: { x: number[]; y: number[] } }>({
  title: "Three ways to count a heap of coins",
  description:
    "A hundred coins stand in a row, each drawn as a bar as high as its value: 1, 2, 5 or 10. First they are counted one by one in the order in which they lie, and the total climbs in a ragged line to 300. Then they are sorted by value into four blocks, and four products give the same 300. Then the sorted coins are cut into four horizontal layers, and the layers again add up to 300.",
  initial: { way: "order", seed: 4 },
  seconds: 9,
  controls: [
    { choice: "way", label: "Count", options: Object.entries(WAYS).map(([value, label]) => ({ value: value as keyof typeof WAYS, label })) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A heap of 100 coins: 40 are worth 1, 30 are worth 2, 20 are worth 5 and 10 are worth 10. What is a coin worth on average?",
        min: 1,
        max: 10,
        start: 4.5,
        step: 0.1,
        truth: 3,
        format: (v) => num(v, 1),
        why: "The coins add up to 300. The plain average of 1, 2, 5 and 10 is 4.5, but the small coins are far more common.",
      },
      caption: "One by one, in the order in which they lie: a hundred additions. This is how you learned to compute the area under a curve, **from left to right**.",
    },
    {
      from: 0,
      to: 1,
      params: { way: "sorted" },
      caption: "Now sort first. Each value once, times **how many coins have it**: $1\\cdot40 + 2\\cdot30 + 5\\cdot20 + 10\\cdot10 = 300$. The order of the coins plays no part any more.",
    },
    {
      from: 0,
      to: 1,
      params: { way: "layers" },
      predict: { question: "Cut the sorted coins into horizontal layers. How many coins reach above the value 2?", options: ["20", "30", "60"], answer: 1, reveal: "The 5s and the 10s: 20 + 10 = 30." },
      caption: "Every coin is worth more than 0, 60 more than 1, 30 more than 2, and 10 more than 5. Height of each layer times its number of coins: $100 + 60 + 90 + 50 = 300$.",
    },
  ],
  time: { name: "Counted", text: (t, _, { way }) => (way === "order" ? `${int(t * 100)} of 100 coins` : `${Math.floor(phase(t, 0.3, 1) * 4 + 1e-9)} of 4 ${way === "sorted" ? "values" : "layers"}`) },
  world: ({ way, seed }) => {
    const sortedValues = COINS.flatMap(([v, n]) => new Array<number>(n).fill(v));
    // place[i] is where coin i of the sorted row lies in the heap
    const place = sortedValues.map((_, i) => i);
    const rng = createRng(seed);
    for (let i = place.length - 1; i > 0; i--) {
      const j = Math.floor(rng.uniform() * (i + 1));
      [place[i], place[j]] = [place[j], place[i]];
    }
    const x = [0];
    const y = [0];
    if (way === "order") {
      const lying = new Array<number>(100);
      sortedValues.forEach((v, i) => (lying[place[i]] = v));
      lying.forEach((v, i) => (x.push(i + 1), y.push(y[i] + v)));
    } else {
      const parts = way === "sorted" ? COINS.map(([v, n]) => v * n) : LAYERS.map((l) => (l.to - l.from) * l.count);
      parts.forEach((v, i) => (x.push(i + 1), y.push(y[i] + v)));
    }
    return { value: sortedValues, place, steps: { x, y } };
  },
  panels: ({ value, place, steps }, { way }) => {
    const total = steps.x.length - 1;
    const counted = (t: number) => Math.floor((way === "order" ? t : phase(t, 0.3, 1)) * total + 1e-9);
    return [
      chart({
        id: "coins",
        label: "A hundred coins, each as a bar as high as its value",
        height: 320,
        span: 7,
        x: { min: 0, max: 100, label: way === "order" ? "Coins, in the order in which they lie" : "Coins, sorted by value", ticks: [0, 20, 40, 60, 80, 100] },
        y: { min: 0, max: 11.5, label: "Value of the coin", ticks: [0, 1, 2, 5, 10] },
        draw: (p, t, ink) => {
          const move = way === "order" ? 0 : ease(phase(t, 0, 0.25));
          const n = counted(t);
          const at = value.map((_, i) => place[i] * (1 - move) + i * move);
          value.forEach((v, i) => {
            const done = way === "order" ? place[i] < n : way === "sorted" && COINS.findIndex((c) => c[0] === v) < n;
            p.bars([at[i]], 1, [v], done ? ink.drift : ink.ink3, { alpha: done ? 0.95 : 0.4, gap: 0.6 });
          });
          if (way === "layers")
            LAYERS.slice(0, n).forEach((l) => box(p.p, [p.x(100 - l.count), p.x(100)], [p.y(l.from), p.y(l.to)], ink.theory, 0.5, ink.theory));
        },
        over: (p, t, ink) => {
          const n = counted(t);
          let from = 0;
          if (way === "sorted")
            COINS.forEach(([v, c], i) => {
              if (i < n) p.note(`${v} × ${c}`, Math.min(from + c / 2, 92), v, { dy: -9, align: "center", color: ink.drift });
              from += c;
            });
          if (way === "layers") LAYERS.slice(0, n).forEach((l, i) => {
              // There is no room to the left of the first layer.
              if (i) p.note(`${l.to - l.from} × ${l.count}`, 100 - l.count, (l.from + l.to) / 2, { dx: -7, dy: 4, align: "right", color: ink.theory });
              else p.note(`${l.to} × ${l.count}`, 0, l.to, { dx: 4, dy: -9, color: ink.theory });
            });
        },
      }),
      chart({
        id: "total",
        label: "Total so far against the number of sums done",
        height: 320,
        span: 5,
        x: { min: 0, max: total, label: way === "order" ? "Coins added" : way === "sorted" ? "Values added" : "Layers added", ticks: way === "order" ? [0, 25, 50, 75, 100] : [0, 1, 2, 3, 4] },
        y: { min: 0, max: 330, label: "Total so far", ticks: [0, 100, 200, 300] },
        draw: (p, t, ink) => {
          p.rule("y", coinTotal, { color: ink.theory, width: 1.75 });
          p.line(steps.x, steps.y, { color: way === "layers" ? ink.theory : ink.drift, width: 2.75, count: counted(t) + 1 });
        },
        over: (p, t, ink) => {
          const n = counted(t);
          const color = way === "layers" ? ink.theory : ink.drift;
          if (way !== "order") for (let i = 1; i <= n; i++) p.dot(steps.x[i], steps.y[i], color);
          else p.dot(steps.x[n], steps.y[n], color);
          p.note("300", 0, coinTotal, { dx: 6, dy: -8, color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ steps }, { way }, t) => {
    const total = steps.x.length - 1;
    const n = Math.floor((way === "order" ? t : phase(t, 0.3, 1)) * total + 1e-9);
    return [
      { label: "Total so far", value: int(steps.y[n]), theory: "300", ink: way === "layers" ? "theory" : "drift" },
      { label: "Sums done", value: `${n} of ${total}` },
      { label: "Average coin", value: n === total ? num(coinTotal / 100, 2) : "not yet known" },
    ];
  },
  legend: ({ way }) => (way === "layers" ? [{ mark: "bar", ink: "theory", label: "Layers counted" }] : [{ mark: "bar", ink: "drift", label: "Coins counted" }]),
});

const CUTS = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 72];
const cut = (t: number) => Math.min(Math.floor(t * CUTS.length), CUTS.length - 1);

/** The same average height, squeezed by upright strips and by flat layers. */
const stripsOrLayers = scene<{ f: string }, { cuts: ReturnType<typeof sums>[]; exact: number; x: Float64Array; y: Float64Array | null; wild: { x: number; q: number }[] }>({
  title: "Strips or layers",
  description:
    "The same curve twice. In the first picture the area under it is cut into upright strips, in the second into flat layers. In both a dark part surely lies under the curve and a pale part is not settled. With more cuts the pale part shrinks in both, and a third chart shows how both sums close in on the same number. Then comes a function that is 1 at every fraction and 0 elsewhere. The strips never settle, since every strip contains points of both kinds. The layers settle at once, because the set of fractions has length 0.",
  initial: { f: "square" },
  seconds: 11,
  controls: [
    {
      choice: "f",
      label: "The function",
      options: [
        { value: "square", label: "x²" },
        { value: "hills", label: "two hills" },
        { value: "wild", label: "1 on every fraction, else 0" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The curve x² runs from the bottom left corner of a square to the top right corner. What share of the square lies under it?",
        min: 0,
        max: 100,
        start: 50,
        truth: 33,
        format: (v) => `${int(v)}%`,
        why: "The integral of x² from 0 to 1 is 1/3. Strips and layers both close in on it.",
      },
      caption: "The dark part surely lies under the curve, the pale part is open. More cuts, less pale. **Both ways of cutting find the same area.**",
    },
    {
      from: 0,
      to: 1,
      params: { f: "hills" },
      caption: "Look at one flat layer in the second picture. Its base is the set of all $x$ where the curve is above that level, and here it has **several pieces**. We only need the length of that set. That is what a measure gives us.",
    },
    {
      from: 0,
      to: 1,
      params: { f: "wild" },
      predict: { question: "This function is 1 at every fraction and 0 everywhere else. How far do the strips get?", options: ["They settle at 0", "They settle at 1/2", "They never settle"], answer: 2, reveal: "Every strip, however thin, holds fractions and other points. So the lowest value is 0 and the highest is 1 in each." },
      caption: "The layers need one question only: how long is the set where the function is above the level? It is the set of fractions, and its length is 0. So **the average is 0**, at the first cut.",
    },
  ],
  time: { name: "Cuts", text: (t) => int(CUTS[cut(t)]) },
  world: ({ f }) => {
    const wild = f === "wild";
    const x = range(0, 1, 360);
    return {
      cuts: CUTS.map((n) => sums(f, n)),
      exact: averageHeight(f),
      x,
      y: wild ? null : x.map(curves[f]),
      wild: Array.from({ length: 24 }, (_, q) => Array.from({ length: q + 1 }, (_, p) => ({ x: (p + 1) / (q + 2), q: q + 2 }))).flat(),
    };
  },
  panels: ({ cuts, exact, x, y, wild }, { f }) => {
    const axes = {
      height: 300,
      x: { min: 0, max: 1, label: "x", ticks: [0, 0.25, 0.5, 0.75, 1], format: (v: number) => num(v, v % 1 ? 2 : 0) },
      y: { min: -0.04, max: 1.08, ticks: [0, 0.5, 1], format: (v: number) => num(v, v % 1 ? 1 : 0) },
    };
    /** the function itself, on top of the pieces */
    const over = (p: Parameters<NonNullable<Parameters<typeof chart>[0]["draw"]>>[0], ink: Painter["ink"]) => {
      if (y) return p.line(x, y, { color: ink.ink, width: 2 });
      const { ctx } = p.p;
      ctx.save();
      ctx.fillStyle = ink.random;
      for (const d of wild) {
        ctx.beginPath();
        ctx.arc(p.x(d.x), p.y(1), Math.max(3.2 - d.q * 0.09, 1.1), 0, 7);
        ctx.fill();
      }
      ctx.restore();
      p.line([0, 1], [0, 0], { color: ink.ink, width: 2 });
    };
    return [
      chart({
        ...axes,
        id: "strips",
        label: "The area under the function, cut into upright strips",
        span: 4,
        y: { ...axes.y, label: "Upright strips" },
        draw: (p, t, ink) => {
          const n = CUTS[cut(t)];
          const { min, max } = cuts[cut(t)];
          for (let k = 0; k < n; k++) {
            const side: [number, number] = [p.x(k / n), p.x((k + 1) / n) - (n < 30 ? 1 : 0)];
            box(p.p, side, [p.y(0), p.y(min[k])], ink.drift, 0.85);
            box(p.p, side, [p.y(min[k]), p.y(max[k])], ink.drift, 0.25);
          }
          over(p, ink);
        },
      }),
      chart({
        ...axes,
        id: "layers",
        label: "The same area, cut into flat layers",
        span: 4,
        y: { ...axes.y, label: "Flat layers" },
        draw: (p, t, ink) => {
          const n = CUTS[cut(t)];
          const gap = n < 30 ? 1 : 0;
          if (y)
            for (let k = 0; k < n; k++) {
              const side: [number, number] = [p.y(k / n) - gap, p.y((k + 1) / n)];
              // Walk along x and colour the stretches where the curve is above the top of the layer, or above its bottom.
              for (const [level, alpha] of [
                [k / n, 0.25],
                [(k + 1) / n, 0.8],
              ]) {
                let start = -1;
                for (let i = 0; i <= x.length; i++) {
                  const inside = i < x.length && y[i] > level;
                  if (inside && start < 0) start = i;
                  if (!inside && start >= 0) {
                    box(p.p, [p.x(x[start]), p.x(x[i - 1])], side, ink.theory, alpha);
                    start = -1;
                  }
                }
              }
            }
          over(p, ink);
        },
        over: (p, t, ink) => {
          if (!y && t > 0) p.note("above every level below 1: length 0", 0.5, 0.8, { align: "center", color: ink.theory });
        },
      }),
      chart({
        id: "sums",
        label: "Lower and upper sums of both ways against the number of cuts",
        height: 300,
        span: 4,
        x: { min: 1, max: 72, log: true, label: "Number of cuts", ticks: [1, 4, 16, 64], format: int },
        y: { min: -0.04, max: 1.08, label: "What the cuts know", ticks: [0, 0.5, 1], format: (v) => num(v, v % 1 ? 1 : 0) },
        draw: (p, t, ink) => {
          const count = cut(t) + 1;
          const get = (g: (c: ReturnType<typeof sums>) => number) => cuts.slice(0, count).map(g);
          if (count > 1) {
            p.band(CUTS.slice(0, count), get((c) => c.strips.low), get((c) => c.strips.high), ink.drift, 0.2);
            p.band(CUTS.slice(0, count), get((c) => c.layers.low), get((c) => c.layers.high), ink.theory, 0.2);
          }
          for (const side of ["low", "high"] as const) {
            p.line(CUTS, cuts.map((c) => c.strips[side]), { color: ink.drift, width: 2.25, count });
            p.line(CUTS, cuts.map((c) => c.layers[side]), { color: ink.theory, width: 2.25, count });
          }
          p.rule("y", exact, { color: ink.ink, width: 1.25 });
        },
        over: (p, t, ink) => {
          const c = cuts[cut(t)];
          for (const side of ["low", "high"] as const) {
            p.dot(CUTS[cut(t)], c.strips[side], ink.drift, 3.6);
            p.dot(CUTS[cut(t)], c.layers[side], ink.theory, 3.6);
          }
          if (f === "wild" && t > 0) p.note("strips: between 0 and 1", 1, 1, { dx: 8, dy: 16, color: ink.drift });
        },
      }),
    ];
  },
  readouts: ({ cuts, exact }, _, t) => {
    const c = cuts[cut(t)];
    return [
      { label: "Strips say", value: `${num(c.strips.low, 3)} to ${num(c.strips.high, 3)}`, ink: "drift" },
      { label: "Layers say", value: `${num(c.layers.low, 3)} to ${num(c.layers.high, 3)}`, ink: "theory" },
      { label: "Exact average height", value: num(exact, 3) },
    ];
  },
  legend: ({ f }) => [
    { mark: "bar", ink: "drift", label: "Strips" },
    { mark: "bar", ink: "theory", label: "Layers" },
    { mark: "dash", ink: "ink", label: "Exact" },
    ...(f === "wild" ? [{ mark: "bar" as const, ink: "random" as const, label: "Fractions, with value 1" }] : []),
  ],
});

const TOP = 200;
const DRAWS = 300;

/** A call as a stack of layers, one for each price level above the strike. */
const callInLayers = scene<{ strike: number; vol: number; seed: number }, { s: Float64Array; chance: Float64Array; value: Float64Array; seen: { x: number[]; y: number[] }; whole: number }>({
  title: "A call is a stack of layers",
  description:
    "A falling curve shows the risk-neutral chance that a price ends above each level, next to a staircase from 300 simulated prices. An option to buy at 100 is a stack of layers, one for each level above 100. Each layer pays 1 if the price ends above its level. As the level moves up, the area under the curve fills and its discounted size grows, quickly at first and then ever more slowly, towards the price of the whole option, 10.45.",
  initial: { strike: 100, vol: 0.2, seed: 12 },
  seconds: 10,
  controls: [
    { slider: "strike", label: "Strike", min: 80, max: 140, step: 5 },
    { slider: "vol", label: "Volatility", min: 0.1, max: 0.4, step: 0.05, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A call with strike 100 pays 1 for every unit by which the price ends above 100. It costs 10.45 today. How much of that is paid for the layers above 120?",
        min: 0,
        max: 10.45,
        start: 1,
        step: 0.05,
        truth: 3.25,
        format: (v) => num(v, 2),
        why: "The layers above 120 are themselves a call, with strike 120, and it costs 3.25. That is 31% of the whole.",
      },
      caption: "Each layer pays 1 if the price ends above its level, and costs the discounted chance of that. **The price of the call is the area under the curve**, from the strike upwards.",
    },
    { from: 0, to: 0.3, caption: "Stop at 130. A client who only wants the rise from 100 to 130 pays for these layers alone: 8.81 in place of 10.45. Traders call this a call spread." },
    {
      from: 0,
      to: 1,
      params: { vol: 0.3 },
      predict: { question: "Raise the volatility from 20% to 30%. Which layers gain most?", options: ["Those near the strike", "Those far above it", "All the same"], answer: 1, reveal: "The chance to end above 100 even falls a little. The chance to end above 150 rises from 3% to 9%." },
      caption: "The option costs 14.23 now, and the layers above 120 make up 49% of it. More volatility moves the value up, into the far layers.",
    },
  ],
  time: { name: "Layers up to", text: (t, _, { strike }) => num(strike + t * (TOP - strike), 0) },
  world: ({ strike, vol, seed }) => {
    const s = range(strike, TOP, 400);
    const chance = s.map((v) => above(v, vol));
    const price = (k: number) => blackScholes({ S: 100, K: k, T: 1, r: RATE, sigma: vol, q: 0, kind: "call" });
    const whole = price(strike);
    const rng = createRng(seed);
    const draws = Array.from({ length: DRAWS }, () => 100 * Math.exp(RATE - (vol * vol) / 2 + vol * rng.normal())).sort((a, b) => a - b);
    const seen = { x: [50], y: [1] };
    draws.forEach((d, i) => (seen.x.push(d, d), seen.y.push(1 - i / DRAWS, 1 - (i + 1) / DRAWS)));
    // The layers from the strike up to v are a call spread.
    return { s, chance, value: s.map((v) => whole - price(v)), seen, whole };
  },
  panels: ({ s, chance, value, seen, whole }, { strike, vol }) => [
    chart({
      id: "chance",
      label: "Risk-neutral chance to end above each price level, with the area above the strike filled",
      height: 320,
      span: 7,
      scrub: true,
      x: { min: 50, max: TOP, label: "Price level s", ticks: [50, 75, 100, 125, 150, 175, 200] },
      y: { min: 0, max: 1.04, label: "Chance to end above s, under Q", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const n = Math.max(1, Math.round(t * 400));
        p.area(s.slice(0, n + 1), chance.slice(0, n + 1), ink.theory, 0.38);
        p.line(seen.x, seen.y, { color: ink.random, width: 1.75, alpha: 0.9 });
        p.curve((v) => above(v, vol), { color: ink.theory, width: 2.5 });
        p.rule("x", strike, { color: ink.ink2, width: 1.25 });
      },
      over: (p, t, ink) => {
        const n = Math.round(t * 400);
        p.dot(s[n], chance[n], ink.theory);
        p.note(`strike ${num(strike, 0)}`, strike, 1, { dx: 7, dy: 4, color: ink.ink2 });
      },
    }),
    chart({
      id: "value",
      label: "Price of the layers from the strike up to each level",
      height: 320,
      span: 5,
      scrub: true,
      x: { min: strike, max: TOP, label: "Layers up to" },
      y: { min: 0, max: 1.14 * whole, label: "Cost today" },
      draw: (p, t, ink) => {
        p.rule("y", whole, { color: ink.theory, width: 1.75 });
        p.line(s, value, { color: ink.theory, width: 2.75, count: Math.round(t * 400) + 1 });
      },
      over: (p, t, ink) => {
        const n = Math.round(t * 400);
        p.dot(s[n], value[n], ink.theory);
        p.note(`whole call: ${num(whole, 2)}`, strike, whole, { dx: 6, dy: -8, color: ink.theory });
      },
    }),
  ],
  readouts: ({ s, chance, value, whole }, _, t) => {
    const n = Math.round(t * 400);
    return [
      { label: "Cost of the layers so far", value: num(value[n], 2), theory: `${num(whole, 2)} in the end`, ink: "theory" },
      { label: "Still missing", value: pct(1 - value[n] / whole, 1) },
      { label: `Chance to end above ${num(s[n], 0)}`, value: pct(chance[n], 1) },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Exact chance" },
    { mark: "line", ink: "random", label: "Share of 300 simulated prices" },
    { mark: "band", ink: "theory", label: "Layers so far" },
  ],
});

export const scenes = { "sort-the-coins": sortTheCoins, "strips-or-layers": stripsOrLayers, "call-in-layers": callInLayers };
