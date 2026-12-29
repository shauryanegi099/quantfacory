import type { Plot } from "@/lib/engine/draw";
import { chart, phase, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { AVERAGES, bootstrap, HOURS, kilometres, QUOTES, rateAt, speed, TERMS, trials, yearly, type Rule, type Trial } from "./maths";

/** Cuts a line that jumps at the given places into pieces, so that no slanted stroke joins two pieces. */
const pieces = (edges: readonly number[], f: (x: number) => number, n = 40) =>
  edges.slice(1).map((b, i) => {
    const x = range(edges[i] + 1e-9, b, n).map((v) => Math.min(v, b));
    return { x, y: x.map(f) };
  });

const upTo = (p: Plot, parts: { x: Float64Array; y: Float64Array }[], end: number, style: Parameters<Plot["line"]>[2]) => {
  for (const { x, y } of parts) {
    let count = 0;
    while (count < x.length && x[count] <= end + 1e-9) count++;
    if (count > 1) p.line(x, y, { ...style, count });
  }
};

const STOPS = [0, ...HOURS];

/** Two trains with the same average speed at every station. */
const train = scene<{ five: number }, { averages: number[]; hours: Float64Array; mean: Float64Array[]; fast: { x: Float64Array; y: Float64Array }[][] }>({
  title: "Two trains that keep the same notes",
  description:
    "The average speed of a train since its start is noted at four stations. Two trains drive over a track of 750 kilometres and meet at each station, because both have the noted averages. The blue one keeps a steady speed between two stations. The orange one follows a straight line that a ruler has drawn between the noted averages. On the right are their speeds. The steady train changes its speed at stations only. The ruler train speeds up all the way to a station, loses speed there in an instant, and speeds up again.",
  initial: { five: AVERAGES[2] },
  seconds: 11,
  controls: [{ slider: "five", label: "Average noted after five hours", min: 66, max: 74, step: 0.5, text: (v) => `${num(v, 1)} km/h` }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Noted averages since the start: 63 km/h after two hours, 72 after five, 75 after ten. Join them with straight lines and let a train follow these lines. The average has no jump at hour five. By how many km/h does the speed of the train drop there, from one moment to the next?",
        min: 0,
        max: 30,
        step: 1,
        start: 0,
        truth: 12,
        format: (v) => `${num(v, 0)} km/h`,
        why: "Before hour five the average climbs by 3 an hour, after it by 0.6. To lift an average of five hours by 3 an hour, a train must drive $5 \\times 3 = 15$ above it, so 87. To lift it by 0.6 it needs only 3 above it, so 75.",
      },
      caption: "The two trains meet at every station. Between the stations the ruler has made up a race and a hard brake.",
    },
    {
      from: 0.2,
      to: 0.5,
      caption: "Hours two to five, slowly. A steady 78 km/h explains both notes. The orange train starts this stretch at 69 and ends it at 87, and **no note asks for that**.",
    },
    {
      from: 0.2,
      to: 1,
      params: { five: 67.5 },
      predict: {
        question: "Now the note at hour five says 67.5, so the last three averages lie on one straight line without a kink. What does the orange train do between hours two and ten?",
        options: ["It drives at a steady speed", "It speeds up as fast as the average climbs", "It speeds up twice as fast as the average climbs"],
        answer: 2,
        reveal: "The average is $60 + 1.5\\,t$, so the distance is $60\\,t + 1.5\\,t^2$, and the speed is $60 + 3\\,t$. It climbs from 66 to 90.",
      },
      caption: "Without a kink there is no sudden brake. But a straight line of averages is still a train that speeds up for eight hours.",
    },
  ],
  time: { name: "Clock", text: (t) => `${num(t * 10, 1)} hours` },
  world: ({ five }) => {
    const averages = [AVERAGES[0], AVERAGES[1], five, AVERAGES[3]];
    const hours = range(0.02, 10, 300);
    return {
      averages,
      hours,
      mean: [false, true].map((ruler) => hours.map((h) => kilometres(h, averages, ruler) / h)),
      fast: [false, true].map((ruler) => pieces(STOPS, (h) => speed(h, averages, ruler))),
    };
  },
  panels: ({ averages, hours, mean, fast }) => {
    const x = { min: 0, max: 10, ticks: [0, 1, 2, 5, 10], label: "Hours since the start" };
    return [
      {
        id: "track",
        label: "Two trains on one track, with four stations",
        height: 92,
        span: 12,
        draw(p, t) {
          const { ctx, w, h, ink } = p;
          const left = 46;
          const right = w - 26;
          const at = (km: number) => left + (km / 750) * (right - left);
          const y = [h * 0.42, h * 0.76];
          ctx.save();
          ctx.font = `500 12px ${ink.font}`;
          ctx.textBaseline = "middle";
          HOURS.forEach((hour, i) => {
            const here = at(averages[i] * hour);
            ctx.strokeStyle = ink.line;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(here, 20);
            ctx.lineTo(here, h - 6);
            ctx.stroke();
            ctx.fillStyle = ink.ink2;
            ctx.textAlign = "center";
            ctx.fillText(`${hour} h`, here, 10);
          });
          [ink.drift, ink.random].forEach((color, i) => {
            ctx.strokeStyle = ink.line;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(left, y[i]);
            ctx.lineTo(right, y[i]);
            ctx.stroke();
            const front = at(kilometres(Math.max(t * 10, 1e-6), averages, i === 1));
            ctx.strokeStyle = color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(left, y[i]);
            ctx.lineTo(front, y[i]);
            ctx.stroke();
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.roundRect(front - 24, y[i] - 6, 24, 12, 4);
            ctx.fill();
          });
          ctx.restore();
        },
      },
      chart({
        id: "average",
        label: "Average speed since the start, noted at four stations and joined in two ways",
        height: 250,
        span: 5,
        scrub: true,
        x,
        y: { min: 55, max: 80, ticks: [60, 65, 70, 75, 80], label: "Average since the start, km/h", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          const count = Math.max(1, Math.round(t * 300) + 1);
          p.line(hours, mean[0], { color: ink.drift, width: 2.25, count });
          p.line(hours, mean[1], { color: ink.random, width: 2.25, count });
        },
        over: (p, t, ink) => HOURS.forEach((h, i) => p.dot(h, averages[i], h <= t * 10 + 1e-9 ? ink.ink : ink.ink3, 5)),
      }),
      chart({
        id: "speed",
        label: "Speed of the two trains at each moment",
        height: 250,
        span: 7,
        scrub: true,
        x,
        y: { min: 50, max: 100, ticks: [50, 60, 70, 80, 90, 100], label: "Speed right now, km/h", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          for (const h of HOURS.slice(0, 3)) p.rule("x", h, { color: ink.line, width: 1 });
          upTo(p, fast[0], t * 10, { color: ink.drift, width: 3 });
          upTo(p, fast[1], t * 10, { color: ink.random, width: 3 });
        },
        over: (p, t, ink) => {
          const h = Math.max(t * 10, 0.01);
          p.dot(h, speed(h, averages, false), ink.drift);
          p.dot(h, speed(h, averages, true), ink.random);
        },
      }),
    ];
  },
  readouts: ({ averages }, _, t) => {
    const h = Math.max(t * 10, 0.01);
    return [
      { label: "Steady train, now", value: `${num(speed(h, averages, false), 1)} km/h`, ink: "drift" },
      { label: "Ruler train, now", value: `${num(speed(h, averages, true), 1)} km/h`, ink: "random" },
      { label: "Ruler train is ahead by", value: `${num(kilometres(h, averages, true) - kilometres(h, averages, false), 1)} km` },
    ];
  },
  legend: [
    { mark: "dot", ink: "ink", label: "Averages that were noted" },
    { mark: "line", ink: "drift", label: "Steady speed between stations" },
    { mark: "line", ink: "random", label: "Straight lines between the averages" },
  ],
});

const TRIES = 14;
const EDGES = [0, ...TERMS];
const flatName = "flat forward rates";
const zeroName = "straight lines in the zero rate";

/** Six contracts, one after the other. Each one fixes the curve a little further out. */
const grow = scene<{ rule: string; both: boolean }, { tries: Trial[][]; known: number[]; other: number[]; name: Rule }>({
  title: "Six quotes, one curve",
  description:
    "A curve is built from six quotes, the shortest first. For each quote, on the left, a new zero rate is tried again and again until the contract is worth exactly 1. On the right, the forward rates of the new stretch move with every try and then stay where they are. With flat forward rates the result is a staircase. With straight lines in the zero rate it is a saw: the forward rate climbs through each longer stretch and falls at the quoted dates. Both curves give back all six quotes.",
  initial: { rule: "flat", both: false },
  seconds: 14,
  controls: [
    { choice: "rule", label: "Between two quoted dates", options: [{ value: "flat", label: flatName }, { value: "zero", label: zeroName }] },
    { toggle: "both", label: "Show the other rule as well" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A contract over three years pays 2.80% a year. A contract over five years pays 3.40% a year. Nothing is quoted for four years. Which yearly rate must years four and five have, if it is the same in both?",
        min: 2,
        max: 6,
        step: 0.01,
        start: 3.4,
        truth: 4.39,
        format: (v) => `${num(v, 2)}%`,
        why: "The first three years bring only 2.80%. Two years must make up for them: $(5 \\times 3.4 - 3 \\times 2.8)/2 = 4.3$. A little more is needed, because later payments count less today.",
      },
      caption: "Each quote settles one new stretch. What was found before **stays as it is**.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "zero" },
      predict: {
        question: "The same six quotes. Now the zero rates between the dates lie on straight lines. What will the forward rate do at year five?",
        options: ["Pass through without a jump", "Jump up", "Jump down"],
        answer: 2,
        reveal: "The zero rate climbs fast up to year five and slowly after it. The forward rate is the zero rate plus the time multiplied by this slope, so it falls from 4.91% to 3.89% in one instant.",
      },
      caption: "On the left, every contract ends at 1 again. On the right, the staircase has turned into a saw.",
    },
    {
      from: 0.999,
      to: 1,
      params: { rule: "zero", both: true },
      caption: "Both curves together. Each of them gives back all six quotes. For a loan in year five they say 4.72% and 4.39%, and **the quotes cannot tell you which one is right**.",
    },
  ],
  time: { name: "Quote", text: (t) => { const n = TERMS[Math.min(5, Math.floor(t * 6 + 1e-9))]; return `${n} year${n > 1 ? "s" : ""}`; } },
  world: ({ rule }) => {
    const name = rule as Rule;
    const known = bootstrap(QUOTES, name);
    return { name, known, other: bootstrap(QUOTES, name === "flat" ? "zero" : "flat"), tries: TERMS.map((_, k) => trials(k, known.slice(0, k), QUOTES, name, TRIES)) };
  },
  panels: ({ tries, known, other, name }, { both }) => {
    const ink2 = (ink: Record<string, string>) => (name === "flat" ? ink.drift : ink.random);
    const now = (t: number) => {
      const k = Math.min(5, Math.floor(t * 6 + 1e-9));
      const inside = t * 6 - k;
      const n = t >= 0.999 ? TRIES : Math.min(TRIES, 1 + Math.floor(phase(inside, 0, 0.85) * TRIES));
      return { k, n };
    };
    const second = name === "flat" ? "zero" : "flat";
    const across = pieces(EDGES, (u) => rateAt(u, other, second));
    return [
      chart({
        id: "tries",
        label: "Value of the contract in work, for one tried zero rate after another",
        height: 310,
        span: 5,
        x: { min: 0.5, max: TRIES + 0.5, ticks: [1, 4, 7, 10, 13], label: "Try" },
        y: { min: 0.8, max: 1.25, ticks: [0.8, 0.9, 1, 1.1, 1.2], label: "Value of the contract", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          const { k, n } = now(t);
          const xs = Array.from({ length: n }, (_, i) => i + 1);
          p.rule("y", 1, { color: ink.theory, width: 2, dash: [] });
          p.line(xs, tries[k].slice(0, n).map((v) => v.value), { color: ink.ink3, width: 1.25, dash: [4, 4] });
        },
        over: (p, t, ink) => {
          const { k, n } = now(t);
          tries[k].slice(0, n).forEach((v, i) => p.dot(i + 1, v.value, i === n - 1 ? ink.ink : ink.ink3, i === n - 1 ? 5.5 : 3.5));
          p.note(`${TERMS[k]} year${k ? "s" : ""} at ${pct(QUOTES[k], 2)}`, TRIES + 0.3, 1.215, { color: ink.ink2, align: "right" });
        },
      }),
      chart({
        id: "forwards",
        label: "Forward rates of the curve as far as it is built",
        height: 310,
        span: 7,
        x: { min: 0, max: 10, ticks: [0, 1, 2, 3, 5, 7, 10], label: "Years from today" },
        y: { min: 0, max: 0.08, ticks: [0, 0.02, 0.04, 0.06, 0.08], label: "Forward rate, continuous interest", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const { k, n } = now(t);
          for (const d of TERMS.slice(0, 5)) p.rule("x", d, { color: ink.line, width: 1 });
          if (both) for (const { x, y } of across) p.line(x, y, { color: name === "flat" ? ink.random : ink.drift, width: 2.5 });
          const color = ink2(ink as unknown as Record<string, string>);
          for (const { x, y } of pieces(EDGES.slice(0, k + 1), (u) => rateAt(u, known, name))) p.line(x, y, { color, width: 3 });
          const trial = [...known.slice(0, k), n >= TRIES ? known[k] : tries[k][n - 1].zero * TERMS[k]];
          for (const { x, y } of pieces(EDGES.slice(k, k + 2), (u) => rateAt(u, trial, name))) p.line(x, y, { color: n >= TRIES ? color : ink.ink, width: 3 });
        },
      }),
    ];
  },
  readouts: ({ tries, known, name }, _, t) => {
    const k = Math.min(5, Math.floor(t * 6 + 1e-9));
    const n = t >= 0.999 ? TRIES : Math.min(TRIES, 1 + Math.floor(phase(t * 6 - k, 0, 0.85) * TRIES));
    const year = (y: number) => (t >= 0.999 || TERMS[k] > y ? pct(yearly(y, known, name), 2) : "not yet");
    return [
      { label: `Zero rate tried for ${TERMS[k]} year${k ? "s" : ""}`, value: pct(tries[k][n - 1].zero, 2) },
      { label: "Value of this contract", value: num(tries[k][n - 1].value, 4), theory: "1" },
      { label: "Forward, year 4", value: year(4), ink: name === "flat" ? "drift" : "random" },
      { label: "Forward, year 5", value: year(5), ink: name === "flat" ? "drift" : "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Flat forward rates" },
    { mark: "line", ink: "random", label: "Straight lines in the zero rate" },
    { mark: "line", ink: "ink", label: "The stretch being tried" },
    { mark: "line", ink: "theory", label: "What the contract must cost" },
  ],
});

const RISE = 10;

/** One quote rises. Which forward rates notice? */
const bump = scene<{ rule: string; quote: string }, { change: number[][]; most: number }>({
  title: "One quote moves, and who notices",
  description:
    "One of six quotes rises by up to ten basis points, and the curve is built again. Bars show by how much the forward rate of each year changes. The years just before the changed date rise by more than the quote, and the years just after it fall. With flat forward rates and with straight lines in the zero rate, the change stops at the next quoted date. With a smooth spline it runs on through the whole curve in waves.",
  initial: { rule: "flat", quote: "5" },
  seconds: 7,
  controls: [
    { choice: "rule", label: "Between two quoted dates", options: [{ value: "flat", label: flatName }, { value: "zero", label: zeroName }, { value: "spline", label: "a smooth spline" }] },
    { choice: "quote", label: "Quote that rises", options: ["3", "5", "7", "10"].map((v) => ({ value: v, label: `${v} years` })) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The quote for five years rises by 10 basis points. All other quotes stay. With flat forward rates between the dates, by how many basis points does the forward rate for year five rise?",
        min: 0,
        max: 50,
        step: 1,
        start: 10,
        truth: 27,
        format: (v) => `${num(v, 0)} bp`,
        why: "The rates for the first three years cannot move, because their own quotes stay. Two years must carry the rise of all five: $5 \\times 10 / 2 = 25$, and a little more because of discounting.",
      },
      caption: "Then years six and seven must fall by about 29, because the seven-year quote has not moved. After that, nearly nothing changes.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "zero" },
      caption: "The same rise with straight lines in the zero rate. The last year of a stretch takes the largest share: year five rises by 33 basis points and year four by 22.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "spline", quote: "7" },
      predict: {
        question: "Now a smooth curve runs through all dates, and only the seven-year quote rises. Which forward rates move by more than one basis point?",
        options: ["Only those between years five and ten", "Only those of years six and seven", "All from year four on"],
        answer: 2,
        reveal: "A spline must be smooth at every quoted date, and so each piece leans on its neighbours. Year four falls by about 7, although the quotes for three and five years have not moved.",
      },
      caption: "A smooth picture has a price. A change in one quote is felt in years that have **quotes of their own**.",
    },
  ],
  time: { name: "Rise of the quote", text: (t) => `${num(Math.round(t * RISE), 0)} bp` },
  world: ({ rule, quote }) => {
    const name = rule as Rule;
    const k = TERMS.indexOf(Number(quote));
    const base = bootstrap(QUOTES, name);
    const change = Array.from({ length: RISE + 1 }, (_, b) => {
      const now = bootstrap(QUOTES.map((q, i) => (i === k ? q + b * 1e-4 : q)), name);
      return Array.from({ length: 10 }, (_, i) => 1e4 * (yearly(i + 1, now, name) - yearly(i + 1, base, name)));
    });
    return { change, most: 60 };
  },
  panels: ({ change, most }, { quote }) => {
    const k = TERMS.indexOf(Number(quote));
    const at = (t: number, i: number) => {
      const b = Math.min(RISE - 1, Math.floor(t * RISE));
      return change[b][i] + (t * RISE - b) * (change[b + 1][i] - change[b][i]);
    };
    const lefts = Array.from({ length: 10 }, (_, i) => i + 0.62);
    return [
      chart({
        id: "quotes",
        label: "The six quotes. One of them rises",
        height: 310,
        span: 5,
        x: { min: 0, max: 11, ticks: [1, 2, 3, 5, 7, 10], label: "Years" },
        y: { min: 0.018, max: 0.042, ticks: [0.02, 0.025, 0.03, 0.035, 0.04], label: "Quoted rate", format: (v) => pct(v, 1) },
        over: (p, t, ink) => {
          TERMS.forEach((d, i) => p.dot(d, QUOTES[i], ink.ink3, 4.5));
          p.dot(TERMS[k], QUOTES[k] + t * RISE * 1e-4, ink.ink, 6);
        },
      }),
      chart({
        id: "response",
        label: "Change in the forward rate of each year, in basis points",
        height: 310,
        span: 7,
        x: { min: 0.4, max: 10.6, ticks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: "Forward rate for year" },
        y: { min: -most, max: most, ticks: [-60, -40, -20, 0, 20, 40, 60], label: "Change, basis points", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          const now = lefts.map((_, i) => at(t, i));
          p.bars(lefts, 0.76, now.map((v) => Math.max(v, 0)), ink.random);
          p.bars(lefts, 0.76, now.map((v) => Math.min(v, 0)), ink.drift);
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
        },
      }),
    ];
  },
  readouts: ({ change }, _, t) => {
    const now = change[Math.round(t * RISE)];
    return [
      { label: "Quote", value: `+${Math.round(t * RISE)} bp` },
      { label: "Largest rise of a forward", value: `${num(Math.max(...now), 1)} bp`, ink: "random" },
      { label: "Largest fall of a forward", value: `${num(Math.min(...now), 1)} bp`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Forward rate rises" },
    { mark: "bar", ink: "drift", label: "Forward rate falls" },
    { mark: "dot", ink: "ink", label: "The quote that moves" },
  ],
});

export const scenes = { "ruler-through-averages": train, "six-quotes-one-curve": grow, "who-notices-a-quote": bump };
