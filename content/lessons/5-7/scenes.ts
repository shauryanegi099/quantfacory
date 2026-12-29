import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { boilsWithin, covered, COVER, events, gains, HEAT, outWithin, type Rule } from "./maths";

const MINUTES = 16;
const GRID = 320;

/** Two moments: one that announces itself, and one that does not. */
const kettle = scene<{ gust: number; seed: number }, { time: Float64Array; heat: Float64Array; soon: Float64Array; boil: number; out: number }>({
  title: "The kettle and the candle",
  description:
    "Water heats unevenly on a camping stove, and next to it a candle stands in the wind. On the left the temperature climbs to 100 degrees. In the middle the candle burns until a gust puts it out. On the right, two lines show the chance that each moment comes within the next minute, given all that is known by then. The line of the water climbs towards 100 percent before it boils. The line of the candle stays level until the very instant at which the candle goes out.",
  initial: { gust: 0.1, seed: 5 },
  seconds: 10,
  controls: [{ slider: "gust", label: "Gusts per minute, on average", min: 0.05, max: 0.4, step: 0.05, text: (v) => num(v, 2) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A gust that puts out the candle comes once in ten minutes on average, at every moment with the same chance. One second before it goes out, you ask somebody who has watched everything: how likely is it, in percent, that it goes out within the next minute?",
        min: 0,
        max: 100,
        step: 0.5,
        start: 60,
        truth: 9.5,
        format: (v) => `${num(v, 1)}%`,
        why: "It is the same number as at any other time, $1 - e^{-0.1} = 9.5\\%$. **Nothing announces the gust.** The orange line is level up to the end.",
      },
      caption: "Compare the two lines on the right.",
    },
    { from: 0, to: 1, caption: "Follow the blue line, the water. Far from 100 degrees the chance is 0. Close to it, the line climbs towards 100%. **You see this moment coming**, and you can have your cup ready just before." },
    { from: 0, to: 1, params: { gust: 0.3 }, caption: "Three times as many gusts lift the orange line to 26%. It still does not climb. A higher risk is not a warning." },
  ],
  time: { name: "Minute", text: (t) => `minute ${num(t * MINUTES, 1)}` },
  world: ({ gust, seed }) => {
    const rng = createRng(seed);
    const time = range(0, MINUTES, GRID);
    const dt = MINUTES / GRID;
    const heat = new Float64Array(GRID + 1).fill(HEAT.goal);
    heat[0] = HEAT.start;
    let boil = GRID;
    for (let i = 1; i <= GRID; i++) {
      heat[i] = heat[i - 1] + HEAT.speed * dt + HEAT.noise * Math.sqrt(dt) * rng.normal();
      if (heat[i] >= HEAT.goal) {
        heat[i] = HEAT.goal;
        boil = i;
        break;
      }
    }
    const out = -Math.log(1 - rng.uniform()) / gust;
    return { time, heat, soon: heat.map((x) => boilsWithin(HEAT.goal - x)), boil, out };
  },
  panels: ({ time, heat, soon, boil, out }, { gust }) => [
    chart({
      id: "water",
      label: "Temperature of the water",
      height: 320,
      span: 4,
      x: { min: 0, max: MINUTES, label: "Minutes", ticks: [0, 5, 10, 15], format: (v) => int(v) },
      y: { min: 0, max: 112, ticks: [0, 50, 100], label: "Water, degrees", format: (v) => int(v) },
      draw: (p, t, ink) => {
        p.rule("y", HEAT.goal, { color: ink.theory });
        p.line(time, heat, { color: ink.drift, width: 2.5, count: Math.min(Math.round(t * GRID), boil) + 1 });
      },
      over: (p, t, ink) => {
        const i = Math.min(Math.round(t * GRID), boil);
        p.dot(time[i], heat[i], ink.drift);
        if (i === boil && boil < GRID) p.note("boils", time[i], HEAT.goal, { dx: 8, dy: 19, color: ink.drift });
      },
    }),
    {
      id: "candle",
      label: "A candle that burns until a gust puts it out",
      height: 320,
      span: 3,
      draw: (p, t) => {
        const { ctx, w, h, ink } = p;
        const now = t * MINUTES;
        const lit = now < out;
        const u = Math.min(w, h);
        const [cx, foot] = [w / 2, h - 34];
        const [wide, tall] = [0.15 * u, (0.44 - 0.1 * t) * h];
        const top = foot - tall;
        ctx.save();
        ctx.font = `500 12px ${ink.font}`;
        ctx.textAlign = "left";
        ctx.fillStyle = ink.ink2;
        ctx.fillText("Candle", 2, 13);
        ctx.fillStyle = ink.ink3;
        ctx.globalAlpha = 0.45;
        ctx.fillRect(cx - wide / 2, top, wide, tall);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = ink.ink2;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, top);
        ctx.lineTo(cx, top - 0.035 * u);
        ctx.stroke();
        if (lit) {
          // The flame leans in a light breeze. It says nothing about the gust.
          const lean = 0.03 * u * Math.sin(now * 5.1) + 0.02 * u * Math.sin(now * 12.7);
          const high = 0.2 * u;
          const base = top - 0.02 * u;
          for (const [size, alpha] of [
            [1, 0.45],
            [0.6, 0.95],
          ]) {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = ink.random;
            ctx.beginPath();
            ctx.moveTo(cx, base);
            ctx.bezierCurveTo(cx - 0.09 * u * size, base - 0.05 * u * size, cx - 0.04 * u * size + lean, base - high * size * 0.7, cx + lean, base - high * size);
            ctx.bezierCurveTo(cx + 0.04 * u * size + lean, base - high * size * 0.7, cx + 0.09 * u * size, base - 0.05 * u * size, cx, base);
            ctx.fill();
          }
        } else {
          const rise = Math.min(1, (now - out) / 1.5);
          ctx.globalAlpha = 0.6 * (1 - 0.7 * rise);
          ctx.strokeStyle = ink.ink3;
          ctx.lineWidth = 3;
          ctx.lineCap = "round";
          ctx.beginPath();
          for (let k = 0; k <= 20; k++) {
            const y = top - 0.05 * u - (k / 20) * 0.26 * u;
            ctx.lineTo(cx + 0.03 * u * Math.sin(k * 0.55 + 3 * rise) * (k / 12), y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.textAlign = "center";
        ctx.font = `600 12.5px ${ink.font}`;
        ctx.fillStyle = lit ? ink.ink2 : ink.random;
        ctx.fillText(lit ? "burning" : `out at ${num(out, 1)}`, cx, h - 12);
        ctx.restore();
      },
    },
    chart({
      id: "soon",
      label: "Chance that each moment comes within the next minute",
      height: 320,
      span: 5,
      x: { min: 0, max: MINUTES, label: "Minutes", ticks: [0, 5, 10, 15], format: (v) => int(v) },
      y: { min: 0, max: 1.04, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Chance within the next minute", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const now = t * MINUTES;
        p.line(time, soon, { color: ink.drift, width: 2.5, count: Math.min(Math.round(t * GRID), boil) + 1 });
        const last = Math.min(now, out);
        p.line([0, last], [outWithin(gust), outWithin(gust)], { color: ink.random, width: 2.5 });
      },
      over: (p, t, ink) => {
        const now = t * MINUTES;
        const i = Math.min(Math.round(t * GRID), boil);
        p.dot(time[i], soon[i], ink.drift);
        p.dot(Math.min(now, out), outWithin(gust), ink.random);
        if (now >= out) p.note("out", Math.min(out, MINUTES), outWithin(gust), { dx: 8, dy: -8, color: ink.random });
        if (i === boil && boil < GRID) p.note("boils", time[i], soon[i], { dx: 8, dy: 12, color: ink.drift });
      },
    }),
  ],
  readouts: ({ time, heat, soon, boil, out }, { gust }, t) => {
    const now = t * MINUTES;
    const i = Math.min(Math.round(t * GRID), boil);
    const boiled = i === boil && boil < GRID;
    return [
      { label: "Water", value: boiled ? `boiled at ${num(time[boil], 1)}` : `${num(heat[i], 0)} degrees`, ink: "drift" },
      { label: "Boils within a minute", value: boiled ? "has happened" : pct(soon[i], 0), ink: "drift" },
      { label: "Candle out within a minute", value: now >= out ? "has happened" : pct(outWithin(gust)), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "The water boils" },
    { mark: "line", ink: "random", label: "The candle goes out" },
  ],
});

const HOUR = 60;
const TICKS = 240;
const PEOPLE = 300;
const RATE = 0.1;

/** Cover decided before the gust is fair. Cover decided at the gust is not. */
const cover = scene<{ rule: string; seed: number }, { x: Float64Array; paths: Float64Array[]; average: Float64Array; gusts: number[]; spans: [number, number][] }>({
  title: "Covered in time, or at the same instant",
  description:
    "Gusts come once in ten minutes on average. Cover costs 0.1 a minute and pays 1 for each gust. On the left are the gains of 300 people over an hour, with their average as a thick line. If everybody is covered all the time, or for five minutes after each gust, the average stays near 0. If the cover is held only at the exact instants of the gusts, the average climbs to 6. On the right is one of these hours, with the gusts as spikes and the covered stretches shaded.",
  initial: { rule: "always", seed: 12 },
  seconds: 9,
  controls: [
    {
      choice: "rule",
      label: "Cover is held",
      options: [
        { value: "always", label: "all the time" },
        { value: "after", label: `for ${COVER} minutes after each gust` },
        { value: "instant", label: "only at the instants of the gusts" },
      ],
    },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 1, caption: "Each gust pays 1, and cover costs 0.1 a minute. One gust in ten minutes: a fair price. On the left are 300 people who are always covered, and their average as a thick line. On the right is one of them." },
    { from: 0, to: 1, params: { rule: "after" }, caption: "Now they are covered only for five minutes after each gust. They look at the past and decide in time. **The average stays at 0.** No such rule can move it." },
    {
      from: 0,
      to: 1,
      params: { rule: "instant" },
      predict: {
        question: "Now the cover is held at the exact instants of the gusts, and at no other time. At each moment one knows whether a gust is there. What is the average gain after an hour?",
        options: ["0, because the game is fair", "0, because nobody is covered for any length of time", "6, because every gust pays and nothing is ever charged"],
        answer: 2,
        reveal: "The rule uses only what is known *at* each moment, and it beats a fair game. So \"known now\" is not enough. **The decision must be made just before.**",
      },
      caption: "Look at the shaded stretches on the right. They have no width.",
    },
  ],
  time: { name: "Minute", text: (t) => `minute ${int(t * HOUR)}` },
  world: ({ rule, seed }) => {
    const rng = createRng(seed);
    const x = range(0, HOUR, TICKS);
    const all = Array.from({ length: PEOPLE }, () => events(rng, RATE, HOUR));
    const paths = all.map((g) => gains(rule as Rule, g, x, RATE));
    const average = x.map((_, i) => paths.reduce((a, path) => a + path[i], 0) / PEOPLE);
    // Show an hour with about the usual number of gusts, two of them close together.
    const one = Math.max(
      0,
      all.findIndex((g) => g.length === 6 && g.some((v, i) => i > 0 && v - g[i - 1] < 4) && g[0] > 4 && g[5] < 56),
    );
    return { x, paths, average, gusts: all[one], spans: covered(rule as Rule, all[one], HOUR) };
  },
  panels: ({ x, paths, average, gusts, spans }, { rule }) => {
    const y = { min: rule === "instant" ? -1 : -7, max: rule === "instant" ? 14 : 8 };
    return [
      chart({
        id: "people",
        label: "Gains of 300 people",
        height: 320,
        span: 6,
        x: { min: 0, max: HOUR, label: "Minutes", format: (v) => int(v) },
        y: { ...y, label: "Gain", format: (v) => int(v) },
        reveal: true,
        scrub: true,
        still: (p, ink) => {
          for (const path of paths.slice(0, 60)) p.line(x, path, { color: ink.random, width: 1, alpha: 0.35 });
          p.rule("y", 0, { color: ink.theory, width: 2 });
          p.line(x, average, { color: ink.random, width: 4 });
        },
        over: (p, t, ink) => p.dot(t * HOUR, average[Math.round(t * TICKS)], ink.random, 5),
      }),
      chart({
        id: "one",
        label: "One hour: gusts, cover and gain",
        height: 320,
        span: 6,
        x: { min: 0, max: HOUR, label: "Minutes, one person", format: (v) => int(v) },
        y: { ...y, label: "Gusts, cover, and the gain", format: (v) => int(v) },
        draw: (p, t, ink) => {
          const now = t * HOUR;
          for (const [a, b] of spans) {
            if (a > now) continue;
            if (a === b) p.line([a, a], [y.min, y.max], { color: ink.drift, width: 1.5, alpha: 0.6 });
            else p.band([a, Math.min(b, now)], [y.min, y.min], [y.max, y.max], ink.drift, 0.16);
          }
          for (const g of gusts) if (g <= now) p.line([g, g], [y.min, y.min + 1.6], { color: ink.random, width: 3 });
          p.rule("y", 0, { color: ink.theory });
          const own = gains(rule as Rule, gusts, x, RATE);
          p.line(x, own, { color: ink.random, width: 2.5, count: Math.round(t * TICKS) + 1 });
        },
      }),
    ];
  },
  readouts: ({ average, gusts }, { rule }, t) => {
    const i = Math.round(t * TICKS);
    return [
      { label: "Average gain of 300", value: num(average[i], 2), theory: num(rule === "instant" ? RATE * t * HOUR : 0, 2), ink: "random" },
      { label: "Gusts in the hour shown", value: int(gusts.filter((g) => g <= t * HOUR).length), ink: "random" },
      { label: "Decided", value: rule === "instant" ? "at the gust" : "before the gust", ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Gains, their average, and gusts" },
    { mark: "band", ink: "drift", label: "Covered" },
    { mark: "dash", ink: "theory", label: "A fair game" },
  ],
});

const FINE = 900;
const CLOSEST = 1e-6;
const zoomOf = (t: number) => 0.001 ** t;
const digits = (w: number) => (w < 0.0095 ? 4 : w < 0.095 ? 3 : 2);
const zoomText = (w: number) => num(w, digits(w));
/** Distances from time 1 that get a mark. They move outwards as the picture zooms in. */
const MARKS = [1, 0.1, 0.01, 0.001];

/** Zoom in on one moment: does knowledge jump just after it? */
const instant = scene<{ kind: string; seed: number }, { gap: Float64Array; before: Float64Array; after: Float64Array; guess: (side: number, i: number) => number; turn: number; now: number }>({
  title: "One instant later",
  description:
    "The picture zooms in on one moment, from two units of time down to two thousandths. On the left is the path around that moment, on the right the best guess about how things stand at time 2. For a car at a fork the best guess is one half up to and including the moment, and 100 or 0 percent at every later time, at every magnification. For a path that moves at random all the time, the picture of the path stays rough, but the best guess becomes a level line.",
  initial: { kind: "car", seed: 3 },
  seconds: 9,
  controls: [
    {
      choice: "kind",
      label: "What moves",
      options: [
        { value: "car", label: "a car that reaches a fork at time 1" },
        { value: "random", label: "a path that is random at every moment" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "At time 1 a car reaches a fork. Left and right are equally likely, and only the road tells you. Zoom in on time 1. Does the jump in your best guess disappear?",
        options: ["Yes, if you zoom in far enough", "No, it stays, directly after time 1"],
        answer: 1,
        reveal: "At time 1 you know nothing about the turn. At every later time, however close, you know it for certain. The news sits between *now* and *an instant later*.",
      },
      caption: "The left picture is the road, the right one is your best guess.",
    },
    { from: 0, to: 1, params: { kind: "random", seed: 5 }, caption: "Now a Brownian path, which is random at every moment (lesson 6.2). The question is whether it is above 0 at time 2. As you zoom in, your best guess becomes level. **An instant later, you know nothing new.**" },
    { from: 0, to: 1, params: { kind: "random", seed: 5 }, caption: "Look at the left picture once more. The path is as rough at the end as at the beginning. It is not the path that calms down. It is your knowledge." },
  ],
  time: { name: "Zoom", text: (t) => `from ${num(1 - zoomOf(t), digits(zoomOf(t)))} to ${num(1 + zoomOf(t), digits(zoomOf(t)))}` },
  world: ({ kind, seed }) => {
    const rng = createRng(seed);
    // Distances from the moment 1, evenly spaced on a log scale.
    const gap = range(0, 1, FINE).map((f) => CLOSEST ** (1 - f));
    const walk = () => {
      let x = 0;
      let last = 0;
      return gap.map((g) => {
        x += Math.sqrt(g - last) * rng.normal();
        last = g;
        return x;
      });
    };
    const turn = rng.uniform() < 0.5 ? 1 : -1;
    if (kind === "car") return { gap, before: gap.map(() => 0), after: gap.map((g) => turn * g), guess: (side) => (side > 0 ? (turn > 0 ? 1 : 0) : 0.5), turn, now: 0.5 };
    const back = walk();
    const forth = walk();
    const here = -back[FINE]; // the path starts from 0 at time 0
    const at = (x: number, left: number) => normCdf((here + x) / Math.sqrt(Math.max(left, 1e-12)));
    return { gap, before: back, after: forth, guess: (side, i) => (side > 0 ? at(forth[i], 1 - gap[i]) : at(back[i], 1 + gap[i])), turn, now: at(0, 1) };
  },
  panels: ({ gap, before, after, guess, turn, now }, { kind }) => {
    const car = kind === "car";
    const x = { min: -1, max: 1, ticks: [-1, 0, 1], format: (v: number) => (v === 0 ? "time 1" : v < 0 ? "before" : "after") };
    const last = (w: number) => {
      let k = 0;
      while (k < FINE && gap[k + 1] <= w * 1.0000001) k++;
      return k;
    };
    /** Values inside the window, from the left edge to the right edge. */
    const draw = (w: number, left: (i: number) => number, middle: number, right: (i: number) => number) => {
      const k = last(w);
      const xs: number[] = [];
      const ys: number[] = [];
      for (let i = k; i >= 0 && gap[i] > w * 1e-4; i--) {
        xs.push(-gap[i] / w);
        ys.push(left(i));
      }
      xs.push(0);
      ys.push(middle);
      const cut = xs.length;
      for (let i = 0; i <= k; i++) {
        if (gap[i] <= w * 1e-4) continue;
        xs.push(gap[i] / w);
        ys.push(right(i));
      }
      return { xs, ys, cut };
    };
    return [
      chart({
        id: "path",
        label: "The path around time 1, magnified",
        height: 320,
        span: 6,
        x: { ...x, label: "Time, magnified" },
        y: { min: -1.15, max: 1.15, ticks: [0], label: car ? "Side of the road, magnified" : "Path, magnified around time 1", format: () => "" },
        draw: (p, t, ink) => {
          const w = zoomOf(t);
          const size = car ? w : 3 * Math.sqrt(w);
          const { xs, ys } = draw(w, (i) => before[i] / size, 0, (i) => after[i] / size);
          p.rule("x", 0, { color: ink.ink3, width: 1 });
          if (car) p.line([0, 1], [0, -turn], { color: ink.ink3, width: 2, dash: [5, 5] });
          p.line(xs, ys, { color: ink.random, width: 2 });
        },
        over: (p, t, ink) => {
          p.dot(0, 0, ink.drift, 5);
          const w = zoomOf(t);
          for (const m of MARKS) {
            if (m / w > 1.0001 || m / w < 0.12) continue;
            for (const side of [-1, 1]) p.line([(side * m) / w, (side * m) / w], [-1.15, -1.02], { color: ink.ink2, width: 2 });
            p.note(`1 − ${m}`, -m / w, -0.93, { align: m / w > 0.8 ? "left" : "center", color: ink.ink2, weight: 500 });
          }
        },
      }),
      chart({
        id: "guess",
        label: "Best guess about time 2, around time 1",
        height: 320,
        span: 6,
        x: { ...x, label: "Time, magnified" },
        y: { min: -0.03, max: 1.03, ticks: [0, 0.25, 0.5, 0.75, 1], label: car ? "Best guess: on the left at time 2" : "Best guess: above 0 at time 2", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const { xs, ys, cut } = draw(zoomOf(t), (i) => guess(-1, i), now, (i) => guess(1, i));
          p.rule("x", 0, { color: ink.ink3, width: 1 });
          if (car) {
            // The value at time 1 belongs to the left part. The jump comes directly after it.
            p.line(xs.slice(0, cut), ys.slice(0, cut), { color: ink.drift, width: 3 });
            p.line(xs.slice(cut), ys.slice(cut), { color: ink.drift, width: 3 });
          } else p.line(xs, ys, { color: ink.drift, width: 2.5 });
        },
        over: (p, _, ink) => p.dot(0, now, ink.drift, 5),
      }),
    ];
  },
  readouts: ({ gap, guess, now }, _, t) => {
    const w = zoomOf(t);
    let k = 0;
    while (k < FINE && gap[k + 1] <= w * 1.0000001) k++;
    return [
      { label: "The picture shows time 1, give or take", value: zoomText(w) },
      { label: "Best guess at time 1", value: pct(now, 0), ink: "drift" },
      { label: "Best guess at the right edge", value: pct(guess(1, k), 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "What moves" },
    { mark: "line", ink: "drift", label: "Best guess, given all that is known" },
  ],
});

export const scenes = { "kettle-and-candle": kettle, "covered-in-time": cover, "one-instant-later": instant };
