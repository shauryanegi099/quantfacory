import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { bill, DEADLINE, halfLine, halfRoot, left, leftLine, leftRoot, lineCost, riskAversion, rootCost, SHARES, slowWins, weeks } from "./maths";

const K = (v: number) => `${num(v, 0)}K`;
const WEEKS = 600;
const seen = (t: number) => Math.round(WEEKS * t ** 1.5);

/** The same position, sold in a hurry and slowly, in many weeks. */
const patient = scene<{ sigma: number; seed: number }, { fast: Float64Array; slow: Float64Array; wins: Uint16Array }>({
  title: "Fast is dear, slow is dangerous",
  description:
    "A desk sells 100,000 shares, once evenly in one day and once evenly in five days, on the same prices. On the left, two lines show how many shares are left. On the right, the bills of many weeks pile up in two heaps. The fast plan has a higher average bill and a narrow heap. The slow plan saves 24,000 on average, but its heap is more than twice as wide, so that in many weeks it ends with the larger bill.",
  initial: { sigma: 2, seed: 2 },
  seconds: 8,
  controls: [{ slider: "sigma", label: "Daily move of the price of 100", min: 0.25, max: 3, step: 0.25, text: (v) => num(v, 2) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A desk must sell 100,000 shares at a price of 100. If it takes five days and not one, it pushes the price less and saves 24,000 on average. By how much does the bill of the slow plan change from week to week (one standard deviation)?",
        min: 0,
        max: 400000,
        step: 1000,
        start: 20000,
        truth: 258000,
        format: int,
        why: "While the desk waits, it holds the shares. A share that moves by 2 a day moves the value of 100,000 shares by 200,000.",
      },
      caption: "Every week adds one bill to each heap. **The slow plan is cheaper on average and far less certain.** Selling a lot is a choice between a cost and a risk.",
    },
    {
      from: 0.4,
      to: 1,
      caption: "Look at the last number. The slow plan ends with the smaller bill in only about 55% of the weeks, because luck with the price is about nine times as large as the 24,000. **From one sale you learn next to nothing about the plan.** That is why a desk judges its plans on hundreds of orders.",
    },
    {
      from: 0,
      to: 1,
      params: { sigma: 0.25 },
      predict: {
        question: "Now a quiet share that moves by 0.25 a day, and not by 2. In how many of the weeks does the slow plan end with the smaller bill?",
        options: ["Still in about 55%", "In about 82%", "In all of them"],
        answer: 1,
        reveal: "The saving is the same 24,000, and the luck is eight times smaller. It still wins in almost one week in five.",
      },
      caption: "The heaps are narrow now, and the difference of the averages is plain to see. **How fast to sell depends on how much the price moves.**",
    },
  ],
  time: { name: "Weeks", text: (t) => int(seen(t)) },
  world: ({ sigma, seed }) => {
    const { fast, slow } = weeks(sigma, WEEKS, seed);
    let n = 0;
    return { fast, slow, wins: new Uint16Array([0, ...Array.from(slow, (v, i) => (n += v < fast[i] ? 1 : 0))]) };
  },
  panels: ({ fast, slow }, { sigma }) => {
    const wide = 850 * Math.max(0.3, sigma / 2);
    const days = range(0, DEADLINE, 100);
    const heap = (v: Float64Array, n: number) => histogram(v.subarray(0, n).map((x) => x / 1000), -wide, wide, 34);
    const top = 1.45 * Math.max(...heap(fast, WEEKS).density);
    return [
      chart({
        id: "left",
        label: "Shares that are left",
        height: 320,
        span: 5,
        x: { min: 0, max: DEADLINE, ticks: [0, 1, 2, 3, 4, 5], label: "Day" },
        y: { min: 0, max: 100, ticks: [0, 25, 50, 75, 100], format: K, label: "Shares" },
        margin: { left: 48 },
        still: (p, ink) => {
          p.line(days, days.map((d) => 100 * left(d, 0, 1)), { color: ink.random, width: 2.75 });
          p.line(days, days.map((d) => 100 * left(d, 0)), { color: ink.drift, width: 2.75 });
        },
      }),
      chart({
        id: "bills",
        label: "Bills of the weeks so far",
        height: 320,
        span: 7,
        x: { min: -wide, max: wide, format: K, label: "Bill: value on paper minus money received" },
        y: { min: 0, max: top, ticks: [], label: "How often" },
        margin: { left: 14 },
        draw: (p, t, ink) => {
          const n = seen(t);
          if (n === 0) return;
          for (const [v, colour] of [
            [slow, ink.drift],
            [fast, ink.random],
          ] as const) {
            const h = heap(v, n);
            p.bars(h.left, h.width, h.density, colour, { alpha: 0.45 });
          }
          for (const [v, colour] of [
            [slow, ink.drift],
            [fast, ink.random],
          ] as const)
            p.rule("x", v.subarray(0, n).reduce((s, x) => s + x, 0) / n / 1000, { color: colour, width: 2.25 });
        },
      }),
    ];
  },
  readouts: ({ fast, slow, wins }, { sigma }, t) => {
    const n = seen(t);
    const spread = (v: Float64Array) => {
      const part = v.subarray(0, n);
      const mean = part.reduce((s, x) => s + x, 0) / n;
      return Math.sqrt(part.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1));
    };
    return [
      { label: "One day: one standard deviation", value: n > 1 ? int(spread(fast)) : "?", ink: "random", theory: n > 1 ? int(bill(0, SHARES, 1, sigma).risk) : undefined },
      { label: "Five days: one standard deviation", value: n > 1 ? int(spread(slow)) : "?", ink: "drift", theory: n > 1 ? int(bill(0, SHARES, DEADLINE, sigma).risk) : undefined },
      { label: "Weeks in which slow is cheaper", value: n > 1 ? pct(wins[n] / n, 0) : "?", theory: n > 1 ? pct(slowWins(sigma), 0) : undefined },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Evenly in one day" },
    { mark: "line", ink: "drift", label: "Evenly in five days" },
  ],
});

const hurryAt = (t: number) => 2.5 * t ** 1.5;
const T_FIRST = (0.3735 / 2.5) ** (1 / 1.5);

/** From patience to hurry: every plan on the way is the best one for some risk aversion. */
const frontier = scene<{ size: string }, { x: Float64Array; y: Float64Array; hurry: Float64Array }>({
  title: "From patience to hurry",
  description:
    "On the left, a straight line shows a sale spread evenly over five days. As the risk aversion grows, the line bends into a curve that sells most on the first day. On the right, a point shows the average bill and the risk of each plan. It starts at the plan with the lowest bill and the highest risk and draws a curve upwards and to the left. The curve starts flat, so the first part of the safety costs next to nothing. A separate dot, selling evenly in one day, lies above the curve.",
  initial: { size: "100000" },
  seconds: 9,
  controls: [
    {
      choice: "size",
      label: "Shares to sell",
      options: [
        { value: "100000", label: "100,000" },
        { value: "200000", label: "200,000" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: T_FIRST,
      guess: {
        question: "Selling evenly over five days has the lowest average bill, 18,500, and a risk of 258,000. You allow the average bill to grow by 5% and bend the plan in the best way. How large is the risk then?",
        min: 100000,
        max: 260000,
        step: 1000,
        start: 245000,
        truth: 215000,
        format: int,
        why: "At the cheapest plan the bill is at its lowest point, so a small change costs next to nothing. The risk falls at once.",
      },
      caption: "A bill that is 5% higher buys a risk that is 17% lower. **The curve starts flat: the first part of the safety is almost free.** So the plan with the lowest average bill is nearly never the plan you want.",
    },
    {
      from: T_FIRST,
      to: 1,
      caption: "With more risk aversion the plan sells more on the first day, and safety gets dearer. Compare with the grey dot, selling evenly in one day: **at the same average bill the bent plan has less risk.** It keeps a small rest for later.",
    },
    {
      from: 0,
      to: 0.6,
      params: { size: "200000" },
      predict: {
        question: "Now 200,000 shares and the same risk aversion. The impact grows in proportion to the speed. Does the best plan take longer?",
        options: ["Yes, twice as long", "No, it takes the same time", "It is faster"],
        answer: 1,
        reveal: "Twice the shares make the impact bill and the variance four times as large. The balance between them does not move.",
      },
      caption: "The left picture is the same, and only the numbers on the right have grown. With this rule for the impact, the size of the position has no say in the timing.",
    },
  ],
  time: { name: "Hurry", text: (t) => `κ = ${num(hurryAt(t), 2)} per day` },
  world: ({ size }) => {
    const hurry = range(0, 1, 160).map(hurryAt);
    const all = Array.from(hurry, (k) => bill(k, Number(size)));
    return { hurry, x: Float64Array.from(all, (b) => b.risk / 1000), y: Float64Array.from(all, (b) => b.average / 1000) };
  },
  panels: ({ x, y, hurry }, { size }) => {
    const many = Number(size) / SHARES;
    const days = range(0, DEADLINE, 100);
    const single = bill(0, Number(size), 1);
    return [
      chart({
        id: "plan",
        label: "Part of the position that is left",
        height: 330,
        span: 6,
        x: { min: 0, max: DEADLINE, ticks: [0, 1, 2, 3, 4, 5], label: "Day" },
        y: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => pct(v, 0), label: "Still held" },
        margin: { left: 48 },
        still: (p, ink) => p.line([0, DEADLINE], [1, 0], { color: ink.ink3, width: 1.75, dash: [6, 5] }),
        draw: (p, t, ink) => {
          const now = days.map((d) => left(d, hurryAt(t)));
          p.area(days, now, ink.random, 0.16);
          p.line(days, now, { color: ink.random, width: 3 });
        },
      }),
      chart({
        id: "frontier",
        label: "Risk and average bill of each plan",
        height: 330,
        span: 6,
        x: { min: 50 * many, max: 275 * many, format: K, label: "Risk: one standard deviation of the bill" },
        y: { min: 0, max: 60 * (many > 1 ? 3.6 : 1), format: K, label: "Average bill" },
        margin: { left: 48 },
        draw: (p, t, ink) => {
          const n = hurry.filter((k) => k <= hurryAt(t) + 1e-9).length;
          p.line(x, y, { color: ink.theory, width: 2.75, count: n });
          const now = bill(hurryAt(t), Number(size));
          p.dot(single.risk / 1000, single.average / 1000, ink.ink3, 5);
          p.dot(x[0], y[0], ink.theory, 4);
          p.dot(now.risk / 1000, now.average / 1000, ink.random, 6.5);
        },
      }),
    ];
  },
  readouts: (_, { size }, t) => {
    const now = bill(hurryAt(t), Number(size));
    return [
      { label: "Average bill", value: int(now.average), ink: "random" },
      { label: "Risk, one standard deviation", value: int(now.risk), ink: "random" },
      { label: "Risk aversion, in millionths", value: num(1e6 * riskAversion(hurryAt(t)), 2) },
      { label: "Sold on the first day", value: pct(1 - left(1, hurryAt(t)), 0), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The plan now" },
    { mark: "line", ink: "theory", label: "Best plans" },
    { mark: "dot", ink: "ink3", label: "Evenly in one day" },
  ],
});

const MOST = 0.16;
const parts = range(0, MOST, 160);
const partAt = (t: number) => Math.max(1e-4, MOST * t);

/** Proportional or square root: what a larger order costs, and how it is best sold. */
const rules = scene<{ scale: string }, { line: Float64Array; root: Float64Array }>({
  title: "Nine times as large, three times as dear",
  description:
    "Two rules for the cost of an order agree for an order of 1% of the day's volume. On the left, the order grows to 16% of the volume. By the proportional rule the cost per share climbs steeply along a straight line, by the square root rule it climbs along a flat curve. On the right, the best way to sell a position of this size is drawn for both rules. The curve of the proportional rule never moves. The curve of the square root rule falls faster and faster as the position grows.",
  initial: { scale: "all" },
  seconds: 8,
  controls: [
    {
      choice: "scale",
      label: "Order sizes shown",
      options: [
        { value: "all", label: "up to 16%" },
        { value: "small", label: "up to 1%" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 9 / 16,
      guess: {
        question: "An order of 1% of the day's volume costs 13 basis points per share in impact. By the square root rule, what does an order of 9% cost per share, in basis points?",
        min: 0,
        max: 200,
        step: 1,
        start: 120,
        truth: 40,
        format: (v) => `${num(v, 0)} bp`,
        why: "The square root of nine is three. In proportion it would be nine times as much, 120.",
      },
      caption: "Both rules agree at 1%. At 9% they are a factor of three apart. **Whoever tests small and trades large must know the shape of the cost, and not only one point of it.**",
    },
    {
      from: 1 / 16,
      to: 1,
      caption: "Now look at the right side while the position grows from 1% to 16% of the volume. By the square root rule the impact bill grows 64 times and the variance 256 times. So the best plan gets faster: half is sold after 0.4 days and not after 1.1. By the proportional rule it is always 1.3 days. **The shape of the impact decides how size changes the plan.**",
    },
    {
      from: 0,
      to: 1 / 16,
      params: { scale: "small" },
      predict: {
        question: "The other end: orders below 1% of the volume. Which rule says that they are dearer?",
        options: ["The proportional rule", "The square root rule", "Both say the same"],
        answer: 1,
        reveal: "A square root rises steeply at first. A tenth of a percent costs 4 basis points by this rule, and 1.3 in proportion.",
      },
      caption: "Between nothing and 1% the orange curve lies above. For very small orders real data turn towards the straight line, as the sources above report. **No rule holds for all sizes.**",
    },
  ],
  time: { name: "Order", text: (t) => `${pct(partAt(t), partAt(t) < 0.01 ? 2 : 1)} of the volume` },
  world: () => ({ line: parts.map((q) => 10000 * lineCost(q)), root: parts.map((q) => 10000 * rootCost(q)) }),
  panels: (_, { scale }) => {
    const most = scale === "small" ? 0.01 : MOST;
    const sizes = range(0, most, 200);
    const line = sizes.map((q) => 10000 * lineCost(q));
    const root = sizes.map((q) => 10000 * rootCost(q));
    const days = range(0, 4, 120);
    return [
      chart({
        id: "cost",
        label: "Cost per share by both rules",
        height: 330,
        span: 6,
        x: { min: 0, max: most, format: (v) => pct(v, scale === "small" ? 1 : 0), label: "Order as a part of the day's volume" },
        y: { min: 0, max: scale === "small" ? 16 : 220, label: "Cost per share, basis points" },
        margin: { left: 44 },
        draw: (p, t, ink) => {
          const q = partAt(t);
          const n = sizes.filter((v) => v <= q + 1e-9).length;
          p.line(sizes, line, { color: ink.drift, width: 2.75, count: n });
          p.line(sizes, root, { color: ink.random, width: 2.75, count: n });
          p.dot(q, 10000 * lineCost(q), ink.drift, 5);
          p.dot(q, 10000 * rootCost(q), ink.random, 5);
        },
      }),
      chart({
        id: "timing",
        label: "Best plan for a position of this size, no deadline",
        height: 330,
        span: 6,
        x: { min: 0, max: 4, ticks: [0, 1, 2, 3, 4], label: "Day" },
        y: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => pct(v, 0), label: "Still held" },
        margin: { left: 48 },
        still: (p, ink) => {
          p.line(days, days.map(leftLine), { color: ink.drift, width: 2.75 });
          p.rule("y", 0.5, { color: ink.ink3, width: 1.25 });
        },
        draw: (p, t, ink) => {
          p.line(days, days.map((d) => leftRoot(d, partAt(t))), { color: ink.random, width: 2.75 });
          p.dot(halfRoot(partAt(t)), 0.5, ink.random, 5);
          p.dot(halfLine, 0.5, ink.drift, 5);
        },
      }),
    ];
  },
  readouts: (_, __, t) => [
    { label: "Proportional rule", value: `${num(10000 * lineCost(partAt(t)), 1)} bp`, ink: "drift" },
    { label: "Square root rule", value: `${num(10000 * rootCost(partAt(t)), 1)} bp`, ink: "random" },
    { label: "Half sold, square root rule", value: `${num(halfRoot(partAt(t)), 2)} days`, ink: "random" },
    { label: "Half sold, proportional rule", value: `${num(halfLine, 2)} days`, ink: "drift" },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Cost in proportion to size" },
    { mark: "line", ink: "random", label: "Cost like the square root of size" },
  ],
});

export const scenes = { "fast-or-slow": patient, "patience-to-hurry": frontier, "two-rules-of-impact": rules };
