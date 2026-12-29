import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { DATES, duration, holdings, LONG, moveOf, PAR, payments, PRICED, RATE, SHORT, wealth, type Move, type Payment } from "./maths";

/** Payments fall onto a plank. The support slides to where the plank is level. */
const plank = scene<{ years: number; coupon: number; rate: number }, { list: Payment[]; worth: number[]; balance: number[] }>({
  title: "Payments on a plank",
  description:
    "A plank is a time line that begins today. The payments of a bond fall onto it one after the other, each as a block whose height is what the payment is worth today. After each block the support slides to the place where the plank is level. The coupons alone balance near the middle. When the last payment arrives with the face value, the support rushes far to the right. A higher interest rate or a higher coupon moves it to the left. With a single payment it stands under that payment.",
  initial: { years: 10, coupon: PAR, rate: 0.04 },
  seconds: 11,
  controls: [
    { slider: "years", label: "Last payment", min: 2, max: 30, step: 1, text: (v) => `${num(v, 0)} years` },
    { slider: "coupon", label: "Coupon a year, share of the face value", min: 0, max: 0.12, step: 0.001, text: (v) => pct(v, 1) },
    { slider: "rate", label: "Interest rate", min: 0, max: 0.12, step: 0.005, text: (v) => pct(v, 1) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A bond pays 4.08 a year for ten years, and 100 more at the end. Each payment is a block on a time line, as heavy as its value today at 4%. After how many years does the line balance?",
        min: 1,
        max: 10,
        step: 0.1,
        start: 5.5,
        truth: 8.4,
        format: (v) => `${num(v, 1)} years`,
        why: "The nine coupons balance near year five. But the last payment is worth more than twice as much as all of them together, and it pulls the balance point far out.",
      },
      caption: "The support ends at 8.4 years. **This is the duration of the bond**: the average time until its money arrives, weighted by value.",
    },
    {
      from: 0,
      to: 1,
      params: { rate: 0.12 },
      predict: {
        question: "Now the interest rate is 12% in place of 4%. The payments stay the same. Where does the balance point go?",
        options: ["Closer to today", "Further out", "It stays, because the payments have not changed"],
        answer: 0,
        reveal: "At a higher rate all blocks shrink, and the late ones shrink most. The support stands at 7.7 years.",
      },
      caption: "So the duration of a bond is not fixed. It depends on the rate, and that is the reason for convexity.",
    },
    {
      from: 0,
      to: 1,
      params: { coupon: 0 },
      caption: "A bond without coupons has one block. The support stands under it: **its duration is its term**, ten years, at any rate.",
    },
  ],
  time: { name: "Payments on the plank", text: (t, { list }) => `${Math.min(list.length, Math.round(phase(t, 0, 0.94) * list.length))} of ${list.length}` },
  world: ({ years, coupon, rate }) => {
    const list = payments(years, coupon);
    return { list, worth: list.map((p) => p.amount * Math.exp(-rate * p.t)), balance: list.map((_, i) => duration(list.slice(0, i + 1), rate)) };
  },
  panels: ({ list, worth, balance }) => [
    {
      id: "plank",
      label: "A time line as a plank, with the payments of a bond as blocks and a support at the balance point",
      height: 320,
      span: 12,
      draw(p, t) {
        const { ctx, w, h, ink } = p;
        const n = list.length;
        const left = 34;
        const right = w - 24;
        const at = (year: number) => left + (year / (n + 0.6)) * (right - left);
        const base = h * 0.74;
        const tall = base - 34;
        const top = Math.max(...worth);
        const step = phase(t, 0, 0.94) * n;
        const down = Math.min(n, Math.floor(step + 1e-9));
        const inside = step - down;
        const wide = Math.max(3, Math.min(30, ((right - left) / (n + 0.6)) * 0.62));
        ctx.save();
        ctx.font = `500 12px ${ink.font}`;
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        ctx.fillStyle = ink.ink2;
        ctx.fillText("Value today of each payment", 4, 10);
        ctx.fillStyle = ink.drift;
        for (let i = 0; i < n; i++) {
          const tallness = Math.max(worth[i] > 0 ? 1.5 : 0, (worth[i] / top) * tall);
          if (i < down) ctx.fillRect(at(list[i].t) - wide / 2, base - tallness, wide, tallness);
          else if (i === down && inside > 0) {
            ctx.globalAlpha = 0.35 + 0.65 * inside;
            ctx.fillRect(at(list[i].t) - wide / 2, base - tallness - (1 - ease(inside)) * Math.max(10, tall - tallness), wide, tallness);
            ctx.globalAlpha = 1;
          }
        }
        ctx.strokeStyle = ink.ink;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(at(0), base + 2);
        ctx.lineTo(at(n + 0.4), base + 2);
        ctx.stroke();
        ctx.fillStyle = ink.ink3;
        ctx.textAlign = "center";
        const every = n > 20 ? 5 : n > 10 ? 2 : 1;
        for (let year = 0; year <= n; year += every) ctx.fillText(year ? String(year) : "today", at(year), base + 17);
        if (down > 0) {
          // The support follows the block that has just landed.
          const before = down > 1 ? balance[down - 2] : balance[0];
          const go = down === n ? ease(phase(t, 0.94, 1)) : ease(Math.min(1, inside * 2));
          const here = before + (balance[down - 1] - before) * go;
          const x = at(here);
          ctx.fillStyle = ink.theory;
          ctx.beginPath();
          ctx.moveTo(x, base + 28);
          ctx.lineTo(x - 13, base + 50);
          ctx.lineTo(x + 13, base + 50);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = ink.ink;
          ctx.font = `600 13px ${ink.font}`;
          ctx.fillText(`${num(here, 1)} years`, Math.min(Math.max(x, 36), w - 40), base + 63);
        }
        ctx.restore();
      },
    },
  ],
  readouts: ({ list, worth, balance }, { rate }, t) => {
    const down = Math.min(list.length, Math.floor(phase(t, 0, 0.94) * list.length + 1e-9));
    const total = worth.slice(0, down).reduce((a, b) => a + b, 0);
    return [
      { label: "Worth of the payments so far, face value 100", value: num(100 * total, 1), ink: "drift" },
      { label: "Balance point", value: down && total > 0 ? `${num(balance[down - 1], 2)} years` : "not yet", ink: "theory" },
      { label: "Loss for one basis point, 100 million face", value: down === list.length ? num(total * duration(list, rate) * 1e4, 0) : "not yet" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Payments, by their value today" },
    { mark: "dot", ink: "theory", label: "Support at the balance point" },
  ],
});

const HORIZON = 12;
const RATES = [0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07];

/** One jump of the rate, then years of reinvesting at the new rate. */
const fund = scene<{ years: number }, { T: Float64Array; roads: Float64Array[]; ys: Float64Array; plan: (T: number) => number }>({
  title: "A fund for a new mirror",
  description:
    "One million is put into a bond at an interest rate of 4%. The day after, the rate jumps to a new level between 1% and 7% and stays there. On the right, the wealth in each case is compared with the plan. A higher rate starts with a loss, because the bond falls, and then catches up, because coupons are reinvested at the higher rate. All roads meet near the duration of the bond. On the left, the wealth at the current date is drawn against the new rate. The curve starts as a slope that falls, turns like a seesaw as the years pass, lies flat at the duration, and rises after that.",
  initial: { years: 10 },
  seconds: 11,
  controls: [{ slider: "years", label: "Last payment of the bond", min: 2, max: 20, step: 1, text: (v) => `${num(v, 0)} years` }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A fund buys a ten-year bond at 4%. The next day the rate jumps to 6% and stays there. The bond falls by 15% at once. From then on all coupons earn 6%. After how many years has the fund caught up with the plan at 4%?",
        min: 0,
        max: 12,
        step: 0.1,
        start: 10,
        truth: 8.3,
        format: (v) => `${num(v, 1)} years`,
        why: "The loss is $\\ln 0.8466 = -16.65\\%$ and the gain is 2% for each year. $16.65/2 = 8.3$. This is close to the duration, 8.4 years, and **not** the term of the bond.",
      },
      caption: "Watch the curve on the left turn. At first a higher rate hurts. At the end it helps.",
    },
    {
      from: 8.408 / HORIZON,
      to: 8.408 / HORIZON,
      caption: "Stop at 8.4 years, the duration. The curve on the left is a shallow valley: **every new rate leaves the fund at the plan or a little above it**.",
    },
    {
      from: 0,
      to: 8.408 / HORIZON,
      params: { years: 20 },
      predict: {
        question: "The money is needed after 8.4 years, but the fund buys a bond over twenty years. The rate jumps to 6%. Where does the fund stand after 8.4 years?",
        options: ["At the plan", "Below the plan", "Above the plan"],
        answer: 1,
        reveal: "This bond has a duration of 14 years. After 8.4 years the higher income has not yet made up for the fall. The fund is about 10% below the plan.",
      },
      caption: "The valley has become a slope again. The bond is as safe as before. It only does not fit the date.",
    },
  ],
  time: { name: "Time since the jump", text: (t) => `${num(t * HORIZON, 1)} years` },
  world: ({ years }) => {
    const plan = (T: number) => wealth(years, RATE, T);
    const T = range(0, HORIZON, 120);
    const ys = range(0.01, 0.07, 60);
    return { T, ys, plan, roads: RATES.map((y) => T.map((u) => wealth(years, y, u) / plan(u) - 1)) };
  },
  panels: ({ T, roads, ys, plan }, { years }) => {
    const y = { min: -0.35, max: 0.35, ticks: [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3], label: "Wealth against the plan", format: (v: number) => pct(v, 0) };
    const color = (i: number, ink: { drift: string; random: string; ink: string }) => (RATES[i] > 0.0401 ? ink.random : RATES[i] < 0.0399 ? ink.drift : ink.ink);
    return [
      chart({
        id: "seesaw",
        label: "Wealth at this date against the plan, for every new rate",
        height: 320,
        span: 5,
        x: { min: 0.005, max: 0.075, ticks: [0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07], label: "New interest rate", format: (v) => pct(v, 0) },
        y,
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.5 });
          p.line(ys, ys.map((r) => wealth(years, r, t * HORIZON) / plan(t * HORIZON) - 1), { color: ink.theory, width: 3 });
        },
        over: (p, t, ink) =>
          RATES.forEach((r, i) => {
            const v = wealth(years, r, t * HORIZON) / plan(t * HORIZON) - 1;
            if (Math.abs(v) <= y.max) p.dot(r, v, color(i, ink));
          }),
      }),
      chart({
        id: "roads",
        label: "Wealth over time against the plan, for seven new rates",
        height: 320,
        span: 7,
        scrub: true,
        x: { min: 0, max: HORIZON, ticks: [0, 2, 4, 6, 8, 10, 12], label: "Years since the jump" },
        y,
        draw: (p, t, ink) => {
          const count = Math.round(t * 120) + 1;
          roads.forEach((road, i) => p.line(T, road, { color: color(i, ink), width: RATES[i] === RATE ? 2.75 : 2, count }));
        },
        over: (p, t, ink) =>
          roads.forEach((road, i) => {
            const v = road[Math.round(t * 120)];
            if (Math.abs(v) <= y.max) p.dot(t * HORIZON, v, color(i, ink), 3.5);
          }),
      }),
    ];
  },
  readouts: ({ plan }, { years }, t) => {
    const against = (y: number) => pct(wealth(years, y, t * HORIZON) / plan(t * HORIZON) - 1, 1);
    return [
      { label: "If the rate jumps to 6%", value: against(0.06), ink: "random" },
      { label: "If the rate jumps to 2%", value: against(0.02), ink: "drift" },
      { label: "Plan, millions", value: num(plan(t * HORIZON), 3) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "New rate above 4%" },
    { mark: "line", ink: "ink", label: "The plan: still 4%" },
    { mark: "line", ink: "drift", label: "New rate below 4%" },
    { mark: "line", ink: "theory", label: "All rates, at this date" },
  ],
});

const MOST = 0.015;
const FLAT = [RATE, RATE, RATE] as const;

/** Same value, same duration. The curve moves, and the difference between the two is traced. */
const pair = scene<{ kind: string; wait: number; whole: boolean }, { s: Float64Array; gap: Float64Array; rates: readonly number[] }>({
  title: "The same duration, twice",
  description:
    "Two portfolios are worth 100 million each and have a duration of ten years. The bullet is one bond that pays after ten years. The barbell holds 71 million in a bond over two years and 29 million over thirty. On the left the three interest rates move. On the right the barbell is compared with the bullet. When all rates move together, the barbell is ahead in both directions. When the curve becomes steeper, the barbell loses, although nothing in its duration warned of that. When a year passes in a market that pays the barbell less, the whole curve sinks, and the barbell is behind unless rates have moved a lot.",
  initial: { kind: "parallel", wait: 0, whole: false },
  seconds: 9,
  controls: [
    {
      choice: "kind",
      label: "How the curve moves",
      options: [
        { value: "parallel", label: "all rates together" },
        { value: "steeper", label: "short rates down, long rates up" },
        { value: "middle", label: "only the ten-year rate" },
      ],
    },
    { slider: "wait", label: "Months that pass, in a market with 3.5%, 4.2% and 4.1%", min: 0, max: 12, step: 1, text: (v) => num(v, 0) },
    { toggle: "whole", label: "Keep the whole trace" },
  ],
  steps: [
    {
      from: 0.5,
      to: 0.5 + 0.01 / (2 * MOST),
      guess: {
        question: "Two portfolios of 100 million, both with a duration of ten years. The bullet pays once, after ten years. The barbell pays after two and after thirty years. All rates rise by one point, and the bullet loses 9.52 million. How many millions **less** does the barbell lose?",
        min: 0,
        max: 3,
        step: 0.05,
        start: 0,
        truth: 0.7,
        format: (v) => `${num(v, 2)} million`,
        why: "The duration gives 10 million for both. The rest is convexity: 260 against 100. Half of the difference times $0.01^2$ is 0.8% of 100 million, and terms of higher order take back 0.1.",
      },
      caption: "Same value, same duration, and the barbell loses less.",
    },
    {
      from: 0,
      to: 1,
      params: { whole: true },
      caption: "From a fall of 1.5 points to a rise of 1.5 points. The barbell is ahead **in both directions**. If the curve could only move like this, nobody would hold the bullet.",
    },
    {
      from: 0.5,
      to: 1,
      params: { kind: "steeper" },
      predict: {
        question: "Now the two-year rate falls by half a point for each half point that the thirty-year rate rises. The ten-year rate stays. What happens to the barbell against the bullet?",
        options: ["Nothing, because both durations are equal", "The barbell gains", "The barbell loses"],
        answer: 2,
        reveal: "The long bond loses for 30 years of payments, the short one gains for only two. With 0.5 points each way the barbell is 3.3 million behind. Both DV01s were the same.",
      },
      caption: "**One number for the whole curve sees one kind of move only.** The other kinds pass by without a warning.",
    },
    {
      from: 0,
      to: 1,
      params: { wait: 12, whole: true },
      caption: "A market in which the barbell earns less, after one year. If nothing moves it is 0.55 million behind. It is ahead only if rates have moved by about 0.8 points or more. That is the price of convexity.",
    },
  ],
  time: { name: "Size of the move", text: (t) => `${num((2 * t - 1) * MOST * 100, 2)} points` },
  world: ({ kind, wait }) => {
    const rates = wait > 0 ? PRICED : FLAT;
    const s = range(-MOST, MOST, 120);
    return {
      s,
      rates,
      gap: s.map((v) => {
        const { barbell, bullet } = holdings(kind as Move, v, wait / 12, rates);
        return 100 * (barbell - bullet);
      }),
    };
  },
  panels: ({ s, gap, rates }, { kind, whole }) => {
    const most = kind === "middle" ? 20 : kind === "steeper" ? 8 : 3;
    return [
      chart({
        id: "curve",
        label: "The three interest rates before and after the move",
        height: 310,
        span: 5,
        x: { min: 0, max: 32, ticks: [2, 10, 20, 30], label: "Years" },
        y: { min: 0.02, max: 0.06, ticks: [0.02, 0.03, 0.04, 0.05, 0.06], label: "Zero rate", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const move = moveOf(kind as Move, (2 * t - 1) * MOST);
          p.line(DATES, rates, { color: ink.ink3, width: 1.5, dash: [4, 4] });
          p.line(DATES, rates.map((r, i) => r + move[i]), { color: ink.ink, width: 2.25 });
        },
        over: (p, t, ink) => {
          const move = moveOf(kind as Move, (2 * t - 1) * MOST);
          p.dot(DATES[0], rates[0] + move[0], ink.random, 4 + 7 * SHORT);
          p.dot(DATES[1], rates[1] + move[1], ink.drift, 9);
          p.dot(DATES[2], rates[2] + move[2], ink.random, 4 + 7 * LONG);
        },
      }),
      chart({
        id: "gap",
        label: "Barbell minus bullet, in millions, against the size of the move",
        height: 310,
        span: 7,
        x: { min: -MOST, max: MOST, ticks: [-0.015, -0.01, -0.005, 0, 0.005, 0.01, 0.015], label: "Size of the move, points", format: (v) => num(100 * v, 1) },
        y: { min: -most, max: most, label: "Barbell minus bullet, millions", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.5 });
          const k = Math.round(t * 120);
          const [first, last] = whole ? [0, k] : [Math.min(60, k), Math.max(60, k)];
          if (last > first) p.line(s.subarray(first, last + 1), gap.subarray(first, last + 1), { color: ink.theory, width: 3 });
        },
        over: (p, t, ink) => p.dot(s[Math.round(t * 120)], gap[Math.round(t * 120)], ink.theory, 5.5),
      }),
    ];
  },
  readouts: ({ s, gap, rates }, { kind, wait }, t) => {
    const k = Math.round(t * 120);
    const { barbell, bullet } = holdings(kind as Move, s[k], wait / 12, rates);
    return [
      { label: "Barbell, millions", value: num(100 * (barbell - 1), 2), ink: "random" },
      { label: "Bullet, millions", value: num(100 * (bullet - 1), 2), ink: "drift" },
      { label: "Difference, millions", value: num(gap[k], 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Barbell: 2 and 30 years" },
    { mark: "dot", ink: "drift", label: "Bullet: 10 years" },
    { mark: "line", ink: "theory", label: "Barbell minus bullet" },
  ],
});

export const scenes = { "payments-on-a-plank": plank, "roads-cross-at-duration": fund, "barbell-against-bullet": pair };
