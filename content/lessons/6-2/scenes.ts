import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { brownianPath } from "@/lib/engine/sims";
import { int, num, pct } from "@/lib/format";
import { normCdf, normPdf } from "@/lib/quant/normal";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";

const HOURS = 6;
const DRIFT = 2;
const PER_HOUR = 60;
const clock = (h: number) => `${12 + Math.floor(h + 1e-9)}:${String(Math.round((h - Math.floor(h + 1e-9)) * 60) % 60).padStart(2, "0")}`;

/** A boat without an engine: where to search, before and after somebody has seen it. */
const boat = scene<{ seen: number; seed: number }, { path: Float64Array; before: Float64Array[]; after: Float64Array[]; at: number }>({
  title: "A boat in the fog",
  description:
    "The position of a drifting boat along the coast is drawn against the time of day. Many faint paths fan out from the place where the engine failed at noon, and a teal band shows where to search. It widens like a square root. When somebody sees the boat, the band shrinks to that one point and starts to widen again from there. A second chart shows the length of the search area: it grows fast at first, then slowly, falls to zero at the sighting, and grows again in the same way.",
  initial: { seen: 0, seed: 1 },
  seconds: 11,
  controls: [{ slider: "seen", label: "Hour of the sighting (0: nobody sees it)", min: 0, max: 5, step: 0.5, text: (v) => (v ? clock(v) : "none") }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 4 / HOURS,
      guess: {
        question: "A boat loses its engine at noon. After one hour, its position along the coast has a standard deviation of 2 km. What is the standard deviation after four hours?",
        min: 0,
        max: 16,
        step: 0.5,
        start: 8,
        truth: 4,
        format: (v) => `${num(v, v % 1 ? 1 : 0)} km`,
        why: "Each hour adds the same *variance*, 4 km². After four hours that is 16, and its root is 4 km. Some hours take back what others gave.",
      },
      caption: "Every faint line is one way the boat may have drifted. The teal band holds 95% of them. It widens like $\\sqrt t$: fast at first, then slowly.",
    },
    {
      from: 1.6 / HOURS,
      to: 4 / HOURS,
      params: { seen: 2 },
      predict: {
        question: "At 14:00 a fisherman sees the boat 3 km to the east. Where should the rescuers look at 16:00?",
        options: ["In the same area as before, four hours have passed", "In a smaller area around the place of the sighting", "In a smaller area around the place where the engine failed"],
        answer: 1,
        reveal: "Only the two hours since the sighting are unknown. How the boat got there no longer matters.",
      },
      caption: "The band shrinks to a point and starts again. From a known place, the drift is a **new Brownian motion**, independent of everything before.",
    },
    { from: 0, to: 1, params: { seen: 5 }, caption: "A late sighting, at 17:00. Five hours of drift are wiped out, and at 18:00 the area is as long as it was after the first hour. What counts is the time since you last *knew*." },
  ],
  time: { name: "Time of day", text: (t) => clock(t * HOURS) },
  world: ({ seen, seed }) => {
    const n = HOURS * PER_HOUR;
    const drift = (s: number) => brownianPath(n, HOURS, s).map((b) => DRIFT * b);
    // The boat that is seen: a fair draw, among those that are 3 km east at 14:00.
    let path = drift(seed);
    for (let i = 1; Math.abs(path[2 * PER_HOUR] - 3) > 0.06 && i < 4000; i++) path = drift(mixSeed(seed, i));
    const at = path[Math.round(seen * PER_HOUR)];
    const many = Array.from({ length: 90 }, (_, i) => drift(mixSeed(seed + 5000, i)));
    return { path, at, before: many, after: seen ? many.map((m) => m.map((v) => at + v)) : [] };
  },
  panels: ({ path, before, after, at }, { seen }) => {
    const times = range(0, HOURS, HOURS * PER_HOUR);
    const x = { min: 0, max: HOURS, ticks: [0, 2, 4, 6], format: clock, label: "Time of day" };
    const known = seen * PER_HOUR;
    const half = (h: number) => 1.96 * DRIFT * Math.sqrt(Math.max(h, 0));
    const length = (h: number) => 2 * half(seen && h >= seen ? h - seen : h);
    return [
      chart({
        id: "coast",
        label: "Possible positions of the boat along the coast, and the search area",
        height: 350,
        span: 8,
        scrub: true,
        x,
        y: { min: -13, max: 13, ticks: [-10, -5, 0, 5, 10], format: (v) => `${num(Math.abs(v), 0)}`, label: "Position, km (up: east, down: west)" },
        draw: (p, t, ink) => {
          const h = t * HOURS;
          const now = Math.round(h * PER_HOUR);
          const first = seen ? Math.min(now, known) : now;
          const part = (from: number, to: number, start: number, middle: number) => {
            const k = range(from, Math.max(to, from + 1e-6), 60);
            p.band(k, k.map((v) => middle - half(v - start)), k.map((v) => middle + half(v - start)), ink.theory, 0.2);
          };
          part(0, first / PER_HOUR, 0, 0);
          for (const m of before.slice(0, 45)) p.line(times, m, { color: ink.random, width: 1, alpha: seen && now > known ? 0.14 : 0.4, count: first + 1 });
          if (seen && now > known) {
            part(seen, h, seen, at);
            for (const m of after.slice(0, 45)) p.line(times.subarray(known, now + 1), m.subarray(0, now - known + 1), { color: ink.random, width: 1, alpha: 0.4 });
            p.line(times, path, { color: ink.random, width: 2.75, count: known + 1 });
          }
          p.rule("x", h, { color: ink.ink3, width: 1.25, dash: [3, 4] });
        },
        over: (p, t, ink) => {
          const h = t * HOURS;
          if (seen && h >= seen) {
            p.dot(seen, at, ink.ink, 5.5);
            p.note("seen here", seen, at, { dx: -9, dy: -10, align: "right" });
          }
        },
      }),
      chart({
        id: "length",
        label: "Length of the search area over the day",
        height: 350,
        span: 4,
        x,
        y: { min: 0, max: 21, label: "Length of the search area, km" },
        draw: (p, t, ink) => {
          const h = t * HOURS;
          p.curve((v) => 2 * half(v), { color: ink.theory, width: 1.25, alpha: 0.5, dash: [6, 4] });
          const xs = Array.from(range(0, h, 300));
          p.line(xs, xs.map(length), { color: ink.theory, width: 2.75 });
        },
        over: (p, t, ink) => p.dot(t * HOURS, length(t * HOURS), ink.theory, 5),
      }),
    ];
  },
  readouts: ({ before, at }, { seen }, t) => {
    const h = t * HOURS;
    const since = seen && h >= seen ? h - seen : h;
    const centre = seen && h >= seen ? at : 0;
    const k = Math.round(since * PER_HOUR);
    const half = 1.96 * DRIFT * Math.sqrt(since);
    return [
      { label: "Hours since the boat was last seen", value: num(since, 1), ink: "drift" },
      { label: "Spread of 90 paths", value: `${num(Math.sqrt(mean(before.map((m) => m[k] ** 2))), 2)} km`, theory: `${num(DRIFT * Math.sqrt(since), 2)} km`, ink: "random" },
      { label: "Search from, to", value: `${num(centre - half, 1)} to ${num(centre + half, 1)} km`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Ways the boat may drift" },
    { mark: "band", ink: "theory", label: "Search area: holds 95%" },
    { mark: "dash", ink: "theory", label: "Without a sighting" },
  ],
});

const END = 4;
const FINE = 200;
const CROWD = 900;

/** Two moments of one path, and the history they share. */
const shared = scene<{ pair: string; seed: number }, { paths: Float64Array[] }>({
  title: "The part they share",
  description:
    "Brownian paths run from time 0 to time 4. A gate stands at a time s and another at time 4. One bold path is blue up to s and orange from s to 4. Beside it, each path gives one point: its value at s and its value at 4. When s is small the cloud is a narrow upright strip, and as s moves towards 4 it tilts and closes up to a line. A bar shows the variance of the value at 4 split into the shared part, s, and the new part, 4 minus s.",
  initial: { pair: "levels", seed: 21 },
  seconds: 9,
  controls: [
    {
      choice: "pair",
      label: "Compare the value at s with",
      options: [
        { value: "levels", label: "the value at time 4" },
        { value: "moves", label: "the move from s to 4" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0.02,
      to: 0.25,
      guess: {
        question: "Take the values of a Brownian path after 1 hour and after 4 hours. How strongly are they correlated, between 0 and 1?",
        min: 0,
        max: 1,
        step: 0.05,
        start: 0.25,
        truth: 0.5,
        format: (v) => num(v, 2),
        why: "They share the first hour, so the covariance is 1. The standard deviations are 1 and 2. That gives $1/(1\\times2) = 0.5$.",
      },
      caption: "Blue is the history that both values share. Orange is what happens afterwards. Each path is one dot on the right.",
    },
    { from: 0.25, to: 1, caption: "Move $s$ to the right. More of the history is shared, the cloud closes up, and the correlation rises as $\\sqrt{s/t}$. The covariance is the shared time itself: $\\min(s,t)$." },
    {
      from: 0,
      to: 0.75,
      params: { pair: "moves" },
      predict: {
        question: "Now compare the value at $s$ with the *move* that follows, from $s$ to 4. What will the cloud look like?",
        options: ["Tilted up: rising paths go on rising", "Tilted down: paths come back", "Not tilted at all"],
        answer: 2,
        reveal: "The move after $s$ is independent of everything up to $s$.",
      },
      caption: "Whatever the path did before, the next move has the same distribution. **Levels are linked. Moves are not.**",
    },
  ],
  time: { name: "The earlier time s", text: (t) => `s = ${num(Math.max(t, 0.005) * END, 2)}` },
  world: ({ seed }) => ({ paths: Array.from({ length: CROWD }, (_, i) => brownianPath(FINE, END, mixSeed(seed, i))) }),
  panels: ({ paths }, { pair }) => {
    const times = range(0, END, FINE);
    const kAt = (t: number) => Math.max(1, Math.round(t * FINE));
    const second = pair === "levels" ? (m: Float64Array) => m[FINE] : (m: Float64Array, k: number) => m[FINE] - m[k];
    return [
      chart({
        id: "gates",
        label: "Paths with a gate at s and one at time 4",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: END, ticks: [0, 1, 2, 3, 4], label: "Time" },
        y: { min: -6, max: 6, label: "Value of the path" },
        draw: (p, t, ink) => {
          const k = kAt(t);
          for (let i = 1; i < 60; i++) p.line(times, paths[i], { color: ink.ink3, width: 0.8, alpha: 0.28 });
          p.rule("x", times[k], { color: ink.ink, width: 1.5 });
          p.line(times.subarray(k), paths[0].subarray(k), { color: ink.random, width: 2.75 });
          p.line(times, paths[0], { color: ink.drift, width: 2.75, count: k + 1 });
        },
        over: (p, t, ink) => {
          const k = kAt(t);
          p.dot(times[k], paths[0][k], ink.drift, 5.5);
          p.dot(END, paths[0][FINE], ink.random, 5.5);
          p.note("s", times[k], 5.4, { dx: 6 });
        },
      }),
      chart({
        id: "cloud",
        label: pair === "levels" ? "Value at time 4 against value at s, one dot for each path" : "Move from s to 4 against value at s, one dot for each path",
        height: 340,
        span: 4,
        x: { min: -6, max: 6, ticks: [-4, 0, 4], label: "Value at s" },
        y: { min: -6.5, max: 6.5, ticks: [-4, 0, 4], label: pair === "levels" ? "Value at time 4" : "Move from s to 4" },
        draw: (p, t, ink) => {
          const k = kAt(t);
          const { ctx } = p.p;
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = 0.5;
          for (const m of paths) ctx.fillRect(p.x(m[k]) - 1.25, p.y(second(m, k)) - 1.25, 2.5, 2.5);
          ctx.globalAlpha = 1;
          const slope = pair === "levels" ? 1 : 0;
          const reach = Math.min(2.6 * Math.sqrt(times[k]), 6);
          p.line([-reach, reach], [-slope * reach, slope * reach], { color: ink.theory, width: 2.25 });
        },
        over: (p, t, ink) => p.dot(paths[0][kAt(t)], second(paths[0], kAt(t)), ink.ink, 5),
      }),
      chart({
        id: "split",
        label: "Variance of the value at time 4: the shared part and the new part",
        height: 340,
        span: 2,
        margin: { left: 24 },
        x: { min: 0, max: 1, ticks: [] },
        y: { min: 0, max: 4.4, ticks: [0, 1, 2, 3, 4], label: "Variance" },
        draw: (p, t, ink) => {
          const s = times[kAt(t)];
          p.bars([0.12], 0.76, [s], ink.drift, { alpha: 0.85, gap: 0 });
          p.bars([0.12], 0.76, [END], ink.random, { alpha: 0.75, gap: 0, base: s });
        },
      }),
    ];
  },
  readouts: ({ paths }, { pair }, t) => {
    const k = Math.max(1, Math.round(t * FINE));
    const s = (k * END) / FINE;
    const a = paths.map((m) => m[k]);
    const b = paths.map((m) => (pair === "levels" ? m[FINE] : m[FINE] - m[k]));
    const dot = (u: number[], v: number[]) => mean(u.map((x, i) => x * v[i]));
    const cov = dot(a, b);
    // At s = 4 the move that follows is 0 and has no correlation with anything.
    const r = k === FINE && pair === "moves" ? 0 : cov / Math.sqrt(dot(a, a) * dot(b, b));
    return [
      { label: "Shared time s", value: num(s, 2), ink: "drift" },
      { label: "Covariance", value: num(cov, 2), theory: num(pair === "levels" ? s : 0, 2), ink: "random" },
      { label: "Correlation", value: num(r, 2), theory: num(pair === "levels" ? Math.sqrt(s / END) : 0, 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Shared history" },
    { mark: "line", ink: "random", label: "What comes later" },
    { mark: "line", ink: "theory", label: "Best guess, given the value at s" },
  ],
});

const MANY = 1500;
const CUTS = 250;
const SHOWN = 70;

interface Twins {
  z: Float64Array;
  brown: Float64Array[];
  /** the first point in time at which each Brownian path has been above the level */
  first: Uint16Array;
}

/** Two processes with the same bell at each moment, and different paths. */
const twins = scene<{ level: number; seed: number }, Twins>({
  title: "Same bell, different paths",
  description:
    "Two charts show many paths from time 0 to time 1. On the left each path is a smooth curve, one random number times the square root of time. On the right the paths are Brownian. At every single moment the two histograms at the edge are the same bell. Paths that have been above a level are orange. At the end the share of paths above the level is the same on both sides, but on the right about twice as many have been above it at some time.",
  initial: { level: 1, seed: 7 },
  seconds: 10,
  controls: [{ slider: "level", label: "Level", min: 0.5, max: 2.5, step: 0.1, text: (v) => num(v, 1) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "At time 1, 16 of 100 Brownian paths stand above the level 1. How many of 100 have been above it at *some* time up to then?",
        min: 0,
        max: 100,
        start: 20,
        truth: 32,
        format: int,
        why: "Exactly twice as many. For each path that ends above 1, there is another that was there and came back.",
      },
      caption: "Orange paths have been above the level at some time. On the left it is 16 of 100, on the right 32.",
    },
    { from: 0, to: 1, caption: "Now compare the two histograms at the edge. At **every** moment they show the same bell with variance $t$. Whoever looks at one day at a time cannot tell the two apart." },
    { from: 0, to: 1, params: { level: 2 }, caption: "A higher level, 2. At the end 2.3% stand above it on both sides. On the right 4.6% have been there. A definition of Brownian motion must therefore speak about *moves*, and not only about values." },
  ],
  time: { name: "Time", text: (t) => `time ${num(t)}` },
  world: ({ level, seed }) => {
    const rng = createRng(seed);
    const h = 1 / CUTS;
    const z = Float64Array.from({ length: MANY }, () => rng.normal());
    const first = new Uint16Array(MANY).fill(CUTS + 1);
    const brown = Array.from({ length: MANY }, (_, i) => {
      const b = brownianPath(CUTS, 1, mixSeed(seed, i));
      for (let k = 1; k <= CUTS && first[i] > CUTS; k++) {
        // Between two points the path is a bridge, and the chance that it was above the level is known.
        const [a, c] = [level - b[k - 1], level - b[k]];
        if (c <= 0 || rng.uniform() < Math.exp((-2 * a * c) / h)) first[i] = k;
      }
      return b;
    });
    return { z, brown, first };
  },
  panels: ({ z, brown, first }, { level }) => {
    const times = range(0, 1, CUTS);
    const root = times.map(Math.sqrt);
    const kAt = (t: number) => Math.round(t * CUTS);
    const side = (id: string, label: string, title: string, value: (i: number, k: number) => number, crossed: (i: number, k: number) => boolean, ys: (i: number) => Float64Array) =>
      chart({
        id,
        label,
        height: 340,
        span: 6,
        margin: { left: 30 },
        x: { min: 0, max: 1.4, ticks: [0, 0.5, 1], label: "Time" },
        y: { min: -3.2, max: 3.2, ticks: [-3, -2, -1, 0, 1, 2, 3], label: title },
        draw: (p, t, ink) => {
          const k = kAt(t);
          for (let i = SHOWN - 1; i >= 0; i--) p.line(times, ys(i), { color: crossed(i, k) ? ink.random : ink.ink3, width: crossed(i, k) ? 1.4 : 0.8, alpha: crossed(i, k) ? 0.85 : 0.4, count: k + 1 });
          p.rule("y", level, { color: ink.ink, width: 1.5 });
          if (k < 8) return;
          const now = Float64Array.from({ length: MANY }, (_, i) => value(i, k));
          const { left, width, density } = histogram(now, -3.2, 3.2, 32);
          const scale = 0.3 * Math.sqrt(t) * 2.2;
          const foot = p.x(1.04);
          p.p.ctx.fillStyle = ink.random;
          p.p.ctx.globalAlpha = 0.6;
          density.forEach((d, b) => p.p.ctx.fillRect(foot, p.y(left[b] + width) + 0.5, p.x(1.04 + d * scale) - foot, p.y(left[b]) - p.y(left[b] + width) - 1));
          p.p.ctx.globalAlpha = 1;
          const y = range(-3.2, 3.2, 100);
          p.line(y.map((v) => 1.04 + (scale * normPdf(v / Math.sqrt(t))) / Math.sqrt(t)), y, { color: ink.theory, width: 2 });
        },
      });
    const curves = Array.from({ length: SHOWN }, (_, i) => root.map((r) => r * z[i]));
    return [
      side("smooth", "Smooth curves: one random number times the square root of time", "One random number × √t", (i, k) => root[k] * z[i], (i, k) => root[k] * z[i] >= level, (i) => curves[i]),
      side("brownian", "Brownian paths", "Brownian motion", (i, k) => brown[i][k], (i, k) => first[i] <= k, (i) => brown[i]),
    ];
  },
  readouts: ({ z, brown, first }, { level }, t) => {
    const k = Math.round(t * CUTS);
    const now = brown.filter((b) => b[k] >= level).length / MANY;
    const ever = first.filter((f) => f <= k).length / MANY;
    const smooth = z.filter((v) => v * Math.sqrt(k / CUTS) >= level).length / MANY;
    const tail = k ? 1 - normCdf(level / Math.sqrt(k / CUTS)) : 0;
    return [
      { label: "Left: above the level so far", value: pct(smooth, 1), theory: pct(tail, 1), ink: "random" },
      { label: "Right: above it now", value: pct(now, 1), theory: pct(tail, 1), ink: "random" },
      { label: "Right: above it at some time", value: pct(ever, 1), theory: pct(2 * tail, 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Has been above the level" },
    { mark: "line", ink: "ink", label: "Has not (grey)" },
    { mark: "line", ink: "theory", label: "Normal curve with variance t" },
  ],
});

export const scenes = { "boat-in-the-fog": boat, "the-part-they-share": shared, "same-bell-other-paths": twins };
