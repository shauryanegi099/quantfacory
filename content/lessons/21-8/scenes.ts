import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { averageMoney, firstDay, gust, mostOptions, quarters, TRADE, WIND } from "./maths";

const signed = (v: number, digits = 0) => (Math.abs(v) * 10 ** digits < 0.5 ? num(0, digits) : `${v > 0 ? "+" : ""}${num(v, digits)}`);
const thousands = (v: number) => (v ? `${v > 0 ? "+" : ""}${num(v / 1000, 0)}k` : "0");

const LIMIT_WIND = 60;
const BRAKE = 125;
const RECORD = 10;
type Wind = { view: string; unit: string; seed: number };
type Mountain = { years: Float64Array; share: number; error: number };

const cable = scene<Wind, Mountain>({
  title: "Wind at the cable car",
  description:
    "First picture: the wind at the top station through one day, hour by hour, with a dashed line at the limit of 60 kilometres per hour. In the unit of the sensor the curve stays far below the line. In kilometres per hour it crosses the line in the early afternoon and comes back later. Second picture: one bar for the strongest gust of each year. Ten blue bars are the record so far. In the last step ten orange bars for the years to come are added, and a dashed line marks what the brake was tested for.",
  initial: { view: "day", unit: "kmh", seed: 3 },
  seconds: 7,
  controls: [
    {
      choice: "view",
      label: "What do we look at?",
      options: [
        { value: "day", label: "Today, hour by hour" },
        { value: "past", label: "The strongest gust of each year" },
        { value: "ahead", label: "The same, with ten years to come" },
      ],
    },
    {
      choice: "unit",
      label: "The screen shows",
      options: [
        { value: "raw", label: "What the sensor sends" },
        { value: "kmh", label: "Kilometres per hour" },
      ],
      when: (p) => p.view === "day",
    },
    { seed: true, when: (p) => p.view !== "day" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      params: { unit: "raw" },
      guess: {
        question: "A cable car may run in winds of up to 60 km/h. The screen in the cabin shows 18. The sensor on the mountain sends metres per second. How strong is the wind, in km/h?",
        min: 5,
        max: 100,
        step: 1,
        start: 18,
        truth: 65,
        format: (v) => `${int(v)} km/h`,
        why: "One metre per second is 3.6 km/h, and $18 \\times 3.6 = 64.8$. The number was right, the unit was missing.",
      },
      caption: "**The person who writes the program** asks: is this number what it says it is? On this screen the wind stays far below the limit all day.",
    },
    { from: 0, to: 1, caption: "**The person who runs the cabins** asks: what do I do in the next hour? In the right unit the wind crosses the limit in the early afternoon. The last cabin must leave before that." },
    { from: 0, to: 1, params: { view: "past" }, caption: "**The person who studies the weather** asks: what is usual? Each bar is the strongest gust of one year. Ten years give an average, and an error with it." },
    {
      from: 0,
      to: 1,
      params: { view: "ahead" },
      predict: { question: "The strongest gust in ten years is known, and the climate does not change. How likely is a stronger one in the next ten years?", options: ["About 10%", "50%", "Almost zero"], answer: 1, reveal: "Twenty years, and each of them is equally likely to hold the strongest gust. Ten of the twenty lie ahead." },
      caption: "**The person who inspects** did not build the cable car. They ask: what if a day comes that is not in the record? A record of ten years is broken in the next ten years in half of the cases.",
    },
  ],
  time: { name: "Time", text: (t, _, { view }) => (view === "day" ? `${int(8 + 12 * t)} o'clock` : `year ${Math.ceil(t * (view === "past" ? RECORD : 2 * RECORD))}`) },
  world: ({ seed }) => {
    const rng = createRng(seed);
    const years = Float64Array.from({ length: 2 * RECORD }, () => gust(rng));
    const runs = 2000;
    let beaten = 0;
    for (let i = 0; i < runs; i++) {
      let [before, after] = [0, 0];
      for (let k = 0; k < RECORD; k++) {
        before = Math.max(before, gust(rng));
        after = Math.max(after, gust(rng));
      }
      if (after > before) beaten++;
    }
    const share = beaten / runs;
    return { years, share, error: 1.96 * Math.sqrt((share * (1 - share)) / runs) };
  },
  panels: ({ years }, { view, unit }) => {
    if (view === "day") {
      const factor = unit === "raw" ? 1 : 3.6;
      const hours = range(8, 20, 12);
      const wind = WIND.map((v) => v * factor);
      const at = (h: number) => {
        const i = Math.min(11, Math.floor(h - 8));
        return wind[i] + (h - 8 - i) * (wind[i + 1] - wind[i]);
      };
      return [
        chart({
          id: "today",
          label: "Wind through the day",
          height: 320,
          scrub: true,
          x: { min: 8, max: 20, ticks: [8, 10, 12, 14, 16, 18, 20], label: "Hour of the day" },
          y: { min: 0, max: 80, label: "Wind, as the screen shows it" },
          draw: (p, t, ink) => {
            p.rule("y", LIMIT_WIND, { color: ink.theory, width: 2 });
            const xs = range(8, 8 + 12 * t, 120);
            const over = xs.map((h) => Math.max(LIMIT_WIND, at(h)));
            p.band(xs, xs.map(() => LIMIT_WIND), over, ink.random, 0.35);
            p.line(hours, wind, { color: ink.drift, width: 1.5, alpha: 0.25 });
            p.line(xs, xs.map(at), { color: ink.drift, width: 3 });
          },
          over: (p, t, ink) => p.dot(8 + 12 * t, at(8 + 12 * t), at(8 + 12 * t) > LIMIT_WIND ? ink.random : ink.drift, 5.5),
        }),
      ];
    }
    const total = view === "past" ? RECORD : 2 * RECORD;
    return [
      chart({
        id: "years",
        label: "Strongest gust of each year",
        height: 320,
        scrub: true,
        x: { min: 0, max: 2 * RECORD, ticks: [0.5, 4.5, 9.5, 14.5, 19.5], format: (v) => int(v + 0.5), label: "Year" },
        y: { min: 60, max: 150, label: "Strongest gust of the year, km/h" },
        draw: (p, t, ink) => {
          const shown = Math.ceil(t * total - 1e-9);
          for (let i = 0; i < shown; i++) p.band([i + 0.15, i + 0.85], [60, 60], [years[i], years[i]], i < RECORD ? ink.drift : ink.random, 0.55);
          if (view === "ahead") p.rule("y", BRAKE, { color: ink.theory, width: 2 });
          const best = Math.max(...years.slice(0, RECORD));
          if (shown >= RECORD) p.line([0, total], [best, best], { color: ink.ink2, width: 1.5 });
        },
        over: (p, t, ink) => {
          if (Math.ceil(t * total - 1e-9) >= RECORD) p.note("the record", 0.2, Math.max(...years.slice(0, RECORD)), { dy: -8, color: ink.ink2 });
        },
      }),
    ];
  },
  readouts: ({ years, share, error }, { view, unit }, t) => {
    if (view === "day") {
      const i = Math.round(12 * t);
      const v = WIND[i] * (unit === "raw" ? 1 : 3.6);
      return [
        { label: "On the screen", value: num(v, unit === "raw" ? 0 : 1), ink: "drift" },
        { label: "Limit", value: `${LIMIT_WIND}`, ink: "theory" },
        { label: "The screen says", value: v > LIMIT_WIND ? "stop" : "run", ink: v > LIMIT_WIND ? "random" : "drift" },
      ];
    }
    const past = years.slice(0, RECORD);
    const mean = past.reduce((a, b) => a + b, 0) / RECORD;
    const sd = Math.sqrt(past.reduce((a, b) => a + (b - mean) ** 2, 0) / (RECORD - 1));
    if (view === "past")
      return [
        { label: "Average of ten years", value: `${int(mean)} ± ${int((2.26 * sd) / Math.sqrt(RECORD))} km/h`, ink: "drift" },
        { label: "Strongest gust so far", value: `${int(Math.max(...past))} km/h` },
      ];
    const done = t > 0.999;
    return [
      { label: "Strongest gust so far", value: `${int(Math.max(...past))} km/h`, ink: "drift" },
      { label: "In the ten years to come", value: done ? `${int(Math.max(...years.slice(RECORD)))} km/h` : "not yet", ink: "random" },
      { label: "Record broken, 2,000 mountains", value: `${pct(share, 0)} ± ${pct(error, 0)}`, theory: "50%" },
    ];
  },
  legend: ({ view }) =>
    view === "day"
      ? [
          { mark: "line", ink: "drift", label: "Wind on the screen" },
          { mark: "dash", ink: "theory", label: "Limit of 60 km/h" },
        ]
      : view === "past"
        ? [{ mark: "bar", ink: "drift", label: "Years on record" }]
        : [
            { mark: "bar", ink: "drift", label: "Years on record" },
            { mark: "bar", ink: "random", label: "Years to come" },
            { mark: "dash", ink: "theory", label: "The brake was tested up to here" },
          ],
});

const RUNS = 400;
const DRAWN = 40;
type Desk = { hedge: string; real: number; clock: boolean; jump: number; seed: number };
type Book = { money: Float64Array; width: number; reach: [number, number]; exact: number };

const four = scene<Desk, Book>({
  title: "One trade, four people",
  description:
    "Left: the money of the desk through a quarter of 63 trading days, for forty quarters. With a hedge every evening the lines climb slowly to about plus 6,000 and stay in a narrow bundle. Without a hedge they spread between minus 150,000 and plus 40,000. Right: the money on the same evening in all 400 quarters as a histogram, with the exact average at the end as a dashed line. It lies near plus 6,000, and moves to minus 6,000 if the share is wilder than expected, to minus 1,400 if the program counts time wrongly, and to minus 13,000 if one day in the quarter brings a jump of ten percent.",
  initial: { hedge: "daily", real: 0.19, clock: false, jump: 0, seed: 1 },
  seconds: 9,
  controls: [
    {
      choice: "hedge",
      label: "The trader hedges",
      options: [
        { value: "daily", label: "Every evening" },
        { value: "weekly", label: "Once a week" },
        { value: "never", label: "Never" },
      ],
    },
    { slider: "real", label: "Volatility that comes (researcher: 19%)", min: 0.1, max: 0.34, step: 0.01, text: (v) => pct(v, 0) },
    { toggle: "clock", label: "Program divides days by 365" },
    { slider: "jump", label: "One day with a jump of", min: 0, max: 0.15, step: 0.01, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A desk sells options for 6,000 more than they cost on average, and hedges every evening. In how many of 100 such quarters does it still lose money?",
        min: 0,
        max: 50,
        step: 1,
        start: 25,
        truth: 7,
        format: (v) => `${int(v)} of 100`,
        why: "Hedging once a day leaves a spread of about 4,600. Zero lies 1.3 such spreads below the average of 6,000.",
      },
      caption: "**The trader** cannot make the average larger. The hedge makes the quarters alike, and that is the work.",
    },
    {
      from: 0,
      to: 1,
      params: { hedge: "never" },
      predict: { question: "The same options, and nobody hedges. The share has no direction. What happens to the average?", options: ["It becomes a loss", "It falls to about half", "It stays near 6,000"], answer: 2, reveal: "Each hedge is chosen before the move, and the next move is zero on average. So the hedge earns nothing on average, and without it nothing is missing there." },
      caption: "What changes is the spread: 59,000 instead of 4,600. In one quarter out of twenty the desk now loses more than 120,000. Look at the axis.",
    },
    { from: 0, to: 1, params: { real: 0.25 }, caption: "Back to a hedge every evening. Now **the researcher** was wrong: the share moves with 25% and not with 19%. The gap was plus 3 points and is now minus 3, and the average goes from +6,000 to −6,000." },
    {
      from: 0,
      to: 1,
      params: { clock: true },
      predict: { question: "The researcher is right again. But the program of the desk divides 63 trading days by 365 and not by 252. The desk sells at 22%, as planned. What does it earn on average?", options: ["Still about 6,000", "About 5,000", "It loses about 1,400"], answer: 2, reveal: "The program turns 22% into a price of 3.65 instead of 4.39. The option costs 3.79 on average." },
      caption: "**The developer** made a mistake of one word. Every line starts 7,400 too low, on the first evening. The screen does not show it, because the screen uses the same clock.",
    },
    { from: 0, to: 1, params: { jump: 0.1 }, caption: "Here nobody made a mistake. In each quarter there is one day on which the share jumps by 10%, up or down. **The validator** asks about this day before the trade, because it is not in the model. The average is now −13,300." },
  ],
  time: { name: "Evening", text: (t) => `evening ${Math.round(t * TRADE.days)} of ${TRADE.days}` },
  world: ({ hedge, real, clock, jump, seed }) => {
    const every = hedge === "daily" ? 1 : hedge === "weekly" ? 5 : 0;
    const { money, width } = quarters(createRng(seed), RUNS, { every, real, jump, wrongClock: clock });
    const reach: [number, number] = !every ? [-160_000, 60_000] : jump > 0.03 || real > 0.27 ? [-50_000, 30_000] : [-25_000, 25_000];
    return { money, width, reach, exact: averageMoney({ real, jump, wrongClock: clock }) };
  },
  panels: ({ money, width, reach, exact }) => {
    const evenings = Float64Array.from({ length: width }, (_, i) => i);
    const on = (day: number) => Float64Array.from({ length: RUNS }, (_, i) => money[i * width + day]);
    const bins = 40;
    const loose = reach[0] < -100_000;
    const top = loose ? 0.6 : 0.25;
    const ticks = loose ? [-150_000, -100_000, -50_000, 0, 50_000] : reach[0] < -30_000 ? [-40_000, -20_000, 0, 20_000] : [-20_000, -10_000, 0, 10_000, 20_000];
    return [
      chart({
        id: "paths",
        label: "Money of the desk through forty quarters",
        height: 340,
        span: 7,
        scrub: true,
        margin: { left: 54 },
        x: { min: 0, max: TRADE.days, ticks: [0, 21, 42, 63], label: "Evening" },
        y: { min: reach[0], max: reach[1], label: "Money so far", format: thousands },
        draw: (p, t, ink) => {
          const count = Math.max(1, Math.round(t * TRADE.days) + 1);
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          for (let i = 0; i < DRAWN; i++) p.line(evenings, money.subarray(i * width, (i + 1) * width), { color: ink.random, width: 1.25, alpha: 0.45, count });
        },
      }),
      chart({
        id: "spread",
        label: "Money on this evening in 400 quarters",
        height: 340,
        span: 5,
        x: { min: reach[0], max: reach[1], label: "Money on this evening", format: thousands, ticks },
        y: { min: 0, max: top, label: "Share of 400 quarters", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          if (!t) return;
          const { left, width: wide, density } = histogram(on(Math.round(t * TRADE.days)), reach[0], reach[1], bins);
          p.bars(left, wide, density.map((d) => Math.min(top, d * wide)), ink.random, { alpha: 0.75 });
          p.rule("x", 0, { color: ink.ink3, width: 1.25, dash: [] });
          p.rule("x", exact, { color: ink.theory, width: 2.25 });
        },
      }),
    ];
  },
  readouts: ({ money, width, exact }, _, t) => {
    const day = Math.round(t * TRADE.days);
    let [sum, squares, lost] = [0, 0, 0];
    for (let i = 0; i < RUNS; i++) {
      const v = money[i * width + day];
      sum += v / RUNS;
      squares += (v * v) / RUNS;
      if (v < 0) lost++;
    }
    const sd = Math.sqrt(Math.max(0, squares - sum * sum));
    const end = day === TRADE.days;
    return [
      { label: "Average", value: `${signed(sum)} ± ${int((1.96 * sd) / Math.sqrt(RUNS))}`, ink: "random", ...(end && { theory: signed(exact) }) },
      { label: "Spread", value: int(sd) },
      { label: "Quarters with a loss", value: end ? pct(lost / RUNS, 0) : "not yet" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "One quarter; all 400 as bars" },
    { mark: "dash", ink: "theory", label: "Exact average at the end" },
  ],
});

const LIMIT = 10_000;
const MOST = 25_000;
type Size = { n: number; move: number; vol: number };

const size = scene<Size, null>({
  title: "How many may we sell?",
  description:
    "Left: the money of the hedged options on the first day against the move of the share. It is a hill with its top near zero that falls faster and faster on both sides, and two dots mark the move that the desk fears. A dashed line lies at minus 10,000, the limit. Right: two straight lines against the number of options sold. The profit that the desk expects climbs slowly. The loss on the feared day climbs about three times as fast and crosses the limit at 5,700 options.",
  initial: { n: 10_000, move: 0.1, vol: 0.22 },
  seconds: 8,
  controls: [
    { slider: "n", label: "Options sold", min: 1000, max: MOST, step: 100, text: (v) => int(v) },
    { slider: "move", label: "The day that the desk fears: a move of", min: 0.04, max: 0.2, step: 0.01, text: (v) => pct(v, 0) },
    { slider: "vol", label: "Volatility after that day", min: 0.22, max: 0.4, step: 0.01, text: (v) => pct(v, 0) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The options are hedged. If the share moves by 10% tomorrow, the desk may lose at most 10,000. How many options may it sell?",
        min: 500,
        max: 20_000,
        step: 100,
        start: 12_000,
        truth: 5700,
        format: (v) => int(v),
        why: "The hedge covers small moves. At 10% each option still costs 1.75, and $10{,}000 / 1.75$ is about 5,700.",
      },
      caption: "Right: the loss grows about three times as fast as the profit. The planned 10,000 options would lose 17,500 on that day. **The limit, and not the profit, decides the size.**",
    },
    {
      from: 0,
      to: 1,
      params: { n: 23_000, move: 0.05 },
      predict: { question: "Suppose the desk fears a move of 5% only, half as large. How many options fit under the same limit?", options: ["Twice as many", "About four times as many", "About the same"], answer: 1, reveal: "A hedged option loses about ½Γ times the square of the move. Half the move is a quarter of the loss." },
      caption: "About 23,400 options fit now. Nothing about the share has changed. **Who chooses the scenario chooses the size,** so this should not be the person who earns from the size.",
    },
    { from: 0, to: 1, params: { n: 5700, vol: 0.3 }, caption: "10% again, and the volatility goes from 22% to 30% on the same day. The curve sinks as a whole, and 5,700 options now lose 16,300. Only 3,500 fit." },
  ],
  time: { name: "Options sold", text: (t, _, { n }) => `${int(t * n)} options` },
  world: () => null,
  panels: (_, { n, move, vol }) => {
    const xs = range(-0.2, 0.2, 160);
    const loss = Math.max(-firstDay(move, vol), -firstDay(-move, vol));
    const edge = averageMoney({ real: TRADE.forecast, jump: 0, wrongClock: false }) / TRADE.n;
    const sizes = [0, MOST];
    const floor = -40_000;
    return [
      chart({
        id: "day",
        label: "Money of one day against the move of the share",
        height: 330,
        span: 6,
        margin: { left: 52 },
        x: { min: -0.2, max: 0.2, ticks: [-0.2, -0.1, 0, 0.1, 0.2], label: "Move of the share in a day", format: (v) => pct(v, 0) },
        y: { min: floor, max: 6000, label: "Money of the day", format: thousands },
        draw: (p, t, ink) => {
          const ys = xs.map((x) => t * n * firstDay(x, vol));
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          p.rule("y", -LIMIT, { color: ink.theory, width: 2 });
          p.band(xs, ys.map((y) => Math.min(y, -LIMIT)), xs.map(() => -LIMIT), ink.random, 0.25);
          p.line(xs, ys, { color: ink.random, width: 3 });
        },
        over: (p, t, ink) => {
          for (const x of [-move, move]) {
            const y = t * n * firstDay(x, vol);
            if (y > floor) p.dot(x, y, ink.random, 5.5);
          }
        },
      }),
      chart({
        id: "size",
        label: "Expected profit, and the loss of the feared day, against the size",
        height: 330,
        span: 6,
        margin: { left: 52 },
        x: { min: 0, max: MOST, ticks: [0, 5000, 10_000, 15_000, 20_000, 25_000], label: "Options sold", format: (v) => (v ? `${num(v / 1000, 0)}k` : "0") },
        y: { min: 0, max: 40_000, label: "Money", format: (v) => (v ? `${num(v / 1000, 0)}k` : "0") },
        draw: (p, t, ink) => {
          p.rule("y", LIMIT, { color: ink.theory, width: 2 });
          if (!t) return;
          p.line(sizes, sizes.map((s) => s * edge), { color: ink.drift, width: 2.75 });
          p.line(sizes, sizes.map((s) => s * loss), { color: ink.random, width: 2.75 });
        },
        over: (p, t, ink) => {
          p.dot(t * n, t * n * edge, ink.drift, 5.5);
          if (t * n * loss < 40_000) p.dot(t * n, t * n * loss, ink.random, 5.5);
        },
      }),
    ];
  },
  readouts: (_, { n, move, vol }, t) => {
    const loss = Math.max(-firstDay(move, vol), -firstDay(-move, vol));
    return [
      { label: "Earned on average, by the plan", value: signed((t * n * averageMoney({ real: TRADE.forecast, jump: 0, wrongClock: false })) / TRADE.n), ink: "drift" },
      { label: "On the feared day", value: signed(-t * n * loss), ink: "random" },
      { label: "Most that fit under the limit", value: int(Math.floor(mostOptions(LIMIT, move, vol) / 100) * 100), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The feared day" },
    { mark: "line", ink: "drift", label: "Profit on average" },
    { mark: "dash", ink: "theory", label: "The limit of 10,000" },
  ],
});

export const scenes = { "wind-at-the-cable-car": cable, "one-trade-four-people": four, "how-many-may-we-sell": size };
