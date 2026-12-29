import type { Painter } from "@/lib/engine/draw";
import { chart, phase, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { CALL, different, EACH, FIRST_ELEVEN, type Guard, holds, race, ranges, type Run, welford } from "./maths";

/** The title of a panel that has no axes, in the same place as the title of a chart. */
function heading({ ctx, ink }: Painter, text: string, x = 2, y = 13, color = ink.ink2, align: CanvasTextAlign = "left") {
  ctx.globalAlpha = 1;
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, x, y);
}

const RUNS = 100;

/** Many prices from several threads, with one seed for all threads or one for each. */
const oneSeed = scene<{ threads: number; seeds: string; seed: number }, { runs: Run[]; share: Float64Array }>({
  title: "One seed for all threads",
  description:
    "A hundred prices of a call, one below the other, each drawn as its printed 95% range. Every price comes from several threads with 400 paths each. If all threads start from the same seed, they draw the same numbers, and the printed range is too narrow. With four threads only about 67 of 100 ranges hold the true price, with sixteen about 38. If each thread has a seed of its own, about 95 hold it. On the right, the share of ranges that held is drawn against the number of prices.",
  initial: { threads: 4, seeds: "same", seed: 6 },
  seconds: 10,
  controls: [
    {
      choice: "seeds",
      label: "The threads start from",
      options: [
        { value: "same", label: "one seed for all" },
        { value: "own", label: "a seed for each" },
      ],
    },
    { slider: "threads", label: "Threads", min: 1, max: 16, step: 1, text: (v) => int(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A price comes from four threads, and by mistake all four start from the same seed. The program prints the price with a 95% range. You do this 100 times. How many of the ranges hold the true price, on average?",
        min: 0,
        max: 100,
        start: 95,
        truth: 67,
        format: int,
        why: "Four threads with one seed make the same 400 paths four times. The program believes in 1,600 paths, so its range is half as wide as it should be.",
      },
      caption: "Every orange range has missed. The program printed **95%** each time, and nothing looked wrong.",
    },
    { from: 0, to: 1, params: { seeds: "own" }, caption: "The same work with four different seeds. The ranges are as wide as before. But now the prices scatter only **half as far**, and nearly every range holds the true one." },
    {
      from: 0,
      to: 1,
      params: { threads: 16 },
      predict: {
        question: "One seed again, and now 16 threads. The printed ranges are half as wide as with four. How many of 100 hold the true price?",
        options: ["About 95", "Still about 67", "About 38"],
        answer: 2,
        reveal: "The prices scatter as before, because there are still only 400 different paths. The range is four times too narrow now.",
      },
      caption: "More threads make the answer look **more exact** and leave it as rough as it was.",
    },
  ],
  time: { name: "Prices", text: (t) => `${int(t * RUNS)} of ${RUNS}` },
  world: ({ threads, seeds, seed }) => {
    const runs = ranges(threads, seeds === "same", seed, RUNS);
    const share = new Float64Array(RUNS + 1);
    let held = 0;
    runs.forEach((r, i) => (share[i + 1] = (100 * (held += Number(r.held))) / (i + 1)));
    return { runs, share };
  },
  panels: ({ runs, share }, { threads, seeds }) => {
    const theory = 100 * holds(seeds === "same" ? threads : 1);
    const xs = Float64Array.from({ length: RUNS }, (_, i) => i + 1);
    return [
      chart({
        id: "ranges",
        label: "The printed ranges, one line for each price",
        height: 340,
        span: 7,
        x: { min: 7, max: 14, ticks: [8, 9, 10, 11, 12, 13], label: "Price of the call" },
        y: { min: RUNS + 1, max: 0, ticks: [1, 25, 50, 75, 100], label: "Price number" },
        draw: (p, t, ink) => {
          const n = Math.round(t * RUNS);
          for (let i = 0; i < n; i++) {
            const { mean, half, held } = runs[i];
            p.line([mean - half, mean + half], [i + 1, i + 1], { color: held ? ink.drift : ink.random, width: 2, alpha: held ? 0.6 : 1 });
          }
          p.rule("x", CALL, { color: ink.theory, dash: [6, 4] });
        },
      }),
      chart({
        id: "share",
        label: "Share of the ranges that hold the true price",
        height: 340,
        span: 5,
        scrub: true,
        x: { min: 0, max: RUNS, label: "Prices so far" },
        y: { min: 0, max: 100, ticks: [0, 25, 50, 75, 100], label: "Ranges that held, %", format: (v) => int(v) },
        draw: (p, t, ink) => {
          const n = Math.round(t * RUNS);
          p.rule("y", 95, { color: ink.ink3, dash: [2, 4] });
          if (n) p.rule("y", theory, { color: ink.theory, dash: [6, 4] });
          p.line(xs, share.subarray(1), { color: ink.random, width: 2.75, count: n });
        },
        over: (p, t, ink) => {
          const n = Math.round(t * RUNS);
          if (n) p.dot(n, share[n], ink.random);
          p.note("what the program promises", 99, 97, { align: "right", color: ink.ink3 });
        },
      }),
    ];
  },
  readouts: ({ runs, share }, { threads, seeds }, t) => {
    const n = Math.round(t * RUNS);
    const some = runs.slice(0, n);
    return [
      { label: "Paths the program counts", value: int(400 * threads) },
      { label: "Different paths", value: int(400 * (seeds === "same" ? 1 : threads)), ink: "drift" },
      { label: "Printed range", value: n ? `± ${num(some.reduce((a, r) => a + r.half, 0) / n, 2)}` : "not yet" },
      { label: "Ranges that held", value: n ? `${num(share[n], 0)}%` : "not yet", theory: n ? `${num(100 * holds(seeds === "same" ? threads : 1), 0)}%` : undefined, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Range that holds the price" },
    { mark: "line", ink: "random", label: "Range that misses it" },
    { mark: "dash", ink: "theory", label: "True price, and expected share" },
  ],
});

const N = 12;
const HALF = N / 2;

interface Stream {
  one: ReturnType<typeof welford>;
  two: ReturnType<typeof welford>[];
  xs: number[];
  total: number;
  gap: number;
  bridge: number;
}

/** Numbers arrive one by one. Only the count, the mean and the sum of squares are kept. */
const oneAtATime = scene<{ last: number; way: string }, Stream>({
  title: "A mean that is never recomputed",
  description:
    "Twelve payoffs arrive one after the other. Only their count, their average and their sum of squared distances are kept. On the left, each payoff is a dot, and the running average is a line. On the right, a rectangle shows what the newest payoff adds to the sum of squares: its distance to the old average times its distance to the new one. In the other view, two threads take six payoffs each. Their sums of squares are too small together, and the missing piece comes from the gap between their averages.",
  initial: { last: 22, way: "one" },
  seconds: 10,
  controls: [
    {
      choice: "way",
      label: "The payoffs go to",
      options: [
        { value: "one", label: "one thread" },
        { value: "two", label: "two threads" },
      ],
    },
    { slider: "last", label: "The twelfth payoff", min: 0, max: 40, step: 1, text: (v) => int(v) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Eleven payoffs have the average 10. The twelfth payoff is 22. What is the average of all twelve?",
        min: 0,
        max: 22,
        start: 16,
        truth: 11,
        format: (v) => num(v, 1),
        why: "The new payoff lies 12 above the old average, and it is one of twelve. So the average moves by $12/12 = 1$. The eleven old payoffs are not needed for this.",
      },
      caption: "Each new payoff pulls the average towards itself, by its distance **divided by the count**. The more there are, the weaker the pull.",
    },
    {
      from: 11 / 12,
      to: 1,
      params: { last: 34 },
      predict: {
        question: "Now the twelfth payoff is 34. It is 24 away from the old average of 10 and 22 away from the new one of 12. By how much does the sum of squared distances grow?",
        options: ["24 × 24 = 576", "24 × 22 = 528", "22 × 22 = 484"],
        answer: 1,
        reveal: "One distance is taken before the update and one after it. The rectangle on the right has these two sides.",
      },
      caption: "The rectangle also covers what the **old** payoffs gain, because the average has moved away from them.",
    },
    {
      from: 0,
      to: 1,
      params: { way: "two" },
      predict: {
        question: "Two threads get six of the twelve payoffs each, and each keeps its own average. You add their two sums of squares. Do you get the 242 of a single thread?",
        options: ["Yes, exactly", "No, it is too much", "No, it is too little"],
        answer: 2,
        reveal: "Each thread measures from its own average. The gap between the two averages is missing.",
      },
      caption: "The two threads have 46.8 and 178.8. The gap between their averages adds the missing **16.3**, and the sum is 242.",
    },
  ],
  time: { name: "Payoffs", text: (t, _, { way }) => (way === "two" ? `${2 * Math.min(Math.round((t / 0.8) * HALF), HALF)} of ${N}` : `${Math.round(t * N)} of ${N}`) },
  world: ({ last }) => {
    const xs = [...FIRST_ELEVEN, last];
    const one = welford(xs);
    const two = [welford(xs.slice(0, HALF)), welford(xs.slice(HALF))];
    const gap = two[1][HALF - 1].mean - two[0][HALF - 1].mean;
    return { one, two, xs, total: one.reduce((a, r) => a + r.piece, 0), gap, bridge: (gap * gap * HALF * HALF) / N };
  },
  panels: ({ one, two, xs, total, gap, bridge }, { way }) => {
    const both = way === "two";
    const parts = both ? two : [one];
    const seen = (t: number) => (both ? Math.min(Math.round((t / 0.8) * HALF), HALF) : Math.round(t * N));
    const joined = (t: number) => (both ? phase(t, 0.84, 1) : 0);
    return [
      chart({
        id: "arrivals",
        label: "The payoffs and their running average",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: N + 0.6, ticks: [1, 3, 6, 9, 12], label: "Number of the payoff" },
        y: { min: 0, max: 40, ticks: [0, 10, 20, 30, 40], label: "Payoff" },
        draw: (p, t, ink) => {
          const k = seen(t);
          parts.forEach((part, j) => {
            const at = Array.from({ length: k }, (_, i) => 1 + j * HALF + i);
            p.line(at, part.slice(0, k).map((r) => r.mean), { color: ink.drift, width: 3 });
            if (k > 1) {
              const { x, before } = part[k - 1];
              p.line([j * HALF + k, j * HALF + k], [before, x], { color: ink.random, width: 1.5, dash: [3, 3] });
            }
          });
          if (joined(t) > 0) p.line([1, N], [one[N - 1].mean, one[N - 1].mean], { color: ink.theory, width: 2, dash: [6, 4], alpha: joined(t) });
        },
        over: (p, t, ink) => {
          const k = seen(t);
          parts.forEach((part, j) => {
            for (let i = 0; i < k; i++) p.dot(j * HALF + i + 1, xs[j * HALF + i], ink.random, i === k - 1 ? 5 : 3.5);
            if (k) p.dot(j * HALF + k, part[k - 1].mean, ink.drift, 4);
          });
        },
      }),
      {
        id: "squares",
        label: "What the newest payoff adds to the sum of squares",
        height: 330,
        span: 6,
        draw: (p: Painter, t: number) => {
          const { ctx, w, h, ink } = p;
          const k = seen(t);
          const join = joined(t);
          heading(p, both ? "The piece from the gap between the averages" : "The piece that the newest payoff adds");
          // The rectangle, with one scale for all payoffs of the picture.
          const [left, top, foot] = [2, 26, h - (both ? 128 : 92)];
          const reach = both ? Math.max(Math.abs(gap) * (HALF / 2), 1) : Math.max(...one.map((r) => Math.abs(r.x - r.before)), 1);
          const unit = Math.min((w - 130) / reach, (foot - top - 18) / reach);
          ctx.fillStyle = ink.wash;
          ctx.fillRect(left, top, unit * reach, unit * reach);
          const now = both ? (join > 0 ? { a: Math.abs(gap) * (HALF / 2), b: Math.abs(gap), text: ["the gap, times 3", "the gap"], area: bridge } : null) : k > 1 ? { a: Math.abs(one[k - 1].x - one[k - 1].before), b: Math.abs(one[k - 1].x - one[k - 1].mean), text: ["to the old average", "to the new one"], area: one[k - 1].piece } : null;
          if (now) {
            ctx.globalAlpha = both ? join : 1;
            ctx.fillStyle = ink.random;
            ctx.fillRect(left, top, unit * now.a, unit * now.b);
            const x = left + unit * reach + 10;
            heading(p, `${num(now.a, 2)}  ${now.text[0]}`, x > w - 120 ? w - 120 : x, top + 14);
            heading(p, `× ${num(now.b, 2)}  ${now.text[1]}`, x > w - 120 ? w - 120 : x, top + 32);
            heading(p, `= ${num(now.area, 1)}`, x > w - 120 ? w - 120 : x, top + 50, ink.random);
          }
          // The pieces laid end to end.
          const width = w - 4;
          const row = (y: number, pieces: number[], from = 0) => {
            let at = left + (from / total) * width;
            pieces.forEach((v, i) => {
              const wide = (v / total) * width;
              ctx.globalAlpha = i % 2 ? 0.55 : 0.85;
              ctx.fillStyle = ink.drift;
              ctx.fillRect(at, y, Math.max(wide - 1, 0), 18);
              at += wide;
            });
            ctx.globalAlpha = 1;
          };
          const outline = (y: number) => {
            ctx.strokeStyle = ink.theory;
            ctx.lineWidth = 1.5;
            ctx.setLineDash([6, 4]);
            ctx.strokeRect(left, y, width, 18);
            ctx.setLineDash([]);
          };
          if (!both) {
            const y = h - 46;
            const sum = one.slice(0, k).reduce((a, r) => a + r.piece, 0);
            heading(p, "Sum of squares so far, piece by piece", 2, y - 8);
            row(y, one.slice(0, k).map((r) => r.piece));
            outline(y);
            heading(p, k ? num(sum, 1) : "", 2, y + 34, ink.drift);
          } else {
            const [a, b] = two.map((part) => part.slice(0, k).map((r) => r.piece));
            const sumA = two[0].reduce((s, r) => s + r.piece, 0);
            const sumB = two[1].reduce((s, r) => s + r.piece, 0);
            const y = h - 84;
            heading(p, "Sums of squares of the two threads, end to end", 2, y - 8);
            row(y, a);
            row(y, b, sumA);
            if (join > 0) {
              ctx.globalAlpha = join;
              ctx.fillStyle = ink.random;
              ctx.fillRect(left + ((sumA + sumB) / total) * width, y, (bridge / total) * width, 18);
              ctx.globalAlpha = 1;
            }
            heading(p, "One thread with all twelve", 2, y + 44);
            outline(y + 52);
            if (join > 0) heading(p, num(total, 1), w - 8, y + 66, ink.theory, "right");
          }
        },
      },
    ];
  },
  readouts: ({ one, two, bridge }, { way }, t) => {
    if (way === "two") {
      const k = Math.min(Math.round((t / 0.8) * HALF), HALF);
      const sums = two.map((part) => part.slice(0, k).reduce((a, r) => a + r.piece, 0));
      return [
        { label: "Averages", value: k ? `${num(two[0][k - 1].mean, 2)} and ${num(two[1][k - 1].mean, 2)}` : "not yet", ink: "drift" },
        { label: "Two sums of squares", value: num(sums[0] + sums[1], 1), ink: "drift" },
        { label: "Piece from the gap", value: t >= 0.99 ? num(bridge, 1) : "not yet", ink: "random" },
      ];
    }
    const k = Math.round(t * N);
    const sum = one.slice(0, k).reduce((a, r) => a + r.piece, 0);
    return [
      { label: "Average", value: k ? num(one[k - 1].mean, 2) : "not yet", ink: "drift" },
      { label: "Sum of squares", value: num(sum, 1), ink: "drift" },
      { label: "Standard deviation", value: k > 1 ? num(Math.sqrt(sum / (k - 1)), 2) : "not yet" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Payoff" },
    { mark: "line", ink: "drift", label: "Running average" },
    { mark: "bar", ink: "random", label: "The newest piece" },
    { mark: "dash", ink: "theory", label: "All twelve in one thread" },
  ],
});

const LONGEST = 34;

/** Two threads that take numbers from a generator, with and without a guard. */
const sharedGenerator = scene<{ guard: string; seed: number }, ReturnType<typeof race>>({
  title: "Two threads and one generator",
  description:
    "Two threads take 16 random numbers each and use them. Each thread is a lane, time runs to the right, and each block is one draw. The number in it is the place in the list of random numbers. If both threads share one generator without a guard, they often read the same state and get the same number, drawn in orange. With a lock, all 32 numbers are different, but the threads wait for each other. With a generator for each thread, all numbers are different and nobody waits.",
  initial: { guard: "none", seed: 2 },
  seconds: 10,
  controls: [
    {
      choice: "guard",
      label: "The generator is",
      options: [
        { value: "none", label: "shared, no guard" },
        { value: "lock", label: "shared, with a lock" },
        { value: "own", label: "one for each thread" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two threads take 16 random numbers each from the same generator, at the same time and without a guard. That is 32 draws. How many different numbers do they get in this run?",
        min: 0,
        max: 32,
        start: 32,
        truth: 17,
        format: int,
        why: "A draw reads the state of the generator, works on it and writes it back. Whoever reads before the other has written gets the same number once more.",
      },
      caption: "Orange draws were made **twice**. The pattern depends on who is faster at the moment, so the next run would give another one.",
    },
    {
      from: 0,
      to: 1,
      params: { guard: "lock" },
      predict: {
        question: "A lock lets only one thread at a time use the generator. Now all 32 numbers are different. What does it cost?",
        options: ["Nothing", "The threads wait for each other", "The numbers are less random"],
        answer: 1,
        reveal: "While one thread draws, the other one stands still. The more often they draw, the more they wait.",
      },
      caption: "The dotted stretches are waiting time. The numbers are right, and a good part of the second thread is **wasted**.",
    },
    { from: 0, to: 1, params: { guard: "own" }, caption: "Each thread has its own generator with its own seed, here marked with **a** and **b**. Nothing is shared, so nobody waits and nothing is drawn twice." },
  ],
  time: { name: "Time", text: (t) => `${num(t * LONGEST, 1)} steps` },
  world: ({ guard, seed }) => race(guard as Guard, seed),
  panels: ({ draws }, { guard }) => [
    {
      id: "lanes",
      label: "The draws of the two threads over time",
      height: 280,
      span: 7,
      draw: (p: Painter, t: number) => {
        const { ctx, w, h, ink } = p;
        const now = t * LONGEST;
        const unit = (w - 4) / LONGEST;
        const tall = Math.min((h - 100) / 2, 78);
        const lane = (thread: number) => 34 + thread * (tall + 46);
        heading(p, "Thread 1", 2, lane(0) - 9);
        heading(p, "Thread 2", 2, lane(1) - 9);
        for (const thread of [0, 1]) {
          ctx.fillStyle = ink.wash;
          ctx.fillRect(2, lane(thread), w - 4, tall);
        }
        for (const d of draws) {
          if (d.ask >= now) continue;
          const y = lane(d.thread);
          if (d.from > d.ask + 1e-9) {
            ctx.strokeStyle = ink.ink3;
            ctx.lineWidth = 2;
            ctx.setLineDash([2, 3]);
            ctx.beginPath();
            ctx.moveTo(2 + d.ask * unit, y + tall / 2);
            ctx.lineTo(2 + Math.min(d.from, now) * unit, y + tall / 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          if (d.from >= now) continue;
          const done = d.to <= now;
          ctx.globalAlpha = done ? 1 : 0.35;
          ctx.fillStyle = d.twice && done ? ink.random : ink.drift;
          ctx.fillRect(2 + d.from * unit + 0.5, y, (Math.min(d.to, now) - d.from) * unit - 1, tall);
          ctx.globalAlpha = 1;
          if (done && unit >= 14) {
            ctx.font = `600 11px ${ink.font}`;
            ctx.fillStyle = ink.sheet;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(guard === "own" ? `${"ab"[d.thread]}${(d.value % 100) + 1}` : `${d.value + 1}`, 2 + ((d.from + d.to) / 2) * unit, y + tall / 2);
          }
        }
        // A line joins two draws of the same number.
        ctx.strokeStyle = ink.random;
        ctx.lineWidth = 1.5;
        for (const a of draws)
          for (const b of draws)
            if (a.thread === 0 && b.thread === 1 && a.value === b.value && Math.max(a.to, b.to) <= now) {
              ctx.beginPath();
              ctx.moveTo(2 + ((a.from + a.to) / 2) * unit, lane(0) + tall);
              ctx.lineTo(2 + ((b.from + b.to) / 2) * unit, lane(1));
              ctx.stroke();
            }
        ctx.strokeStyle = ink.ink2;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(2 + now * unit, 24);
        ctx.lineTo(2 + now * unit, lane(1) + tall + 4);
        ctx.stroke();
        heading(p, "Time", w - 2, lane(1) + tall + 20, ink.ink2, "right");
      },
    },
    chart({
      id: "count",
      label: "Draws made and different numbers among them",
      height: 280,
      span: 5,
      scrub: true,
      x: { min: 0, max: LONGEST, ticks: [0, 10, 20, 30], label: "Time" },
      y: { min: 0, max: 2 * EACH + 2, ticks: [0, 8, 16, 24, 32], label: "Numbers" },
      draw: (p, t, ink) => {
        const now = t * LONGEST;
        const ends = draws.map((d) => d.to).filter((x) => x <= now).sort((a, b) => a - b);
        const xs = [0];
        const all = [0];
        const some = [0];
        ends.forEach((x, i) => {
          xs.push(x, x);
          all.push(i, i + 1);
          some.push(some[some.length - 1], different(draws, x));
        });
        xs.push(now);
        all.push(all[all.length - 1]);
        some.push(some[some.length - 1]);
        p.line(xs, all, { color: ink.theory, width: 2, dash: [6, 4] });
        p.line(xs, some, { color: ink.random, width: 2.75 });
      },
    }),
  ],
  readouts: ({ draws, end }, _, t) => {
    const now = t * LONGEST;
    return [
      { label: "Draws made", value: int(draws.filter((d) => d.to <= now).length), ink: "theory" },
      { label: "Different numbers", value: int(different(draws, now)), ink: "random" },
      { label: "Finished after", value: now >= end ? `${num(end, 1)} steps` : "not yet" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "A draw" },
    { mark: "bar", ink: "random", label: "The same number, drawn twice" },
    { mark: "dash", ink: "theory", label: "Draws made" },
  ],
});

export const scenes = { "one-seed-for-all": oneSeed, "mean-never-recomputed": oneAtATime, "two-threads-one-generator": sharedGenerator };
