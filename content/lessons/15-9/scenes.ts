import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { bestFor, bills, DAYS, diary, errorOfPull, EXPIRIES, FEE, JUMP, missAt, PULLS, quantile, RATE, refits, total, TRUTH, vol, type Three } from "./maths";

const spread = (values: number[]) => Math.sqrt(values.reduce((a, b) => a + b * b, 0) / Math.max(values.length, 1));
const shown = (t: number, n: number) => Math.min(Math.floor(t * n), n);

const JOBS = 60;
interface Bills {
  sets: ReturnType<typeof bills>;
}
const pivot = scene<{ apart: number; error: number; seed: number }, Bills>({
  title: "A line on a pivot",
  description:
    "On the left the bill of a plumber against the length of the job. Three bills for jobs near three hours are redrawn sixty times with new errors, and a line is fitted each time. All lines pass close to the same point at three hours and fan out on both sides, as if they turned on a pivot. On the right each fit is a dot: the fee to the right, the price of an hour upwards. The dots lie along a falling line: a high fee goes with a cheap hour. If one job is much shorter and one much longer, the fan closes and the dots draw together.",
  initial: { apart: 0.5, error: 5, seed: 1 },
  seconds: 7,
  controls: [
    { slider: "apart", label: "Hours between the jobs", min: 0.25, max: 2.5, step: 0.25, text: (v) => num(v, 2) },
    { slider: "error", label: "Error of a bill", min: 1, max: 10, step: 0.5, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A plumber charges a fee for coming and a price per hour. You have three bills, for jobs of 2.5, 3 and 3.5 hours. Each is off by about 5, at random. You fit a line. By how much is the fitted fee typically off?",
        min: 0,
        max: 40,
        step: 1,
        start: 5,
        truth: 21,
        format: (v) => num(v, 0),
        why: "The fee is the bill for a job of 0 hours, far from all three. A small tilt of the line moves it a lot. **The line turns on a pivot at three hours.**",
      },
      caption: "The fee is the bill for a job of 0 hours, far from all three bills. **A small tilt moves it a lot.**",
    },
    {
      params: { error: 2.5 },
      from: 0,
      to: 1,
      predict: { question: "The plumber writes better bills: each is off by only 2.5. What happens to the miss of the fee?", options: ["It is half as large", "It is a quarter as large", "It stays the same"], answer: 0, reveal: "The fee is now off by about 11." },
      caption: "**Half the error, half the miss.** The dots still lie along the same line: the direction of the trouble has not changed, only its length.",
    },
    {
      params: { apart: 2.5 },
      from: 0,
      to: 1,
      predict: { question: "Back to errors of 5. But now the jobs last 0.5, 3 and 5.5 hours. What happens to the miss of the fee?", options: ["It is about 5", "It is still about 21", "It is about 11"], answer: 0, reveal: "A short job shows the fee nearly alone, and then the price of an hour follows." },
      caption: "Three bills as bad as before, and the fee is off by only 5. **It matters more where you look than how well you look.**",
    },
  ],
  time: { name: "Sets of bills", text: (t) => `${shown(t, JOBS)} sets` },
  world: ({ apart, error, seed }) => ({ sets: bills(seed, apart, error, JOBS) }),
  panels: ({ sets }, { apart }) => [
    chart({
      id: "lines",
      label: "Fitted lines through three bills, against the hours of the job",
      height: 330,
      span: 7,
      x: { min: 0, max: 8, ticks: [0, 2, 4, 6, 8], label: "Hours" },
      y: { min: 0, max: 450, ticks: [0, 100, 200, 300, 400], label: "Bill" },
      draw: (p, t, ink) => {
        const n = shown(t, JOBS);
        for (let i = 0; i < n; i++) p.line([0, 8], [sets[i].fee, sets[i].fee + 8 * sets[i].rate], { color: ink.random, width: 1, alpha: i === n - 1 ? 1 : 0.35 });
        p.line([0, 8], [FEE, FEE + 8 * RATE], { color: ink.theory, width: 2.5 });
        const last = sets[Math.max(n - 1, 0)];
        if (n > 0) last.y.forEach((y, k) => p.dot(3 + (k - 1) * apart, y, ink.ink, 4));
      },
    }),
    chart({
      id: "pairs",
      label: "Fitted fee and fitted price of an hour, one dot for each set of bills",
      height: 330,
      span: 5,
      x: { min: -40, max: 160, ticks: [0, 60, 120], label: "Fee" },
      y: { min: 0, max: 80, ticks: [0, 20, 40, 60, 80], label: "Price of an hour" },
      draw: (p, t, ink) => {
        for (let i = 0; i < shown(t, JOBS); i++) p.dot(sets[i].fee, sets[i].rate, ink.random, 3.5);
        p.dot(FEE, RATE, ink.theory, 5);
      },
    }),
  ],
  legend: [
    { mark: "line", ink: "random", label: "Fitted" },
    { mark: "line", ink: "theory", label: "The plumber's true prices" },
    { mark: "dot", ink: "ink", label: "The last three bills" },
  ],
  readouts: ({ sets }, { apart, error }, t) => {
    const n = shown(t, JOBS);
    const seen = sets.slice(0, n);
    return [
      { label: "Typical miss of the fee", value: n < 10 ? "not yet" : num(spread(seen.map((s) => s.fee - FEE)), 1), theory: t === 1 ? num(missAt(0, apart, error), 1) : undefined, ink: "random" },
      { label: "Typical miss for a job of 3 hours", value: n < 10 ? "not yet" : num(spread(seen.map((s) => s.fee + 3 * s.rate - FEE - 3 * RATE)), 1), theory: t === 1 ? num(missAt(3, apart, error), 1) : undefined },
    ];
  },
});

const FITS = 150;
const months = range(0.5, 36, 71);
interface Fits {
  list: Three[];
  curves: number[][];
  truth: number[];
}
const valleyLine = range(0.3, 7, 90);
const valleyFar = Array.from(valleyLine, (k) => 100 * Math.sqrt(bestFor(k)[2]));
const expiries = (longest: string) => (longest === "12" ? EXPIRIES : [...EXPIRIES, Number(longest) / 12]);
const middle = (values: number[], digits: number) => `${num(quantile(values, 0.05), digits)} to ${num(quantile(values, 0.95), digits)}`;
const valley = scene<{ show: string; until: string; longest: string; points: number; seed: number }, Fits>({
  title: "The valley of good fits",
  description:
    "A model with three numbers is fitted to six quotes. The quotes are drawn 150 times with new small errors. In the first picture each fit is a dot: the pull to the right, the long-run volatility upwards. The dots do not form a round cloud around the truth. They lie along a bent valley, from a weak pull with a high long-run volatility to a strong pull with a low one. In the second picture the same 150 fits are drawn as curves of volatility against expiry. Between one and twelve months they lie almost on top of each other. Beyond the longest quote they fan out. With one more quote at five years the dots draw together around the truth.",
  initial: { show: "dots", until: "12", longest: "12", points: 0.2, seed: 8 },
  seconds: 7,
  controls: [
    { choice: "show", label: "Show", options: [{ value: "dots", label: "Parameters" }, { value: "curves", label: "Fitted curves" }] },
    { choice: "until", label: "Curves up to", options: [{ value: "12", label: "12 months" }, { value: "36", label: "36 months" }], when: (p) => p.show === "curves" },
    { choice: "longest", label: "Longest quote", options: [{ value: "12", label: "1 year" }, { value: "24", label: "2 years" }, { value: "60", label: "5 years" }] },
    { slider: "points", label: "Error of a quote, in points", min: 0.05, max: 0.4, step: 0.05, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Six volatilities are quoted, from one month to a year, each off by about 0.2 points. We fit three numbers. One of them is the pull towards the long run, and it is 2. We repeat this 150 times with new errors. One fit in twenty has a pull above which number?",
        min: 1,
        max: 6,
        step: 0.1,
        start: 2.2,
        truth: 4,
        format: (v) => num(v, 1),
        why: "Errors of 0.2 points can double the pull. The dots lie along a **valley**: a weaker pull with a higher long run fits as well as a stronger pull with a lower one.",
      },
      caption: "The dots lie along a **valley**: a weaker pull with a higher long run fits as well as a stronger pull with a lower one.",
    },
    {
      params: { show: "curves" },
      from: 0,
      to: 1,
      predict: { question: "The same 150 fits, now drawn as curves. How far apart are they at six months?", options: ["Several points", "About half a point", "They agree exactly"], answer: 1, reveal: "At six months the middle nine tenths of them lie between 17.7% and 18.1%." },
      caption: "Pulls from below 1 to 4, and curves that nearly coincide. **The fits agree on what was quoted.** They disagree on how to say it in parameters.",
    },
    {
      params: { show: "curves", until: "36" },
      from: 0,
      to: 1,
      predict: { question: "The longest quote is one year. How far apart are the middle nine tenths of the fits at three years?", options: ["About half a point, as before", "About three points", "About twenty points"], answer: 1, reveal: "They reach from about 20% to 23%." },
      caption: "Beyond the last quote the curves fan out. **A good fit says little about a place where nothing was quoted.**",
    },
    {
      params: { longest: "60" },
      from: 0,
      to: 1,
      predict: { question: "One more quote, at five years, as good or bad as the others. What happens to the cloud of parameters?", options: ["It hardly changes: one quote of seven", "It shrinks to about a quarter of its length", "It moves to another place"], answer: 1, reveal: "The typical error of the pull falls from 1.0 to 0.26." },
      caption: "One quote in the right place closes the valley. **At five years the long run stands nearly alone,** and then the short quotes fix the pull.",
    },
  ],
  time: { name: "Fits", text: (t) => `${shown(t, FITS)} fits` },
  world: ({ longest, points, seed }) => {
    const list = refits(seed, FITS, expiries(longest), points);
    return { list, curves: list.map((p) => Array.from(months, (m) => vol(m / 12, p))), truth: Array.from(months, (m) => vol(m / 12, TRUTH)) };
  },
  panels: ({ list, curves, truth }, { show, until }) => [
    show === "curves"
      ? chart({
          id: "curves",
          label: "Volatility against expiry, one curve for each fit",
          height: 340,
          x: { min: 0, max: Number(until), ticks: until === "12" ? [0, 3, 6, 9, 12] : [0, 6, 12, 24, 36], label: "Months to expiry" },
          y: { min: 14, max: 26, ticks: [14, 18, 22, 26], label: "Volatility, %" },
          draw: (p, t, ink) => {
            const count = until === "12" ? 25 : undefined;
            for (let i = 0; i < shown(t, FITS); i++) p.line(months, curves[i], { color: ink.random, width: 1, alpha: 0.35, count });
            if (t > 0) p.line(months, truth, { color: ink.theory, width: 2.5, count: Math.max(Math.round(t * (count ?? months.length)), 2) });
            if (t > 0) for (const T of EXPIRIES) p.dot(12 * T, 100 * Math.sqrt(total(T, TRUTH) / T), ink.ink, 3.5);
          },
        })
      : chart({
          id: "dots",
          label: "Fitted pull and fitted long-run volatility, one dot for each fit",
          height: 340,
          x: { min: 0, max: 7, ticks: [0, 1, 2, 3, 4, 5, 6, 7], label: "Fitted pull" },
          y: { min: 15, max: 45, ticks: [15, 25, 35, 45], label: "Fitted long-run volatility, %" },
          draw: (p, t, ink) => {
            if (t === 1) p.line(valleyLine, valleyFar, { color: ink.theory, width: 2, alpha: 0.8 });
            for (let i = 0; i < shown(t, FITS); i++) p.dot(list[i][1], 100 * Math.sqrt(list[i][2]), ink.random, 3.5);
            p.dot(TRUTH[1], 100 * Math.sqrt(TRUTH[2]), ink.ink, 6);
          },
        }),
  ],
  legend: ({ show }) =>
    show === "curves"
      ? [
          { mark: "line", ink: "random", label: "Fits" },
          { mark: "line", ink: "theory", label: "Truth" },
          { mark: "dot", ink: "ink", label: "Quoted up to a year, without errors" },
        ]
      : [
          { mark: "dot", ink: "random", label: "Fits" },
          { mark: "dot", ink: "ink", label: "Truth" },
          { mark: "line", ink: "theory", label: "Best long run for each pull, quotes up to a year" },
        ],
  readouts: ({ list }, { show, until, longest, points }, t) => {
    const n = shown(t, FITS);
    const seen = list.slice(0, n);
    const at = Number(until) === 12 ? 0.5 : 3;
    if (show === "curves") return [{ label: `Middle 90% at ${at === 3 ? "three years" : "six months"}, %`, value: n < 40 ? "not yet" : middle(seen.map((p) => vol(at, p)), 1), theory: t === 1 ? num(vol(at, TRUTH), 1) : undefined, ink: "random" }];
    return [
      { label: "Middle 90% of the pull", value: n < 40 ? "not yet" : middle(seen.map((p) => p[1]), 1), theory: "2.0", ink: "random" },
      { label: "Middle 90% of the long run, %", value: n < 40 ? "not yet" : middle(seen.map((p) => 100 * Math.sqrt(p[2])), 1), theory: "22.0" },
      { label: "Typical error of the pull, theory", value: t === 1 ? num(errorOfPull(expiries(longest), points), 2) : "not yet" },
    ];
  },
});

const day = range(1, DAYS, DAYS - 1);
interface Diary {
  free: number[];
  kept: number[];
  calm: number;
  wild: number;
}
const offBefore = (pulls: number[]) => spread(pulls.slice(5, JUMP).map((k) => k - PULLS[0]));
const memory = scene<{ change: number; seed: number }, Diary>({
  title: "A fit with a memory",
  description:
    "The fitted pull over sixty days. The true pull is 1.5 for thirty days and 3 afterwards, a step. The fit that starts anew each day jumps wildly around the step, between almost 0 and more than 5. The fit with a penalty on the change from yesterday runs as a calm line close to the truth. After the step it climbs slowly and needs days to arrive. The smaller the change that the penalty allows, the calmer the line and the longer the climb.",
  initial: { change: 0.3, seed: 38 },
  seconds: 8,
  controls: [
    { slider: "change", label: "Change allowed per day", min: 0.1, max: 2, step: 0.1, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Each day a fit is pulled towards yesterday's: changes of the pull of about 0.3 are cheap, larger ones cost more. On day 31 the true pull jumps from 1.5 to 3. After how many days has half of the jump arrived in the fit?",
        min: 0,
        max: 20,
        step: 1,
        start: 1,
        truth: 8,
        format: (v) => `${num(v, 0)} ${Math.round(v) === 1 ? "day" : "days"}`,
        why: "The fit does not know whether today's quotes are news or errors. It believes a little of each day. **Calm on quiet days is paid for with days of delay.**",
      },
      caption: "The fit believes a little of each day. **Calm on quiet days is paid for with days of delay.**",
    },
    {
      params: { change: 1 },
      from: 0,
      to: 1,
      predict: { question: "We allow changes of about 1 a day. What do we get?", options: ["Faster after the jump, and just as calm", "Faster after the jump, and less calm", "Slower and less calm"], answer: 1, reveal: "Half of the jump arrives within two days. On quiet days the pull is off by about 0.5, where it was 0.2 before." },
      caption: "**There is no setting that is best at both.** The right one depends on how much the true pull really moves in a day.",
    },
    {
      params: { change: 0.1 },
      from: 0,
      to: 1,
      predict: { question: "And with 0.1 a day?", options: ["The line is calm, and after thirty days it has not come half of the way", "The line is calm and arrives after ten days", "The line gets nervous"], answer: 0, reveal: "Each day's quotes count for next to nothing." },
      caption: "A very calm line, and wrong for a month. **A parameter that does not move is no proof that nothing has happened.** Look at the misses of the quotes too.",
    },
  ],
  time: { name: "Days", text: (t) => `day ${int(1 + t * (DAYS - 1))}` },
  world: ({ change, seed }) => {
    const free = diary(seed, 0);
    const kept = diary(seed, change);
    return { free, kept, wild: offBefore(free), calm: offBefore(kept) };
  },
  panels: ({ free, kept }) => [
    chart({
      id: "days",
      label: "Fitted pull on each day, with and without a memory",
      height: 340,
      scrub: true,
      x: { min: 1, max: DAYS, ticks: [1, 15, 30, 45, 60], label: "Day" },
      y: { min: 0, max: 7, ticks: [0, 1.5, 3, 5, 7], label: "Fitted pull" },
      draw: (p, t, ink) => {
        const count = Math.max(Math.round(1 + t * (DAYS - 1)), 1);
        p.line(day, free, { color: ink.random, width: 1.2, alpha: 0.6, count });
        for (let i = 0; i < count; i++) p.dot(day[i], free[i], ink.random, 2.5);
        p.line([1, JUMP + 0.5, JUMP + 0.5, DAYS], [PULLS[0], PULLS[0], PULLS[1], PULLS[1]], { color: ink.theory, width: 2, dash: [6, 4] });
        p.line(day, kept, { color: ink.drift, width: 3, count });
      },
    }),
  ],
  legend: [
    { mark: "dot", ink: "random", label: "A new fit each day" },
    { mark: "line", ink: "drift", label: "With a penalty on change" },
    { mark: "dash", ink: "theory", label: "True pull" },
  ],
  readouts: ({ kept, wild, calm }, _, t) => {
    const at = Math.round(1 + t * (DAYS - 1));
    return [
      { label: "Pull today, with a memory", value: num(kept[at - 1], 2), theory: num(PULLS[at > JUMP ? 1 : 0], 1), ink: "drift" },
      { label: "Typical miss on quiet days, new fits", value: at < JUMP ? "not yet" : num(wild, 2), ink: "random" },
      { label: "The same, with a memory", value: at < JUMP ? "not yet" : num(calm, 2) },
    ];
  },
});

export const scenes = { "line-on-a-pivot": pivot, "valley-of-good-fits": valley, "fit-with-a-memory": memory };
