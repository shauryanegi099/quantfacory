import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { std } from "@/lib/quant/stats";
import { belowStart, mixed, sameWay, yearsNeeded } from "./maths";

const STEPS = 200;
const DRAWN = 40;
const MANY = 1500;
const years = (v: number) => num(v, v < 9.95 ? 1 : 0);

/** The same rule over one year, ten years and a hundred years. */
const drift = scene<{ horizon: string; mu: number; sigma: number; seed: number }, { x: Float64Array; paths: Float64Array[]; share: Float64Array }>({
  title: "Drift against chance",
  description:
    "Forty paths gain 5 points a year on average and swing by 20 points a year. On the left they spread around a rising straight line. On the right is the share of all paths that stand below their start. It begins at one half and falls slowly. After one year it is 40 percent, after ten years 21 percent, and only after 61 years does it reach 2.5 percent. With half the swing this takes a quarter of the time.",
  initial: { horizon: "100", mu: 5, sigma: 20, seed: 68 },
  seconds: 9,
  controls: [
    {
      choice: "horizon",
      label: "Watch for",
      options: [
        { value: "1", label: "1 year" },
        { value: "10", label: "10 years" },
        { value: "100", label: "100 years" },
      ],
    },
    { slider: "mu", label: "Average gain per year", min: 0, max: 10, step: 1, text: (v) => int(v) },
    { slider: "sigma", label: "Swing per year", min: 10, max: 40, step: 5, text: (v) => int(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "An investment gains 5 points a year on average. The yearly gain has a standard deviation of 20 points, and the years are independent. After how many years is the chance that it stands below its start down to 2.5%?",
        min: 0,
        max: 100,
        step: 0.5,
        start: 8,
        truth: 61.5,
        format: (v) => `${num(v, 1)} years`,
        why: "The average grows like the time, and the swing like its root. The first must be 1.96 times the second: $5t = 1.96 \\times 20\\sqrt t$, so $t = 61.5$.",
      },
      caption: "On the right, watch how slowly the share of losers falls.",
    },
    { from: 0, to: 1, params: { horizon: "1" }, caption: "The same rule, watched for one year. The rising line is there, but the paths hide it. After a year 40% of them stand below their start. **Over short times you see chance and nothing else.**" },
    { from: 0, to: 1, params: { horizon: "100", sigma: 10 }, caption: "Half the swing: the 2.5% are reached after 15 years, a quarter of 61.5. The time you need grows with the *square* of the swing." },
  ],
  time: { name: "Year", text: (t, _, { horizon }) => `year ${years(t * Number(horizon))}` },
  world: ({ horizon, mu, sigma, seed }) => {
    const rng = createRng(seed);
    const T = Number(horizon);
    const x = range(0, T, STEPS);
    const h = T / STEPS;
    const below = new Float64Array(STEPS + 1);
    const paths: Float64Array[] = [];
    for (let k = 0; k < MANY; k++) {
      const path = new Float64Array(STEPS + 1);
      for (let i = 1; i <= STEPS; i++) {
        path[i] = path[i - 1] + mu * h + sigma * Math.sqrt(h) * rng.normal();
        if (path[i] < 0) below[i]++;
      }
      if (k < DRAWN) paths.push(path);
    }
    return { x, paths, share: below.map((n) => n / MANY) };
  },
  panels: ({ x, paths, share }, { horizon, mu, sigma }) => {
    const T = Number(horizon);
    const wide = 2.4 * sigma * Math.sqrt(T);
    return [
      chart({
        id: "paths",
        label: "Forty paths with the same average gain and the same swing",
        height: 320,
        span: 7,
        x: { min: 0, max: T, label: "Years" },
        y: { min: -wide, max: mu * T + wide, label: "Points gained since the start" },
        reveal: true,
        scrub: true,
        still: (p, ink) => {
          for (const path of paths) p.line(x, path, { color: ink.random, width: 1, alpha: 0.4 });
          p.line([0, T], [0, 0], { color: ink.ink3, width: 1.5 });
          p.line([0, T], [0, mu * T], { color: ink.drift, width: 3 });
          for (const side of [-1, 1]) p.line(x, x.map((t) => mu * t + side * 1.96 * sigma * Math.sqrt(t)), { color: ink.theory, width: 2, dash: [6, 4] });
        },
      }),
      chart({
        id: "below",
        label: "Share of paths that stand below their start",
        height: 320,
        span: 5,
        x: { min: 0, max: T, label: "Years" },
        y: { min: 0, max: 0.6, ticks: [0, 0.25, 0.5], label: "Below the start", format: (v) => pct(v, 0) },
        reveal: true,
        still: (p, ink) => {
          p.line(x.slice(1), share.slice(1), { color: ink.random, width: 2 });
          const fine = range(T / 1000, T, 300);
          p.line(fine, fine.map((t) => belowStart(mu, sigma, t)), { color: ink.theory, width: 2, dash: [6, 4] });
        },
        over: (p, t, ink) => {
          if (t === 0 || mu === 0) return;
          const at = yearsNeeded(mu, sigma);
          if (at > t * T) return;
          p.dot(at, 0.025, ink.theory);
          p.note(`2.5% after ${years(at)} years`, at, 0.025, { dy: -14, align: at > 0.7 * T ? "right" : at < 0.3 * T ? "left" : "center", color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ share }, { horizon, mu, sigma }, t) => {
    const now = t * Number(horizon);
    const i = Math.round(t * STEPS);
    return [
      { label: "Average gain so far", value: `${num(mu * now, 1)} points`, ink: "drift" },
      { label: "Typical swing so far", value: `${num(sigma * Math.sqrt(now), 1)} points`, ink: "random" },
      { label: "Below the start", value: t === 0 ? "at the start" : pct(share[i]), theory: t === 0 ? undefined : pct(belowStart(mu, sigma, now)), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Simulated paths" },
    { mark: "line", ink: "drift", label: "Average" },
    { mark: "dash", ink: "theory", label: "95% range and exact chance" },
  ],
});

const DAYS = 250;
const RING = range(0, 2 * Math.PI, 120);

/** One factor stretches the cloud of daily moves and ties the two paths together. */
const pair = scene<{ rho: number; seed: number }, { one: Float64Array; two: Float64Array }>({
  title: "One factor, a cloud and two paths",
  description:
    "On the left, each dot is one day: the move of path 1 and the move of path 2. On the right are the two paths that these 250 moves add up to. At the start the cloud is round and the paths go their own ways. As a growing part of the first path's moves is mixed into the second, the cloud is stretched into an ellipse, and the second path begins to follow the first. No new random number is drawn. Even with a correlation of 0.9 the two paths move in opposite directions on 14 percent of the days.",
  initial: { rho: 0.7, seed: 106 },
  seconds: 8,
  controls: [{ slider: "rho", label: "Correlation wanted", min: -0.95, max: 0.95, step: 0.05, text: (v) => num(v, 2) }, { seed: true }],
  steps: [
    { from: 0, to: 1, caption: "Each dot is one day, and the days add up to the paths on the right. Path 1 stays as it is. Path 2 gets a growing part of path 1's moves. **The round cloud becomes an ellipse, and the paths begin to move together.** No new number is drawn." },
    {
      from: 0,
      to: 1,
      params: { rho: 0.9 },
      predict: {
        question: "Now up to a correlation of 0.9. On how many of 100 days do the two paths still move in opposite directions?",
        options: ["On about 1", "On about 5", "On about 14"],
        answer: 2,
        reveal: "The exact share is 14.4%. In the cloud, these are the dots in the upper left and lower right quarters. Problem 4 finds the formula with an angle.",
      },
      caption: "Look at the two paths. They are close, and they are not the same.",
    },
    { from: 0, to: 1, params: { rho: -0.7 }, caption: "A negative correlation tilts the cloud the other way. Path 2 now tends to fall when path 1 rises. Its own swing is as large as before: **mixing changes the link and not the size.**" },
  ],
  time: { name: "Correlation so far", text: (t, _, { rho }) => num(t * rho, 2) },
  world: ({ seed }) => {
    const rng = createRng(seed);
    return { one: Float64Array.from({ length: DAYS }, rng.normal), two: Float64Array.from({ length: DAYS }, rng.normal) };
  },
  panels: ({ one, two }, { rho }) => {
    const day = range(0, DAYS, DAYS);
    const path = (move: (i: number) => number) => {
      const out = new Float64Array(DAYS + 1);
      for (let i = 0; i < DAYS; i++) out[i + 1] = out[i] + move(i) / Math.sqrt(DAYS);
      return out;
    };
    const first = path((i) => one[i]);
    return [
      chart({
        id: "cloud",
        label: "Daily moves of the two paths, one dot for each day",
        height: 330,
        span: 5,
        x: { min: -3.4, max: 3.4, ticks: [-2, 0, 2], label: "Move of path 1", format: (v) => int(v) },
        y: { min: -3.4, max: 3.4, ticks: [-2, 0, 2], label: "Move of path 2, in daily swings", format: (v) => int(v) },
        draw: (p, t, ink) => {
          const r = rho * t;
          const { ctx } = p.p;
          p.rule("x", 0, { color: ink.line, width: 1, dash: [] });
          ctx.save();
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = 0.75;
          for (let i = 0; i < DAYS; i++) {
            ctx.beginPath();
            ctx.arc(p.x(one[i]), p.y(mixed(r, one[i], two[i])), 2.4, 0, 7);
            ctx.fill();
          }
          ctx.restore();
          const size = Math.sqrt(-2 * Math.log(0.05));
          p.line(RING.map((a) => size * Math.cos(a)), RING.map((a) => size * mixed(r, Math.cos(a), Math.sin(a))), { color: ink.theory, width: 2.25 });
        },
      }),
      chart({
        id: "paths",
        label: "The two paths over 250 days",
        height: 330,
        span: 7,
        x: { min: 0, max: DAYS, label: "Days", ticks: [0, 50, 100, 150, 200, 250], format: (v) => int(v) },
        y: { min: -2.4, max: 2.4, ticks: [-2, -1, 0, 1, 2], label: "Position, in yearly swings", format: (v) => int(v) },
        draw: (p, t, ink) => {
          const second = path((i) => mixed(rho * t, one[i], two[i]));
          p.rule("y", 0, { color: ink.ink3, width: 1 });
          p.line(day, first, { color: ink.drift, width: 2.25 });
          p.line(day, second, { color: ink.random, width: 2.25 });
        },
      }),
    ];
  },
  readouts: ({ one, two }, { rho }, t) => {
    const r = rho * t;
    const second = one.map((v, i) => mixed(r, v, two[i]));
    let product = 0;
    let same = 0;
    const [m1, m2] = [one, second].map((v) => v.reduce((a, b) => a + b, 0) / DAYS);
    for (let i = 0; i < DAYS; i++) {
      product += (one[i] - m1) * (second[i] - m2);
      if (one[i] * second[i] > 0) same++;
    }
    return [
      { label: "Correlation of the 250 days", value: num(product / (DAYS - 1) / (std(one) * std(second)), 2), theory: num(r, 2), ink: "random" },
      { label: "Days with moves in the same direction", value: pct(same / DAYS, 0), theory: pct(sameWay(r), 0), ink: "random" },
      { label: "Daily swing of path 2", value: num(std(second), 2), theory: "1.00", ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Path 1" },
    { mark: "line", ink: "random", label: "Path 2, and the days" },
    { mark: "line", ink: "theory", label: "Holds 95% of the days" },
  ],
});

const PAIRS = 400;
const LONG = 16;
const MONTHS = LONG * 12;
const SWING = 20;

/** Correlated moves do not hold two paths together. */
const leash = scene<{ rho: number; leash: boolean; seed: number }, { x: Float64Array; own: Float64Array; other: Float64Array; gaps: Float64Array[]; sd: Float64Array; link: number }>({
  title: "Correlation is not a leash",
  description:
    "Two shares each swing by 20 points a year, and their moves have a correlation of 0.9. On the left is one such pair over 16 years. On the right are the gaps between the two shares for 60 pairs, with two lines that hold 95 percent of them. The gap is typically 9 points after one year, 18 after four and 36 after sixteen. It never stops growing. If something pulls the two back together, the gap levels off at about 6 points, although the moves have the same correlation as before.",
  initial: { rho: 0.9, leash: false, seed: 33 },
  seconds: 9,
  controls: [
    { slider: "rho", label: "Correlation of the moves", min: 0.5, max: 0.99, step: 0.01, text: (v) => num(v, 2) },
    { toggle: "leash", label: "Something pulls the two together" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two shares each swing by 20 points a year, and their moves have a correlation of 0.9. They start together. After one year the typical gap between them is 9 points. How wide is it after 16 years?",
        min: 0,
        max: 100,
        step: 0.5,
        start: 10,
        truth: 35.8,
        format: (v) => `${num(v, 1)} points`,
        why: "The gap is a Brownian motion itself, with a swing of $20\\sqrt{2(1-0.9)} = 8.9$ points a year. So it grows like $\\sqrt t$, and $\\sqrt{16} = 4$. **Nothing pulls the two back together.**",
      },
      caption: "On the right, the gaps of 60 pairs. They keep spreading.",
    },
    { from: 0, to: 1, params: { rho: 0.99 }, caption: "Now a correlation of 0.99. The gap grows more slowly, and it still grows: 2.8 points after one year and 11.3 after sixteen. It is a narrower cone, and not a corridor." },
    { from: 0, to: 1, params: { leash: true }, caption: "Again 0.9, but now something pulls the gap back, as a fund that can be swapped for its shares does. The monthly moves have the same correlation as in step 1. **Only the gap shows the difference:** it levels off near 6 points. The correlation did not tell you." },
  ],
  time: { name: "Year", text: (t) => `year ${years(t * LONG)}` },
  world: ({ rho, leash: pulled, seed }) => {
    const rng = createRng(seed);
    const x = range(0, LONG, MONTHS);
    const h = 1 / 12;
    const size = SWING * Math.sqrt(2 * (1 - rho));
    const [keep, fresh] = pulled ? [Math.exp(-h), size * Math.sqrt((1 - Math.exp(-2 * h)) / 2)] : [1, size * Math.sqrt(h)];
    const firsts: Float64Array[] = [];
    const gaps: Float64Array[] = [];
    let [xy, xx, yy] = [0, 0, 0];
    for (let k = 0; k < PAIRS; k++) {
      const first = new Float64Array(MONTHS + 1);
      const gap = new Float64Array(MONTHS + 1);
      for (let i = 1; i <= MONTHS; i++) {
        const z1 = rng.normal();
        const z2 = mixed(rho, z1, rng.normal());
        first[i] = first[i - 1] + SWING * Math.sqrt(h) * z1;
        gap[i] = keep * gap[i - 1] + (fresh * (z1 - z2)) / Math.sqrt(2 * (1 - rho));
        const a = first[i] - first[i - 1];
        const b = a - gap[i] + gap[i - 1];
        xy += a * b;
        xx += a * a;
        yy += b * b;
      }
      firsts.push(first);
      gaps.push(gap);
    }
    // Show a pair whose gap has grown to a typical size and that stays inside the picture.
    const end = pulled ? size / Math.sqrt(2) : size * 4;
    const fits = (k: number) => firsts[k].every((v, i) => Math.abs(v) < 105 && Math.abs(v - gaps[k][i]) < 105);
    const shown = Math.max(0, gaps.findIndex((g, k) => Math.abs(g[MONTHS]) > 0.8 * end && Math.abs(g[MONTHS]) < 1.3 * end && fits(k)));
    return { x, own: firsts[shown], other: firsts[shown].map((v, i) => v - gaps[shown][i]), gaps, sd: x.map((_, i) => std(gaps.map((g) => g[i]))), link: xy / Math.sqrt(xx * yy) };
  },
  panels: ({ x, own, other, gaps }, { rho, leash: pulled }) => {
    const size = SWING * Math.sqrt(2 * (1 - rho));
    const wide = (t: number) => size * (pulled ? Math.sqrt((1 - Math.exp(-2 * t)) / 2) : Math.sqrt(t));
    const top = Math.max(80, 2.1 * size * 4);
    const time = { min: 0, max: LONG, ticks: [0, 4, 8, 12, 16], format: (v: number) => int(v) };
    return [
      chart({
        id: "pair",
        label: "One pair of shares over 16 years",
        height: 320,
        span: 6,
        x: { ...time, label: "Years, one pair" },
        y: { min: -110, max: 110, ticks: [-100, -50, 0, 50, 100], label: "Points since the start", format: (v) => int(v) },
        reveal: true,
        still: (p, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1 });
          p.band(x, own, other, ink.ink3, 0.18);
          p.line(x, own, { color: ink.drift, width: 2 });
          p.line(x, other, { color: ink.random, width: 2 });
        },
      }),
      chart({
        id: "gaps",
        label: "The gap between the two shares, for sixty pairs",
        height: 320,
        span: 6,
        x: { ...time, label: "Years, sixty pairs" },
        y: { min: -top, max: top, label: "Gap between the two, points", format: (v) => int(v) },
        reveal: true,
        still: (p, ink) => {
          for (const gap of gaps.slice(0, 60)) p.line(x, gap, { color: ink.random, width: 1, alpha: 0.45 });
          const fine = range(0, LONG, 300);
          for (const side of [-1.96, 1.96]) p.line(fine, fine.map((t) => side * wide(t)), { color: ink.theory, width: 2.5 });
        },
      }),
    ];
  },
  readouts: ({ sd, link }, { rho, leash: pulled }, t) => {
    const i = Math.round(t * MONTHS);
    const size = SWING * Math.sqrt(2 * (1 - rho));
    const exact = size * (pulled ? Math.sqrt((1 - Math.exp(-2 * t * LONG)) / 2) : Math.sqrt(t * LONG));
    return [
      { label: "Typical gap so far", value: `${num(sd[i], 1)} points`, theory: num(exact, 1), ink: "random" },
      { label: "Typical swing of one share", value: `${num(SWING * Math.sqrt(t * LONG), 1)} points`, ink: "drift" },
      { label: "Correlation of the monthly moves", value: num(link, 2), theory: num(rho, 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Share 1" },
    { mark: "line", ink: "random", label: "Share 2, and the gaps" },
    { mark: "line", ink: "theory", label: "Holds 95% of the gaps" },
  ],
});

export const scenes = { "drift-against-chance": drift, "cloud-and-paths": pair, "not-a-leash": leash };
