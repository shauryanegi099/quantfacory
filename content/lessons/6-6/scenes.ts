import { chart, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { averageExit, averageWatched, seen, seenByRule, touch, touchWithDrift } from "./maths";

const FRAMES = 240;
const SHOWN = 26;

const stations = scene<{ bikes: number; free: number; roof: string; seed: number }, { lines: Float64Array[]; end: number[]; horizon: number; watched: Float64Array; full: number; done: Float64Array }>({
  title: "Full or empty, sooner or later",
  description:
    "On the left the number of bikes at many stations goes up and down by one with each customer. A line ends as soon as its station is empty or full. On the right a curve shows how many customers a station has served so far on average until it was empty or full. With two limits the curve flattens out at the product of the two distances. If a station can never be full, every line still ends in the long run, but the average climbs without end.",
  initial: { bikes: 20, free: 20, roof: "both", seed: 6 },
  seconds: 9,
  controls: [
    { slider: "bikes", label: "Bikes at the start", min: 5, max: 40, step: 5 },
    { slider: "free", label: "Free places at the start", min: 5, max: 40, step: 5, when: (p) => p.roof === "both" },
    {
      choice: "roof",
      label: "The van must come when the station is",
      options: [
        { value: "both", label: "empty or full" },
        { value: "empty", label: "empty" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      params: { bikes: 40, free: 40 },
      guess: {
        question: "Each customer takes a bike or brings one, with equal chances. A station with 20 bikes and 20 free places is empty or full after 400 customers on average. The city doubles everything: 40 bikes and 40 free places. After how many customers is this one empty or full, on average?",
        min: 0,
        max: 3000,
        step: 50,
        start: 800,
        truth: averageExit(40, 40),
        format: (v) => int(v),
        why: "Twice as far takes **four times** as long, because a path without direction covers its distance only with the root of the time. For a distance $a$ to both sides the average is $a^2$.",
      },
      caption: "Every line ends at one of the two limits. The curve on the right flattens out at $40^2 = 1{,}600$.",
    },
    { from: 0, to: 1, params: { bikes: 10, free: 30 }, caption: "Now 10 bikes and 30 free places. The station is empty first in 30 of 40 cases, and the average is $10 \\times 30 = 300$ customers. Near one limit it is over sooner." },
    {
      from: 0,
      to: 1,
      params: { roof: "empty" },
      predict: {
        question: "Next, a lawn without limit takes all bikes that find no place. Only an empty station needs the van. It starts with 20 bikes. After how many customers does the van come, on average?",
        options: ["About 800, twice the 400 from before", "A few thousand", "There is no such number: the longer you count, the larger it gets"],
        answer: 2,
        reveal: "Every station runs empty one day. But the few that drift far away take so long that they outweigh all others.",
      },
      caption: "Half of the stations are empty after about 880 customers. The average of what has been counted keeps climbing, like the root of the time. **Certain, and infinite on average.**",
    },
  ],
  time: { name: "Customers", text: (t, { horizon }) => `${int(t * horizon)} customers` },
  world: ({ bikes, free, roof, seed }) => {
    const both = roof === "both";
    const horizon = both ? 4 * averageExit(bikes, free) : 30 * bikes * bikes;
    const runs = both ? 700 : Math.round(Math.min(300, 120_000 / (bikes * bikes)) + 60);
    const top = both ? bikes + free : 1e9;
    const rng = createRng(seed);
    const lines = Array.from({ length: SHOWN }, () => new Float64Array(FRAMES + 1).fill(NaN));
    const end: number[] = [];
    const ends = new Float64Array(runs);
    let full = 0;
    for (let j = 0; j < runs; j++) {
      let x = bikes;
      let k = 0;
      let word = 0;
      let left = 0;
      let next = 0;
      if (j < SHOWN) lines[j][next++] = x;
      while (x > 0 && x < top && k < horizon) {
        if (!left) {
          word = rng.bits();
          left = 32;
        }
        x += word & 1 ? 1 : -1;
        word >>>= 1;
        left--;
        k++;
        if (j < SHOWN) while (next <= FRAMES && (next * horizon) / FRAMES <= k) lines[j][next++] = x;
      }
      if (x === top) full++;
      ends[j] = x > 0 && x < top ? Infinity : k;
      if (j < SHOWN) end.push(ends[j]);
    }
    const watched = new Float64Array(FRAMES + 1);
    const done = new Float64Array(FRAMES + 1);
    for (let i = 0; i <= FRAMES; i++) {
      const now = (i * horizon) / FRAMES;
      for (const e of ends) {
        watched[i] += Math.min(e, now) / runs;
        if (e <= now) done[i] += 1 / runs;
      }
    }
    return { lines, end, horizon, watched, full: full / runs, done };
  },
  panels: ({ lines, end, horizon, watched }, { bikes, free, roof }) => {
    const both = roof === "both";
    const times = range(0, horizon, FRAMES);
    const top = both ? bikes + free : 8 * bikes;
    const mean = averageExit(bikes, free);
    const exact = times.map((s) => (s > 0 ? averageWatched(bikes, s) : 0));
    return [
      chart({
        id: "stations",
        label: "Bikes at 26 stations",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: horizon, label: "Customers" },
        y: { min: 0, max: top, label: "Bikes at 26 stations" },
        draw: (p, t, ink) => {
          const now = t * FRAMES;
          for (let j = 0; j < SHOWN; j++) {
            const stop = Math.min(now, (end[j] / horizon) * FRAMES);
            const n = Math.floor(stop + 1e-9);
            const xs = [...times.slice(0, n + 1)];
            const ys = [...lines[j].slice(0, n + 1)].map((v) => (Number.isNaN(v) ? 0 : v));
            const over = end[j] <= t * horizon;
            if (over) {
              xs.push(end[j]);
              ys.push(both && ys[ys.length - 1] > top / 2 ? top : 0);
            }
            p.line(xs, ys, { color: ink.random, width: 1.3, alpha: over ? 0.4 : 0.8 });
          }
        },
        over: (p, t, ink) => {
          for (let j = 0; j < SHOWN; j++) {
            if (end[j] > t * horizon) continue;
            const n = Math.floor((end[j] / horizon) * FRAMES + 1e-9);
            p.dot(end[j], both && lines[j][n] > top / 2 ? top : 0, ink.random, 3.5);
          }
        },
      }),
      chart({
        id: "average",
        label: "Customers served so far, until empty or full, on average",
        height: 330,
        span: 6,
        x: { min: 0, max: horizon, label: "Customers" },
        y: { min: 0, max: both ? 1.35 * mean : 1.2 * averageWatched(bikes, horizon), label: "Average, counted so far" },
        draw: (p, t, ink) => {
          const count = Math.floor(t * FRAMES) + 1;
          if (both && t > 0) p.rule("y", mean, { color: ink.theory });
          if (!both) p.line(times, exact, { color: ink.theory, width: 2, dash: [6, 4], count });
          p.line(times, watched, { color: ink.drift, width: 3.4, count });
        },
      }),
    ];
  },
  readouts: ({ watched, done, full, horizon }, { bikes, free, roof }, t) => {
    const i = Math.floor(t * FRAMES + 1e-9);
    const both = roof === "both";
    return [
      { label: "Average so far", value: int(watched[i]), theory: both ? (t > 0.99 ? int(averageExit(bikes, free)) : undefined) : int(t > 0 ? averageWatched(bikes, t * horizon) : 0), ink: "drift" },
      { label: "Stations that needed the van", value: pct(done[i], 0), ink: "random" },
      both ? { label: "Full before empty", value: t > 0.99 ? pct(full, 0) : "not yet", theory: t > 0.99 ? pct(bikes / (bikes + free), 0) : undefined, ink: "random" } : { label: "Still going", value: pct(1 - done[i], 0), theory: pct(t > 0 ? 1 - touch(bikes / Math.sqrt(t * horizon)) : 1, 0), ink: "random" },
    ];
  },
  legend: ({ roof }) => [
    { mark: "line", ink: "random", label: "Stations. A dot: the van comes" },
    { mark: "line", ink: "drift", label: "Average so far" },
    roof === "both" ? { mark: "line", ink: "theory", label: "Distance down × distance up" } : { mark: "dash", ink: "theory", label: "Exact, for Brownian motion" },
  ],
});

const STEPS = 150;
const PATHS = 2500;
const PAIRS = 24;

const mirror = scene<{ level: number; drift: number; seed: number }, { paths: Float64Array[]; hits: number[]; above: Uint32Array; below: Uint32Array }>({
  title: "The mirror image splits off",
  description:
    "A random path moves until it touches a level. From this moment on its mirror image is drawn as well: where the path goes up, the image goes down. One of the two ends above the level and the other below. Then more and more paths are counted in three columns: those that end above the level, those that touched it and ended below, and those that never touched it. Without a drift the first two columns grow equally fast.",
  initial: { level: 1, drift: 0, seed: 37 },
  seconds: 11,
  controls: [
    { slider: "level", label: "Level", min: 0.25, max: 2.5, step: 0.25, text: (v) => num(v) },
    { slider: "drift", label: "Drift", min: -1, max: 1, step: 0.25, text: (v) => num(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Of 1,000 Brownian paths without a drift, 159 stand above 1 when the year ends. How many were above 1 at some moment of the year?",
        min: 0,
        max: 1000,
        start: 200,
        truth: 1000 * touch(1),
        format: (v) => int(v),
        why: "Exactly **twice** as many as at the end. For every path that touched the level and ended above it, there is a mirror image that ended below, and the two are equally likely.",
      },
      caption: "Follow the orange path to the level. There the blue mirror image splits off. Then the count begins: the first two columns grow side by side.",
    },
    {
      from: 0,
      to: 1,
      params: { drift: 1 },
      predict: {
        question: "Now all paths drift upwards by 1 per year. Compare the paths that end above the level with those that touch it and end below.",
        options: ["They are still equally many", "More end above", "More touch it and end below"],
        answer: 1,
        reveal: "After the touch the drift goes on pushing up. The mirror image would need a drift downwards, so it is no longer equally likely.",
      },
      caption: "500 of 1,000 end above, and only 168 touch and end below. **The factor 2 needs moves that are symmetric after the touch.**",
    },
    { from: 0, to: 1, params: { level: 2 }, caption: "Without a drift again, and with the level twice as high. 23 of 1,000 end above it and 46 touch it. The factor 2 is the same for every level." },
  ],
  time: { name: "Paths", text: (t) => (t < 0.45 ? `one path, ${int((100 * t) / 0.45)}% of the year` : `${int(Math.max(1, phase(t, 0.45, 1) ** 2 * PATHS))} paths`) },
  world: ({ level, drift, seed }) => {
    const rng = createRng(seed);
    const h = 1 / STEPS;
    const paths: Float64Array[] = [];
    const hits: number[] = [];
    const above = new Uint32Array(PATHS + 1);
    const below = new Uint32Array(PATHS + 1);
    for (let j = 1; j <= PATHS; j++) {
      const line = new Float64Array(STEPS + 1);
      let hit = -1;
      for (let i = 1; i <= STEPS; i++) {
        const [a, b] = [line[i - 1], line[i - 1] + drift * h + Math.sqrt(h) * rng.normal()];
        line[i] = b;
        // a touch at a look, or between two looks with its exact chance
        if (hit < 0 && (b >= level || ((level - a) * (level - b) < 10 * h && rng.uniform() < Math.exp((-2 * (level - a) * (level - b)) / h)))) hit = i;
      }
      above[j] = above[j - 1] + (line[STEPS] > level ? 1 : 0);
      below[j] = below[j - 1] + (hit >= 0 && line[STEPS] <= level ? 1 : 0);
      if (hit > 0.2 * STEPS && hit < 0.6 * STEPS && line[hit] >= level && Math.abs(line[STEPS] - level) > 0.45 && paths.length < PAIRS) {
        paths.push(line);
        hits.push(hit);
      }
    }
    return { paths, hits, above, below };
  },
  panels: ({ paths, hits, above, below }, { level, drift }) => {
    const times = range(0, 1, STEPS);
    const image = (j: number) => paths[j].map((v, i) => (i < hits[j] ? v : 2 * level - v));
    const images = paths.map((_, j) => image(j));
    const top = Math.max(level + 1.6, 2.6);
    const shares = [1 - normCdf(level - drift), touchWithDrift(level, drift) - (1 - normCdf(level - drift)), 1 - touchWithDrift(level, drift)];
    const high = Math.min(1, Math.max(...shares) * 1.25);
    return [
      chart({
        id: "mirror",
        label: "A path and its mirror image",
        height: 340,
        span: 7,
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Year" },
        y: { min: -2, max: top, label: "Path" },
        draw: (p, t, ink) => {
          p.rule("y", level, { color: ink.theory });
          if (!paths.length) return;
          const more = Math.floor(phase(t, 0.45, 1) * paths.length);
          for (let j = 1; j < more; j++) {
            p.line(times, paths[j], { color: ink.random, width: 1, alpha: 0.22 });
            p.line(times.slice(hits[j]), images[j].slice(hits[j]), { color: ink.drift, width: 1, alpha: 0.22 });
          }
          const n = Math.floor(phase(t, 0, 0.45) * STEPS);
          if (n > hits[0]) p.line(times.slice(hits[0], n + 1), images[0].slice(hits[0], n + 1), { color: ink.drift, width: 3 });
          p.line(times, paths[0], { color: ink.random, width: 3, count: n + 1 });
          if (n >= hits[0]) p.dot(times[hits[0]], level, ink.theory, 6);
        },
      }),
      chart({
        id: "count",
        label: "Share of all paths: ended above, touched and ended below, never touched",
        height: 340,
        span: 5,
        x: { min: 0, max: 3, ticks: [0.5, 1.5, 2.5], format: (x) => (x < 1 ? "above" : x < 2 ? "touched" : "never"), label: "At the end" },
        y: { min: 0, max: high, format: (y) => int(1000 * y), label: "Of 1,000 paths" },
        draw: (p, t, ink) => {
          const n = t < 0.45 ? 0 : Math.max(1, Math.round(phase(t, 0.45, 1) ** 2 * PATHS));
          if (!n) return;
          const real = [above[n] / n, below[n] / n, 1 - (above[n] + below[n]) / n];
          const colours = [ink.random, ink.drift, ink.ink3];
          real.forEach((v, k) => {
            p.bars([k + 0.14], 0.72, [v], colours[k], { alpha: 0.7 });
            p.line([k + 0.08, k + 0.92], [shares[k], shares[k]], { color: ink.theory, width: 2.6 });
          });
        },
      }),
    ];
  },
  readouts: ({ above, below }, { level, drift }, t) => {
    const n = t < 0.45 ? 0 : Math.max(1, Math.round(phase(t, 0.45, 1) ** 2 * PATHS));
    const per = (v: number) => (n ? int((1000 * v) / n) : "not yet");
    const up = 1 - normCdf(level - drift);
    return [
      { label: "Ended above, of 1,000", value: per(above[n]), theory: int(1000 * up), ink: "random" },
      { label: "Touched, ended below", value: per(below[n]), theory: int(1000 * (touchWithDrift(level, drift) - up)), ink: "drift" },
      { label: "Touched at all", value: per(above[n] + below[n]), theory: int(1000 * touchWithDrift(level, drift)) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Paths, and those that end above" },
    { mark: "line", ink: "drift", label: "Mirror images, and those that touch and end below" },
    { mark: "line", ink: "theory", label: "Level, and exact shares" },
  ],
});

const LOOKS: Record<string, string> = { "3": "once a month", "13": "once a week", "63": "once a day" };
const QUARTERS = 4000;
const FINE = 1260;

const looks = scene<{ looks: string; moved: boolean; seed: number }, { path: Float64Array; touched: Uint32Array; noticed: Uint32Array; at: number }>({
  title: "What happens between two looks",
  description:
    "A price wanders for a quarter of a year above a barrier. Dots mark the moments at which somebody looks. In the drawn quarter the price crosses the barrier between two dots, so nobody notices. On the right thousands of quarters are counted in two columns: those in which the price touched the barrier, and those in which somebody saw it beyond the barrier.",
  initial: { looks: "63", moved: false, seed: 4 },
  seconds: 9,
  controls: [
    { choice: "looks", label: "Somebody looks", options: Object.entries(LOOKS).map(([value, label]) => ({ value, label })) },
    { toggle: "moved", label: "Correct the formula for the looks" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A price starts at 100, has no drift, and typically moves by 10 in a quarter. A contract ends if the price touches 90. Somebody checks this once a day, 63 times. Out of 100 quarters in which the price really touched 90, how many does the daily check miss?",
        min: 0,
        max: 50,
        start: 2,
        truth: 100 * (1 - seen(1, 63) / touch(1)),
        format: (v) => int(v),
        why: "About one in ten. Just below the barrier the price is as likely to rise as to fall. It can dip and come back before the next look, and no closing price shows it.",
      },
      caption: "The large circle marks a visit to 90 between two looks. The second column stays behind the first.",
    },
    {
      from: 0,
      to: 1,
      params: { looks: "13" },
      predict: {
        question: "With a look once a week, about five times fewer looks, how many touches out of 100 are missed?",
        options: ["About 10, hardly more", "About 21, twice as many", "About 52, five times as many"],
        answer: 1,
        reveal: "The loss goes like the size of a move between two looks, so with the root of the time between them.",
      },
      caption: "Fewer looks miss more, and it goes with a **root**. To miss half as many touches you must look about four times as often.",
    },
    { from: 0, to: 1, params: { looks: "13", moved: true }, caption: "The formula for a price that is watched all the time can be repaired. Move the barrier away by 0.58 of a typical move between two looks, here from 90 to 88.4. The dashed line then meets the second column." },
  ],
  time: { name: "Quarters", text: (t) => (t < 0.4 ? `one quarter, day ${int((63 * t) / 0.4)}` : `${int(Math.max(1, phase(t, 0.4, 1) ** 2 * QUARTERS))} quarters`) },
  world: ({ looks: every, seed }) => {
    const n = Number(every);
    const rng = createRng(seed);
    const s = 1 / Math.sqrt(n);
    const touched = new Uint32Array(QUARTERS + 1);
    const noticed = new Uint32Array(QUARTERS + 1);
    for (let j = 1; j <= QUARTERS; j++) {
      let [z, hit, saw] = [0, false, false];
      for (let i = 0; i < n && !saw; i++) {
        const next = z + s * rng.normal();
        if (next <= -1) saw = hit = true;
        else if (!hit && rng.uniform() < Math.exp((-2 * (z + 1) * (next + 1)) / (s * s))) hit = true;
        z = next;
      }
      touched[j] = touched[j - 1] + (hit ? 1 : 0);
      noticed[j] = noticed[j - 1] + (saw ? 1 : 0);
    }
    // a quarter whose visit to the barrier falls between two looks
    const fine = Math.round(FINE / n);
    let path = new Float64Array(n * fine + 1);
    let at = 0;
    for (let trial = 0; trial < 400; trial++) {
      let low = 0;
      let lowLook = 0;
      const line = new Float64Array(n * fine + 1);
      for (let i = 1; i < line.length; i++) {
        line[i] = line[i - 1] + rng.normal() / Math.sqrt(n * fine);
        if (line[i] < line[low]) low = i;
        if (i % fine === 0) lowLook = Math.min(lowLook, line[i]);
      }
      if (line[low] < -1.02 && lowLook > -0.97 && low > 0.25 * line.length && low < 0.9 * line.length) {
        path = line;
        at = low;
        break;
      }
    }
    return { path: path.map((z) => 100 + 10 * z), touched, noticed, at };
  },
  panels: ({ path, touched, noticed, at }, { looks: every, moved }) => {
    const n = Number(every);
    const last = path.length - 1;
    const fine = last / n;
    const days = range(0, 63, last);
    const theory = [touch(1), moved ? seenByRule(1, n) : touch(1)];
    return [
      chart({
        id: "quarter",
        label: "One quarter, with the looks as dots",
        height: 340,
        span: 8,
        x: { min: 0, max: 63, ticks: [0, 21, 42, 63], label: "Trading day" },
        y: { min: 82, max: 118, ticks: [90, 100, 110], label: "Price in one quarter" },
        draw: (p, t, ink) => {
          const k = Math.floor(phase(t, 0, 0.4) * last);
          p.rule("y", 90, { color: ink.theory });
          p.line(days, path, { color: ink.random, width: 1.3, alpha: 0.75, count: k + 1 });
          for (let i = 0; i <= n; i++) if (i * fine <= k) p.dot(days[Math.round(i * fine)], path[Math.round(i * fine)], ink.drift, n > 20 ? 3 : 5);
          if (at && k >= at) {
            const { ctx } = p.p;
            ctx.save();
            ctx.strokeStyle = ink.theory;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(p.x(days[at]), p.y(path[at]), 13, 0, 7);
            ctx.stroke();
            ctx.restore();
          }
        },
      }),
      chart({
        id: "columns",
        label: "Share of quarters in which 90 was touched, and in which it was seen",
        height: 340,
        span: 4,
        margin: { left: 40 },
        x: { min: 0, max: 2, ticks: [0.5, 1.5], format: (x) => (x < 1 ? "touched" : "seen"), label: "Barrier at 90" },
        y: { min: 0, max: 0.4, ticks: [0, 0.1, 0.2, 0.3, 0.4], format: (y) => pct(y, 0), label: "Of all quarters" },
        draw: (p, t, ink) => {
          const m = t < 0.4 ? 0 : Math.max(1, Math.round(phase(t, 0.4, 1) ** 2 * QUARTERS));
          if (!m) return;
          p.bars([0.14], 0.72, [touched[m] / m], ink.random, { alpha: 0.7 });
          p.bars([1.14], 0.72, [noticed[m] / m], ink.drift, { alpha: 0.7 });
          theory.forEach((v, k) => p.line([k + 0.05, k + 0.95], [v, v], { color: ink.theory, width: 2.6, dash: k ? [6, 4] : [] }));
        },
      }),
    ];
  },
  readouts: ({ touched, noticed }, { looks: every }, t) => {
    const n = Number(every);
    const m = t < 0.4 ? 0 : Math.max(1, Math.round(phase(t, 0.4, 1) ** 2 * QUARTERS));
    return [
      { label: "Touched 90", value: m ? pct(touched[m] / m, 1) : "not yet", theory: pct(touch(1), 1), ink: "random" },
      { label: "Seen at a look", value: m ? pct(noticed[m] / m, 1) : "not yet", theory: pct(seen(1, n), 1), ink: "drift" },
      { label: "Missed, of 100 touches", value: m && touched[m] ? int(100 * (1 - noticed[m] / touched[m])) : "not yet", theory: int(100 * (1 - seen(1, n) / touch(1))) },
    ];
  },
  legend: ({ moved }) => [
    { mark: "line", ink: "random", label: "Price, and quarters with a touch" },
    { mark: "dot", ink: "drift", label: "Looks, and touches that were seen" },
    { mark: "line", ink: "theory", label: moved ? "Barrier, and formula (dashed: corrected)" : "Barrier, and formula for watching all the time" },
  ],
});

export const scenes = { "full-or-empty": stations, "reflection-pairs": mirror, "looks-miss-touches": looks };
