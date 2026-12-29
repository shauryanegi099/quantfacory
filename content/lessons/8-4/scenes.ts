import type { PanelSpec } from "@/components/engine/Stage";
import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { mean } from "@/lib/quant/stats";
import { average, clubAverage, clubs, densityAfter, exactRuns, luckOf, MONTHS, POINTS, ratio, reachesZero, recipe, SPAN, THETA, type Club, type Run } from "./maths";

const CLUBS = 40;
const [SMALL, LARGE] = [4, 100];
const months = range(0, MONTHS, MONTHS);

/** The members of one club in one month: who stays, who leaves, who is new. */
function crowd(id: string, start: number, club: Club, beginners: number): PanelSpec {
  return {
    id,
    label: `Members of the club that began with ${start}: who stays, who leaves and who is new this month`,
    height: 110,
    span: 6,
    draw(p, t) {
      const i = Math.round(t * MONTHS);
      const { ctx, w, h, ink } = p;
      const [stay, gone, friends] = [club.members[Math.max(i - 1, 0)] - club.gone[i], club.gone[i], club.friends[i]];
      ctx.font = `600 12.5px ${ink.font}`;
      ctx.fillStyle = ink.ink2;
      ctx.fillText(`Began with ${start}, now ${int(club.members[i])}`, 12, 18);
      const step = Math.min(17, Math.sqrt(((w - 24) * (h - 30)) / 170));
      const columns = Math.floor((w - 24) / step);
      const r = step * 0.33;
      const total = stay + gone + friends + (i ? beginners : 0);
      // empty places are tiny dots, so that the two crowds can be compared
      for (let k = 0; k < Math.max(total, 150); k++) {
        const [x, y] = [12 + step * ((k % columns) + 0.5), 32 + step * (Math.floor(k / columns) + 0.5)];
        ctx.beginPath();
        ctx.arc(x, y, k < total ? r : 1.2, 0, 2 * Math.PI);
        if (k >= total) {
          ctx.fillStyle = ink.line;
          ctx.fill();
        } else if (k >= stay && k < stay + gone) {
          ctx.strokeStyle = ink.random;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        } else {
          ctx.fillStyle = k < stay ? ink.ink3 : k < stay + gone + friends ? ink.random : ink.drift;
          ctx.fill();
        }
      }
    },
  };
}

const luckWithTheRoot = scene<{ beginners: number; seed: number }, { small: Club[]; large: Club[] }>({
  title: "Few members, little luck",
  description:
    "Above, the members of a small running club and of a large one stand as dots. Each month some dots turn into empty rings, because a member leaves, and some new orange dots appear, because a member has brought a friend. A few blue dots are beginners who come every month. In the large club about twenty members leave or bring a friend each month, in the small one about one. Below, the sizes of forty small and forty large clubs run over six years. The large ones shake more, and all of them gather around fifty members.",
  initial: { beginners: 2, seed: 8 },
  seconds: 12,
  controls: [{ slider: "beginners", label: "Beginners a month", min: 0, max: 4, step: 1, text: int }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.125,
      guess: {
        question:
          "In a running club, each month every member may bring a friend, or may leave, or may do neither. A club of 100 members changes by about 5 members a month through this luck. How large is the luck of a club with 4 members?",
        min: 0,
        max: 5,
        step: 0.1,
        start: 0.2,
        truth: 1,
        format: (v) => num(v, 1),
        why: "The decisions are independent, so their *variances* add up. With 25 times fewer members the variance is 25 times smaller, and the luck $\\sqrt{25} = 5$ times.",
      },
      caption: "Rings leave, orange dots are friends, blue dots are beginners.",
    },
    { from: 0.125, to: 1, caption: "Two beginners a month lift a small club, and in a large one more members leave than come. All clubs gather around 50. **The luck grows with the root of the size.**" },
    {
      from: 0,
      to: 1,
      params: { beginners: 0 },
      predict: {
        question: "Now no beginners come. What happens to a club that has shrunk to zero?",
        options: ["With some luck it grows again", "It stays at zero for good", "It falls below zero"],
        answer: 1,
        reveal: "Nobody is left who could leave or bring a friend. At zero there is no luck.",
      },
      caption: "One small club after another reaches zero and stays there. **Only a push from outside can lift it off**, and that is what the beginners were.",
    },
  ],
  time: { name: "Months", text: (t) => `month ${int(t * MONTHS)}` },
  world: ({ beginners, seed }) => ({ small: clubs(beginners, SMALL, seed, CLUBS), large: clubs(beginners, LARGE, seed + 1, CLUBS) }),
  panels: ({ small, large }, { beginners }) => [
    crowd("small", SMALL, small[0], beginners),
    crowd("large", LARGE, large[0], beginners),
    chart({
      id: "sizes",
      label: "Members of forty small and forty large clubs over six years",
      height: 290,
      scrub: true,
      x: { min: 0, max: MONTHS, ticks: [0, 12, 24, 36, 48, 60, 72], label: "Months" },
      y: { min: 0, max: 150, ticks: [0, 50, 100, 150], label: "Members" },
      reveal: true,
      still: (p, ink) => {
        for (const c of [...large, ...small]) p.line(months, c.members, { color: ink.random, width: 1, alpha: 0.3 });
        for (const c of [large[0], small[0]]) p.line(months, c.members, { color: ink.random, width: 2.5 });
      },
      draw: (p, _, ink) => {
        for (const start of [SMALL, LARGE]) p.curve((m) => clubAverage(beginners, start, m), { color: ink.drift, width: 3 });
      },
    }),
  ],
  readouts: ({ small, large }, _, t) => {
    const i = Math.round(t * MONTHS);
    const swing = (c: Club) => ({ label: `Luck a month with ${int(c.members[i])} members`, value: `± ${num(luckOf(c.members[i]), 1)}`, ink: "random" as const });
    return [
      swing(small[0]),
      swing(large[0]),
      { label: "Clubs from 4 that are at zero", value: `${small.filter((c) => c.members[i] === 0).length} of ${CLUBS}`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Friends and leavers, and the sizes they make" },
    { mark: "line", ink: "drift", label: "Beginners, and the average size" },
  ],
});

const RUNS = 400;
const years = range(0, SPAN, POINTS);
const HIGH = 0.2;

const touchZero = scene<{ xi: number; start: number; seed: number }, { all: Run[] }>({
  title: "Does it ever touch zero?",
  description:
    "On the left, forty paths of a variance run over two years. Each is pulled back to 0.04. Where a path reaches zero for the first time, a dot is set on the ground. With large luck most paths get a dot, and all of them leave the ground again. With small luck no path gets one, however near it comes. On the right all four hundred variances of the moment are piled up with their exact distribution. With large luck the pile is steepest right at zero, with small luck it falls to nothing there.",
  initial: { xi: 0.6, start: 0.04, seed: 9 },
  seconds: 11,
  controls: [
    { slider: "xi", label: "Luck ξ", min: 0.2, max: 1, step: 0.1, text: (v) => num(v, 1) },
    { slider: "start", label: "Variance at the start", min: 0.01, max: 0.09, step: 0.01, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question:
          "The variance of a share is usually 0.04, a volatility of 20%, and it stands there today. It is pulled back at a speed of 2 a year, with a luck of $0.6\\sqrt v$. Out of 100 such paths, how many touch zero within one year?",
        min: 0,
        max: 100,
        start: 10,
        truth: 75,
        format: int,
        why: "Near zero the luck shrinks, but only with the root. Here it wins against the pull: $\\xi^2 = 0.36$ is more than $2\\kappa\\theta = 0.16$.",
      },
      caption: "A dot marks the first touch of zero. No path stays there, because the pull lifts it off at once.",
    },
    {
      from: 0,
      to: 1,
      params: { xi: 0.3 },
      predict: {
        question: "Half of that luck, 0.3. How many of 100 touch zero within two years?",
        options: ["About 40", "About 10", "None"],
        answer: 2,
        reveal: "Now $\\xi^2 = 0.09$ is less than $2\\kappa\\theta = 0.16$. That is Feller's condition, and it means none at all.",
      },
      caption: "Not one dot, and more time would not bring one. The pile on the right falls to nothing at zero.",
    },
    { from: 0, to: 1, params: { xi: 0.4 }, caption: "Exactly at the border, $\\xi^2 = 0.16 = 2\\kappa\\theta$. Paths come very near to zero, and still none arrives." },
    { from: 0, to: 1, params: { xi: 0.5 }, caption: "A little more luck, 0.5, and the dots are back: about three in four within two years. **Feller's condition is a border and not a matter of degree.**" },
  ],
  time: { name: "Years", text: (t) => `year ${num(t * SPAN, 2)}` },
  world: ({ xi, start, seed }) => ({ all: exactRuns(xi, start, seed, RUNS) }),
  panels: ({ all }, { xi, start }) => {
    const tick = (t: number) => Math.round(t * POINTS);
    return [
      chart({
        id: "paths",
        label: "Forty paths of the variance over two years, with the first touch of zero",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: SPAN, ticks: [0, 0.5, 1, 1.5, 2], label: "Years" },
        y: { min: 0, max: HIGH, ticks: [0, 0.04, 0.08, 0.12, 0.16, 0.2], label: "Variance", format: (v) => num(v, 2) },
        reveal: true,
        still: (p, ink) => {
          for (const r of all.slice(0, 40)) p.line(years, r.x, { color: ink.random, width: 1, alpha: 0.35 });
        },
        draw: (p, _, ink) => {
          p.rule("y", THETA, { color: ink.theory, width: 1.5 });
          p.curve((s) => average(start, s), { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => {
          for (const r of all.slice(0, 40)) if (r.touch <= tick(t)) p.dot(years[r.touch], 0, ink.random, 4.5);
        },
      }),
      chart({
        id: "pile",
        label: "Where all 400 variances are now, with the exact distribution",
        height: 340,
        span: 5,
        x: { min: 0, max: HIGH, ticks: [0, 0.04, 0.08, 0.12, 0.16, 0.2], label: "Variance", format: (v) => num(v, 2) },
        y: { min: 0, max: 45, ticks: [], label: "400 variances now" },
        draw: (p, t, ink) => {
          const i = Math.max(tick(t), 1);
          const bars = histogram(all.map((r) => r.x[i]), 0, HIGH, 50);
          p.bars(bars.left, bars.width, bars.density, ink.random, { alpha: 0.7, gap: 0.5 });
          p.curve((v) => densityAfter(Math.max(v, 0.0004), start, years[i], xi), { points: 200, color: ink.theory, width: 2.5 });
          p.rule("x", average(start, years[i]), { color: ink.drift, width: 2, dash: [] });
        },
      }),
    ];
  },
  readouts: ({ all }, { xi, start }, t) => {
    const i = Math.round(t * POINTS);
    return [
      { label: "Have touched zero", value: pct(all.filter((r) => r.touch <= i).length / RUNS, 0), theory: pct(reachesZero(start, years[i], xi), 0), ink: "random" },
      { label: "Average variance", value: num(mean(all.map((r) => r.x[i])), 3), theory: num(average(start, years[i]), 3), ink: "drift" },
      { label: "Feller's condition, 2κθ against ξ²", value: `${ratio(xi) > 1 - 1e-9 ? "holds" : "fails"}, ${num(0.16, 2)} against ${num(xi * xi, 2)}`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Variances, with their first touch of zero" },
    { mark: "line", ink: "drift", label: "Average" },
    { mark: "line", ink: "theory", label: "Exact distribution, and the usual level" },
  ],
});

const MANY = 600;

const repairs = scene<{ how: string; steps: string; seed: number }, { all: Float64Array[]; lost: Int32Array }>({
  title: "The root of a negative number",
  description:
    "A computer simulates the variance in steps. On the left forty of its paths run over a year. In the first recipe a path ends with a dot as soon as a step has put it below zero, because the next step would need the root of a negative number. After a year only one path in four is left, and it does not help to take smaller steps. The survivors are those that stayed high, and so their average is twice the right one. In the second recipe paths are mirrored at zero, and the average is still too high. In the third the step sees zero in place of a negative value, and the average is right. On the right the values are piled up beside the exact distribution.",
  initial: { how: "naive", steps: "12", seed: 9 },
  seconds: 10,
  controls: [
    {
      choice: "how",
      label: "Below zero",
      options: [
        { value: "naive", label: "the path fails" },
        { value: "mirror", label: "mirror it" },
        { value: "floor", label: "let the step see 0" },
      ],
    },
    {
      choice: "steps",
      label: "Steps",
      options: [
        { value: "12", label: "monthly" },
        { value: "52", label: "weekly" },
        { value: "252", label: "daily" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "The same variance with the luck 0.6, simulated in monthly steps. If a step lands below zero, the next one needs the root of a negative number, and the path is lost. Out of 100 paths, how many are lost within a year?",
        min: 0,
        max: 100,
        start: 10,
        truth: 73,
        format: int,
        why: "The true path touches zero in 75 of 100 cases. A walk in steps does not stop there, it steps over.",
      },
      caption: "Dots mark the lost paths.",
    },
    {
      from: 0,
      to: 1,
      params: { steps: "252" },
      predict: {
        question: "Daily steps in place of monthly ones. How many are lost now?",
        options: ["Hardly any, the steps are finer", "About a third", "Just as many"],
        answer: 2,
        reveal: "About 75 again. Finer steps follow the true path more closely, and the true path goes to zero.",
      },
      caption: "Look at the average of the paths that are left: **about twice the truth**. The low ones have been thrown away.",
    },
    { from: 0, to: 1, params: { how: "mirror", steps: "12" }, caption: "Put every fall below zero back up. No path is lost, but each repair adds a little, and the average is still too high." },
    { from: 0, to: 1, params: { how: "floor", steps: "12" }, caption: "Let the step *see* 0 but remember the true value. No luck, only the pull, until the path is above zero again. The average is right, even with monthly steps." },
  ],
  time: { name: "Year", text: (t) => `month ${num(12 * t, 0)}` },
  world: ({ how, steps, seed }) => {
    const all = recipe(how, 0.6, Number(steps), seed, MANY);
    return { all, lost: Int32Array.from(all, (x) => { const i = x.findIndex(Number.isNaN); return i < 0 ? 1e9 : i; }) };
  },
  panels: ({ all, lost }, { steps }) => {
    const n = Number(steps);
    const time = range(0, 1, n);
    return [
      chart({
        id: "walks",
        label: "Forty simulated variances over one year",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Years" },
        y: { min: 0, max: HIGH, ticks: [0, 0.04, 0.08, 0.12, 0.16, 0.2], label: "Variance", format: (v) => num(v, 2) },
        reveal: true,
        still: (p, ink) => {
          for (let k = 0; k < 40; k++) p.line(time, all[k], { color: ink.random, width: 1.2, alpha: lost[k] > n ? 0.6 : 0.25, count: Math.min(lost[k], n + 1) });
        },
        draw: (p, _, ink) => p.curve((s) => average(THETA, s), { color: ink.drift, width: 3 }),
        over: (p, t, ink) => {
          for (let k = 0; k < 40; k++) if (lost[k] <= t * n + 1e-9) p.dot(time[lost[k]], 0, ink.random, 4);
        },
      }),
      chart({
        id: "left",
        label: "The simulated variances that are left, with the exact distribution",
        height: 330,
        span: 5,
        x: { min: 0, max: HIGH, ticks: [0, 0.04, 0.08, 0.12, 0.16, 0.2], label: "Variance", format: (v) => num(v, 2) },
        y: { min: 0, max: 60, ticks: [], label: "Paths that are left" },
        draw: (p, t, ink) => {
          const i = Math.max(1, Math.round(t * n));
          const now = all.map((x) => x[i]).filter((v) => !Number.isNaN(v));
          const bars = histogram(now, 0, HIGH, 40);
          p.bars(bars.left, bars.width, bars.density, ink.random, { alpha: 0.7, gap: 0.5 });
          p.curve((v) => densityAfter(Math.max(v, 0.0004), THETA, time[i], 0.6), { points: 200, color: ink.theory, width: 2.5 });
          if (now.length) p.rule("x", mean(now), { color: ink.random, width: 2.5, dash: [] });
          p.rule("x", THETA, { color: ink.drift, width: 2, dash: [] });
        },
      }),
    ];
  },
  readouts: ({ all }, { steps }, t) => {
    const now = all.map((x) => x[Math.round(t * Number(steps))]).filter((v) => !Number.isNaN(v));
    return [
      { label: "Paths lost", value: pct(1 - now.length / MANY, 0), theory: "0%", ink: "random" },
      { label: "Average of the others", value: now.length ? num(mean(now), 3) : "none left", theory: num(THETA, 3), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Simulated, and their average" },
    { mark: "line", ink: "drift", label: "True average" },
    { mark: "line", ink: "theory", label: "Exact distribution" },
  ],
});

export const scenes = { "luck-with-the-root": luckWithTheRoot, "does-it-touch-zero": touchZero, "root-of-a-negative": repairs };
