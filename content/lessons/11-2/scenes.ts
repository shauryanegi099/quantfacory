import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { CALL } from "../11-1/maths";
import { fromOutside, hedgedBuyer, income, PLANTS, rain, RAIN_YEARS, runCopy, type Day } from "./maths";

/** The first part of the time shows the years, the rest buys gas plants. */
const YEARS_SHOWN = 0.4;
const worth = (plants: number) => (PLANTS.hydro + plants * PLANTS.gas) / PLANTS.bank - plants * PLANTS.gasPrice;
const flat = (plants: number) => Math.abs(PLANTS.hydroRain + plants * PLANTS.gasRain) < 1e-9;

const rainCancels = scene<{ plants: number; wet: number; seed: number }, { rainfall: Float64Array }>({
  title: "Buy gas plants until the rain does not matter",
  description:
    "On the left, twenty years of income of a hydro plant, up in wet years and down in dry ones. On the right, the same income against the rain is a rising line, and that of gas plants a falling one. As gas plants are bought one after the other, the line of the total turns. With three plants it is level, and the total income on the left becomes a straight line at 2.0 million. With five plants it slopes the other way.",
  initial: { plants: 3, wet: 0, seed: 7 },
  seconds: 7,
  controls: [
    { slider: "plants", label: "Gas plants beside the hydro plant", min: 0, max: 6, step: 1, text: (v) => String(v) },
    { slider: "wet", label: "Rain in these years, compared with normal", min: -1, max: 2, step: 0.5, text: (v) => (v === 0 ? "normal" : `${v > 0 ? "+" : ""}${num(100 * v, 0)} mm`) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: YEARS_SHOWN,
      params: { plants: 0 },
      guess: {
        question:
          "A hydro plant earns 1.4 million in a normal year, and 0.3 more for each 100 mm of extra rain. A gas plant earns 0.2 and loses 0.1 for each 100 mm. It is sold for 3 million. The bank pays 5% a year. What is the hydro plant worth, in millions?",
        min: 5,
        max: 60,
        step: 1,
        start: 45,
        truth: 31,
        format: (v) => `${num(v, 0)} million`,
        why: "The usual answer is 1.4 divided by 5%, which is 28. But one hydro plant **and three gas plants** earn 2.0 in every year, whatever the rain. That is worth 40. The gas plants cost 9, and 31 is left.",
      },
      caption: "Each year brings a different amount of rain, and the income of the hydro plant swings with it.",
    },
    { from: YEARS_SHOWN, to: 1, params: { plants: 3 }, caption: "Three gas plants are bought, one after the other. On the right, the falling line of the gas plants turns the total until it is **level**. On the left, the total becomes a straight line: 2.0 million, every year." },
    {
      from: YEARS_SHOWN,
      to: 1,
      params: { plants: 5 },
      predict: {
        question: "Gas plants take away the swings. Would five of them be even safer than three?",
        options: ["Yes, more protection", "No, the swings come back the other way round", "It makes no difference"],
        answer: 1,
        reveal: "With five, wet years are the poor ones. There is one right number, and it is where the slopes cancel: 0.3 divided by 0.1.",
      },
      caption: "The blue line passes the level position and tilts the other way. **The right number of gas plants is a ratio of two slopes.**",
    },
    { from: YEARS_SHOWN, to: 1, params: { plants: 3, wet: 1.5 }, caption: "Now all years are wetter by 150 mm on average. The hydro plant earns more and the gas plants less, and the total is still 2.0. **Nobody needs a weather forecast** to say that the hydro plant is worth 31, as long as a gas plant costs 3." },
  ],
  time: { name: "Progress", text: (t, _, { plants }) => (t <= YEARS_SHOWN ? `year ${Math.max(1, Math.round((t / YEARS_SHOWN) * RAIN_YEARS))}` : `${num(phase(t, YEARS_SHOWN, 0.95) * plants, 1)} gas plants`) },
  world: ({ seed, wet }) => ({ rainfall: rain(seed, wet) }),
  panels: ({ rainfall }, { plants }) => {
    const years = range(1, RAIN_YEARS, RAIN_YEARS - 1);
    const bought = (t: number) => phase(t, YEARS_SHOWN, 0.95) * plants;
    const gasOnly = (r: number, n: number) => income(r, n) - income(r, 0);
    const y = { min: -1, max: 3.5, ticks: [0, 1, 2, 3], label: "Income in a year, millions" };
    return [
      chart({
        id: "years",
        label: "Income year by year",
        height: 320,
        span: 7,
        x: { min: 0.5, max: RAIN_YEARS + 0.5, ticks: [1, 5, 10, 15, 20], label: "Year" },
        y,
        margin: { left: 30 },
        draw: (p, t, ink) => {
          const count = Math.max(1, Math.round(phase(t, 0, YEARS_SHOWN) * RAIN_YEARS));
          const n = bought(t);
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          p.line(years, rainfall.map((r) => income(r, 0)), { color: ink.random, width: n > 0 ? 1.5 : 2.5, alpha: n > 0 ? 0.55 : 1, count });
          if (n <= 0) return;
          p.line(years, rainfall.map((r) => gasOnly(r, n)), { color: ink.random, width: 1.5, alpha: 0.55, dash: [5, 4] });
          p.line(years, rainfall.map((r) => income(r, n)), { color: ink.drift, width: 3.5 });
        },
        over: (p, t, ink) => {
          const count = Math.max(1, Math.round(phase(t, 0, YEARS_SHOWN) * RAIN_YEARS));
          if (bought(t) <= 0) for (let i = 0; i < count; i++) p.dot(years[i], income(rainfall[i], 0), ink.random, 3.5);
        },
      }),
      chart({
        id: "slopes",
        label: "Income against rain",
        height: 320,
        span: 5,
        x: { min: -5, max: 5, ticks: [-4, -2, 0, 2, 4], format: (v) => (v === 0 ? "normal" : `${v > 0 ? "+" : "−"}${Math.abs(v) * 100}`), label: "Rain, mm" },
        y: { ...y, label: "Income against rain" },
        margin: { left: 30 },
        draw: (p, t, ink) => {
          const n = bought(t);
          p.curve((r) => income(r, 0), { color: ink.random, width: n > 0 ? 1.5 : 2.5, alpha: n > 0 ? 0.55 : 1, points: 2 });
          if (n <= 0) return;
          p.curve((r) => gasOnly(r, n), { color: ink.random, width: 1.5, alpha: 0.55, dash: [5, 4], points: 2 });
          p.curve((r) => income(r, n), { color: ink.drift, width: 3.5, points: 2 });
        },
        over: (p, t, ink) => {
          const count = Math.max(1, Math.round(phase(t, 0, YEARS_SHOWN) * RAIN_YEARS));
          const n = bought(t);
          for (let i = 0; i < count; i++) p.dot(rainfall[i], income(rainfall[i], n), n > 0 ? ink.drift : ink.random, 3.5);
        },
      }),
    ];
  },
  readouts: ({ rainfall }, { plants }, t) => {
    const n = phase(t, YEARS_SHOWN, 0.95) * plants;
    const count = Math.max(1, Math.round(phase(t, 0, YEARS_SHOWN) * RAIN_YEARS));
    const seen = Array.from(rainfall.subarray(0, count), (r) => income(r, n));
    return [
      { label: "Worst and best year so far", value: `${num(Math.min(...seen), 1)} and ${num(Math.max(...seen), 1)}`, ink: n > 0 ? "drift" : "random" },
      { label: "Certain income, divided by 5%", value: flat(n) ? num((PLANTS.hydro + n * PLANTS.gas) / PLANTS.bank, 0) : "not certain", ink: "drift" },
      { label: "Less the gas plants: the hydro plant", value: flat(n) ? `${num(worth(n), 0)} million` : "not yet", ink: "theory" },
    ];
  },
  legend: ({ plants }) => [
    { mark: "line", ink: "random", label: "Hydro plant" },
    ...(plants > 0 ? [{ mark: "dash" as const, ink: "random" as const, label: "Gas plants" }, { mark: "line" as const, ink: "drift" as const, label: "Together" }] : []),
  ],
});

type Copy = ReturnType<typeof runCopy>;

/** In every step the price moves first, and then the trader swaps. */
const MOVES = 0.5;
function moment(copy: Copy, steps: number, t: number) {
  const at = Math.min(t * steps, steps);
  const k = Math.min(Math.floor(at + 1e-9), steps);
  const f = k === steps ? 1 : at - k;
  const each = (copy.fine.length - 1) / steps;
  if (k === steps) {
    const { S, before } = copy.rows[steps];
    return { swapping: false, day: steps * each, S, shares: before.shares, bank: before.bank };
  }
  const go = phase(f, 0, MOVES);
  const day = (k + go) * each;
  const low = Math.floor(day);
  const S = copy.fine[low] + (day - low) * ((copy.fine[low + 1] ?? copy.fine[low]) - copy.fine[low]);
  const { shares, bank } = copy.rows[k].after;
  const grown = bank * Math.exp((CALL.r * go) / steps);
  if (f <= MOVES || k === steps - 1) return { swapping: false, day, S, shares, bank: grown };
  const next = copy.rows[k + 1].after;
  const swap = ease(phase(f, MOVES + 0.08, 0.95));
  const held = shares + swap * (next.shares - shares);
  return { swapping: true, day, S, shares: held, bank: grown - (held - shares) * S };
}

const swapScene = scene<{ steps: string; seed: number }, Copy>({
  title: "A swap adds nothing",
  description:
    "Three bars show what a trader has: shares, a loan that is taken off them, and what is left over. In turns, the price moves and the trader swaps. When the price moves, the bar of what is left changes. When the trader buys or sells shares, the shares and the loan grow or shrink together, and what is left stands still. On the right, what is left follows the value of the option through the year, roughly with monthly swaps and closely with daily ones.",
  initial: { steps: "12", seed: 3 },
  seconds: 14,
  controls: [
    {
      choice: "steps",
      label: "The trader swaps",
      options: [
        { value: "12", label: "Once a month" },
        { value: "36", label: "Every seven days" },
        { value: "252", label: "Every day" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.33,
      guess: {
        question: "A trader sells a call for 10.45 and keeps the right number of shares against it, with a loan from the bank. In this year they buy shares for 168 in total and sell shares for 91. How much money has to come from outside?",
        min: 0,
        max: 120,
        step: 1,
        start: 65,
        truth: 0,
        format: (v) => num(v, 0),
        why: "The loan pays for every purchase, and every sale pays back the loan. Watch the last bar during a **swap**: shares and loan grow together, and what is left does not move.",
      },
      caption: "The price moves, then the trader swaps, month by month.",
    },
    { from: 0.33, to: 1, caption: "The third bar changes while the price moves, and **never during a swap**. A portfolio like this is called self-financing. On the right it follows the option, but with one swap a month it arrives with 7.87 and owes 12.05." },
    {
      from: 0,
      to: 1,
      params: { steps: "252" },
      predict: {
        question: "Now the trader swaps every day, on the same path of the share. What changes?",
        options: ["More money is needed from outside", "What is left follows the option closely", "Nothing, because a swap adds nothing"],
        answer: 1,
        reveal: "No swap adds money, neither the monthly nor the daily ones. But the daily trader has the right number of shares when the price moves.",
      },
      caption: "Now 11.47 against 12.05. Two different things are needed: the swaps must **add nothing**, and the number of shares must be **right at every moment**.",
    },
  ],
  time: { name: "Time", text: (t, w, { steps }) => { const m = moment(w, Number(steps), t); return `month ${num(m.day / 21, 1)}`; } },
  world: ({ steps, seed }) => runCopy(Number(steps), seed),
  panels: (copy, { steps }) => {
    const n = Number(steps);
    const top = Math.max(...copy.rows.map((r) => Math.max(r.after.shares, r.before.shares) * r.S)) * 1.1;
    const high = Math.max(...copy.option, ...copy.copy) * 1.12;
    const months = range(0, 12, copy.fine.length - 1);
    return [
      {
        id: "bars",
        label: "Shares, loan and what is left",
        height: 330,
        span: 5,
        draw: (p, t) => {
          const { ctx, w, h, ink } = p;
          const m = moment(copy, n, t);
          const worthShares = m.shares * m.S;
          const left = worthShares + m.bank;
          const [up, down] = [44, h - 28];
          const y = (v: number) => down - (Math.max(v, 0) / top) * (down - up);
          const wide = Math.min((w - 40) / 3, 90);
          const x = (i: number) => 10 + i * ((w - 20 - wide) / 2);
          ctx.save();
          const bar = (i: number, from: number, to: number, color: string, name: string, value: string) => {
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = color;
            ctx.fillRect(x(i), y(to), wide, Math.max(y(from) - y(to), 1));
            ctx.globalAlpha = 1;
            ctx.textAlign = "center";
            ctx.font = `500 12.5px ${ink.font}`;
            ctx.fillStyle = ink.ink2;
            ctx.fillText(name, x(i) + wide / 2, h - 9);
            ctx.font = `650 13px ${ink.font}`;
            ctx.fillStyle = ink.ink;
            ctx.fillText(value, x(i) + wide / 2, y(to) - 7);
          };
          ctx.strokeStyle = ink.ink3;
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x(0) + wide, y(worthShares));
          ctx.lineTo(x(1), y(worthShares));
          ctx.moveTo(x(1) + wide, y(left));
          ctx.lineTo(x(2), y(left));
          ctx.stroke();
          ctx.setLineDash([]);
          bar(0, 0, worthShares, ink.random, "Shares", num(worthShares, 1));
          bar(1, left, worthShares, ink.drift, "Loan", `−${num(-m.bank, 1)}`);
          bar(2, 0, left, ink.ink2, "Left", num(left, 2));
          ctx.strokeStyle = ink.ink3;
          ctx.beginPath();
          ctx.moveTo(4, down + 0.5);
          ctx.lineTo(w - 4, down + 0.5);
          ctx.stroke();
          ctx.textAlign = "left";
          ctx.font = `600 13px ${ink.font}`;
          ctx.fillStyle = m.swapping ? ink.ink : ink.ink3;
          ctx.fillText(t >= 1 ? "The year is over" : t <= 0 ? "The first purchase" : m.swapping ? "The trader swaps" : "The price moves", 2, 14);
          ctx.restore();
        },
      },
      chart({
        id: "follow",
        label: "What is left, against the value of the option",
        height: 330,
        span: 7,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months since the sale" },
        y: { min: 0, max: high, label: "What is left, and what the option is worth" },
        margin: { left: 30 },
        draw: (p, t, ink) => {
          const count = Math.floor(moment(copy, n, t).day + 1e-9) + 1;
          p.line(months, copy.option, { color: ink.theory, width: 2, dash: [6, 4], count });
          p.line(months, copy.copy, { color: ink.ink2, width: 2.5, count });
        },
        over: (p, t, ink) => {
          const m = moment(copy, n, t);
          p.dot(m.day / 21, m.shares * m.S + m.bank, ink.ink2, 5);
        },
      }),
    ];
  },
  readouts: (copy, { steps }, t) => {
    const n = Number(steps);
    const m = moment(copy, n, t);
    const i = Math.min(Math.round(m.day), copy.option.length - 1);
    return [
      { label: "Shares held, and their price", value: `${num(m.shares, 2)} at ${num(m.S, 1)}`, ink: "random" },
      { label: "What is left", value: num(m.shares * m.S + m.bank, 2), theory: `option ${num(copy.option[i], 2)}` },
      { label: "Money from outside", value: num(Math.abs(fromOutside(copy.rows.slice(0, Math.floor((m.day * n) / 252 + 1e-9) + 1))), 0) },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Shares" },
    { mark: "bar", ink: "drift", label: "Loan" },
    { mark: "dash", ink: "theory", label: "Value of the option" },
  ],
});

interface Cup {
  days: Day[];
  earned: Float64Array;
  paid: Float64Array;
}

/** Fast forward: the first steps are slow enough to follow, the rest of the year runs by. */
const place = (t: number, n: number) => (n > 100 ? (n * (Math.exp(4 * t) - 1)) / (Math.exp(4) - 1) : n * t);

const cup = scene<{ steps: string; real: number; seed: number }, Cup>({
  title: "The bend against the clock",
  description:
    "On the left, the result of one day for a hedged buyer of a call, against the move of the share on that day. It is a cup. During the day the cup sinks a little, so that a still day loses money, and it crosses zero at one typical daily move to either side. Day after day a dot lands on the cup. On the right, two totals grow over the year: what the bend of the cup earned and what the sinking cost. With daily adjustment the two climb together. With monthly adjustment they drift apart. If the share moves more than the price of the call assumed, the bend wins by far.",
  initial: { steps: "252", real: 20, seed: 176 },
  seconds: 12,
  controls: [
    {
      choice: "steps",
      label: "The hedge is adjusted",
      options: [
        { value: "12", label: "Once a month" },
        { value: "252", label: "Once a day" },
        { value: "1008", label: "Four times a day" },
      ],
    },
    { slider: "real", label: "Volatility of the share (the call was priced with 20%)", min: 10, max: 40, step: 5, text: (v) => `${v}%` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.32,
      guess: {
        question: "You own a call and are short the right number of shares against it. The share stands at 100, with a volatility of 20% a year. If it does not move today, you lose 0.015. How far must it move today, up or down, for you to break even?",
        min: 0,
        max: 10,
        step: 0.01,
        start: 4,
        truth: 1.26,
        format: (v) => num(v, 2),
        why: "One typical day: $100 \\times 20\\%/\\sqrt{252} = 1.26$. Smaller moves lose and larger ones gain. That is no accident. **It is the Black-Scholes equation**, read as a sentence about one day.",
      },
      caption: "Every dot is one day. It lands on the cup, and the cup sinks a little during the day.",
    },
    { from: 0.32, to: 1, caption: "On the right, the rest of the year. Orange adds up what the bend earned, blue what the clock took. Single days are chance. **The totals climb together**, because many squared moves add up to time." },
    {
      from: 0,
      to: 1,
      params: { steps: "12" },
      predict: {
        question: "The same year of the same share, but the hedge is adjusted once a month. What will the two totals do?",
        options: ["They still climb together", "They drift apart", "Both stay near zero"],
        answer: 1,
        reveal: "Twelve moves are too few to average out. This buyer earned 1.65 and paid 4.34. In another year it can be the other way round.",
      },
      caption: "The cup is larger now and crosses zero at a typical **month**, about 5.8%. Twelve dots decide the whole result.",
    },
    { from: 0, to: 1, params: { steps: "1008" }, caption: "Four adjustments a day. The orange line has almost lost its steps and lies on the blue one. In the limit of trading at every moment the two are equal. **That limit is the equation.**" },
    { from: 0, to: 1, params: { steps: "252", real: 30 }, caption: "The call was priced with 20%, but the share moves with 30%. The clock takes what the 20% prescribe, and the bend earns about twice as much. **The equation balances for one volatility only**, the one that you put in." },
  ],
  time: { name: "Time", text: (t, _, { steps }) => { const n = Number(steps); return n === 12 ? `month ${num(place(t, n), 1)}` : `day ${num((place(t, n) * 252) / n, 1)}`; } },
  world: ({ steps, real, seed }) => {
    const days = hedgedBuyer(Number(steps), real / 100, seed);
    const total = (f: (d: Day) => number) => {
      const out = new Float64Array(days.length + 1);
      days.forEach((d, i) => (out[i + 1] = out[i] + f(d)));
      return out;
    };
    return { days, earned: total((d) => d.bend), paid: total((d) => d.clock) };
  },
  panels: ({ days, earned, paid }, { steps }) => {
    const n = Number(steps);
    const typical = 20 / Math.sqrt(n);
    const depth = 0.5 * days[0].gamma * 1e4 * (typical / 100) ** 2;
    const months = range(0, 12, n);
    const high = Math.max(earned[n], paid[n]) * 1.12;
    const slow = n > 100 ? "day" : "month";
    /** half the bend, for a move in percent */
    const bendOf = (d: Day) => 0.5 * d.gamma * d.S * d.S * 1e-4;
    const today = (t: number) => {
      const at = Math.min(place(t, n), n - 1e-6);
      const i = Math.floor(at);
      return { i, f: t >= 1 ? 1 : at - i, sunk: t >= 1 || (n > 100 && i > 12) };
    };
    return [
      chart({
        id: "cup",
        label: "Result of one step against the move of the share",
        height: 340,
        span: 6,
        x: { min: -5 * typical, max: 5 * typical, label: `Move of the share in ${n === 1008 ? "a quarter of a day" : `one ${slow}`}, %` },
        y: { min: -4 * depth, max: 15 * depth, label: "Result of the hedged buyer", format: (v) => num(v, depth > 0.05 ? 1 : 2) },
        margin: { left: 44 },
        draw: (p, t, ink) => {
          const { i, f, sunk } = today(t);
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          if (t > 0) for (const side of [-1, 1]) p.rule("x", side * typical, { color: ink.theory, width: 1.25, alpha: 0.7 });
          for (let j = 0; j < (t >= 1 ? n : i); j++) p.dot(100 * days[j].move, days[j].bend - days[j].clock, ink.random, n === 12 ? 5 : 3);
          // The cup of the average day so far. While the days are slow enough to follow, it sinks anew each day.
          let shape = 0;
          for (let j = 0; j <= i; j++) shape += bendOf(days[j]) / (i + 1);
          p.curve((x) => shape * (x * x - typical * typical * (sunk ? 1 : f)), { color: ink.theory, width: 2.5 });
        },
        over: (p, t, ink) => {
          const { i, f, sunk } = today(t);
          const x = 100 * days[i].move * f;
          const y = bendOf(days[i]) * (x * x - typical * typical * f);
          if (!sunk && Math.abs(x) < 5 * typical && y < 15 * depth) p.dot(x, y, ink.random, 6.5);
          if (t > 0) p.note("one typical move", typical, 14 * depth, { dx: 6, color: ink.theory });
        },
      }),
      chart({
        id: "totals",
        label: "Earned by the bend and paid to the clock",
        height: 340,
        span: 6,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: 0, max: high, label: "Totals so far", format: (v) => num(v, 0) },
        margin: { left: 30 },
        draw: (p, t, ink) => {
          const count = Math.floor(place(t, n) + 1e-9) + 1;
          p.line(months, paid, { color: ink.drift, width: 3, count });
          p.line(months, earned, { color: ink.random, width: 2, count });
        },
        over: (p, t, ink) => {
          const i = Math.min(Math.floor(place(t, n) + 1e-9), n);
          p.dot(months[i], paid[i], ink.drift);
          p.dot(months[i], earned[i], ink.random);
        },
      }),
    ];
  },
  readouts: ({ earned, paid }, { steps }, t) => {
    const n = Number(steps);
    const i = Math.min(Math.floor(place(t, n) + 1e-9), n);
    return [
      { label: "Earned by the bend", value: num(earned[i], 2), ink: "random" },
      { label: "Paid to the clock", value: num(paid[i], 2), ink: "drift" },
      { label: "Left over", value: num(earned[i] - paid[i], 2) },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "The equation, for an average day so far" },
    { mark: "line", ink: "random", label: "Moves, and what the bend earned" },
    { mark: "line", ink: "drift", label: "What the clock took" },
  ],
});

export const scenes = { "rain-cancels": rainCancels, "swap-adds-nothing": swapScene, "bend-against-clock": cup };
