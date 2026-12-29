import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { mean, std } from "@/lib/quant/stats";
import { arrivals, jumpMean, JUMPS, jumpSd, pairChance, poisson, wait } from "./maths";

const ROWS = 24;
const WEEKS = 3000;
const HOUR = 1 / 24;

/** How many of these calls have come by day d. */
const soFar = (calls: number[], d: number) => {
  let k = 0;
  while (k < calls.length && calls[k] <= d) k++;
  return k;
};

/** Calls dropping onto weeks. */
const weeks = scene<{ kind: string; rate: number; seed: number }, { rows: number[][]; close: number }>({
  title: "Twenty-four weeks at the fire station",
  description:
    "On the left, each row is one week and each dot is a call, placed at the time it came. The dots appear from left to right as the week goes by. Calls that come within one hour of another are drawn large and bright. With random calls there are clumps and empty stretches. With calls that keep their distance the rows look more even. On the right, the number of calls so far climbs in steps for every week, around a straight blue line that shows two calls a day.",
  initial: { kind: "random", rate: 2, seed: 8 },
  seconds: 10,
  controls: [
    {
      choice: "kind",
      label: "The calls",
      options: [
        { value: "random", label: "come at random" },
        { value: "spaced", label: "keep some distance" },
      ],
    },
    { slider: "rate", label: "Calls a day", min: 0.5, max: 4, step: 0.5, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A fire station gets 2 calls a day on average, at random times. In how many of 100 weeks do two calls come within one hour of each other?",
        min: 0,
        max: 100,
        start: 10,
        truth: 65,
        format: int,
        why: "A week has about 14 calls and so 13 gaps, and each gap has a chance of 8% to be shorter than an hour. One of 13 is enough.",
      },
      caption: "Each row is a week. The large dots are calls within an hour of another call. Nothing connects them. **Random events come in clumps**, and in empty stretches.",
    },
    { from: 0, to: 1, caption: "On the right, count the calls. Every step is one call, and no step has a planned time. The steps follow the blue line of 2 a day, and they spread around it like a square root." },
    {
      from: 0,
      to: 1,
      params: { kind: "spaced" },
      predict: {
        question: "Now the rate is the same, but a new call rarely comes soon after the last one. Which picture will look *more random* to most people?",
        options: ["The first one", "This one"],
        answer: 1,
        reveal: "We expect chance to spread things out. It does not.",
      },
      caption: "Even spacing needs a reason: a timetable, a distance to keep, a limit. On the right the steps hug the line. If you see events spread this well, **look for a rule** behind them.",
    },
  ],
  time: { name: "Day of the week", text: (t) => `day ${num(7 * t, 1)}` },
  world: ({ kind, rate, seed }) => {
    const rng = createRng(seed);
    const stages = kind === "random" ? 1 : 5;
    const rows = Array.from({ length: ROWS }, () => arrivals(rng, rate, 7, stages));
    let close = 0;
    for (let w = 0; w < WEEKS; w++) {
      const calls = arrivals(rng, rate, 7, stages);
      if (calls.some((c, i) => i > 0 && c - calls[i - 1] < HOUR)) close++;
    }
    return { rows, close: close / WEEKS };
  },
  panels: ({ rows }, { rate }) => {
    const top = 7 * rate + 3.4 * Math.sqrt(7 * rate);
    const band = range(0, 7, 80);
    return [
      chart({
        id: "weeks",
        label: "Every row is a week and every dot is a call",
        height: 350,
        span: 7,
        scrub: true,
        margin: { left: 12 },
        x: { min: 0, max: 7, ticks: [0, 1, 2, 3, 4, 5, 6, 7], label: "Day" },
        y: { min: 0, max: ROWS, ticks: [], label: "24 weeks, one in each row" },
        draw: (p, t, ink) => {
          const { ctx } = p.p;
          const now = 7 * t;
          ctx.strokeStyle = ink.line;
          ctx.lineWidth = 1;
          for (let r = 0; r < ROWS; r++) {
            ctx.beginPath();
            ctx.moveTo(p.x(0), p.y(r + 0.5));
            ctx.lineTo(p.x(7), p.y(r + 0.5));
            ctx.stroke();
          }
          const small = Math.min(3, (p.box.bottom - p.box.top) / ROWS / 3.4);
          ctx.fillStyle = ink.random;
          rows.forEach((calls, r) =>
            calls.forEach((c, i) => {
              if (c > now) return;
              const near = (i > 0 && c - calls[i - 1] < HOUR) || (i + 1 < calls.length && calls[i + 1] <= now && calls[i + 1] - c < HOUR);
              ctx.globalAlpha = near ? 1 : 0.55;
              ctx.beginPath();
              ctx.arc(p.x(c), p.y(ROWS - r - 0.5), near ? small * 1.9 : small, 0, 7);
              ctx.fill();
            }),
          );
          ctx.globalAlpha = 1;
          p.line([now, now], [0, ROWS], { color: ink.ink3, width: 1 });
        },
      }),
      chart({
        id: "count",
        label: "Number of calls so far, for each of the 24 weeks",
        height: 350,
        span: 5,
        scrub: true,
        x: { min: 0, max: 7, ticks: [0, 1, 2, 3, 4, 5, 6, 7], label: "Day" },
        y: { min: 0, max: top, label: "Calls so far" },
        reveal: true,
        still: (p, ink) => {
          p.band(band, band.map((d) => Math.max(rate * d - 1.96 * Math.sqrt(rate * d), 0)), band.map((d) => rate * d + 1.96 * Math.sqrt(rate * d)), ink.theory, 0.16);
          rows.forEach((calls, r) => {
            const xs = [0];
            const ys = [0];
            calls.forEach((c, i) => {
              xs.push(c, c);
              ys.push(i, i + 1);
            });
            xs.push(7);
            ys.push(calls.length);
            p.line(xs, ys, { color: ink.random, width: r ? 1 : 2.75, alpha: r ? 0.3 : 1 });
          });
          p.line([0, 7], [0, 7 * rate], { color: ink.drift, width: 2.5 });
        },
      }),
    ];
  },
  readouts: ({ rows, close }, { kind, rate }, t) => [
    { label: "Calls so far, average of 24 weeks", value: num(mean(rows.map((r) => soFar(r, 7 * t))), 1), theory: num(7 * t * rate, 1), ink: "drift" },
    { label: "Spread between weeks (sd)", value: num(std(rows.map((r) => soFar(r, 7 * t))), 1), theory: kind === "random" ? num(Math.sqrt(7 * t * rate), 1) : undefined, ink: "random" },
    { label: "Weeks with two calls within an hour", value: pct(close, 0), theory: kind === "random" ? pct(pairChance(7 * rate, HOUR / 7), 0) : undefined, ink: "theory" },
  ],
  legend: [
    { mark: "dot", ink: "random", label: "One call (large: within an hour of another)" },
    { mark: "line", ink: "drift", label: "Rate times time" },
    { mark: "band", ink: "theory", label: "95% range for random calls" },
  ],
});

const SHOW = 12;
const DAYS = 6000;
const SERIOUS = 0.25;

/** One stream of calls sorted into two by a coin toss. */
const sorting = scene<{ total: string; seed: number }, { calls: { at: number; serious: boolean }[]; small: Uint8Array; serious: Uint8Array }>({
  title: "Sorting the calls",
  description:
    "On the left, calls arrive along an upper line, and each one drops to one of two lower lines: small calls and serious calls, one in four being serious. On the right, days are grouped by how many small calls they had, and dots show the average number of serious calls on those days. For random calls the dots lie on a level line: a day with many small calls has no more serious ones than any other day. When every day has exactly two calls, the dots fall steeply instead.",
  initial: { total: "random", seed: 5 },
  seconds: 10,
  controls: [
    {
      choice: "total",
      label: "Calls in a day",
      options: [
        { value: "random", label: "random, 2 on average" },
        { value: "fixed", label: "always exactly 2" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Of 2 calls a day, 1.5 are small and 0.5 are serious, on average. Yesterday there were 6 small calls, four times the usual number. How many serious ones do you expect for that day?",
        min: 0,
        max: 4,
        step: 0.1,
        start: 2,
        truth: 0.5,
        format: (v) => num(v, 1),
        why: "Many small calls say that the day was lucky for small calls, and nothing else. The two streams are independent.",
      },
      caption: "Every call drops to one of two lines. On the right, days are grouped by their small calls. The average number of serious calls is the **same in every group**, up to chance.",
    },
    {
      from: 0,
      to: 1,
      params: { total: "fixed" },
      predict: {
        question: "Now suppose that a day has exactly 2 calls, never more or fewer. What happens on the right?",
        options: ["The line stays level", "More small calls, fewer serious ones", "More small calls, more serious ones"],
        answer: 1,
        reveal: "With a fixed total, each small call takes the place of a serious one.",
      },
      caption: "The same coin toss, and now the two kinds are tied together. Independence is not a property of the sorting. It comes from the **Poisson** total.",
    },
    { from: 0, to: 1, caption: "Random totals again. So you may study serious calls alone, with their own rate of 0.5 a day, and forget about the rest. For markets: large jumps can be modelled apart from small ones." },
  ],
  time: { name: "Days", text: (t) => `${int(t * DAYS)} days counted` },
  world: ({ total, seed }) => {
    const rng = createRng(seed);
    const calls: { at: number; serious: boolean }[] = [];
    const small = new Uint8Array(DAYS);
    const serious = new Uint8Array(DAYS);
    for (let d = 0; d < DAYS; d++) {
      const times: number[] = [];
      if (total === "fixed") times.push(rng.uniform(), rng.uniform());
      else for (let t = wait(rng, 2); t < 1; t += wait(rng, 2)) times.push(t);
      for (const t of times) {
        const isSerious = rng.uniform() < SERIOUS;
        if (isSerious) serious[d]++;
        else small[d]++;
        if (d < SHOW) calls.push({ at: d + t, serious: isSerious });
      }
    }
    return { calls, small, serious };
  },
  panels: ({ calls, small, serious }, { total }) => [
    {
      id: "lanes",
      label: "Calls of the first twelve days, sorted into small and serious",
      height: 330,
      span: 6,
      draw(p, t) {
        const { ctx, w, h, ink } = p;
        const left = 10;
        const right = w - 12;
        const lanes = [h * 0.17, h * 0.54, h * 0.86];
        const x = (d: number) => left + (d / SHOW) * (right - left);
        const now = t * (SHOW + 1.2);
        ctx.save();
        ctx.font = `600 12.5px ${ink.font}`;
        ["All calls of the first 12 days", "Small calls", "Serious calls, one in four"].forEach((name, i) => {
          ctx.fillStyle = [ink.ink2, ink.ink2, ink.random][i];
          ctx.textAlign = "left";
          ctx.fillText(name, left, lanes[i] - (i ? 16 : 18));
          ctx.strokeStyle = ink.line;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(left, lanes[i]);
          ctx.lineTo(right, lanes[i]);
          for (let d = 0; d <= SHOW; d++) {
            ctx.moveTo(x(d), lanes[i] - 3);
            ctx.lineTo(x(d), lanes[i] + 3);
          }
          ctx.stroke();
        });
        for (const c of calls) {
          if (c.at > now) continue;
          const fall = Math.min(1, (now - c.at) / 1.1);
          const to = c.serious ? lanes[2] : lanes[1];
          ctx.fillStyle = c.serious ? ink.random : ink.ink2;
          ctx.globalAlpha = 0.35;
          ctx.beginPath();
          ctx.arc(x(c.at), lanes[0], 4, 0, 7);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(x(c.at), lanes[0] + (to - lanes[0]) * fall * fall, 5, 0, 7);
          ctx.fill();
        }
        ctx.restore();
      },
    },
    chart({
      id: "groups",
      label: "Average number of serious calls, for days grouped by their number of small calls",
      height: 330,
      span: 6,
      x: { min: -0.5, max: 5.5, ticks: [0, 1, 2, 3, 4, 5], label: "Small calls on that day" },
      y: { min: 0, max: 2.3, label: "Serious calls, average of those days", format: (v) => num(v, 1) },
      draw: (p, t, ink) => {
        const n = Math.max(1, Math.round(t * DAYS));
        if (t > 0) {
          if (total === "random") p.rule("y", 0.5, { color: ink.theory, width: 2 });
          else p.line([0, 2], [2, 0], { color: ink.theory, width: 2, dash: [6, 4] });
        }
        for (let k = 0; k <= 5; k++) {
          let days = 0;
          let sum = 0;
          let square = 0;
          for (let d = 0; d < n; d++)
            if (small[d] === k) {
              days++;
              sum += serious[d];
              square += serious[d] ** 2;
            }
          if (days < 20) continue;
          const m = sum / days;
          const error = (1.96 * Math.sqrt(Math.max(square / days - m * m, 0))) / Math.sqrt(days);
          p.line([k, k], [m - error, m + error], { color: ink.random, width: 2 });
          p.dot(k, m, ink.random, 6);
        }
      },
    }),
  ],
  readouts: ({ small, serious }, _, t) => {
    const n = Math.round(t * DAYS);
    let [a, b, busy, inBusy] = [0, 0, 0, 0];
    for (let d = 0; d < n; d++) {
      a += small[d];
      b += serious[d];
      if (small[d] >= 2) {
        busy++;
        inBusy += serious[d];
      }
    }
    return [
      { label: "Small calls a day", value: num(a / Math.max(n, 1), 2), theory: num(2 * (1 - SERIOUS), 2) },
      { label: "Serious calls a day", value: num(b / Math.max(n, 1), 2), theory: num(2 * SERIOUS, 2), ink: "random" },
      { label: "Serious ones on days with 2 or more small", value: num(busy ? inBusy / busy : 0, 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Serious calls (right: average, with 95% range)" },
    { mark: "dot", ink: "ink", label: "Small calls" },
    { mark: "dash", ink: "theory", label: "Exact average" },
  ],
});

const PATHS = 4000;
const NAMES: Record<string, string> = { "7": "one week", "30": "one month", "365": "one year", "3650": "ten years" };

/** A price that only moves by jumps, over a short and over a long horizon. */
const horizon = scene<{ days: string; seed: number }, { path: { at: number[]; sum: number[] }[]; end: number }>({
  title: "All or nothing, or a bell",
  description:
    "A price moves only by jumps, two a year on average, most of them down by a few percent. On the left, four thousand possible paths are staircases, of which some are drawn. On the right, a histogram shows the total move, measured in its own standard deviations. Over one week nearly all paths stay at zero and a few fall far, so the histogram is one tall spike with a scattered tail. Over a year it is lopsided. Over ten years it follows the normal curve.",
  initial: { days: "7", seed: 6 },
  seconds: 8,
  controls: [{ choice: "days", label: "How far we look ahead", options: Object.entries(NAMES).map(([value, label]) => ({ value, label })) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share price has 2 sudden jumps a year on average, at random times. In how many of 100 one-week periods is there at least one jump?",
        min: 0,
        max: 60,
        step: 0.1,
        start: 15,
        truth: 3.8,
        format: (v) => num(v, 1),
        why: "A week is 7/365 of a year, so 0.038 jumps are expected. Jump risk over a week is nothing in about 26 weeks, and then everything in one.",
      },
      caption: "Almost every path stays flat. The few that move fall by 4% on average, which is **four standard deviations** of this distribution. A bell curve would call that almost impossible.",
    },
    { from: 0, to: 1, params: { days: "365" }, caption: "Over a year, 14% of the paths still have no jump. The others have one, two or five, and the histogram leans to the left." },
    {
      from: 0,
      to: 1,
      params: { days: "3650" },
      predict: {
        question: "The same jumps over ten years. What will the histogram look like?",
        options: ["Even further from a bell", "The same as over one year", "Close to a bell"],
        answer: 2,
        reveal: "About 20 independent jumps are added up, and the central limit theorem takes over.",
      },
      caption: "Twenty jumps add up to nearly a bell. So jumps are easy to see in **short** horizons and hide in long ones. Options with a week to live feel them most.",
    },
  ],
  time: { name: "Days", text: (t, _, { days }) => `day ${num(t * Number(days), Number(days) < 100 ? 1 : 0)}` },
  world: ({ days, seed }) => {
    const rng = createRng(seed);
    const end = Number(days) / 365;
    const path = Array.from({ length: PATHS }, () => {
      const at = arrivals(rng, JUMPS.rate, end);
      let s = 0;
      return { at, sum: at.map(() => (s += JUMPS.mean + JUMPS.sd * rng.normal())) };
    });
    return { path, end };
  },
  panels: ({ path, end }, { days }) => {
    const sd = jumpSd(end);
    const middle = jumpMean(end);
    const low = Math.min(-0.13, middle - 3.4 * sd);
    const high = Math.max(0.035, middle + 2.6 * sd);
    const at = (i: number, t: number) => path[i].sum[soFar(path[i].at, t * end) - 1] ?? 0;
    const BIN = 0.5;
    return [
      chart({
        id: "paths",
        label: "Total move so far, on some of the paths",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: Number(days), label: "Days" },
        y: { min: low, max: high, label: "Sum of the jumps", format: (v) => pct(v, 0) },
        margin: { left: 52 },
        reveal: true,
        still: (p, ink) => {
          const each = end < 0.1 ? 600 : 160;
          for (let i = 0; i < each; i++) {
            const xs = [0];
            const ys = [0];
            path[i].at.forEach((a, k) => {
              xs.push(a * 365, a * 365);
              ys.push(k ? path[i].sum[k - 1] : 0, path[i].sum[k]);
            });
            xs.push(Number(days));
            ys.push(ys[ys.length - 1]);
            p.line(xs, ys, { color: ink.random, width: 1.25, alpha: end < 0.1 ? 0.55 : 0.28 });
          }
          p.line([0, Number(days)], [0, middle], { color: ink.drift, width: 2.75 });
        },
      }),
      chart({
        id: "moves",
        label: "Histogram of the total move, in standard deviations from its average",
        height: 340,
        span: 6,
        x: { min: -8, max: 4, ticks: [-8, -6, -4, -2, 0, 2, 4], label: "Standard deviations from the average" },
        y: { min: 0, max: 0.3, label: "Share of 4,000 paths", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          if (t === 0) return;
          const z = Float64Array.from({ length: PATHS }, (_, i) => (at(i, t) - jumpMean(t * end)) / sd);
          const h = histogram(z, -8 - BIN / 2, 4 + BIN / 2, 25);
          const share = h.density.map((d) => d * BIN);
          p.bars(h.left, BIN, share, ink.random, { alpha: 0.9 });
          p.curve((v) => normPdf(v) * BIN, { color: ink.theory, width: 2 });
          // The rare bars are too low to see, so mark them.
          share.forEach((s, i) => {
            if (s > 0 && s < 0.006) p.dot(h.left[i] + BIN / 2, 0.006, ink.random, 3);
          });
        },
        over: (p, t, ink) => {
          if (t === 0) return;
          const none = path.filter((q) => soFar(q.at, t * end) === 0).length / PATHS;
          if (none > 0.3) p.note(`${pct(none, 0)}: no jump`, 0.35, 0.3, { dx: 8, dy: 14, color: ink.random });
        },
      }),
    ];
  },
  readouts: ({ path, end }, _, t) => {
    const now = path.map((p) => p.sum[soFar(p.at, t * end) - 1] ?? 0);
    return [
      { label: "Paths with no jump yet", value: pct(path.filter((p) => soFar(p.at, t * end) === 0).length / PATHS, 1), theory: pct(poisson(0, JUMPS.rate * t * end), 1), ink: "random" },
      { label: "Average total move", value: pct(mean(now), 2), theory: pct(jumpMean(t * end), 2), ink: "drift" },
      { label: "Standard deviation", value: pct(std(now), 2), theory: pct(jumpSd(t * end), 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Paths, and their total moves" },
    { mark: "line", ink: "drift", label: "Average move" },
    { mark: "line", ink: "theory", label: "Normal curve" },
  ],
});

export const scenes = { "weeks-of-calls": weeks, "two-kinds-of-calls": sorting, "jumps-over-a-horizon": horizon };
