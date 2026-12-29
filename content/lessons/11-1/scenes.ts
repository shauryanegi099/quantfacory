import type { Ink, Painter } from "@/lib/engine/draw";
import { chart, histogram, phase, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { mean, std } from "@/lib/quant/stats";
import { EVERY_WORLD, liftLoad, MARKS, sellers, SELLERS, threeShares, YEARS, type World } from "./maths";

const NAMES = ["with crashes", "the model", "calm and wild times"];
const LETTERS = ["A", "B", "C"];

/** Three rows that share a time axis, one for each share. */
function rows(p: Painter, title: string, names: boolean, draw: (row: number, box: { left: number; right: number; top: number; bottom: number }, ink: Ink) => void) {
  const { ctx, w, h, ink } = p;
  const [left, right, top, bottom] = [30, w - 10, 26, h - 28];
  const tall = (bottom - top) / 3;
  ctx.save();
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = ink.ink2;
  ctx.fillText(title, 2, 13);
  ctx.fillStyle = ink.ink3;
  for (let y = 0; y <= YEARS; y++) {
    ctx.textAlign = y === 0 ? "left" : y === YEARS ? "right" : "center";
    ctx.fillText(y === YEARS ? `${y} years` : String(y), left + (y / YEARS) * (right - left), h - 8);
  }
  ctx.textAlign = "left";
  for (let row = 0; row < 3; row++) {
    const box = { left, right, top: top + row * tall + 4, bottom: top + (row + 1) * tall - 6 };
    ctx.strokeStyle = ink.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, box.bottom + 5.5);
    ctx.lineTo(right, box.bottom + 5.5);
    ctx.stroke();
    draw(row, box, ink);
    ctx.font = `700 15px ${ink.font}`;
    ctx.fillStyle = ink.ink;
    ctx.fillText(LETTERS[row], 4, (box.top + box.bottom) / 2 + 5);
    if (names) {
      ctx.font = `600 12.5px ${ink.font}`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = ink.sheet;
      ctx.strokeText(NAMES[row], left + 4, box.top + 10);
      ctx.fillStyle = row === 1 ? ink.theory : ink.ink2;
      ctx.fillText(NAMES[row], left + 4, box.top + 10);
    }
  }
  ctx.restore();
}

const FALL = -0.05;
const fallsUntil = (x: Float64Array, day: number) => {
  let n = 0;
  for (let i = 0; i < day; i++) if (Math.exp(x[i]) - 1 <= FALL) n++;
  return n;
};

/** Same start, same end, same volatility. Only one of the three follows the model. */
const threeSharesScene = scene<{ names: string; seed: number }, { moves: Float64Array[]; prices: Float64Array[]; low: number; high: number }>({
  title: "Which of these is the model?",
  description:
    "Three shares over four years, one under the other. They start at the same price, end at the same price and have the same volatility. On the left are the prices, on the right the size of every daily move as a bar. In one row the bars look alike throughout. In another they come in quiet and wild stretches. In the third they are small, apart from a few single bars that reach far down.",
  initial: { names: "no", seed: 1 },
  seconds: 10,
  controls: [
    {
      choice: "names",
      label: "Names of the three shares",
      options: [
        { value: "no", label: "hidden" },
        { value: "end", label: "shown at the end" },
        { value: "yes", label: "shown" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share follows the model exactly, with a growth of 8% and a volatility of 20% a year. On average, how many years pass between two days with a fall of 5% or more?",
        min: 1,
        max: 300,
        start: 10,
        truth: 184,
        format: (v) => `${num(v, 0)} years`,
        why: "A normal day moves by about 1.3%, so 5% is four such days in one. On a bell curve that is a chance of 1 in 46,000 for each day. Now count such days on the right.",
      },
      caption: "The orange bars are the daily moves. All three shares have the **same volatility** of 20%, measured over the four years.",
    },
    {
      from: 0.9,
      to: 1,
      predict: {
        question: "One of these three follows the model. Which one?",
        options: ["A", "B", "C"],
        answer: 1,
        reveal: "The bars of B look the same in every month. The model has no calm times and no wild ones, and no single move that stands out.",
      },
      params: { names: "end" },
      caption: "On the left you could hardly tell. On the right you can. A is quiet with a few crashes, and C has calm and wild times. **One number, the volatility, hides which kind of market it is.**",
    },
    { from: 0, to: 1, params: { names: "yes", seed: 5 }, caption: "New shares, same three rules. The prices look different every time, but the pattern of the bars stays: even in B, single crashes in A, wild stretches in C. A test of the model has to look at the **moves**, not at the price chart." },
  ],
  time: { name: "Time", text: (t) => `${num(t * YEARS, 1)} years` },
  world: ({ seed }) => {
    const moves = threeShares(seed);
    const prices = moves.map((x) => {
      const s = new Float64Array(x.length + 1);
      s[0] = 100;
      for (let i = 0; i < x.length; i++) s[i + 1] = s[i] * Math.exp(x[i]);
      return s;
    });
    return { moves, prices, low: Math.min(...prices.map((s) => Math.min(...s))), high: Math.max(...prices.map((s) => Math.max(...s))) };
  },
  panels: ({ moves, prices, low, high }, { names }) => [
    {
      id: "prices",
      label: "Prices of three shares",
      height: 340,
      span: 6,
      scrub: { left: 30, right: 10 },
      draw: (p, t) =>
        rows(p, "Price", names === "yes" || (names === "end" && t > 0.99), (row, box, ink) => {
          const s = prices[row];
          const last = Math.round(t * (s.length - 1));
          const y = (v: number) => box.bottom - ((v - low) / (high - low)) * (box.bottom - box.top);
          p.ctx.strokeStyle = ink.random;
          p.ctx.lineWidth = 1.5;
          p.ctx.beginPath();
          for (let i = 0; i <= last; i += 2) p.ctx.lineTo(box.left + (i / (s.length - 1)) * (box.right - box.left), y(s[i]));
          p.ctx.stroke();
        }),
    },
    {
      id: "moves",
      label: "Daily moves of the three shares",
      height: 340,
      span: 6,
      scrub: { left: 30, right: 10 },
      draw: (p, t) =>
        rows(p, "Daily move. Dashed line: a fall of 5%", names === "yes" || (names === "end" && t > 0.99), (row, box, ink) => {
          const x = moves[row];
          const { ctx } = p;
          const last = Math.round(t * x.length);
          // One scale for all rows. A crash that is larger than the row is cut off at its foot.
          const zero = box.top + (box.bottom - box.top) * 0.36;
          const scale = (box.bottom - zero) / 0.13;
          const at = (i: number) => box.left + (i / x.length) * (box.right - box.left);
          ctx.strokeStyle = ink.random;
          ctx.lineWidth = Math.max(1, (box.right - box.left) / x.length);
          ctx.beginPath();
          for (let i = 0; i < last; i++) {
            ctx.moveTo(at(i), zero);
            ctx.lineTo(at(i), Math.min(box.bottom, zero - x[i] * scale));
          }
          ctx.stroke();
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = ink.theory;
          ctx.beginPath();
          ctx.moveTo(box.left, zero - Math.log(1 + FALL) * scale);
          ctx.lineTo(box.right, zero - Math.log(1 + FALL) * scale);
          ctx.stroke();
          ctx.setLineDash([]);
        }),
    },
  ],
  readouts: ({ moves }, _, t) =>
    LETTERS.map((name, row) => ({ label: `${name}: days with −5% or worse`, value: int(fallsUntil(moves[row], Math.round(t * moves[row].length))), theory: `${num((YEARS / 184) * t, 2)} expected`, ink: "random" as const })),
  legend: [
    { mark: "line", ink: "random", label: "Prices and daily moves" },
    { mark: "dash", ink: "theory", label: "A fall of 5% in one day" },
  ],
});

const PEOPLE = 8;
const RIDES = 600;

/** A plate in a lift is a model too. The crowd decides whether its assumptions matter. */
const lift = scene<{ crowd: string; seed: number }, { rides: Float64Array; first: number[] }>({
  title: "The plate in the lift",
  description:
    "Eight people step into a lift one after the other, and their weights stack up towards a line at 680 kilograms, the limit on the plate. Beside it, the total weights of hundreds of rides form a histogram. For a mixed crowd nearly all rides stay below the limit, even if half of the people are light and half are heavy. When a rugby team gets in together, nearly every ride is above it.",
  initial: { crowd: "mixed", seed: 4 },
  seconds: 7,
  controls: [
    {
      choice: "crowd",
      label: "Who gets in",
      options: [
        { value: "mixed", label: "Eight strangers, 75 kg on average" },
        { value: "two", label: "Four light and four heavy people" },
        { value: "team", label: "One rugby team" },
      ],
    },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 1, caption: "The person who wrote the plate used a model: everybody weighs 75 kg on average, give or take 14, and strangers have nothing to do with each other. Eight people then weigh about 600 kg, and only **2 rides in 100** pass 680." },
    {
      from: 0,
      to: 1,
      params: { crowd: "two", seed: 7 },
      predict: {
        question: "Now the assumption that everybody has the same average is false. Four people weigh 65 kg on average and four weigh 85, each give or take 14. What happens to the share of rides above 680 kg?",
        options: ["It rises a lot", "It stays the same", "It falls"],
        answer: 1,
        reveal: "Four times 65 and four times 85 is 600 again, and the spread of the total has not changed either. The assumption is false and it does no harm.",
      },
      caption: "Same total, same spread, same share of rides above the limit. This assumption is **wrong and harmless**.",
    },
    { from: 0, to: 1, params: { crowd: "team" }, caption: "Now the other assumption fails: these eight are no strangers. They play in one team and weigh 100 kg on average, give or take 10. Nearly every ride is too heavy. This assumption is **wrong and dangerous**." },
  ],
  time: { name: "People in the lift", text: (t) => `${int(Math.floor(phase(t, 0, 0.6) * PEOPLE + 1e-9))} people` },
  world: ({ crowd, seed }) => liftLoad(crowd, RIDES, PEOPLE, seed),
  panels: ({ rides, first }) => [
    chart({
      id: "stack",
      label: "Weights of one ride, stacked",
      height: 320,
      span: 5,
      x: { min: 0, max: 1, ticks: [] },
      y: { min: 0, max: 950, label: "One ride, kg", ticks: [0, 200, 400, 600, 800], format: int },
      draw: (p, t, ink) => {
        const inside = phase(t, 0, 0.6) * PEOPLE;
        let foot = 0;
        first.forEach((kg, i) => {
          const part = Math.min(Math.max(inside - i, 0), 1);
          if (part <= 0) return;
          // The next person slides down onto the stack.
          p.bars([0.25], 0.5, [foot + kg + (1 - part) * 60], ink.random, { base: foot + (1 - part) * 60, alpha: (0.45 + 0.07 * i) * part, gap: 0 });
          const { ctx } = p.p;
          ctx.save();
          ctx.strokeStyle = ink.sheet;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(p.x(0.25), p.y(foot + kg + (1 - part) * 60), p.x(0.75) - p.x(0.25), p.y(0) - p.y(kg));
          ctx.restore();
          foot += kg;
        });
        p.rule("y", 680, { color: ink.theory, width: 2 });
      },
      over: (p, _, ink) => p.note("680 kg", 0.02, 680, { dy: -7, color: ink.theory }),
    }),
    chart({
      id: "rides",
      label: "Total weight of many rides",
      height: 320,
      span: 7,
      x: { min: 450, max: 950, label: "Total weight, kg", ticks: [500, 600, 700, 800, 900], format: int },
      y: { min: 0, max: 0.0155, label: "Many rides", ticks: [] },
      margin: { left: 14 },
      draw: (p, t, ink) => {
        const n = Math.max(1, Math.round(phase(t, 0.15, 1) * RIDES));
        const h = histogram(rides.subarray(0, n), 450, 950, 40);
        p.bars(h.left, h.width, h.density.map((d) => (d * n) / RIDES), ink.random, { alpha: 0.75 });
        p.rule("x", 680, { color: ink.theory, width: 2 });
      },
      over: (p, _, ink) => p.note("limit", 680, 0.0147, { dx: 6, color: ink.theory }),
    }),
  ],
  readouts: ({ rides, first }, { crowd }, t) => {
    const n = Math.max(1, Math.round(phase(t, 0.15, 1) * RIDES));
    const inside = Math.floor(phase(t, 0, 0.6) * PEOPLE + 1e-9);
    return [
      { label: "In the lift", value: `${int(first.slice(0, inside).reduce((a, b) => a + b, 0))} kg`, ink: "random" },
      { label: "Rides above 680 kg", value: `${num((100 * rides.subarray(0, n).filter((x) => x > 680).length) / n, 1)}%`, theory: crowd === "team" ? "100.0%" : "2.2%", ink: "random" },
      { label: "Average ride", value: `${int(mean(rides.subarray(0, n)))} kg`, theory: crowd === "team" ? "800 kg" : "600 kg", ink: "drift" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Weights" },
    { mark: "dash", ink: "theory", label: "Limit on the plate" },
  ],
});

const [LOW, HIGH] = [-9, 5];

/** One assumption is broken at a time, and three hundred sellers find out what it costs them. */
const broken = scene<{ world: string; seed: number }, { lines: Float64Array[]; average: Float64Array }>({
  title: "Break one assumption at a time",
  description:
    "Three hundred sellers each sell the same call and hold the copy that the model prescribes. Their results over the year are drawn as a fan of lines around zero, with their average as a thick line, and a histogram beside it shows where they stand now. A share that grows faster than expected leaves the fan narrow and level. A higher volatility pulls the whole fan down. Rare adjustments make it wide. Crashes tear single lines down. Fees lower all of them a little.",
  initial: { world: "drift", seed: 1 },
  seconds: 9,
  controls: [{ choice: "world", label: "What differs from the model", options: Object.entries(EVERY_WORLD).map(([value, w]) => ({ value, label: w.label })) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A seller gets 10.45 for the call and holds the copy, as if the share grew by 5% a year. In fact it grows by **25% a year**, so 7 of 8 calls are used. How much does the seller lose on average, per call?",
        min: 0,
        max: 20,
        step: 0.1,
        start: 9,
        truth: 0,
        format: (v) => num(v, 1),
        why: "The copy holds shares, and they rise as well. Without the copy the average loss would be 17.7. The growth of the share is an assumption that can be wrong **for free**.",
      },
      caption: "Every orange line is one seller. The growth rate is wrong by 20 points, and the average stays at zero.",
    },
    {
      from: 0,
      to: 1,
      params: { world: "volatility" },
      predict: {
        question: "Now the growth is ordinary, but the volatility is 26% and not 20%. What do the results look like?",
        options: ["Wider, but still around zero", "Nearly everybody loses", "Half of them gain more, half lose more"],
        answer: 1,
        reveal: "The call was sold for 10.45 and was worth 12.71. The copy cannot bring back what was never paid.",
      },
      caption: "The whole fan slides down, week by week, to a loss of about 2.2. **A volatility set too low costs nearly every seller money.**",
    },
    { from: 0, to: 1, params: { world: "monthly" }, caption: "The volatility is right again, but the copy is adjusted once a month and not every day. The average is still zero. The price was right, and the **result is a gamble** of 1.8 up or down." },
    { from: 0, to: 1, params: { world: "crashes" }, caption: "About one crash a year, and calmer days in between, so that the volatility is 20% as before. Most sellers gain a little. A few lose a lot **within one day**, and no adjustment comes in time." },
    { from: 0, to: 1, params: { world: "costs" }, caption: "Each trade of the copy costs 0.1% of the amount. The fan sinks by 0.5. This assumption is false for everybody, and it can be **put into the price**." },
  ],
  time: { name: "Time", text: (t) => `month ${num(12 * t, 1)}` },
  world: ({ world, seed }) => {
    const lines = sellers(world as World, seed);
    return { lines, average: Float64Array.from({ length: MARKS + 1 }, (_, i) => mean(lines.map((l) => l[i]))) };
  },
  panels: ({ lines, average }) => {
    const months = range(0, 12, MARKS);
    return [
      chart({
        id: "fan",
        label: "Result of each seller during the year",
        height: 340,
        span: 8,
        scrub: true,
        reveal: true,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months since the sale" },
        y: { min: LOW, max: HIGH, ticks: [-8, -4, 0, 4], label: "Result per call, in today's money" },
        margin: { left: 34 },
        still: (p, ink) => {
          for (const line of lines) p.line(months, line, { color: ink.random, width: 1, alpha: 0.22 });
          p.line(months, average, { color: ink.drift, width: 3 });
        },
        draw: (p, _, ink) => p.rule("y", 0, { color: ink.ink3 }),
        over: (p, t, ink) => p.dot(12 * t, average[Math.round(t * MARKS)], ink.drift, 5),
      }),
      {
        id: "now",
        label: "Where the sellers stand now",
        height: 340,
        span: 4,
        draw: (p, t) => {
          const i = Math.round(t * MARKS);
          const h = histogram(lines.map((l) => Math.max(l[i], LOW + 0.01)), LOW, HIGH, 56);
          const top = Math.max(...h.density, 0.6);
          const { ctx, ink } = p;
          const [up, down] = [28, p.h - 42];
          const y = (v: number) => down - ((v - LOW) / (HIGH - LOW)) * (down - up);
          ctx.save();
          ctx.font = `500 12px ${ink.font}`;
          ctx.fillStyle = ink.ink2;
          ctx.fillText("Sellers, by result now", 2, 13);
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = 0.75;
          h.density.forEach((d, k) => ctx.fillRect(4, y(h.left[k] + h.width) + 0.5, (d / top) * (p.w - 20), y(h.left[k]) - y(h.left[k] + h.width) - 1));
          ctx.globalAlpha = 1;
          ctx.strokeStyle = ink.ink3;
          ctx.setLineDash([6, 4]);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(4, y(0));
          ctx.lineTo(p.w - 6, y(0));
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = ink.drift;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(4, y(average[i]));
          ctx.lineTo(p.w - 6, y(average[i]));
          ctx.stroke();
          ctx.restore();
        },
      },
    ];
  },
  readouts: ({ lines, average }, { world }, t) => {
    const i = Math.round(t * MARKS);
    const now = lines.map((l) => l[i]);
    return [
      { label: "Average result", value: num(average[i], 2), theory: t === 1 ? num(EVERY_WORLD[world as World].mean, 2) : undefined, ink: "drift" },
      { label: "Spread between sellers", value: num(std(now), 2), theory: t === 1 ? num(EVERY_WORLD[world as World].sd, 2) : undefined, ink: "random" },
      { label: `Worst of ${SELLERS}`, value: num(Math.min(...now), 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "One seller" },
    { mark: "line", ink: "drift", label: "Average of all sellers" },
  ],
});

export const scenes = { "plate-in-the-lift": lift, "which-is-the-model": threeSharesScene, "one-broken-assumption": broken };
