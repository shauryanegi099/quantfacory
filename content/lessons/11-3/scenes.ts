import { normCdf, normPdf } from "@/lib/quant/normal";
import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { CALL } from "../11-1/maths";
import { bells, CALM, futures, RIDES, rides, rideWeight, under30, WEEKS, YEARS_DRAWN } from "./maths";

const [FAST, SLOW, BOXES] = [19, 41, 44];
const weightedBoxes = (x: ArrayLike<number>, w: (i: number) => number) => {
  const width = (SLOW - FAST) / BOXES;
  const out = new Float64Array(BOXES);
  for (let i = 0; i < x.length; i++) {
    const k = Math.floor((x[i] - FAST) / width);
    if (k >= 0 && k < BOXES) out[k] += w(i) / (x.length * width);
  }
  return { left: range(FAST, SLOW, BOXES).subarray(0, BOXES), width, density: out };
};

const tailwind = scene<{ wind: number; seed: number }, { times: Float64Array }>({
  title: "Two ways to take out the wind",
  description:
    "Two copies of the same histogram of ride times, all ridden with a tailwind. In the left one, every ride is moved to the right by the minutes that the wind took off. In the right one, no ride is moved, but slow rides are counted more and fast rides less, so that the bars grow on the right and shrink on the left. Both end under the same bell curve, the one for a day without wind, and both give the same share of rides under thirty minutes. With a storm, the weighing fails: a handful of slow rides carries all the weight.",
  initial: { wind: 2, seed: 494 },
  seconds: 7,
  controls: [{ slider: "wind", label: "Minutes that the wind took off", min: 0, max: 6, step: 1, text: (v) => `${v} min` }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "A club rides the same loop many times, always with a tailwind. 31% of the rides take less than 30 minutes. Without the wind every ride takes 2 minutes longer. Which share of the rides is then under 30 minutes?",
        min: 0,
        max: 40,
        step: 0.1,
        start: 22,
        truth: 6.7,
        format: (v) => `${num(v, 1)}%`,
        why: "On the left, every ride moves 2 minutes to the right. Few rides are that much faster than the rest, so only about one in fifteen stays under 30.",
      },
      caption: "Every ride on the left moves 2 minutes to the right.",
    },
    { from: 0.5, to: 1, caption: "Now the right-hand side. **No ride is moved.** A slow ride counts more, a fast one less, exactly as much as a day without wind would make them more or less common. The bars take the same shape, and the same share lies under 30." },
    {
      from: 0,
      to: 1,
      params: { wind: 6 },
      predict: {
        question: "A storm took 6 minutes off every ride. Which of the two ways will fail?",
        options: ["Moving the rides", "Weighing the rides", "Neither"],
        answer: 1,
        reveal: "Hardly any of the recorded rides were as slow as rides without wind. The weights can only use what is there.",
      },
      caption: "On the right, a few slow rides carry nearly all the weight, and the bars no longer look like a bell. **Weights move the importance. They cannot create rides that nobody rode.**",
    },
  ],
  time: { name: "Wind taken out", text: (t, _, { wind }) => (t <= 0.5 ? `moved by ${num(ease(phase(t, 0, 0.45)) * wind, 1)} min` : `weighed for ${num(ease(phase(t, 0.5, 0.95)) * wind, 1)} min`) },
  world: ({ wind, seed }) => ({ times: rides(wind, seed) }),
  panels: ({ times }, { wind }) => {
    const x = { min: FAST, max: SLOW, ticks: [20, 25, 30, 35, 40], label: "Minutes" };
    const top = 0.29;
    const goal = (z: number) => normPdf((z - CALM.mean) / CALM.sd) / CALM.sd;
    const side = (id: string, title: string, off: (t: number) => number, boxes: (off: number) => ReturnType<typeof weightedBoxes>) =>
      chart({
        id,
        label: title,
        height: 320,
        span: 6,
        x,
        y: { min: 0, max: top, ticks: [], label: title },
        margin: { left: 12 },
        draw: (p, t, ink) => {
          const h = boxes(off(t));
          p.bars(h.left, h.width, h.density, ink.random, { alpha: 0.55 });
          const fast = h.density.map((d, i) => (h.left[i] < CALM.coffee - 1e-9 ? d : 0));
          p.bars(h.left, h.width, fast, ink.random);
          if (t > 0) p.curve(goal, { color: ink.theory, width: 2.5 });
          p.rule("x", CALM.coffee, { color: ink.ink2 });
        },
        over: (p, _, ink) => p.note("30 min", CALM.coffee, top * 0.95, { dx: -6, align: "right", color: ink.ink2 }),
      });
    return [
      side("move", "Move the rides", (t) => ease(phase(t, 0, 0.45)) * wind, (off) => weightedBoxes(times.map((v) => v + off), () => 1)),
      side("weigh", "Weigh the rides", (t) => ease(phase(t, 0.5, 0.95)) * wind, (off) => weightedBoxes(times, (i) => rideWeight(times[i], wind, off))),
    ];
  },
  readouts: ({ times }, { wind }, t) => {
    const a = ease(phase(t, 0, 0.45)) * wind;
    const b = ease(phase(t, 0.5, 0.95)) * wind;
    const w = times.map((v) => rideWeight(v, wind, b));
    const sum = w.reduce((x, y) => x + y, 0);
    const moved = times.reduce((n, v) => n + (v + a < 30 ? 1 : 0), 0) / RIDES;
    const weighed = times.reduce((n, v, i) => n + (v < 30 ? w[i] : 0), 0) / RIDES;
    const show = (off: number) => `${num(100 * under30(CALM.mean - wind + off), 1)}%`;
    return [
      { label: "Under 30, moved", value: `${num(100 * moved, 1)}%`, theory: show(a), ink: "random" },
      { label: "Under 30, weighed", value: `${num(100 * weighed, 1)}%`, theory: show(b), ink: "random" },
      { label: `The ${RIDES} rides are worth`, value: `${num(sum ** 2 / w.reduce((x, y) => x + y * y, 0), 0)} plain ones` },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Recorded rides, strong colour: under 30 minutes" },
    { mark: "line", ink: "theory", label: "A day without wind" },
  ],
});

const DRAWN = 150;

const weigh = scene<{ mu: number; weights: string; seed: number }, ReturnType<typeof futures> & { marked: number[] }>({
  title: "A thousand years of the real world, weighed",
  description:
    "Paths of a share spread out from 100 over one year. Each path is drawn as thick as its weight. Paths that fall become thick, paths that rise become thin. The plain average of all paths climbs faster than the bank, but the weighted average runs along the line of the bank. On the right, the histogram of prices with weights leaves the plain one and takes the shape of the bell with growth at the bank rate. If the share grows faster, the weights lean harder against the good years, and the weighted average stays where it was.",
  initial: { mu: 12, weights: "yes", seed: 5 },
  seconds: 9,
  controls: [
    { slider: "mu", label: "Real growth of the share, % a year", min: -10, max: 30, step: 1, text: (v) => `${v}%` },
    {
      choice: "weights",
      label: "Each year counts",
      options: [
        { value: "yes", label: "its weight" },
        { value: "no", label: "1" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The share grows by 12% a year on average, and the bank pays 5%. In one of a thousand real years the share fell from 100 to 70. In a plain average this year counts 1. How much must it count if the average is to give a **price**?",
        min: 0,
        max: 5,
        step: 0.01,
        start: 0.8,
        truth: 2.09,
        format: (v) => num(v, 2),
        why: "More than twice. A year that ends at 150 counts only 0.55. With these weights the good years no longer pull the average above the bank, and that is what a price needs.",
      },
      caption: "The thickness of a line is its weight. It changes from week to week, as the path rises or falls.",
    },
    { from: 0, to: 1, params: { weights: "no" }, caption: "The same thousand years, and each counts 1. The plain average grows at 12% and ends at 112.7. The call then averages about 15.5 in today's money. That is a fact about the real world, **not a price**." },
    {
      from: 0,
      to: 1,
      params: { weights: "yes", mu: 25 },
      predict: {
        question: "Now the share grows by 25% a year. The weights are worked out again. Where will the weighted average of the share go?",
        options: ["Up, along with the share", "Along the line of the bank, as before", "Below the bank"],
        answer: 1,
        reveal: "The weights lean harder against the good years, just hard enough. The call still averages close to 10.45.",
      },
      caption: "The orange lines climb much faster, and the blue average does not follow them. **The growth of the share is absorbed by the weights.**",
    },
    { from: 0, to: 1, params: { mu: -5 }, caption: "This share *loses* 5% a year on average. The weights turn round: now the good years count more. The weighted average is on the line of the bank again." },
  ],
  time: { name: "Time", text: (t) => `month ${num(12 * t, 1)}` },
  world: ({ mu, seed }) => {
    const w = futures(mu / 100, seed);
    const nearest = (goal: number) => {
      let best = 0;
      for (let j = 0; j < DRAWN; j++) if (Math.abs(w.S[j][WEEKS] - goal) < Math.abs(w.S[best][WEEKS] - goal)) best = j;
      return best;
    };
    return { ...w, marked: [nearest(75), nearest(145)] };
  },
  panels: ({ S, L, plain, weighted, marked }, { mu, weights }) => {
    const months = range(0, 12, WEEKS);
    const on = weights === "yes";
    const y = { min: 50, max: 185, ticks: [60, 80, 100, 120, 140, 160, 180] };
    const at = (t: number) => Math.round(t * WEEKS);
    return [
      chart({
        id: "years",
        label: "Paths of the share, as thick as their weight",
        height: 350,
        span: 8,
        scrub: true,
        x: { min: 0, max: 13.4, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { ...y, label: "Share price" },
        margin: { left: 34 },
        draw: (p, t, ink) => {
          const i = at(t);
          for (let j = 0; j < DRAWN; j++) {
            const w = on ? L[j][i] : 1;
            p.line(months, S[j], { color: ink.random, width: Math.min(0.9 * w, 5), alpha: Math.min(0.16 + 0.2 * w, 0.75), count: i + 1 });
          }
          p.line(months, plain, { color: ink.ink, width: 2.5, count: i + 1 });
          if (on) p.line(months, weighted, { color: ink.drift, width: 3.5, count: i + 1 });
          p.curve((m) => CALL.S * Math.exp((CALL.r * m) / 12), { color: ink.theory, width: 2, dash: [6, 4], to: 12 });
        },
        over: (p, t, ink) => {
          const i = at(t);
          if (!on || i < 4) return;
          for (const j of marked) {
            p.dot(months[i], S[j][i], ink.random, 5);
            p.note(`counts ${num(L[j][i], 2)}`, months[i], S[j][i], { dx: t > 0.75 ? -10 : 10, dy: -8, align: t > 0.75 ? "right" : "left" });
          }
        },
      }),
      chart({
        id: "now",
        label: "Where the share stands now",
        height: 350,
        span: 4,
        x: { min: 50, max: 185, ticks: [60, 100, 140, 180], label: "Share price now" },
        y: { min: 0, max: 0.034, ticks: [], label: on ? "All 1,000 years, with weights" : "All 1,000 years" },
        margin: { left: 10 },
        draw: (p, t, ink) => {
          const i = at(t);
          if (i < 1) return;
          const width = 5;
          const boxes = new Float64Array(27);
          for (let j = 0; j < YEARS_DRAWN; j++) {
            const k = Math.floor((S[j][i] - 50) / width);
            if (k >= 0 && k < 27) boxes[k] += (on ? L[j][i] : 1) / (YEARS_DRAWN * width);
          }
          p.bars(range(50, 185, 27).subarray(0, 27), width, boxes, ink.random, { alpha: 0.65 });
          const T = i / WEEKS;
          const sd = CALL.sigma * Math.sqrt(T);
          const bell = (growth: number) => (s: number) => normPdf((Math.log(s / 100) - (growth - CALL.sigma ** 2 / 2) * T) / sd) / (s * sd);
          p.curve(bell(mu / 100), { color: ink.ink3, width: 1.5, dash: [4, 4] });
          if (on) p.curve(bell(CALL.r), { color: ink.theory, width: 2.5 });
        },
      }),
    ];
  },
  readouts: ({ plain, weighted, callPlain, callWeighted }, { mu, weights }, t) => {
    const i = Math.round(t * WEEKS);
    const T = i / WEEKS;
    const on = weights === "yes";
    return [
      { label: "Plain average of the share", value: num(plain[i], 1), theory: num(100 * Math.exp((mu / 100) * T), 1) },
      { label: "Weighted average", value: on ? num(weighted[i], 1) : "not used", theory: on ? `bank ${num(100 * Math.exp(CALL.r * T), 1)}` : undefined, ink: "drift" },
      { label: "The call at 100, in today's money", value: t < 1 ? "at the end" : num(on ? callWeighted : callPlain, 1), theory: t < 1 ? undefined : on ? "price 10.45" : undefined, ink: "random" },
    ];
  },
  legend: ({ weights }) => [
    { mark: "line", ink: "random", label: weights === "yes" ? "Years, as thick as their weight" : "Years" },
    { mark: "line", ink: "ink", label: "Plain average" },
    ...(weights === "yes" ? [{ mark: "line" as const, ink: "drift" as const, label: "Weighted average" }] : []),
    { mark: "dash", ink: "theory", label: "The bank, and growth at its rate" },
  ],
});

const slide = scene<{ K: number; sigma: number }, ReturnType<typeof bells>>({
  title: "The bell that slides",
  description:
    "On the left, a bell curve of all futures under the pricing probabilities, cut at the point where the call starts to pay. The part to the right of the cut is shaded. In the first half, this part gives the amount that is paid for the share. In the second half every future is counted by the share price that it brings, and the whole bell slides to the right by the volatility. The shaded part grows. On the right, two bars show what is received and what is paid. The difference between them is the price of the call.",
  initial: { K: 100, sigma: 20 },
  seconds: 8,
  controls: [
    { slider: "K", label: "Strike", min: 70, max: 140, step: 5, text: (v) => String(v) },
    { slider: "sigma", label: "Volatility", min: 10, max: 50, step: 5, text: (v) => `${v}%` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Under Q, the share ends above the strike of 100 in 56% of all futures. Now count every future by the share price that it brings: one that ends at 150 counts more than one that ends at 75. Which part of the total lies above the strike?",
        min: 30,
        max: 100,
        step: 0.1,
        start: 80,
        truth: 63.7,
        format: (v) => `${num(v, 1)}%`,
        why: "Counting by the share price **slides the whole bell** to the right by $\\sigma\\sqrt T = 0.2$. The cut stays where it is, and 63.7% now lies beyond it. This is where the two different numbers in the formula come from.",
      },
      caption: "First the dark area is multiplied by the strike. Then the bell slides, and the new area is multiplied by the share price.",
    },
    {
      from: 0,
      to: 1,
      params: { sigma: 40 },
      predict: {
        question: "The volatility doubles to 40%. What happens to the two shaded parts, before and after the slide?",
        options: ["Both grow by the same amount", "They move apart", "They come closer together"],
        answer: 1,
        reveal: "The bell slides by 0.4 now. Before the slide 47% lies beyond the cut, after it 63%.",
      },
      caption: "The slide is exactly $\\sigma\\sqrt T$. A wider bell slides further, the bars on the right move apart, and the call costs 18.02. **More volatility means a larger gap between what is received and what is paid.**",
    },
    { from: 0, to: 1, params: { K: 130, sigma: 20 }, caption: "A strike of 130 moves the cut to the right. Both parts are small now, 12% before the slide and 17% after it. What is received and what is paid nearly cancel, and 1.64 is left." },
  ],
  time: { name: "Progress", text: (t, w) => (t <= 0.45 ? "all futures count the same" : `slid by ${num(ease(phase(t, 0.5, 0.95)) * w.slide, 2)}`) },
  world: ({ K, sigma }) => bells(K, sigma / 100),
  panels: ({ slide: s, cut, paid, below, above }) => {
    const moved = (t: number) => ease(phase(t, 0.5, 0.95)) * s;
    return [
      chart({
        id: "bell",
        label: "Futures under Q, and the part that pays",
        height: 330,
        span: 7,
        x: { min: -3.6, max: 4, ticks: [-3, -2, -1, 0, 1, 2, 3], label: "Z, the chance of the year" },
        y: { min: 0, max: 0.45, ticks: [], label: "All futures. Shaded: the call pays" },
        margin: { left: 12 },
        draw: (p, t, ink) => {
          const m = moved(t);
          const upTo = cut + (4 - cut) * phase(t, 0, 0.35);
          const xs = range(cut, Math.max(upTo, cut + 0.001), 160);
          p.area(xs, xs.map((z) => normPdf(z - m)), m > 0 ? ink.drift : ink.random, 0.45);
          p.curve(normPdf, { color: ink.random, width: m > 0 ? 1.5 : 2.5, alpha: m > 0 ? 0.6 : 1 });
          if (m > 0) p.curve((z) => normPdf(z - m), { color: ink.drift, width: 3 });
          p.rule("x", cut, { color: ink.ink2 });
        },
        over: (p, t, ink) => {
          p.note("strike", cut, 0.435, { dx: -6, align: "right", color: ink.ink2 });
          if (t > 0.35) p.note(`${num(100 * (t < 0.5 ? below : normCdf(moved(t) - cut)), 1)}%`, cut, 0.06, { dx: 10 });
        },
      }),
      {
        id: "price",
        label: "Received, paid, and the price",
        height: 330,
        span: 5,
        draw: (p, t) => {
          const { ctx, w, h, ink } = p;
          const get = CALL.S * above;
          const pay = paid * below;
          const top = Math.max(get, pay) * 1.15;
          const [up, down] = [40, h - 28];
          const y = (v: number) => down - (v / top) * (down - up);
          const wide = Math.min((w - 40) / 3, 84);
          const x = (i: number) => 10 + i * ((w - 20 - wide) / 2);
          const second = ease(phase(t, 0.5, 0.95));
          const first = ease(phase(t, 0.1, 0.4));
          const last = ease(phase(t, 0.92, 1));
          ctx.save();
          const bar = (i: number, from: number, to: number, color: string, name: string, value: string, alpha: number) => {
            ctx.globalAlpha = 1;
            ctx.textAlign = "center";
            ctx.font = `500 12.5px ${ink.font}`;
            ctx.fillStyle = ink.ink2;
            ctx.fillText(name, x(i) + wide / 2, h - 9);
            if (alpha <= 0) return;
            ctx.globalAlpha = 0.85 * alpha;
            ctx.fillStyle = color;
            ctx.fillRect(x(i), y(to), wide, Math.max(y(from) - y(to), 1));
            ctx.globalAlpha = alpha;
            ctx.font = `650 13px ${ink.font}`;
            ctx.fillStyle = ink.ink;
            ctx.fillText(value, x(i) + wide / 2, y(to) - 7);
          };
          bar(0, 0, get, ink.drift, "Received", num(get, 1), second);
          bar(1, get - pay * first, get, ink.random, "Paid", `−${num(pay, 1)}`, first);
          bar(2, 0, get - pay, ink.theory, "Price", num(get - pay, 2), last);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = ink.ink3;
          ctx.beginPath();
          ctx.moveTo(4, down + 0.5);
          ctx.lineTo(w - 4, down + 0.5);
          ctx.stroke();
          ctx.textAlign = "left";
          ctx.font = `500 12px ${ink.font}`;
          ctx.fillStyle = ink.ink2;
          ctx.fillText("In today's money", 2, 13);
          ctx.restore();
        },
      },
    ];
  },
  readouts: ({ slide: s, paid, below, above }, _, t) => [
    { label: "Beyond the cut, before the slide", value: `${num(100 * below, 1)}%`, ink: "random" },
    { label: `After a slide by ${num(s, 2)}`, value: t < 0.95 ? "not yet" : `${num(100 * above, 1)}%`, ink: "drift" },
    { label: "Price of the call", value: t < 1 ? "not yet" : num(CALL.S * above - paid * below, 2), ink: "theory" },
  ],
  legend: [
    { mark: "line", ink: "random", label: "All futures count the same" },
    { mark: "line", ink: "drift", label: "Counted by the share price" },
  ],
});

export const scenes = { "tailwind-rides": tailwind, "weigh-the-futures": weigh, "slide-the-bell": slide };
