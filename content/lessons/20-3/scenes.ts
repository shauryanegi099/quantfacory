import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { addUp, ask, boosted, type Day, EIGHT, floorOf, gain, groups, grow, type Tree, trueCars, varianceOf } from "./maths";

const DEGREES = range(12, 32, 200);
const SLIDE = 0.5;

/** A tree learns the car park: first the cut slides over all temperatures, then the groups are cut again. */
const carPark = scene<{ model: string; days: string; seed: number }, { data: Day[]; tree: Tree; sums: [number, number, number]; cuts: number[]; brings: number[]; top: number; depth: number; fresh: number }>({
  title: "One question after the other",
  description:
    "Dots show the number of cars at a beach car park against the temperature, in one colour for weekdays and in another for weekends. Up to 22 degrees there are always 20 cars. Above it there are 60 on weekdays and 180 on weekends. A model that adds an effect of warmth and an effect of the weekend gives minus 10 cars for a cool weekday and only 150 for a warm weekend. Then a tree learns the same days. A cut slides along the temperature, and a chart beside it shows how much each place of the cut lowers the squared misses. The best place is 22 degrees. The warm group is then cut into weekdays and weekends, and all forecasts are right. With 160 noisy days and six questions in a row, the forecasts become jagged.",
  initial: { model: "sum", days: "eight", seed: 2 },
  seconds: 10,
  controls: [
    {
      choice: "model",
      label: "The model",
      options: [
        { value: "sum", label: "adds up two effects" },
        { value: "1", label: "tree, one question" },
        { value: "2", label: "tree, two questions in a row" },
        { value: "6", label: "tree, six questions in a row" },
      ],
    },
    {
      choice: "days",
      label: "The days",
      options: [
        { value: "eight", label: "the eight days of the lesson" },
        { value: "noisy", label: "160 noisy days" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Cool days bring 20 cars, weekend or not. Warm weekdays bring 60 and warm weekends 180. A regression gets one number for \"warm\", one for \"weekend\" and a constant. All four kinds of day are equally frequent. How many cars does it forecast for a cool weekday?",
        min: -60,
        max: 100,
        step: 1,
        start: 20,
        truth: -10,
        format: (v) => `${int(v)} cars`,
        why: "It adds the average effects: $70 - 50 - 30 = -10$. The weekend matters only when it is warm, and a sum of two effects cannot say this.",
      },
      caption: "The two lines run in parallel, 60 cars apart. **Adding up cannot say \"only if\".**",
    },
    { from: 0, to: 1, params: { model: "1" }, caption: "A tree asks a question. The cut slides along the temperature, and the right side shows how much each place would help. **22 degrees helps most.** Left of it the forecast is 20, right of it 120." },
    {
      from: 0.5,
      to: 1,
      params: { model: "2" },
      predict: { question: "Now each of the two groups may be cut once more, by temperature or by weekend. What happens?", options: ["Both groups are cut by the weekend", "Only the warm group is cut, by the weekend", "Both groups are cut by the temperature again"], answer: 1, reveal: "In the cool group all days have 20 cars, so no question helps there. In the warm group the weekend explains everything." },
      caption: "The warm group splits into 60 and 180. All eight days are right, with three groups. **A question inside a group is an \"only if\".**",
    },
    { from: 0, to: 1, params: { model: "6", days: "noisy" }, caption: "160 days with noise, and six questions in a row. The tree finds the 22 degrees, and then it goes on asking. **Its last questions chase single days.** It misses new days by more than its own." },
  ],
  time: { name: "Learning", text: (t, _, p) => (p.model === "sum" ? pct(t, 0) : t < SLIDE || p.model === "1" ? "first question" : "deeper questions") },
  world: ({ model, days, seed }) => {
    const rng = createRng(seed);
    const draw = (): Day => {
      const temp = 13 + Math.floor(19 * rng.uniform());
      const weekend = Number(rng.uniform() < 0.5);
      return { temp, weekend, cars: trueCars(temp, weekend) + 30 * rng.normal() };
    };
    const data = days === "eight" ? EIGHT : Array.from({ length: 160 }, draw);
    const depth = model === "sum" ? 0 : Number(model);
    const tree = grow(data, depth);
    const sums = addUp(data);
    const temps = [...new Set(data.map((d) => d.temp))].sort((a, b) => a - b);
    const cuts = temps.slice(1).map((v, i) => (v + temps[i]) / 2);
    const brings = cuts.map((c) => gain(data.filter((d) => d.temp < c).map((d) => d.cars), data.filter((d) => d.temp > c).map((d) => d.cars)) / 1000);
    let fresh = 0;
    if (days !== "eight")
      for (let k = 0; k < 4000; k++) {
        const d = draw();
        const f = depth ? ask(tree, d.temp, d.weekend) : sums[0] + sums[1] * Number(d.temp > 22) + sums[2] * d.weekend;
        fresh += (d.cars - f) ** 2 / 4000;
      }
    return { data, tree, sums, cuts, brings, top: Math.max(...brings), depth, fresh: Math.sqrt(fresh) };
  },
  panels: ({ data, tree, sums, cuts, brings, top, depth }, { model, days }) => {
    const mean = data.reduce((s, d) => s + d.cars, 0) / data.length;
    const place = (t: number) => cuts[0] + (cuts[cuts.length - 1] - cuts[0]) * Math.min(t / SLIDE, 1);
    const side = (cut: number, high: boolean) => {
      const group = data.filter((d) => d.temp > cut === high);
      return group.reduce((s, d) => s + d.cars, 0) / Math.max(group.length, 1);
    };
    const forecast = (temp: number, weekend: number, t: number) => {
      if (!depth) return mean + t * (sums[0] + sums[1] * Number(temp > 22) + sums[2] * weekend - mean);
      if (t < SLIDE) return side(place(t), temp > place(t));
      return ask(tree, temp, weekend, 1 + Math.floor(((t - SLIDE) / (1 - SLIDE)) * (depth - 1) + 1e-6));
    };
    return [
      chart({
        id: "cars",
        label: "Cars against the temperature, with the forecasts for weekdays and weekends",
        height: 340,
        span: 7,
        x: { min: 12, max: 32, ticks: [15, 20, 25, 30], label: "Temperature, °C" },
        y: { min: -50, max: 260, ticks: [0, 100, 200], label: "Cars at noon" },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          for (const weekend of [0, 1]) p.line(DEGREES, DEGREES.map((x) => forecast(x, weekend, t) + (weekend ? 2 : -2)), { color: weekend ? ink.random : ink.drift, width: 2.75 });
          if (depth && t < SLIDE) p.rule("x", place(t), { color: ink.theory, width: 2 });
        },
        over: (p, _, ink) => data.forEach((d) => p.dot(d.temp, d.cars, d.weekend ? ink.random : ink.drift, days === "eight" ? 5 : 2.75)),
      }),
      model === "sum"
        ? chart({
            id: "kinds",
            label: "Forecast and truth for the four kinds of day",
            height: 340,
            span: 5,
            x: { min: 0, max: 4, ticks: [], label: " " },
            y: { min: -50, max: 220, ticks: [0, 100, 200], label: "Cars, true and forecast" },
            draw: (p, t, ink) => {
              p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
              [[16, 0], [16, 1], [28, 0], [28, 1]].forEach(([temp, weekend], k) => {
                p.bars([k + 0.12], 0.36, [trueCars(temp, weekend)], ink.theory, { alpha: 0.75 });
                p.bars([k + 0.52], 0.36, [forecast(temp, weekend, t)], weekend ? ink.random : ink.drift, { alpha: 0.9 });
              });
            },
            over: (p, _, ink) =>
              ["cool|week", "cool|weekend", "warm|week", "warm|weekend"].forEach((name, k) => {
                const [a, b] = name.split("|");
                p.note(a, k + 0.5, -50, { dy: 13, align: "center", color: ink.ink2 });
                p.note(b, k + 0.5, -50, { dy: 26, align: "center", color: ink.ink2 });
              }),
          })
        : chart({
            id: "brings",
            label: "What a cut at each temperature brings",
            height: 340,
            span: 5,
            x: { min: 12, max: 32, ticks: [15, 20, 25, 30], label: "Place of the cut, °C" },
            y: { min: 0, max: top * 1.18, label: days === "eight" ? "Fall of squared misses, thousands" : "Fall of squares, thousands", format: (v) => num(v, 0) },
            draw: (p, t, ink) => {
              cuts.forEach((c, i) => {
                if (c > place(t) + 1e-9) return;
                p.bars([c - 0.35], 0.7, [brings[i]], ink.theory, { alpha: brings[i] === top && t >= SLIDE ? 1 : 0.45 });
              });
              if (t < SLIDE) p.rule("x", place(t), { color: ink.theory, width: 2 });
            },
            over: (p, t, ink) => {
              const i = brings.indexOf(top);
              if (t >= SLIDE) p.note(`${num(cuts[i], 1)}°`, cuts[i], top, { dy: -8, align: "center", color: ink.theory });
            },
          }),
    ];
  },
  readouts: ({ data, tree, sums, depth, fresh }, { days }, t) => {
    const levels = t < SLIDE ? 1 : 1 + Math.floor(((t - SLIDE) / (1 - SLIDE)) * (depth - 1) + 1e-6);
    const f = (d: Day) => (depth ? ask(tree, d.temp, d.weekend, levels) : sums[0] + sums[1] * Number(d.temp > 22) + sums[2] * d.weekend);
    const sliding = depth ? t < SLIDE : t < 1;
    const own = Math.sqrt(data.reduce((s, d) => s + (d.cars - f(d)) ** 2, 0) / data.length);
    return [
      { label: "Groups with a forecast", value: depth ? (sliding ? "2" : `${groups(tree, levels)}`) : "4", ink: "drift" },
      { label: "Miss on its own days", value: sliding ? "still learning" : `${num(own, 0)} cars`, ink: "drift" },
      { label: "Miss on new days", value: days === "eight" ? "no new days here" : t < 1 ? "still learning" : `${num(fresh, 0)} cars`, theory: days === "eight" ? undefined : "30 at best", ink: "random" },
    ];
  },
  legend: ({ model }) => [
    { mark: "dot", ink: "drift", label: "Weekday" },
    { mark: "dot", ink: "random", label: "Weekend" },
    { mark: model === "sum" ? "bar" : "line", ink: "theory", label: model === "sum" ? "True number" : "The cut, and what it brings" },
  ],
});

const DAYS_ONE = 41;
const TREES = 60;
const SAMPLES = 500;
const curve = (x: number) => 20 + 160 / (1 + Math.exp(-(x - 22) / 1.6));

/** Full trees on one column. Each forecast is the result of the nearest day that the tree has seen. */
const crowd = scene<{ share: number; seed: number }, { x: Float64Array; y: Float64Array; lines: Float64Array[]; mean: Float64Array[]; ratio: Float64Array }>({
  title: "A crowd of trees",
  description:
    "On the left, dots show the cars on 41 warm and cool weekend days, with noise, and a dashed curve shows the true average. Thin jagged lines are full trees. Each one has been grown on a random part of the days. A bold line is their average, and it gets smoother as trees join. On the right, a line shows the variance that is left compared with a single tree, measured over 500 samples. With trees that see 63 percent of the days, it falls fast at first and then stops at 46 percent. With trees that see only 20 percent, it stops at 11 percent.",
  initial: { share: 0.63, seed: 6 },
  seconds: 10,
  controls: [
    { slider: "share", label: "Part of the days that each tree sees", min: 0.1, max: 1, step: 0.01, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A full tree copies the noise of single days. You grow endlessly many such trees. Each one gets its own random 63% of the days, as in a bootstrap sample. You average them. What share of the variance of one tree is left?",
        min: 0,
        max: 100,
        start: 0,
        truth: 46,
        format: (v) => `${num(v, 0)}%`,
        why: "Any two trees share most of their days, so they copy much of the same noise. Averaging removes only what they do **not** share. Here two trees have a correlation of 0.46.",
      },
      caption: "The bold line calms down quickly and then stops getting better. After 20 trees there is little left to gain.",
    },
    {
      from: 0,
      to: 1,
      params: { share: 0.2 },
      predict: { question: "Now each tree sees only 20% of the days. A single tree gets no better. What about the average?", options: ["It gets worse, each tree knows less", "The same, 46% is a law", "It gets much calmer"], answer: 2, reveal: "Two trees now seldom copy the same day. Their correlation is only 0.11, and this is where the average ends." },
      caption: "The floor is 11%. **What counts is how different the trees are,** and not how good each one is. The price: near the steep part the average starts to lag, because each tree looks at days further away.",
    },
    { from: 0, to: 1, params: { share: 1 }, caption: "Every tree sees every day, so all trees are the same tree. **A thousand copies of one opinion are one opinion.**" },
  ],
  time: { name: "Trees", text: (t) => int(1 + Math.round(t * (TREES - 1))) },
  world: ({ share, seed }) => {
    const rng = createRng(seed);
    const x = range(12, 32, DAYS_ONE - 1);
    const y = x.map((v) => curve(v) + 30 * rng.normal());
    const lines: Float64Array[] = [];
    const mean: Float64Array[] = [];
    for (let b = 0; b < TREES; b++) {
      const seen: number[] = [];
      while (!seen.length) x.forEach((_, i) => rng.uniform() < share && seen.push(i));
      const line = DEGREES.map((v) => y[seen.reduce((a, i) => (Math.abs(x[i] - v) < Math.abs(x[a] - v) ? i : a), seen[0])]);
      const before = mean[b - 1];
      lines.push(line);
      mean.push(line.map((v, i) => (before ? (before[i] * b + v) / (b + 1) : v)));
    }
    // The noise that a tree copies at one place: that of the nearest day it has seen.
    const ratio = new Float64Array(TREES);
    for (let s = 0; s < SAMPLES; s++) {
      const noise = Float64Array.from({ length: 40 }, () => rng.normal());
      let sum = 0;
      for (let b = 0; b < TREES; b++) {
        const k = share === 1 ? 0 : Math.floor(Math.log(1 - rng.uniform()) / Math.log(1 - share));
        sum += noise[Math.min(k, 39)];
        ratio[b] += (sum / (b + 1)) ** 2 / SAMPLES;
      }
    }
    return { x, y, lines, mean, ratio };
  },
  panels: ({ x, y, lines, mean, ratio }, { share }) => {
    const count = range(1, TREES, TREES - 1);
    return [
      chart({
        id: "trees",
        label: "Forecasts of single trees and their average",
        height: 340,
        span: 7,
        x: { min: 12, max: 32, ticks: [15, 20, 25, 30], label: "Temperature, °C" },
        y: { min: -60, max: 270, ticks: [0, 100, 200], label: "Cars on a weekend day" },
        draw: (p, t, ink) => {
          const b = Math.round(t * (TREES - 1));
          for (let k = Math.max(0, b - 14); k <= b; k++) p.line(DEGREES, lines[k], { color: ink.random, width: 1, alpha: 0.25 });
          p.curve(curve, { from: 12, to: 32, color: ink.theory, width: 2.25, dash: [7, 4] });
          p.line(DEGREES, mean[b], { color: ink.drift, width: 3 });
        },
        over: (p, _, ink) => x.forEach((v, i) => p.dot(v, y[i], ink.ink, 2.5)),
      }),
      chart({
        id: "left",
        label: "Variance left against the number of trees",
        height: 340,
        span: 5,
        x: { min: 1, max: TREES, ticks: [1, 20, 40, 60], label: "Trees in the average" },
        y: { min: 0, max: 1.15, ticks: [0, 0.5, 1], format: (v) => pct(v, 0), label: "Variance left, one tree = 100%" },
        draw: (p, t, ink) => {
          const b = Math.round(t * (TREES - 1)) + 1;
          if (b < 2) return;
          p.rule("y", floorOf(share), { color: ink.theory, width: 1.5 });
          p.line(count, ratio, { color: ink.random, width: 2.5, count: b });
          p.line(count, count.map((k) => varianceOf(share, k)), { color: ink.theory, width: 2, count: b });
        },
        over: (p, t, ink) => p.dot(Math.round(t * (TREES - 1)) + 1, ratio[Math.round(t * (TREES - 1))], ink.random),
      }),
    ];
  },
  readouts: ({ ratio }, { share }, t) => {
    const b = Math.round(t * (TREES - 1));
    return [
      { label: "Variance left", value: pct(ratio[b], 0), theory: pct(varianceOf(share, b + 1), 0), ink: "random" },
      { label: "Correlation of two trees", value: num(floorOf(share), 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Single trees" },
    { mark: "line", ink: "drift", label: "Average of the trees" },
    { mark: "dash", ink: "theory", label: "Truth, and theory" },
  ],
});

const ROUNDS = 120;
const TEN_YEARS = 2520;
const KINDS: Record<string, [number, number]> = { nothing: [0, 0], returns: [0.005, 3], strong: [0.5, 3] };

/** Boosting on 20 columns: what it shows on its own days, and what it does on new ones. */
const rounds = scene<{ signal: string; rate: number; fresh: boolean; seed: number }, { own: Float64Array[]; next: Float64Array[]; share: number }>({
  title: "Learning from what is left",
  description:
    "Boosting adds one small tree per round, up to 120 rounds, on ten years of days with 20 columns. The upper line shows how much of the variance it explains on the days it learns from, and it never stops rising. With columns of random numbers it reaches about two percent after 100 rounds. The lower line shows the share on new days, and it falls below zero. With signals that explain half of the variance, both lines rise together for a long time. With signals that explain half a percent, the line for new days rises a little, turns after about fifteen rounds on average and falls.",
  initial: { signal: "nothing", rate: 0.1, fresh: false, seed: 5 },
  seconds: 10,
  controls: [
    {
      choice: "signal",
      label: "What 3 of the 20 columns can explain",
      options: [
        { value: "nothing", label: "nothing, all are random numbers" },
        { value: "returns", label: "0.5%, like good signals for returns" },
        { value: "strong", label: "50%" },
      ],
    },
    { slider: "rate", label: "Learning rate", min: 0.02, max: 1, step: 0.02, text: (v) => num(v, 2) },
    { toggle: "fresh", label: "Show new days too" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 100 / ROUNDS,
      guess: {
        question: "Ten years of daily returns, and 20 columns of pure random numbers. Boosting runs for 100 rounds. Each round asks a single question and adds only a tenth of the answer. How much of the variance does it claim to explain, on average?",
        min: 0,
        max: 10,
        step: 0.1,
        start: 0,
        truth: 2,
        format: (v) => `${num(v, 1)}%`,
        why: "Each round searches 20 columns and 15 cuts for the luckiest question. The true signals of lesson 20.1 explain 0.5%. This is four times as much, and there is nothing.",
      },
      caption: "The line never stops rising. **Every round finds something, because every round looks for the luckiest cut.**",
    },
    { from: 0, to: 100 / ROUNDS, params: { fresh: true }, caption: "On new days it only does harm, a little more with each round. The number of rounds is the size of the model: **here zero rounds would be best**." },
    { from: 0, to: 1, params: { signal: "strong", fresh: true }, caption: "Three columns explain half of the variance. Now both lines climb side by side, and on this strong signal the noise hardly matters. In such a world, more rounds are nearly free." },
    {
      from: 0,
      to: 1,
      params: { signal: "returns", fresh: true },
      predict: { question: "The three signals are true, but explain 0.5%. When is boosting at its best on new days, on average?", options: ["After all 120 rounds", "After about 15 rounds", "It never gets above zero"], answer: 1, reveal: "The first rounds find the signals. Later rounds find mostly luck, and each one costs." },
      caption: "The lower line rises a little, turns, and falls. **The upper line gives no hint of the turn.** Press \"New random paths\": the place of the turn moves a lot.",
    },
  ],
  time: { name: "Rounds", text: (t) => int(t * ROUNDS) },
  world: ({ signal, rate, seed }) => {
    const rng = createRng(seed);
    const [share, real] = KINDS[signal];
    const runs = Array.from({ length: 3 }, () => boosted(rng, TEN_YEARS, 20, share, real, rate, ROUNDS));
    return { own: runs.map((r) => r.own), next: runs.map((r) => r.fresh), share };
  },
  panels: ({ own, next, share }, { fresh, signal }) => {
    const k = range(0, ROUNDS, ROUNDS);
    const top = signal === "strong" ? 0.62 : Math.max(0.03, ...own.map((o) => o[ROUNDS] * 1.12));
    const low = signal === "strong" ? -0.05 : Math.min(-0.012, ...next.map((o) => Math.max(o[ROUNDS] * 1.2, -0.12)));
    return [
      chart({
        id: "rounds",
        label: "Share explained on own and on new days against the rounds of boosting",
        height: 350,
        x: { min: 0, max: ROUNDS, label: "Rounds" },
        y: { min: low, max: top, label: "Share of the variance explained", format: (v) => pct(v, top < 0.1 ? 1 : 0) },
        draw: (p, t, ink) => {
          const count = Math.round(t * ROUNDS) + 1;
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1.25 });
          if (share && fresh) p.rule("y", share, { color: ink.theory, width: 1.5 });
          own.forEach((line, i) => p.line(k, line, { color: ink.drift, width: i ? 1 : 2.75, alpha: i ? 0.4 : 1, count }));
          if (fresh) next.forEach((line, i) => p.line(k, line, { color: ink.random, width: i ? 1 : 2.75, alpha: i ? 0.4 : 1, count }));
        },
        over: (p, t, ink) => {
          const r = Math.round(t * ROUNDS);
          p.dot(r, own[0][r], ink.drift);
          if (fresh) p.dot(r, Math.max(next[0][r], low), ink.random);
        },
      }),
    ];
  },
  readouts: ({ own, next }, { fresh }, t) => {
    const r = Math.round(t * ROUNDS);
    const best = next[0].slice(0, r + 1).reduce((b, v, i, a) => (v > a[b] ? i : b), 0);
    return [
      { label: "On its own days", value: pct(own[0][r], 1), ink: "drift" },
      { label: "On new days", value: fresh ? pct(next[0][r], 2) : "not shown", ink: "random" },
      { label: "Best round so far, on new days", value: fresh ? `${best}` : "not shown", ink: "random" },
    ];
  },
  legend: ({ fresh, signal }) => [
    { mark: "line", ink: "drift", label: "Days used for learning" },
    ...(fresh ? [{ mark: "line" as const, ink: "random" as const, label: "New days, on average" }] : []),
    ...(fresh && signal !== "nothing" ? [{ mark: "dash" as const, ink: "theory" as const, label: "All that can be explained" }] : []),
  ],
});

export const scenes = { "car-park-questions": carPark, "crowd-of-trees": crowd, "boosting-rounds": rounds };
