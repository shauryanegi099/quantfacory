import type { Painter } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { absent, HORIZON, LIMIT, LOANS, lossBoxes, P, POOLS, pools, schoolWeeks, sliceLoss, TEACHERS, WEEKS, type Link } from "./maths";

function drawHeads(p: Painter, ill: boolean[], title: string) {
  const { ctx, ink } = p;
  ctx.save();
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = ink.ink2;
  ctx.fillText(title, 2, 13);
  const s = Math.min(p.w / 10, (p.h - 26) / 10);
  const x0 = (p.w - 10 * s) / 2;
  ill.forEach((sick, i) => {
    const x = x0 + (i % 10) * s + s / 2;
    const y = 24 + Math.floor(i / 10) * s;
    ctx.fillStyle = sick ? ink.random : ink.drift;
    ctx.globalAlpha = sick ? 1 : 0.45;
    // head and shoulders
    ctx.beginPath();
    ctx.arc(x, y + s * 0.26, s * 0.16, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y + s * 0.82, s * 0.32, Math.PI, 0);
    ctx.fill();
  });
  ctx.restore();
}

const school = scene<{ waves: boolean; seed: number }, { ill: boolean[][]; count: number[]; wave: boolean[] }>({
  title: "A hundred teachers and the flu",
  description:
    "On the left, one hundred teachers as small figures, those who are absent in a different colour. On the right, the number of absent teachers in each of two hundred weeks as bars, with a line at fifteen above which the school closes. Without flu waves the bars stay between zero and about ten. With flu waves most bars are very low and every fifth one is high, often above the line, although the average is the same.",
  initial: { waves: true, seed: 61 },
  seconds: 10,
  controls: [{ toggle: "waves", label: "Flu comes in waves" }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "On average 5 of 100 teachers are absent. The school closes if more than 15 are. If they fell ill independently, that would be 1 week in 27,000. In truth, 2% are ill in calm weeks and 17% in every fifth week, when the flu is around. In how many of 100 weeks does the school close?",
        min: 0,
        max: 40,
        step: 0.1,
        start: 0,
        truth: 12.9,
        format: (v) => num(v, 1),
        why: "The average is still 5. But in a flu week 17 are absent on average, and in 65 of 100 flu weeks it is more than 15. A fifth of 65 is about 13.",
      },
      caption: "Nobody infects anybody in this picture. The teachers share only the **week**, and that is enough. Look at the many low bars too: in a calm week hardly anybody is missing.",
    },
    { from: 0, to: 1, params: { waves: false }, caption: "The same average without waves. Each teacher is absent in 5% of the weeks, whatever the others do. The bars stay close to 5, and the line at 15 is out of reach." },
    {
      from: 0,
      to: 1,
      params: { waves: true },
      predict: {
        question: "Colleagues take over the lessons of the first five absent teachers without extra pay. Everything above that costs the school. With waves instead of independent absences, do the colleagues have more or less to do?",
        options: ["More", "The same, the average has not changed", "Less"],
        answer: 2,
        reveal: "In the many calm weeks only two or three are missing. In a wave the colleagues still take over only five. On average it is 2.6 a week instead of 4.1.",
      },
      caption: "So the waves help those who stand at the **bottom** and hurt those at the **top**. The average absence is 5 in both cases. Only the way it is divided has changed.",
    },
  ],
  time: { name: "Week", text: (t) => `week ${int(Math.max(1, Math.round(t * WEEKS)))}` },
  world: ({ waves, seed }) => schoolWeeks(waves, seed),
  panels: ({ ill, count, wave }) => {
    const at = (t: number) => Math.max(1, Math.round(t * WEEKS));
    return [
      { id: "heads", label: "The teachers in the present week", height: 330, span: 4, draw: (p, t) => drawHeads(p, ill[at(t) - 1], `Week ${at(t)}: ${count[at(t) - 1]} absent`) },
      chart({
        id: "weeks",
        label: "Absent teachers in each week",
        height: 330,
        span: 8,
        scrub: true,
        x: { min: 0, max: WEEKS, label: "Week" },
        y: { min: 0, max: 32, label: "Absent teachers" },
        draw: (p, t, ink) => {
          const n = at(t);
          const all = range(0, n - 1, Math.max(n - 1, 1)).slice(0, n);
          p.bars(all.filter((i) => !wave[i]), 1, count.filter((_, i) => i < n && !wave[i]), ink.drift, { gap: 0.6 });
          p.bars(all.filter((i) => wave[i]), 1, count.filter((_, i) => i < n && wave[i]), ink.random, { gap: 0.6 });
          p.rule("y", LIMIT + 0.5, { color: ink.random });
          p.rule("y", TEACHERS * P, { color: ink.theory });
        },
        over: (p, _, ink) => p.note("the school closes", WEEKS, LIMIT + 0.5, { dx: -2, dy: -7, align: "right", color: ink.random }),
      }),
    ];
  },
  readouts: ({ count }, { waves }, t) => {
    const seen = count.slice(0, Math.max(1, Math.round(t * WEEKS)));
    const mean = (f: (k: number) => number) => seen.reduce((s, k) => s + f(k), 0) / seen.length;
    return [
      { label: "Absent, average", value: num(mean((k) => k), 1), theory: "5.0", ink: "drift" },
      { label: "Weeks with a closed school", value: pct(mean((k) => +(k > LIMIT)), 1), theory: pct(absent(waves, (k) => +(k > LIMIT)), waves ? 1 : 3), ink: "random" },
      { label: "Taken over by colleagues", value: num(mean((k) => Math.min(k, 5)), 1), theory: num(absent(waves, (k) => Math.min(k, 5)), 1) },
    ];
  },
  legend: ({ waves }) => [
    { mark: "bar", ink: "drift", label: waves ? "Calm week" : "Week" },
    ...(waves ? [{ mark: "bar" as const, ink: "random" as const, label: "Flu week" }] : []),
    { mark: "dash", ink: "theory", label: "Average" },
  ],
});

/** One pool loan by loan, and the losses of eighty pools. */
const together = scene<{ rho: number; shown: string; seed: number }, { final: number[]; sorted: Float64Array[]; shown: Float64Array; order: number[] }>({
  title: "Loans that fail together",
  description:
    "On the left, one pool of one hundred loans as squares that light up when a loan defaults, over five years. In the middle, the share of defaulted loans over time for eighty pools, one line each. On the right, how many pools have lost how much. With no correlation all lines stay close to the average. With a high correlation most pools lose almost nothing and a few lose a large part.",
  initial: { rho: 0, shown: "typical", seed: 152 },
  seconds: 10,
  controls: [
    { slider: "rho", label: "Correlation", min: 0, max: 0.9, step: 0.05, text: (v) => num(v, 2) },
    {
      choice: "shown",
      label: "Pool on the left",
      options: [
        { value: "typical", label: "the one in the middle" },
        { value: "worst", label: "the worst of the 80" },
      ],
    },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 1, caption: "Eighty pools, each with 100 loans. Every loan fails within five years with a chance of 5%, and here they fail independently. Some pools lose 3 loans and some 8. It is a quiet business." },
    {
      from: 0,
      to: 1,
      params: { rho: 0.5 },
      predict: {
        question: "Now the loans are linked, with a correlation of 0.5. Each one still fails with a chance of 5%, so the average loss is the same. What does a typical pool lose?",
        options: ["About 5 loans, as before", "Fewer than 5", "More than 5"],
        answer: 1,
        reveal: "A few pools lose more than 25 loans. To keep the average at 5, the others must lose fewer.",
      },
      caption: "More than half of the pools lose at most two loans. An investor who has seen only a few of them would say that these loans are **better** than the independent ones.",
    },
    { from: 0, to: 1, params: { rho: 0.5, shown: "worst" }, caption: "This is the worst of the same eighty pools. Its loans are not worse than the others, and nobody could have seen it in the single loans. **The correlation does not change how much is lost on average. It changes how it is spread: a little in most pools, a great deal in a few.**" },
  ],
  time: { name: "Year", text: (t) => `year ${num(t * HORIZON, 1)}` },
  world: ({ rho, shown, seed }) => {
    const all = pools(rho, seed);
    const final = all.map((x) => x.filter((v) => v < HORIZON).length);
    const order = final.map((_, i) => i).sort((a, b) => final[a] - final[b]);
    return { final, sorted: all.map((x) => Float64Array.from(x).sort()), shown: all[order[shown === "worst" ? POOLS - 1 : POOLS / 2]], order };
  },
  panels: ({ final, sorted, shown, order }, { shown: which }) => {
    const top = Math.max(16, ...final) * 1.08;
    const pick = order[which === "worst" ? POOLS - 1 : POOLS / 2];
    const lost = (x: Float64Array, year: number) => {
      let k = 0;
      while (k < LOANS && x[k] <= year) k++;
      return k;
    };
    const size = top > 40 ? 5 : top > 20 ? 2 : 1;
    const boxes = Math.ceil(top / size);
    return [
      {
        id: "loans",
        label: "One pool of a hundred loans",
        height: 320,
        span: 3,
        draw(p, t) {
          const { ctx, ink } = p;
          ctx.save();
          ctx.font = `500 12px ${ink.font}`;
          ctx.fillStyle = ink.ink2;
          ctx.fillText(`One pool: ${lost(sorted[pick], t * HORIZON)} of 100 failed`, 2, 13);
          const s = Math.min(p.w / 10, (p.h - 26) / 10);
          const x0 = (p.w - 10 * s) / 2;
          shown.forEach((year, i) => {
            const failed = year <= t * HORIZON;
            ctx.fillStyle = failed ? ink.random : ink.drift;
            ctx.globalAlpha = failed ? 1 : 0.35;
            ctx.fillRect(x0 + (i % 10) * s + 1.5, 24 + Math.floor(i / 10) * s + 1.5, s - 3, s - 3);
          });
          ctx.restore();
        },
      },
      chart({
        id: "paths",
        label: "Loans that have failed so far, in eighty pools",
        height: 320,
        span: 5,
        scrub: true,
        x: { min: 0, max: HORIZON, label: "Year" },
        y: { min: 0, max: top, label: "Failed loans, 80 pools" },
        draw: (p, t, ink) => {
          const now = t * HORIZON;
          const path = (x: Float64Array) => {
            const xs = [0];
            const ys = [0];
            for (let k = 0; k < LOANS && x[k] <= now; k++) {
              xs.push(x[k], x[k]);
              ys.push(k, k + 1);
            }
            xs.push(now);
            ys.push(ys[ys.length - 1]);
            return [xs, ys] as const;
          };
          sorted.forEach((x, i) => i !== pick && p.line(...path(x), { color: ink.random, width: 1, alpha: 0.35 }));
          p.curve((y) => LOANS * (1 - (1 - P) ** (y / HORIZON)), { color: ink.theory, dash: [6, 4], to: now, width: 2.25 });
          p.line(...path(sorted[pick]), { color: ink.drift, width: 2.5 });
        },
      }),
      chart({
        id: "boxes",
        label: "How many pools have lost how much",
        height: 320,
        span: 4,
        x: { min: 0, max: boxes * size, label: "Failed loans so far" },
        y: { min: 0, max: 82, label: "Number of pools", ticks: [0, 20, 40, 60, 80] },
        draw: (p, t, ink) => {
          const heights = new Float64Array(boxes);
          for (const x of sorted) heights[Math.min(Math.floor(lost(x, t * HORIZON) / size), boxes - 1)]++;
          p.bars(Array.from(heights, (_, i) => i * size), size, heights, ink.random, { gap: 1.5, alpha: 0.85 });
        },
      }),
    ];
  },
  readouts: ({ sorted }, _, t) => {
    const now = sorted.map((x) => x.filter((v) => v <= t * HORIZON).length);
    return [
      { label: "Failed loans, average pool", value: num(now.reduce((a, b) => a + b, 0) / POOLS, 1), theory: num(LOANS * (1 - (1 - P) ** t), 1), ink: "random" },
      { label: "Pools with at most two", value: int(now.filter((k) => k <= 2).length), ink: "random" },
      { label: "Pools with more than 20", value: int(now.filter((k) => k > 20).length), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "One pool" },
    { mark: "line", ink: "drift", label: "The pool on the left" },
    { mark: "dash", ink: "theory", label: "Average over all pools" },
  ],
});

const LOWEST = 0.01;
const HIGHEST = 0.88;
const rhoAt = (t: number) => LOWEST + (HIGHEST - LOWEST) * t;
const STEPS = 44;
const SIZE = 0.025;

/** The loss distribution, and what it means for a low and for a safe slice. */
const twoSlices = scene<{ link: string }, { rho: Float64Array; low: Float64Array; safe: Float64Array; lowN: Float64Array; safeN: Float64Array }>({
  title: "One correlation, two opposite wishes",
  description:
    "The correlation rises from left to right in time. The first panel shows how likely each loss of a very large pool is. The hill at 5 percent melts into a peak at zero and a long tail. The second panel shows the average loss of the lowest slice, which falls as the correlation rises. The third shows the average loss of the safe slice, which rises. A switch changes the normal link to a t link, with which the safe slice loses a lot even at a low correlation.",
  initial: { link: "normal" },
  seconds: 10,
  controls: [
    {
      choice: "link",
      label: "Link between the loans",
      options: [
        { value: "normal", label: "normal" },
        { value: "t", label: "t with 4 degrees of freedom" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1 / 3,
      predict: {
        question: "A very large pool loses 5% on average. One investor carries the first 5% of losses, another carries only what is above 20%. The correlation goes up. Who is glad?",
        options: ["Neither, more risk is worse for all", "The one with the first losses", "The one with the losses above 20%"],
        answer: 1,
        reveal: "The first investor can lose no more than everything, and that was nearly certain before. Now there are good years.",
      },
      caption: "At first the pool loses 5% almost for sure, so the low slice is as good as gone. With a correlation of 0.3 it loses 54% on average. The safe slice, which nothing could reach, now loses 0.47%.",
    },
    { from: 1 / 3, to: 1, caption: "Further up, the pool becomes one large bet. Either nearly nothing fails, or a great part. The average of the whole pool is 5% all the way. **Correlation only moves losses from the low slice up to the safe one.**" },
    { from: 0, to: 1 / 3, params: { link: "t" }, caption: "The same correlations with a t link. All loans now share a second kind of shock, one that makes every bad number worse. Even near zero correlation, the safe slice loses 0.3% on average. **A small correlation is no promise of safety. It depends on the link.**" },
  ],
  time: { name: "Correlation", text: (t) => `correlation ${num(rhoAt(t), 2)}` },
  world: ({ link }) => {
    const rho = range(LOWEST, HIGHEST, STEPS);
    const lowN = rho.map((r) => sliceLoss(r, 0, 0.05));
    const safeN = rho.map((r) => sliceLoss(r, 0.2, 1));
    const other = link === "t";
    return { rho, lowN, safeN, low: other ? rho.map((r) => sliceLoss(r, 0, 0.05, "t")) : lowN, safe: other ? rho.map((r) => sliceLoss(r, 0.2, 1, "t")) : safeN };
  },
  panels: ({ rho, low, safe, lowN, safeN }, { link }) => {
    const x = { min: 0, max: 0.9, ticks: [0, 0.3, 0.6, 0.9], label: "Correlation" };
    const curve = (id: string, label: string, ys: Float64Array, normal: Float64Array, max: number, ink: "drift" | "random") =>
      chart({
        id,
        label,
        height: 320,
        span: 4,
        scrub: true,
        x,
        y: { min: 0, max, label, format: (v) => pct(v, max < 0.1 ? 1 : 0) },
        draw: (p, t, inks) => {
          if (link === "t") p.line(rho, normal, { color: inks.theory, dash: [6, 4], width: 1.75 });
          if (t > 0) p.line(rho, ys, { color: inks[ink], width: 1.5, alpha: 0.3 });
          p.clip(() => p.line(rho, ys, { color: inks[ink], width: 2.75 }), p.x(rhoAt(t)));
        },
        over: (p, t, inks) => {
          const f = t * STEPS;
          const i = Math.min(Math.floor(f), STEPS - 1);
          p.dot(rhoAt(t), ys[i] + (f - i) * (ys[i + 1] - ys[i]), inks[ink], 5.5);
        },
      });
    return [
      chart({
        id: "losses",
        label: "How likely each loss of the pool is",
        height: 320,
        span: 4,
        x: { min: 0, max: 0.6, ticks: [0, 0.2, 0.4, 0.6], label: "Loss of the pool", format: (v) => pct(v, 0) },
        y: { min: 0, max: 1, label: "Chance of each box", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          p.area([0, 0.05], [1, 1], ink.drift, 0.14);
          p.area([0.2, 0.6], [1, 1], ink.random, 0.12);
          const chance = lossBoxes(rhoAt(t), SIZE, link as Link);
          p.bars(Array.from({ length: 24 }, (_, i) => i * SIZE), SIZE, chance, ink.ink2, { gap: 1.5, alpha: 0.85 });
        },
        over: (p, _, ink) => {
          p.note("low", 0.025, 0.93, { align: "center", color: ink.drift });
          p.note("safe slice", 0.4, 0.93, { align: "center", color: ink.random });
        },
      }),
      curve("low", "Low slice, 0 to 5%: average loss", low, lowN, 1, "drift"),
      curve("safe", "Safe slice, above 20%: average loss", safe, safeN, 0.045, "random"),
    ];
  },
  readouts: ({ low, safe }, _, t) => {
    const f = t * STEPS;
    const i = Math.min(Math.floor(f), STEPS - 1);
    const at = (ys: Float64Array) => ys[i] + (f - i) * (ys[i + 1] - ys[i]);
    return [
      { label: "Low slice loses", value: pct(at(low), 0), ink: "drift" },
      { label: "Safe slice loses", value: pct(at(safe), 2), ink: "random" },
      { label: "Whole pool loses", value: "5.0%", ink: "theory" },
    ];
  },
  legend: ({ link }) => [
    { mark: "line", ink: "drift", label: "Low slice" },
    { mark: "line", ink: "random", label: "Safe slice" },
    ...(link === "t" ? [{ mark: "dash" as const, ink: "theory" as const, label: "The same with a normal link" }] : []),
  ],
});

export const scenes = { "wave-of-absence": school, "loans-fall-together": together, "two-slices": twoSlices };
