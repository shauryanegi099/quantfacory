import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { clockAndBend, collected, DAYS, MONTH_PRICE, MONTHS, POINTS, stall, straddleSellers, YEAR_PRICE } from "./maths";

type Stall = ReturnType<typeof stall>;

const soup = scene<{ swing: number; seed: number }, Stall>({
  title: "Soup on cold days, ice on hot ones",
  description:
    "On the left, one bar for each day of a season: what a stall earned, after a rent of 100. Most bars hang a little below zero, and none of them reaches further down than the rent. A few bars stand far above zero, some more than five times as high as the rent. On the right, the total so far. It slides down for many days and jumps up on the few strange ones. This season was picked because it ends close to where it began. If the weather swings more than the rent assumed, the total climbs.",
  initial: { swing: 5, seed: 13 },
  seconds: 10,
  controls: [
    { slider: "swing", label: "Typical distance from normal weather", min: 3, max: 8, step: 0.5, text: (v) => `${num(v, 1)} degrees` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "A stall sells soup on cold days and ice on hot days. On a normal day nobody stops. It earns 4 for each squared degree away from normal: 16 at 2 degrees, 100 at 5, 400 at 10. The typical distance is 5 degrees, and the rent is 100 a day, so on average nothing is left over. On how many days out of 100 does the stall lose money?",
        min: 0,
        max: 100,
        step: 1,
        start: 50,
        truth: 68,
        format: (v) => `${num(v, 0)} days`,
        why: "The stall needs a day more than 5 degrees from normal, and for bell-shaped weather that is only about one day in three. The few good days are large enough to pay for the others. (We picked a season that ends near zero. Many others end 1,500 above or below.)",
      },
      caption: "Each bar is one day. Losses are frequent and never larger than the rent. Gains are rare and have no limit.",
    },
    {
      from: 0,
      to: 1,
      params: { swing: 6 },
      predict: {
        question: "The landlord still asks for 100, the fair rent for a typical distance of 5 degrees. This season the typical distance is 6. What happens to the stall?",
        options: ["Still nothing over on average", "It earns about 20 a day", "It earns about 44 a day"],
        answer: 2,
        reveal: "The average earnings are $4 \\times 6^2 = 144$, and the rent is 100. The square makes 20% more swing into 44% more money.",
      },
      caption: "The stall still loses on most days. But the total climbs. **What counts is the size of the swings against the size that the rent assumed.**",
    },
    {
      from: 0,
      to: 1,
      params: { swing: 4 },
      caption: "A calm season, with a typical distance of 4 degrees. The strange days are missing, and the rent eats up the rest: 64 come in on average, and 100 go out. **Now the landlord is the one who earns.**",
    },
  ],
  time: { name: "Day", text: (t) => `${Math.round(t * DAYS)} of ${DAYS}` },
  world: ({ swing, seed }) => stall(swing, seed),
  panels: ({ result, total }) => {
    const top = Math.max(700, Math.max(...result) * 1.05);
    const [low, high] = [Math.min(-1500, Math.min(...total) * 1.08), Math.max(1500, Math.max(...total) * 1.08)];
    const left = range(0, DAYS, DAYS).slice(0, DAYS);
    return [
      chart({
        id: "days",
        label: "Result of each day",
        height: 320,
        span: 7,
        x: { min: 0, max: DAYS, ticks: [0, 30, 60, 90, 120], label: "Day of the season" },
        y: { min: -160, max: top, label: "Result of the day, after rent" },
        margin: { left: 44 },
        draw: (p, t, ink) => {
          const n = Math.round(t * DAYS);
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          p.bars(left.slice(0, n), 1, result.slice(0, n).map((x) => Math.min(x, 0)), ink.drift, { alpha: 0.8, gap: 0.6 });
          p.bars(left.slice(0, n), 1, result.slice(0, n).map((x) => Math.max(x, 0)), ink.random, { alpha: 0.9, gap: 0.6 });
        },
      }),
      chart({
        id: "total",
        label: "Total so far",
        height: 320,
        span: 5,
        x: { min: 0, max: DAYS, ticks: [0, 40, 80, 120], label: "Day of the season" },
        y: { min: low, max: high, label: "Total so far", format: (v) => num(v, 0) },
        margin: { left: 48 },
        scrub: true,
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          p.line(range(0, DAYS, DAYS), total, { color: ink.ink2, width: 2.5, count: Math.round(t * DAYS) + 1 });
        },
        over: (p, t, ink) => p.dot(Math.round(t * DAYS), total[Math.round(t * DAYS)], ink.ink2, 5),
      }),
    ];
  },
  readouts: ({ total, losing }, _, t) => {
    const n = Math.round(t * DAYS);
    return [
      { label: "Days with a loss", value: n ? `${losing[n]} of ${n}` : "none yet", ink: "drift" },
      { label: "Total so far", value: int(total[n]) },
      { label: "Average for a day", value: n ? num(total[n] / n, 0) : "not yet" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Day with a loss" },
    { mark: "bar", ink: "random", label: "Day with a gain" },
  ],
});

/** Time runs from one year left to one month left. */
const LAST = 1 / 12;
const leftAt = (t: number) => 1 - t * (1 - LAST);

const mirror = scene<{ kind: string; at: number; rate: number }, { values: Float64Array; lives: Float64Array }>({
  title: "The mirror of the bend",
  description:
    "On the left, two curves over the share price. Above zero, what the bend of the option earns on average in a year. Below zero, the theta, what the clock takes. Without interest the lower curve is the exact mirror image of the upper one. As time passes both draw together at the strike and grow. On the right, the value of the option if the share stands still, from one year before expiry to one month before. At the strike it sinks slowly at first and then faster. With interest the mirror is bent, and for a put far in the money the lower curve rises above zero. Such a put gains value while it waits.",
  initial: { kind: "call", at: 100, rate: 0 },
  seconds: 9,
  controls: [
    {
      choice: "kind",
      label: "Option with strike 100",
      options: [
        { value: "call", label: "call" },
        { value: "put", label: "put" },
      ],
    },
    { slider: "at", label: "The share stands still at", min: 60, max: 140, step: 5, text: (v) => String(v) },
    { slider: "rate", label: "Interest rate", min: 0, max: 10, step: 1, text: (v) => `${v}%` },
  ],
  steps: [
    {
      from: 0,
      to: 9 / 11,
      guess: {
        question: "A call with strike 100 has one year to go, and the share stands at 100. There is no interest. The call costs 7.97. Nine months later the share is still at 100. A quarter of the time is left. What is the call worth?",
        min: 0,
        max: 8,
        step: 0.01,
        start: 1.99,
        truth: 3.99,
        format: (v) => num(v, 2),
        why: "A quarter of the time, but **half of the value**. At the strike the value goes with the root of the time left. The other half melts in the last three months.",
      },
      caption: "On the right, the value of a call while the share does not move. On the left, the reason: the clock takes more each month, because the bend grows.",
    },
    {
      from: 0,
      to: 1,
      caption: "Look at the left picture alone. The teal curve is the blue one, turned upside down, at every moment and at every price. **What the bend earns on average is exactly what the clock takes.** Without interest there is nothing else.",
    },
    {
      from: 0,
      to: 1,
      params: { at: 80 },
      predict: {
        question: "Now the share stands still at 80, far below the strike. When does this call lose most of its value?",
        options: ["In the last months, as before", "Early, and later there is little left to lose", "Evenly over the year"],
        answer: 1,
        reveal: "It is worth 1.19 with one year left, 0.31 with six months, and 0.04 with three. The hill of the bend draws away from 80 towards the strike.",
      },
      caption: "The orange dot on the left ends where both curves are flat. **No bend, no rent.**",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "put", at: 60, rate: 5 },
      predict: {
        question: "A put with strike 100, the share stands still at 60, and the bank pays 5%. What does the value of the put do?",
        options: ["It falls, because options lose with time", "It stays the same", "It rises"],
        answer: 2,
        reveal: "The put will nearly surely bring 100 for the share, and it is used only at expiry. Waiting for money costs interest. With each day the wait gets shorter.",
      },
      caption: "The teal curve is no longer a mirror image. On the left side it lies **above** zero. The clock now does two things: it takes the rent for the bend, and it brings the strike closer.",
    },
  ],
  time: { name: "Time left", text: (t) => `${num(12 * leftAt(t), 1)} months` },
  world: ({ kind, at, rate }) => {
    const lives = range(1, LAST, 110);
    return { lives, values: lives.map((T) => clockAndBend(at, T, rate / 100, kind as "call" | "put").value) };
  },
  panels: ({ values, lives }, { kind, at, rate }) => {
    const both = (s: number, t: number) => clockAndBend(s, leftAt(t), rate / 100, kind as "call" | "put");
    const [low, high] = [Math.min(...values), Math.max(...values)];
    const flat = low > 0.6 * high;
    const count = (t: number) => Math.round(t * 110) + 1;
    return [
      chart({
        id: "mirror",
        label: "The bend and the clock, at each share price",
        height: 330,
        span: 7,
        x: { min: 50, max: 150, ticks: [60, 80, 100, 120, 140], label: "Share price" },
        y: { min: -20, max: 16, ticks: [-15, -10, -5, 0, 5, 10, 15], label: "Money in a year, for one option" },
        margin: { left: 34 },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          p.rule("x", at, { color: ink.random, width: 1.25, alpha: 0.7 });
          p.curve((s) => both(s, t).bend, { color: ink.drift, width: 2.75 });
          p.curve((s) => both(s, t).clock, { color: ink.theory, width: 2.75 });
        },
        over: (p, t, ink) => {
          const v = both(at, t);
          p.dot(at, v.bend, ink.random, 4.5);
          p.dot(at, v.clock, ink.random, 5.5);
        },
      }),
      chart({
        id: "value",
        label: "The value while the share stands still",
        height: 330,
        span: 5,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months that have passed" },
        y: { min: flat ? low - 0.35 * (high - low) : 0, max: flat ? high + 0.35 * (high - low) : high * 1.12, label: "Value while the share stands still" },
        margin: { left: 36 },
        scrub: false,
        draw: (p, t, ink) => p.line(lives.map((T) => 12 * (1 - T)), values, { color: ink.random, width: 3, count: count(t) }),
        over: (p, t, ink) => p.dot(12 * (1 - lives[count(t) - 1]), values[count(t) - 1], ink.random, 5.5),
      }),
    ];
  },
  readouts: (_, { kind, at, rate }, t) => {
    const v = clockAndBend(at, leftAt(t), rate / 100, kind as "call" | "put");
    return [
      { label: `Value at ${at}`, value: num(v.value, 2), ink: "random" },
      { label: "Bend, in a year", value: num(v.bend, 2), ink: "drift" },
      { label: "Theta, in a year", value: num(v.clock, 2), ink: "theory" },
      { label: "Theta plus bend: interest", value: num(v.clock + v.bend, 2) },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "What the bend earns on average" },
    { mark: "line", ink: "theory", label: "Theta, what the clock takes" },
    { mark: "line", ink: "random", label: "The share stands still here" },
  ],
});

const CROWD = 100;
type Sellers = ReturnType<typeof straddleSellers>;
const months = range(0, MONTHS, POINTS);

const sellers = scene<{ real: number; seed: number }, Sellers>({
  title: "Twelve rents or one",
  description:
    "On the left, the premium that two sellers have collected through a year. One sold a single contract for the whole year at the start and has 15.9. The other sells a new one each month, and the stairs climb to 55.3. On the right, the hedged results of one hundred sellers of each kind. Both clouds stay centred on zero if the share moves as the price assumed. The cloud of the monthly sellers is more than three times as wide. If the share is calmer than assumed, both clouds move up, and the monthly one moves further.",
  initial: { real: 20, seed: 4 },
  seconds: 9,
  controls: [{ slider: "real", label: "Volatility of the share (all contracts are priced with 20%)", min: 14, max: 26, step: 1, text: (v) => `${v}%` }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "Seller A sells a one-year straddle, a call and a put with strike 100, for 15.93. Seller B sells a one-month straddle for 4.61, and a new one at the start of each month, twelve in all. That is 55.3 in a year. Both hedge every evening. There is no interest, and the share moves with the 20% that all prices assume. The result of A is 0 on average. What is the average result of B?",
        min: -20,
        max: 60,
        step: 1,
        start: 39,
        truth: 0,
        format: (v) => num(v, 0),
        why: "B collects three and a half times the rent, and has three and a half times the bend to pay for. What comes in goes out again.",
      },
      caption: "Left, the money that comes in. Right, what is left of it after paying the options and the hedge, for a hundred sellers of each kind.",
    },
    {
      from: 0,
      to: 1,
      params: { real: 18 },
      predict: {
        question: "Now the share moves with 18% instead of 20%. Who gains more from that, on average?",
        options: ["Both the same, 2 points are 2 points", "A, whose contract runs longer", "B, who has sold more of the bend"],
        answer: 2,
        reveal: "On average B gains about 5.5 and A about 1.6. Each point of volatility is worth more to the one who sold more of the bend.",
      },
      caption: "Both clouds have moved up, the orange one by more. But look at its lower edge. **More rent means more of the same bet**, with a larger gain, a larger loss and a larger spread.",
    },
    { from: 0, to: 1, params: { real: 22 }, caption: "The share moves with 22%. Over many sellers, those who collected 55 now lose about 5.5 on average, and those who collected 16 lose about 1.6. **Collected rent is not income.** It is the price of a promise." },
  ],
  time: { name: "Time", text: (t) => `month ${num(MONTHS * t, 1)}` },
  world: ({ real, seed }) => straddleSellers(real / 100, seed, CROWD),
  panels: ({ year, month }) => [
    chart({
      id: "rent",
      label: "Premium collected so far",
      height: 330,
      span: 5,
      x: { min: 0, max: MONTHS, ticks: [0, 3, 6, 9, 12], label: "Months" },
      y: { min: 0, max: 60, label: "Premium collected so far" },
      margin: { left: 30 },
      draw: (p, t, ink) => {
        const upto = MONTHS * t;
        const xs: number[] = [];
        const ys: number[] = [];
        for (let m = 0; m < MONTHS && m <= upto; m++) {
          xs.push(m, Math.min(m + 1, upto));
          ys.push(MONTH_PRICE * (m + 1), MONTH_PRICE * (m + 1));
        }
        p.line([0, Math.max(upto, 0.2)], [YEAR_PRICE, YEAR_PRICE], { color: ink.drift, width: 3 });
        p.line(xs, ys, { color: ink.random, width: 3 });
      },
    }),
    chart({
      id: "result",
      label: "Results of a hundred sellers of each kind",
      height: 330,
      span: 7,
      x: { min: 0, max: MONTHS, ticks: [0, 3, 6, 9, 12], label: "Months" },
      y: { min: -14, max: 14, ticks: [-10, -5, 0, 5, 10], label: "Result after hedging" },
      margin: { left: 34 },
      reveal: true,
      still: (p, ink) => {
        for (const path of month) p.line(months, path, { color: ink.random, width: 1, alpha: 0.35 });
        for (const path of year) p.line(months, path, { color: ink.drift, width: 1, alpha: 0.5 });
      },
      draw: (p, _, ink) => p.rule("y", 0, { color: ink.ink2, width: 1.5, dash: [] }),
    }),
  ],
  readouts: ({ year, month }, _, t) => {
    const i = Math.round(t * POINTS);
    const mean = (paths: Float64Array[]) => paths.reduce((s, p) => s + p[i], 0) / paths.length;
    return [
      { label: "Collected by A and by B", value: `${num(YEAR_PRICE, 1)} and ${num(collected(MONTHS * t), 1)}` },
      { label: "Average result of A", value: num(mean(year), 1), ink: "drift" },
      { label: "Average result of B", value: num(mean(month), 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "A, one contract for a year" },
    { mark: "line", ink: "random", label: "B, a new one each month" },
  ],
});

export const scenes = { "soup-and-ice": soup, "mirror-of-the-bend": mirror, "twelve-rents-or-one": sellers };
