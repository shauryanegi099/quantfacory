import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { annuity, discounts, FAIR, FORWARDS, N, payerValue, PER_YEAR, run, shocksOf, STEPS, swapRate, YEARS, type Run } from "./maths";

const K = (v: number) => num(v / 1000, 0);
const step = (t: number) => Math.round(t * STEPS);
const years = range(0, YEARS, STEPS);

/** A floating loan, the swap beside it, and the sum of the two. */
const loan = scene<{ lean: number; vol: number; seed: number }, Run>({
  title: "A loan that moves, and a swap that steadies it",
  description:
    "On the left, an overnight interest rate moves through four years, with the stairs of the forward rates and a level fixed rate behind it. On the right, one bar for each year shows the interest on a loan of 10 million as it builds up day by day. At the end of a year the swap is paid. If the loan cost less than the fixed rate, the owner of the loan pays the difference to the partner. If it cost more, the partner pays the difference. The yearly bill ends on the same line every time.",
  initial: { lean: 0, vol: 0.006, seed: 17 },
  seconds: 11,
  controls: [
    { slider: "lean", label: "Rates drift away from the forwards, points a year", min: -0.02, max: 0.02, step: 0.005, text: (v) => num(100 * v, 1) },
    { slider: "vol", label: "Size of the surprises, points a year", min: 0, max: 0.015, step: 0.001, text: (v) => num(100 * v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.25,
      guess: {
        question: "The rink and its partner agree on a swap over 10 million. The rink pays 3.45% a year. The partner pays the floating rate, and for the first year it comes out at 1.86%. How much money changes hands on the first payment day?",
        min: 0,
        max: 1_000_000,
        step: 1000,
        start: 345_000,
        truth: 159_000,
        format: int,
        why: "Only the difference of the two interest payments is paid, once. The 10 million never move. They are there to calculate with.",
      },
      caption: "The orange bar is the interest on the loan, day by day. At the end of the year the rink adds the blue part and pays it to the partner.",
    },
    { from: 0.25, to: 1, caption: "In the second year the rink adds a small part again. Then the loan costs more than the fixed rate, and the part above the line is paid **by the partner**. The rink's own bill ends on the line every year." },
    {
      from: 0,
      to: 1,
      params: { lean: -0.01 },
      predict: { question: "Now rates sink instead of rising. What happens to the rink's yearly bill, loan and swap together?", options: ["It falls with the rates", "It stays the same", "It rises"], answer: 1, reveal: "What the loan saves, the swap costs. Together they always make the fixed rate." },
      caption: "The rink pays the partner every single year. Without the swap it would have been cheaper. **A swap does not make a loan cheap. It makes the bill known.**",
    },
  ],
  time: { name: "Year", text: (t) => num(t * YEARS, 1) },
  world: ({ lean, vol, seed }) => run(shocksOf(seed), vol, lean),
  panels: ({ rate, built }) => {
    const stairsX = FORWARDS.flatMap((_, i) => [i, i + 1]);
    const stairsY = FORWARDS.flatMap((f) => [f, f]);
    const top = Math.max(0.06, ...rate) * 1.08;
    const low = Math.min(0, ...rate) * 1.08;
    return [
      chart({
        id: "overnight",
        label: "The overnight rate over four years, with today's forward rates and the fixed rate",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: YEARS, ticks: [0, 1, 2, 3, 4], label: "Years" },
        y: { min: low, max: top, label: "Rate per year", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          p.line(stairsX, stairsY, { color: ink.drift, width: 1.75, alpha: 0.6 });
          p.rule("y", FAIR, { color: ink.theory, width: 2 });
          p.line(years, rate, { color: ink.random, width: 2.25, count: Math.max(1, Math.min(step(t) + 1, STEPS)) });
        },
        over: (p, t, ink) => {
          const k = Math.min(step(t), STEPS - 1);
          p.dot(years[k], rate[k], ink.random);
        },
      }),
      chart({
        id: "bill",
        label: "Interest on the loan in each year, and what the swap adds or takes away",
        height: 330,
        span: 6,
        x: { min: 0, max: YEARS, ticks: [0.5, 1.5, 2.5, 3.5], format: (v) => `year ${Math.ceil(v)}`, label: "" },
        y: { min: Math.min(0, low * N), max: Math.max(600_000, top * N), label: "Thousands, for each year", format: K },
        draw: (p, t, ink) => {
          const k = step(t);
          for (let y = 0; y < YEARS; y++) {
            const end = (y + 1) * PER_YEAR;
            if (k <= y * PER_YEAR) break;
            const cost = N * built[Math.min(k, end)];
            const due = N * FAIR;
            if (k < end) p.bars([y + 0.14], 0.72, [cost], ink.random);
            else if (cost < due) {
              p.bars([y + 0.14], 0.72, [cost], ink.random);
              p.bars([y + 0.14], 0.72, [due], ink.drift, { base: Math.max(cost, 0) });
            } else {
              p.bars([y + 0.14], 0.72, [due], ink.random);
              p.bars([y + 0.14], 0.72, [cost], ink.random, { base: due, alpha: 0.28 });
            }
          }
          p.rule("y", N * FAIR, { color: ink.theory, width: 2 });
        },
      }),
    ];
  },
  readouts: ({ floating }, _, t) => {
    const done = Math.min(Math.floor(t * YEARS + 1e-9), YEARS);
    const last = floating[done - 1];
    const net = last === undefined ? 0 : N * (last - FAIR);
    return [
      { label: "Floating rate of the last full year", value: done ? pct(last, 2) : "not yet", ink: "random" },
      { label: "Paid on the last payment day", value: done ? `${int(Math.abs(net))} by the ${net < 0 ? "rink" : "partner"}` : "not yet", ink: "drift" },
      { label: "Rink's bill for that year", value: done ? int(N * last - net) : "not yet", theory: int(N * FAIR), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Overnight rate, and interest on the loan" },
    { mark: "line", ink: "drift", label: "Forward rates (left), paid to the partner (right)" },
    { mark: "band", ink: "random", label: "Paid by the partner" },
    { mark: "dash", ink: "theory", label: "Fixed rate" },
  ],
});

const LOW = 0.01;
const HIGH = 0.06;
const levelAt = (t: number) => LOW + t * (HIGH - LOW);
const placeOf = (rate: number) => (rate - LOW) / (HIGH - LOW);
const toFair = placeOf(FAIR);
const toReversed = placeOf(swapRate(discounts([...FORWARDS].reverse())));
/** Stairs of forward rates. Each step is as wide as its discount factor. */
const CURVES: Record<string, number[]> = { rising: FORWARDS, flat: [0.035, 0.035, 0.035, 0.035], falling: [0.05, 0.04, 0.03, 0.02] };

/** A fixed level slides through the forward rates. The areas on both sides are values of today. */
const level = scene<{ curve: string }, { D: number[]; edge: number[]; forwards: number[]; fair: number }>({
  title: "The level that balances",
  description:
    "Four steps show the forward rates of four years. Each step is as wide as the discount factor of its year, so an area in the picture is money of today. A horizontal line, the fixed rate, moves upwards. The area where the forwards are above the line is what the payer of the fixed rate expects to receive on the curve of today, and the area below is what is given up. A second chart shows the value of the swap falling in a straight line and crossing zero at one single rate.",
  initial: { curve: "rising" },
  seconds: 7,
  controls: [
    {
      choice: "curve",
      label: "Forward rates",
      options: [
        { value: "rising", label: "rising: 2, 3, 4, 5%" },
        { value: "flat", label: "flat: 3.5% each year" },
        { value: "falling", label: "falling: 5, 4, 3, 2%" },
      ],
    },
  ],
  steps: [
    { from: 0, to: 0.36, caption: "The fixed rate starts at 1%, far too low. All of the area lies above it, in favour of the side that pays fixed. As the line rises, that area shrinks and the other one grows." },
    {
      from: 0.36,
      to: toFair,
      predict: { question: "The four forward rates have the plain average 3.50%. Where will the two areas be equal?", options: ["At 3.50% exactly", "A little below 3.50%", "A little above 3.50%"], answer: 1, reveal: "The early years are the wider steps, because money due soon is worth more today. Early rates are the low ones here, so they pull the average down." },
      caption: "At **3.45%** the two areas are equal, and the swap is worth zero. This is the only rate at which both sides sign without paying anything.",
    },
    { from: 0, to: toReversed, params: { curve: "falling" }, caption: "The same four rates in the opposite order. Now the high rates come early and count more, so the balance is above 3.50%, at 3.54%. The right chart is a straight line in both cases." },
  ],
  time: { name: "Fixed rate", text: (t) => pct(levelAt(t), 2) },
  world: ({ curve }) => {
    const forwards = CURVES[curve];
    const D = discounts(forwards);
    const edge = [0];
    for (let i = 1; i <= YEARS; i++) edge.push(edge[i - 1] + D[i]);
    return { D, edge, forwards, fair: swapRate(D) };
  },
  panels: ({ D, edge, forwards, fair }) => [
    chart({
      id: "stairs",
      label: "Forward rates as steps, and the fixed rate as a moving line",
      height: 340,
      span: 7,
      x: { min: 0, max: edge[YEARS], ticks: forwards.map((_, i) => (edge[i] + edge[i + 1]) / 2), format: (v) => `year ${edge.findIndex((e) => e > v)}`, label: "Each year as wide as its discount factor" },
      y: { min: 0, max: 0.062, label: "Rate per year", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const fixed = levelAt(t);
        for (let i = 0; i < YEARS; i++) {
          const f = forwards[i];
          p.band([edge[i], edge[i + 1]], [Math.min(f, fixed), Math.min(f, fixed)], [Math.max(f, fixed), Math.max(f, fixed)], f > fixed ? ink.drift : ink.random, 0.42);
          p.line([edge[i], edge[i + 1]], [f, f], { color: ink.ink, width: 2.5 });
        }
        p.line([0, edge[YEARS]], [fixed, fixed], { color: ink.theory, width: 3 });
      },
      over: (p, t) => {
        const fixed = levelAt(t);
        const i = forwards.findIndex((f) => f - fixed > 0.007);
        const j = forwards.findIndex((f) => fixed - f > 0.007);
        if (i >= 0) p.note("received", (edge[i] + edge[i + 1]) / 2, (forwards[i] + fixed) / 2, { dy: 4, align: "center" });
        if (j >= 0) p.note("paid", (edge[j] + edge[j + 1]) / 2, (forwards[j] + fixed) / 2, { dy: 4, align: "center" });
      },
    }),
    chart({
      id: "value",
      label: "Value of the swap for the side that pays fixed, against the fixed rate",
      height: 340,
      span: 5,
      x: { min: LOW, max: HIGH, ticks: [0.02, 0.03, 0.04, 0.05], format: (v) => pct(v, 0), label: "Fixed rate" },
      y: { min: -1_000_000, max: 1_000_000, label: "Value today, thousands", format: K },
      draw: (p, t, ink) => {
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        const from = payerValue(D, LOW);
        const to = payerValue(D, levelAt(t));
        p.line([LOW, levelAt(t)], [from, to], { color: ink.theory, width: 2.5 });
      },
      over: (p, t, ink) => {
        p.dot(levelAt(t), payerValue(D, levelAt(t)), ink.theory, 5.5);
        if (levelAt(t) >= fair - 1e-9) p.dot(fair, 0, ink.drift, 4);
      },
    }),
  ],
  readouts: ({ D, forwards }, _, t) => {
    const fixed = levelAt(t);
    let up = 0;
    let down = 0;
    forwards.forEach((f, i) => {
      const v = N * D[i + 1] * (f - fixed);
      if (v > 0) up += v;
      else down -= v;
    });
    return [
      { label: "Received, worth today", value: int(up), ink: "drift" },
      { label: "Paid, worth today", value: int(down), ink: "random" },
      { label: "Value for the fixed payer", value: int(up - down), theory: int(N * (1 - D[YEARS] - fixed * annuity(D))), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink", label: "Forward rates" },
    { mark: "line", ink: "theory", label: "Fixed rate, and value of the swap" },
    { mark: "band", ink: "drift", label: "In favour of the fixed payer" },
    { mark: "band", ink: "random", label: "Against the fixed payer" },
  ],
});

const PATHS = 120;
/** Days between the last margin payment and the moment a failed partner is replaced, in steps of 1/100 year. */
const GAP = 3;

/** Value of the swap over its life, along many futures, and what a failing partner would cost. */
const later = scene<{ vol: number; cleared: boolean; seed: number }, { calm: Run; runs: Run[]; hole: Float64Array[]; average: Float64Array }>({
  title: "Zero on the first day only",
  description:
    "The left chart follows the value of a four-year swap for the side that pays fixed. If all forward rates come true, the value stays at zero during the first year, jumps up at the first payment, and comes back to zero at the end. With surprises, many possible values fan out. The right chart shows how much would be lost if the partner failed on that day. With a clearing house that collects the change in value every day, only the move of the last few days is at risk.",
  initial: { vol: 0, cleared: false, seed: 11 },
  seconds: 10,
  controls: [
    { slider: "vol", label: "Size of the surprises, points a year", min: 0, max: 0.015, step: 0.0025, text: (v) => num(100 * v, 2) },
    { toggle: "cleared", label: "Cleared: the change in value is paid every day" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.3,
      guess: {
        question: "On the first day the swap is worth zero. Suppose that every forward rate then comes true exactly, with no surprise at all. What is the swap worth to the rink right after it has made the first payment of 145,000?",
        min: -300_000,
        max: 300_000,
        step: 1000,
        start: 0,
        truth: 145_000,
        format: int,
        why: "The rink has paid more than it received in the first year, and gets it back later. What is still to come must be worth exactly what was paid.",
      },
      caption: "Nothing for a year, and then a jump by the amount that was paid. The rink has **lent money to its partner**, in effect.",
    },
    { from: 0.3, to: 1, caption: "In the second year the rink pays a little more. In the last two years the partner pays, and the value runs down to zero. A fair price at the start is an average over the whole life, not over each year." },
    { from: 0, to: 0.95, params: { vol: 0.01 }, caption: "Now with surprises. The value can go far to either side. On the right: what the rink would lose if its partner failed that day. It loses only when the swap is worth something to it." },
    { from: 0, to: 0.95, params: { vol: 0.01, cleared: true }, caption: "With a clearing house, each day's change in value is paid in cash. If a member fails, only the move from its last payment until its swaps are replaced is open, here about eleven days. **The value on the left is the same. The hole on the right is small.**" },
  ],
  time: { name: "Year", text: (t) => num(t * YEARS, 1) },
  world: ({ vol, cleared, seed }) => {
    const calm = run([], 0, 0);
    const runs = Array.from({ length: vol ? PATHS : 1 }, (_, i) => run(shocksOf(seed, i), vol, 0));
    const average = new Float64Array(STEPS + 1);
    const hole = runs.map((r) => {
      const h = new Float64Array(STEPS + 1);
      let paid = 0;
      const gains = new Float64Array(STEPS + 1);
      for (let k = 0; k <= STEPS; k++) {
        paid += r.before[k] - r.after[k];
        gains[k] = r.after[k] + paid;
        h[k] = cleared ? Math.max(gains[k] - gains[Math.max(k - GAP, 0)], 0) : Math.max(r.after[k], 0);
        average[k] += h[k] / runs.length;
      }
      return h;
    });
    return { calm, runs, hole, average };
  },
  panels: ({ calm, runs, hole, average }, { vol }) => {
    // Payment days get two points, so that the jump stands upright.
    const xs: number[] = [];
    const place: [number, boolean][] = [];
    for (let k = 0; k <= STEPS; k++) {
      xs.push(k / PER_YEAR);
      place.push([k, false]);
      if (k && k % PER_YEAR === 0) {
        xs.push(k / PER_YEAR);
        place.push([k, true]);
      }
    }
    const shape = (r: Run) => Float64Array.from(place, ([k, paid]) => (paid ? r.after[k] : r.before[k]));
    const lines = runs.map(shape);
    const quiet = shape(calm);
    const wide = vol ? 1_100_000 * Math.max(vol / 0.01, 0.4) : 260_000;
    const x = { min: 0, max: YEARS, ticks: [0, 1, 2, 3, 4], label: "Years" };
    const upTo = (t: number) => Math.max(1, step(t) + Math.floor(step(t) / PER_YEAR) + 1);
    return [
      chart({
        id: "worth",
        label: "Value of the swap for the side that pays fixed, over its life",
        height: 330,
        span: 7,
        scrub: true,
        x,
        y: { min: -wide, max: wide, label: "Value for the rink, thousands", format: K },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          if (vol) {
            for (let i = 1; i < lines.length; i++) p.line(xs, lines[i], { color: ink.random, width: 1, alpha: 0.24, count: upTo(t) });
            p.line(xs, lines[0], { color: ink.random, width: 2.75, count: upTo(t) });
          }
          p.line(xs, quiet, { color: ink.theory, width: 2.5, dash: vol ? [6, 4] : [], count: upTo(t) });
        },
        over: (p, t, ink) => p.dot(t * YEARS, vol ? lines[0][upTo(t) - 1] : quiet[upTo(t) - 1], vol ? ink.random : ink.theory),
      }),
      chart({
        id: "hole",
        label: "What the rink would lose if its partner failed on that day",
        height: 330,
        span: 5,
        scrub: true,
        x,
        y: { min: 0, max: wide, label: "Lost if the partner fails, thousands", format: K },
        draw: (p, t, ink) => {
          const count = step(t) + 1;
          if (vol) for (let i = 1; i < hole.length; i++) p.line(years, hole[i], { color: ink.random, width: 1, alpha: 0.24, count });
          p.line(years, hole[0], { color: ink.random, width: 2.5, count });
          if (vol) p.line(years, average, { color: ink.drift, width: 3, count });
        },
      }),
    ];
  },
  readouts: ({ calm, runs, hole, average }, { vol }, t) => {
    const k = step(t);
    return [
      { label: vol ? "Value on the bold path" : "Value for the rink", value: int(runs[0].after[k]), theory: vol ? `${int(calm.after[k])} without surprises` : undefined, ink: "random" },
      { label: "Lost if the partner fails now", value: int(hole[0][k]), ink: "random" },
      ...(vol ? [{ label: `Average loss over ${PATHS} paths`, value: int(average[k]), ink: "drift" as const }] : []),
    ];
  },
  legend: ({ vol }) => [
    { mark: vol ? "dash" : "line", ink: "theory", label: "Value if all forwards come true" },
    { mark: "line", ink: "random", label: vol ? "Possible futures, one bold" : "Loss if the partner fails" },
    ...(vol ? [{ mark: "line" as const, ink: "drift" as const, label: "Average loss" }] : []),
  ],
});

export const scenes = { "loan-with-a-swap": loan, "level-that-balances": level, "zero-on-day-one": later };
