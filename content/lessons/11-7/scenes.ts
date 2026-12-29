import { chart, phase, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { count, game, ratioVol, RHO, SHOWN, swap, TICKS, trend, VA, VB, YEARS, type Game, type Unit, type Weights } from "./maths";

const TIMES = Float64Array.from({ length: TICKS + 1 }, (_, i) => (i * YEARS) / TICKS);
const PATHS = 45;

/** The signature scene: a fair game is a statement about a unit AND weights. */
const fair = scene<{ unit: string; weights: string; rho: number; seed: number }, Game>({
  title: "Fair in which unit?",
  description:
    "Two shares, A and B, both grow at the bank rate. On the left, forty-five possible futures of A are drawn, counted in shares of B: how many shares of B is one share of A worth? Some lines rise to two, others fall to a half. On the right the average over four thousand futures is drawn as time runs. Counted in B and with all futures equal, the average climbs by six percent a year, although neither share is better than the other. When each future gets a weight in proportion to what B is worth there, lines in which B did well become thick and the others thin, and the average stays level at one.",
  initial: { unit: "B", weights: "money", rho: RHO, seed: 6 },
  seconds: 11,
  controls: [
    {
      choice: "unit",
      label: "Count A in",
      options: [
        { value: "B", label: "shares of B" },
        { value: "money", label: "money in the bank" },
      ],
    },
    {
      choice: "weights",
      label: "Weights of the futures",
      options: [
        { value: "money", label: "those of money (Q)" },
        { value: "B", label: "those of B" },
      ],
    },
    { slider: "rho", label: "Correlation of A and B", min: -0.5, max: 0.9, step: 0.1, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "Shares A and B cost 100 each. Both grow by 5% a year on average, like money in the bank. So today A is worth 1 share of B. How many shares of B is A worth in three years, on average? (Volatilities 20% and 30%, correlation 0.5.)",
        min: 0.7,
        max: 1.5,
        step: 0.01,
        start: 1,
        truth: 1.2,
        format: (v) => num(v, 2),
        why: "The futures in which B has fallen give very large numbers, because one divides by B. They pull the average up by 6% a year, although A is no better than B.",
      },
      caption: "Counted in money, A and B are equally good. Counted in B, A *seems* to win. **The same futures, another unit, another average.**",
    },
    {
      from: 0,
      to: 1,
      params: { weights: "B" },
      predict: {
        question: "Now give each future a weight: its share price of B, compared with money in the bank. A future in which B has doubled counts twice. What does the average of A, in shares of B, do?",
        options: ["It climbs even faster", "It stays level at 1", "It falls"],
        answer: 1,
        reveal: "The futures in which B has fallen lose weight, and those were the ones that pulled the average up. Weight and unit fit together now.",
      },
      caption: "Thick lines count more. With the weights that belong to B, A in shares of B is a **fair game**.",
    },
    {
      from: 0,
      to: 1,
      params: { unit: "money", weights: "B" },
      caption: "Money as the unit, and still the weights of B. The average climbs again, now by 3% a year. Each unit has its own weights, and they must not be mixed.",
    },
  ],
  time: { name: "Years", text: (t) => `year ${num(t * YEARS, 1)}` },
  world: ({ unit, weights, rho, seed }) => game(unit as Unit, weights as Weights, rho, seed),
  panels: ({ value, weight, average }, { unit, weights, rho }) => {
    const up = trend(unit as Unit, weights as Weights, rho);
    const what = unit === "B" ? "A, in shares of B" : "A, in units of the bank account";
    return [
      chart({
        id: "futures",
        label: "Forty-five futures",
        height: 330,
        span: 6,
        x: { min: 0, max: YEARS, ticks: [0, 1, 2, 3], label: "Years" },
        y: { min: 0, max: 3, ticks: [0, 1, 2, 3], label: what },
        still: (plot, ink) => plot.rule("y", 1, { color: ink.ink3, width: 1.2 }),
        draw: (plot, t, ink) => {
          const n = Math.round(t * TICKS) + 1;
          for (let i = 0; i < PATHS; i++) plot.line(TIMES, value[i], { color: ink.random, width: Math.min(0.4 + 1.3 * weight[i], 5), alpha: 0.6, count: n });
        },
      }),
      chart({
        id: "average",
        label: "Average of four thousand futures",
        height: 330,
        span: 6,
        x: { min: 0, max: YEARS, ticks: [0, 1, 2, 3], label: "Years" },
        y: { min: 0.8, max: 1.4, ticks: [0.8, 1, 1.2, 1.4], label: `Average of ${what}` },
        still: (plot, ink) => plot.rule("y", 1, { color: ink.ink3, width: 1.2 }),
        draw: (plot, t, ink) => {
          const n = Math.round(t * TICKS) + 1;
          if (t > 0) plot.curve((y) => Math.exp(up * y), { from: 0, to: t * YEARS, color: ink.theory, width: 2, dash: [6, 5] });
          plot.line(TIMES, average, { color: ink.drift, width: 3, count: n });
          plot.dot(TIMES[n - 1], average[n - 1], ink.drift, 5);
        },
      }),
    ];
  },
  readouts: ({ average }, { unit, weights, rho }, t) => {
    const i = Math.round(t * TICKS);
    const up = trend(unit as Unit, weights as Weights, rho);
    return [
      { label: "Average", value: num(average[i], 3), theory: num(Math.exp(up * TIMES[i]), 3), ink: "drift" },
      { label: "Trend per year", value: `${num(100 * up, 1)}%`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "One future, thick if it counts more" },
    { mark: "line", ink: "drift", label: "Average" },
    { mark: "dash", ink: "theory", label: "Exact average" },
  ],
});

const angleAt = (t: number) => Math.PI * t;

/** Law of cosines. */
const triangle = scene<{ va: number; vb: number }, { top: number }>({
  title: "The triangle of volatilities",
  description:
    "Two sticks are joined at one end. One is as long as the volatility of share A, the other as long as the volatility of share B. The angle between them stands for the correlation: closed for shares that always move together, a right angle for shares that have nothing to do with each other, stretched out for shares that always move against each other. The gap between the two free ends is the volatility of the ratio A over B. As the angle opens, the gap grows, and a chart on the right shows how the price of the right to swap grows with it, from 4 to almost 20.",
  initial: { va: VA, vb: VB },
  seconds: 10,
  controls: [
    { slider: "va", label: "Volatility of A", min: 0.1, max: 0.4, step: 0.05, text: (v) => `${int(100 * v)}%` },
    { slider: "vb", label: "Volatility of B", min: 0.1, max: 0.4, step: 0.05, text: (v) => `${int(100 * v)}%` },
  ],
  steps: [
    {
      from: 0,
      to: 1 / 3,
      guess: {
        question: "Share A has a volatility of 20%, share B one of 30%, and their correlation is 0.5. How large is the volatility of the ratio A/B?",
        min: 0,
        max: 60,
        step: 0.5,
        start: 10,
        truth: 26.5,
        format: (v) => `${num(v, 1)}%`,
        why: "Not 30 minus 20: that would be right only if both always moved together. The squares count: 0.04 + 0.09 − 2 × 0.5 × 0.06 = 0.07, and its root is 0.265.",
      },
      caption: "The angle belongs to the correlation: its cosine is 0.5. The gap is 26.5% long. The right to swap A and B in a year, both at 100, is worth **10.52**.",
    },
    {
      from: 1 / 3,
      to: 1,
      predict: {
        question: "The correlation falls from 0.5 to 0, while both volatilities stay as they are. What happens to the price of the right to swap?",
        options: ["It falls: less connection, less value", "It rises", "It stays: each share is as wild as before"],
        answer: 1,
        reveal: "Only the *gap* between the shares is paid. Shares that go their own ways drift further apart: 36.1% in place of 26.5%, and 14.31 in place of 10.52.",
      },
      caption: "Stretched out, the sides add up to 50%, and the right is worth 19.7. **What you sell here is the correlation.**",
    },
    {
      from: 0,
      to: 1 / 3,
      params: { va: 0.3, vb: 0.3 },
      caption: "Two equally wild shares. With the angle closed there was no gap: they always stay equal, and the right to swap is worth nothing. At a correlation of 0.5 the gap is as long as the sides, 30%.",
    },
  ],
  time: { name: "Correlation", text: (t) => `correlation ${num(Math.cos(angleAt(t)), 2)}` },
  world: ({ va, vb }) => ({ top: swap(-0.99999, 1, va, vb) }),
  panels: ({ top }, { va, vb }) => {
    const rhos = Array.from(range(-1, 1, 80), (x) => x);
    return [
      chart({
        id: "sticks",
        label: "Two volatilities and the gap between them",
        height: 330,
        span: 6,
        x: { min: -0.45, max: 0.45, ticks: [] },
        y: { min: -0.07, max: 0.42, ticks: [] },
        margin: { left: 12 },
        draw: (plot, t, ink) => {
          const angle = angleAt(t);
          // the longer stick lies flat, the other one turns
          // one unit must be as long to the right as upwards, or the angle would lie
          const [wide, high] = [plot.x(1) - plot.x(0), plot.y(0) - plot.y(1)];
          const [kx, ky] = [Math.min(wide, high) / wide, Math.min(wide, high) / high];
          const [ax, ay, bx] = [kx * va * Math.cos(angle), ky * va * Math.sin(angle), kx * vb];
          const arc = Array.from(range(0, angle, 24), (x) => x);
          const r = 0.055;
          if (t > 0) plot.line(arc.map((x) => kx * r * Math.cos(x)), arc.map((x) => ky * r * Math.sin(x)), { color: ink.ink3, width: 1.5 });
          plot.line([0, bx], [0, 0], { color: ink.drift, width: 6 });
          plot.line([0, ax], [0, ay], { color: ink.drift, width: 6 });
          plot.line([ax, bx], [ay, 0], { color: ink.random, width: 5 });
          for (const [x, y] of [[0, 0], [bx, 0], [ax, ay]]) plot.dot(x, y, ink.ink, 5);
          plot.note(`B ${int(100 * vb)}%`, bx / 2, 0, { dy: 20, align: "center", color: ink.drift });
          plot.note(`A ${int(100 * va)}%`, ax / 2, ay / 2, { dx: -10, dy: -12, align: "right", color: ink.drift });
          plot.note(`gap ${num(100 * ratioVol(Math.cos(angle), va, vb), 1)}%`, 0, 0.39, { align: "center", color: ink.random });
        },
      }),
      chart({
        id: "price",
        label: "Price of the right to swap against the correlation",
        height: 330,
        span: 6,
        x: { min: -1, max: 1, ticks: [-1, -0.5, 0, 0.5, 1], label: "Correlation" },
        y: { min: 0, max: 1.2 * top, label: "Right to swap, both shares at 100, one year" },
        draw: (plot, t, ink) => {
          const now = Math.cos(angleAt(t));
          const seen = rhos.filter((x) => x > now);
          const all = [now, ...seen];
          plot.line(all, all.map((x) => swap(x, 1, va, vb)), { color: ink.theory, width: 3 });
          plot.dot(now, swap(now, 1, va, vb), ink.random, 6);
        },
      }),
    ];
  },
  readouts: (_, { va, vb }, t) => {
    const rho = Math.cos(angleAt(t));
    return [
      { label: "Volatility of A/B", value: `${num(100 * ratioVol(rho, va, vb), 1)}%`, ink: "random" },
      { label: "Right to swap", value: num(swap(rho, 1, va, vb), 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Volatilities of A and B" },
    { mark: "line", ink: "random", label: "Volatility of A/B" },
    { mark: "line", ink: "theory", label: "Price of the right to swap" },
  ],
});

const upTo = (t: number) => Math.max(10, Math.round(SHOWN * t ** 1.6));

/** The same price, counted twice. */
const counted = scene<{ r: number; rho: number; seed: number }, ReturnType<typeof count>>({
  title: "Two units, one price",
  description:
    "Each dot in the left chart is a possible future of two shares after one year, with B to the right and A upwards. Above the diagonal A is worth more than B, and the right to swap pays the difference. Orange dots are futures with the weights of money, blue ones with the weights of share B. The blue cloud lies further up and to the right. In the right chart the average payment is counted twice. The orange line counts money and discounts with the interest rate. The blue line counts shares of B and needs no interest rate. Both wander at first and settle on the same price. A change of the interest rate moves both clouds and leaves both lines where they were.",
  initial: { r: 0.05, rho: RHO, seed: 67 },
  seconds: 11,
  controls: [
    { slider: "r", label: "Interest rate", min: 0, max: 0.15, step: 0.01, text: (v) => `${int(100 * v)}%` },
    { slider: "rho", label: "Correlation of A and B", min: -0.5, max: 0.9, step: 0.1, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      caption: "Orange: count money and discount. Blue: count shares of B, with the weights of B. Two different clouds, two different calculations, **one price**.",
    },
    {
      from: 0,
      to: 1,
      params: { r: 0.15 },
      predict: {
        question: "Interest jumps from 5% to 15%. The right to give B and receive A in one year becomes:",
        options: ["dearer, as every call does", "cheaper, since the payment is discounted more", "neither"],
        answer: 2,
        reveal: "Both clouds move up and to the right along the diagonal, and the discount takes exactly that away. No money changes hands in this contract, so the price of money has no say.",
      },
      caption: "The clouds have moved and the lines have not. Compare the readouts with the step before: they agree to the last digit.",
    },
    {
      from: 0,
      to: 1,
      params: { r: 0.05, rho: 0.9 },
      caption: "Correlation 0.9: the clouds hug the diagonal, and the right to swap is worth 5.91. This is what moves the price.",
    },
  ],
  time: { name: "Futures", text: (t) => `${int(upTo(t))} futures each` },
  world: ({ r, rho, seed }) => count(r, rho, seed),
  panels: ({ money, shares }, { rho }) => {
    const exact = swap(rho);
    const n = Float64Array.from({ length: SHOWN }, (_, i) => i + 1);
    return [
      chart({
        id: "clouds",
        label: "Futures of the two shares",
        height: 330,
        span: 6,
        x: { min: 30, max: 260, ticks: [50, 100, 150, 200, 250], label: "Share B in one year" },
        y: { min: 30, max: 220, ticks: [50, 100, 150, 200], label: "Share A in one year" },
        still: (plot, ink) => plot.line([30, 220], [30, 220], { color: ink.ink3, width: 1.5, dash: [5, 5] }),
        draw: (plot, t, ink) => {
          const now = Math.min(upTo(t), 400);
          for (let i = 0; i < now; i++) {
            plot.dot(money.B[i], money.A[i], ink.random, 2.4);
            plot.dot(shares.B[i], shares.A[i], ink.drift, 2.4);
          }
        },
      }),
      chart({
        id: "running",
        label: "Average so far, counted in two units",
        height: 330,
        span: 6,
        x: { min: 0, max: SHOWN, ticks: [0, 250, 500, 750, 1000], label: "Futures counted" },
        y: { min: 0, max: 20, ticks: [0, 5, 10, 15, 20], label: "Average payment, in today's money" },
        draw: (plot, t, ink) => {
          const now = upTo(t);
          plot.line(n, money.running, { color: ink.random, width: 2.5, count: now });
          plot.line(n, shares.running, { color: ink.drift, width: 2.5, count: now });
          if (t > 0.9) plot.rule("y", exact, { color: ink.theory, width: 2, alpha: phase(t, 0.9, 1) });
        },
      }),
    ];
  },
  readouts: ({ money, shares }, { rho }, t) => {
    const i = upTo(t) - 1;
    return [
      { label: "Counted in money", value: num(money.running[i], 2), theory: num(swap(rho), 2), ink: "random" },
      { label: "Counted in shares of B", value: num(shares.running[i], 2), theory: num(swap(rho), 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Money as the unit" },
    { mark: "dot", ink: "drift", label: "Share B as the unit" },
    { mark: "dash", ink: "theory", label: "Margrabe's formula" },
  ],
});

export const scenes = { "fair-in-which-unit": fair, "volatility-triangle": triangle, "two-units-one-price": counted };
