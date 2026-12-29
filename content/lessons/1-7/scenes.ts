import { chart, range, scene } from "@/lib/engine/scene";
import { compact, int, num } from "@/lib/format";
import { bestLine, BILLS, boldLine, FIT, HOURS, LEAST, logLikelihood, raised, SPREAD, squares, sumXX, through, type Line } from "./maths";

const along = (l: Line, x: number) => l.a + l.b * x;

/** The line of the first animation: it turns about the middle of the data, or slides up from the best place. */
const turned = (mode: string, t: number): Line => (mode === "turn" ? through(67 * t) : { a: FIT.a + 40 * t, b: FIT.b });

const onALine = scene<{ mode: string }, { at: Float64Array; sum: Float64Array }>({
  title: "Squares on a line",
  description: "Five bills are drawn as dots over the hours of work. A line turns about the middle of the dots, and on the distance from each dot to the line stands a square. The squares shrink while the line turns towards the dots, are smallest at a slope of 33.5 and grow again after that. A second chart traces the total area against the slope: a bowl with one lowest point.",
  initial: { mode: "turn" },
  seconds: 7,
  controls: [
    {
      choice: "mode",
      label: "Move the line",
      options: [
        { value: "turn", label: "Turn it" },
        { value: "lift", label: "Lift it" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "A flat line runs through the middle of five bills. The squares on its misses have a total area of 11,450. Now you turn the line until the area is as small as it can be. What is left?",
        min: 0,
        max: 9000,
        step: 10,
        start: 4000,
        truth: 228,
        format: (v) => int(v),
        why: "Only 2% is left. The hours of work explain nearly all the differences between the bills. What remains are the misses $2, -6.5, 10, -8.5, 3$.",
      },
      caption: "The squares shrink while the line turns towards the dots.",
    },
    { from: 0.5, to: 1, caption: "Turn it further, and the squares grow again. The total is a **bowl** with one lowest point. Whoever stands in the bowl and walks downhill in small steps always ends at the same line." },
    {
      from: 0,
      to: 1,
      params: { mode: "lift" },
      predict: { question: "The slope is now the best one, and the line slides up by 10. By how much does the total area grow?", options: ["By 500", "By 50", "Not at all: some misses get smaller"], answer: 0, reveal: "The misses add up to zero, so $5 \\times 10^2 = 500$ comes on top and nothing cancels it." },
      caption: "Twice as far up costs four times as much. Lifting and turning both lead into the same bowl.",
    },
  ],
  time: { name: "Line", text: (t, _, { mode }) => (mode === "turn" ? `slope ${num(67 * t, 1)}` : `${num(40 * t, 0)} too high`) },
  world: ({ mode }) => {
    const at = range(0, 1, 120);
    return { at, sum: at.map((t) => squares(HOURS, BILLS, turned(mode, t))) };
  },
  panels: ({ at, sum }, { mode }) => {
    const wide = mode === "turn" ? 67 : 40;
    return [
      chart({
        id: "line",
        label: "The bills over the hours, a line, and a square on every miss",
        height: 330,
        span: 6,
        x: { min: 0, max: 6, label: "Hours of work", ticks: [0, 1, 2, 3, 4, 5] },
        y: { min: 0, max: 270, label: "Bill" },
        draw: (p, t, ink) => {
          const line = turned(mode, t);
          const { ctx } = p.p;
          for (let i = 0; i < 5; i++) {
            const [x, y, foot] = [p.x(HOURS[i]), p.y(BILLS[i]), p.y(along(line, HOURS[i]))];
            const side = Math.abs(foot - y);
            ctx.globalAlpha = 0.3;
            ctx.fillStyle = ink.random;
            ctx.fillRect(i < 2 ? x : x - side, Math.min(y, foot), side, side);
            ctx.globalAlpha = 1;
            p.line([HOURS[i], HOURS[i]], [BILLS[i], along(line, HOURS[i])], { color: ink.random, width: 2 });
          }
          p.line([0, 6], [along(FIT, 0), along(FIT, 6)], { color: ink.theory, dash: [6, 4], width: 1.75 });
          p.line([0, 6], [along(line, 0), along(line, 6)], { color: ink.drift, width: 3 });
        },
        over: (p, _, ink) => HOURS.forEach((h, i) => p.dot(h, BILLS[i], ink.random, 5.5)),
      }),
      chart({
        id: "bowl",
        label: "Total area of the squares while the line moves",
        height: 330,
        span: 6,
        margin: { left: 58 },
        x: { min: 0, max: wide, label: mode === "turn" ? "Slope of the line" : "Line too high by" },
        y: { min: 0, max: 12000, label: "Total area of the squares", format: (v) => int(v) },
        draw: (p, t, ink) => {
          const n = Math.max(2, Math.round(t * 120) + 1);
          p.line(at.map((v) => v * wide), sum, { color: ink.ink3, width: 1.25, dash: [3, 4], alpha: 0.6 });
          p.line(at.map((v) => v * wide), sum, { color: ink.random, width: 2.75, count: n });
          p.rule("x", mode === "turn" ? FIT.b : 0, { color: ink.theory });
        },
        over: (p, t, ink) => p.dot(t * wide, squares(HOURS, BILLS, turned(mode, t)), ink.random, 6),
      }),
    ];
  },
  readouts: (_, { mode }, t) => {
    const line = turned(mode, t);
    return [
      { label: "Total area", value: num(squares(HOURS, BILLS, line), 1), ink: "random" },
      { label: "Smallest possible area", value: num(LEAST, 1), ink: "theory" },
      { label: "Your line", value: `${num(line.a, 1)} + ${num(line.b, 1)} × hours`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Bills, with the square of each miss" },
    { mark: "line", ink: "drift", label: "Your line" },
    { mark: "dash", ink: "theory", label: "Best line" },
  ],
});

const FROM = 22;
const SPAN = 24;
const slopeAt = (t: number) => FROM + SPAN * t;
const when = (b: number) => (b - FROM) / SPAN;
const spreadAt = (t: number) => 2.5 + 17.5 * t;
const TOP = logLikelihood(FIT, SPREAD);
const setting = (vary: string, t: number): [Line, number] => (vary === "slope" ? [through(slopeAt(t)), SPREAD] : [FIT, spreadAt(t)]);
const share = (vary: string, t: number) => Math.exp(logLikelihood(...setting(vary, t)) - TOP);

const onBells = scene<{ vary: string }, { at: Float64Array; like: Float64Array }>({
  title: "Bells on a line",
  description: "On the line stands a sideways bell curve at each of the five hours. It says how likely each bill is under this line, and a mark shows how high the bell is at the bill that came. The second chart shows the five heights multiplied, as a share of the best possible value. While the line turns away from the bills, each height falls a little and the product collapses. When the spread of the bells changes instead, the product is highest at 6.7.",
  initial: { vary: "slope" },
  seconds: 8,
  controls: [
    {
      choice: "vary",
      label: "Change",
      options: [
        { value: "slope", label: "The slope" },
        { value: "spread", label: "The width of the bells" },
      ],
    },
  ],
  steps: [
    {
      from: when(FIT.b),
      to: when(40),
      guess: {
        question: "The best line charges 33.5 an hour. Another line charges 40, and also runs through the middle of the bills. How many times less likely does it make the five bills?",
        min: 1,
        max: 400,
        start: 3,
        truth: 104,
        format: (v) => `${int(v)} times`,
        why: "No bill is further than 2.3 spreads from the new line, and that sounds harmless. But the bills came **together**, so the five heights are multiplied, and the losses with them.",
      },
      caption: "Follow the marks on the bells while the line turns.",
    },
    { from: 0, to: 1, caption: "All slopes from 22 to 46. The product has one peak, at 33.5. That is the same line that has the smallest squares, and this is no accident." },
    {
      from: 0,
      to: 1,
      params: { vary: "spread" },
      predict: { question: "Now the line stays, and the bells get wider. The misses are 2, −6.5, 10, −8.5 and 3. Which width makes them most likely?", options: ["As narrow as possible", "The root of the average square, 6.7", "The largest miss, 10"], answer: 1, reveal: "Narrow bells miss the bills. Wide bells are flat and give no bill a high value." },
      caption: "Too narrow is punished much harder than too wide. A model that is too sure of itself loses.",
    },
  ],
  time: { name: "Model", text: (t, _, { vary }) => (vary === "slope" ? `slope ${num(slopeAt(t), 1)}` : `spread ${num(spreadAt(t), 1)}`) },
  world: ({ vary }) => {
    const at = range(0, 1, 160);
    return { at, like: at.map((t) => share(vary, t)) };
  },
  panels: ({ at, like }, { vary }) => {
    const place = vary === "slope" ? slopeAt : spreadAt;
    const xs = at.map(place);
    return [
      chart({
        id: "bells",
        label: "The line with a sideways bell curve at each hour, and the bills",
        height: 330,
        span: 6,
        x: { min: 0.5, max: 6.2, label: "Hours of work", ticks: [1, 2, 3, 4, 5] },
        y: { min: 40, max: 260, label: "Bill" },
        draw: (p, t, ink) => {
          const [line, s] = setting(vary, t);
          p.line([0, 6.5], [along(line, 0), along(line, 6.5)], { color: ink.drift, width: 2.5 });
          const { ctx } = p.p;
          const wide = 0.78 * Math.min(1.25, SPREAD / s);
          HOURS.forEach((h, i) => {
            const m = along(line, h);
            const bell = (y: number) => h + wide * Math.exp(-((y - m) ** 2) / (2 * s * s));
            const ys = range(m - 3.6 * s, m + 3.6 * s, 60);
            ctx.beginPath();
            ys.forEach((y) => ctx.lineTo(p.x(bell(y)), p.y(y)));
            ctx.closePath();
            ctx.globalAlpha = 0.28;
            ctx.fillStyle = ink.theory;
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.strokeStyle = ink.theory;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            p.line([h, bell(BILLS[i])], [BILLS[i], BILLS[i]], { color: ink.random, width: 3.5 });
          });
        },
        over: (p, _, ink) => HOURS.forEach((h, i) => p.dot(h, BILLS[i], ink.random, 5)),
      }),
      chart({
        id: "likelihood",
        label: "Likelihood of the five bills as a share of the best",
        height: 330,
        span: 6,
        margin: { left: 50 },
        x: { min: xs[0], max: xs[160], label: vary === "slope" ? "Slope" : "Spread of the bells" },
        y: { min: 0, max: 1.08, label: "Likelihood, best = 1", ticks: [0, 0.25, 0.5, 0.75, 1] },
        draw: (p, t, ink) => {
          p.line(xs, like, { color: ink.ink3, width: 1.25, dash: [3, 4], alpha: 0.6 });
          const n = Math.max(2, Math.round(t * 160) + 1);
          p.area(xs.subarray(0, n), like.subarray(0, n), ink.theory, 0.18);
          p.line(xs, like, { color: ink.theory, width: 2.75, count: n });
          p.rule("x", vary === "slope" ? FIT.b : SPREAD, { color: ink.theory, alpha: 0.6 });
        },
        over: (p, t, ink) => p.dot(place(t), share(vary, t), ink.random, 6),
      }),
    ];
  },
  readouts: (_, { vary }, t) => {
    const [line, s] = setting(vary, t);
    const less = 1 / share(vary, t);
    return [
      { label: "Less likely than the best by", value: less > 1e4 ? `${compact(less)} times` : `${num(less, less < 10 ? 1 : 0)} times`, ink: "random" },
      { label: "Sum of squared misses", value: num(squares(HOURS, BILLS, line), 0) },
      { label: "Log-likelihood", value: num(logLikelihood(line, s), 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "The line" },
    { mark: "band", ink: "theory", label: "What the model expects" },
    { mark: "line", ink: "random", label: "Height of the bell at each bill" },
  ],
});

const EXTRA = 250;
const badBill = scene<{ which: string }, { by: Float64Array; square: Float64Array; bold: Float64Array }>({
  title: "One strange bill",
  description: "One of the five bills rises by up to 250, because a lamp was bought on that visit. The line with the smallest squares follows it: with the last bill its slope climbs from 33.5 to 83.5 and its price for coming falls below zero. The line with the smallest absolute misses moves a little and then stops. The second chart traces both slopes against the size of the extra amount.",
  initial: { which: "4" },
  seconds: 7,
  controls: [
    {
      choice: "which",
      label: "The lamp is on the bill for",
      options: [
        { value: "0", label: "1 hour" },
        { value: "2", label: "3 hours" },
        { value: "4", label: "5 hours" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The bill for five hours also contains a lamp for 250, and nobody told you. The best line said 33.5 for an hour. What does it say now?",
        min: 20,
        max: 120,
        step: 0.5,
        start: 38,
        truth: 83.5,
        format: (v) => num(v, 1),
        why: "Squares make a large miss count far more than a small one, so the line runs after the strange bill. It even says that the electrician *pays* you 55.5 for coming.",
      },
      caption: "The blue line follows the strange bill. The other one lets it go.",
    },
    {
      from: 0,
      to: 1,
      params: { which: "2" },
      predict: { question: "Now the lamp is on the bill in the middle, for three hours. What happens to the slope of the least squares line?", options: ["It rises by 50 as well", "Nothing", "It falls"], answer: 1, reveal: "The strange bill pulls both halves of the line up by the same amount." },
      caption: "The slope is safe, but every prediction is now 50 too high. The harm of a strange value depends on **where** it stands.",
    },
    { from: 0, to: 1, params: { which: "0" }, caption: "The lamp is on the shortest visit. According to least squares, every extra hour now makes the bill *cheaper*. The other line moves as well, and then stops." },
  ],
  time: { name: "Lamp", text: (t) => `lamp for ${int(EXTRA * t)}` },
  world: ({ which }) => {
    const by = range(0, EXTRA, 125);
    const lines = Array.from(by, (v) => raised(Number(which), v));
    return { by, square: Float64Array.from(lines, (y) => bestLine(HOURS, y).b), bold: Float64Array.from(lines, (y) => boldLine(HOURS, y).b) };
  },
  panels: ({ by, square, bold }, { which }) => [
    chart({
      id: "bills",
      label: "The bills with two fitted lines",
      height: 330,
      span: 6,
      x: { min: 0, max: 6, label: "Hours of work", ticks: [0, 1, 2, 3, 4, 5] },
      y: { min: -70, max: 490, label: "Bill" },
      draw: (p, t, ink) => {
        const y = raised(Number(which), EXTRA * t);
        const [a, b] = [bestLine(HOURS, y), boldLine(HOURS, y)];
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        p.line([0, 6], [along(b, 0), along(b, 6)], { color: ink.theory, width: 2.75, dash: [8, 4] });
        p.line([0, 6], [along(a, 0), along(a, 6)], { color: ink.drift, width: 3 });
      },
      over: (p, t, ink) => raised(Number(which), EXTRA * t).forEach((v, i) => p.dot(HOURS[i], v, ink.random, i === Number(which) ? 7 : 5)),
    }),
    chart({
      id: "slopes",
      label: "Slope of both lines against the price of the lamp",
      height: 330,
      span: 6,
      x: { min: 0, max: EXTRA, label: "Price of the lamp", ticks: [0, 50, 100, 150, 200, 250] },
      y: { min: -20, max: 90, label: "Price of an hour, as fitted", ticks: [-20, 0, 20, 40, 60, 80] },
      draw: (p, t, ink) => {
        const n = Math.max(2, Math.round(t * 125) + 1);
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        p.line(by, bold, { color: ink.theory, width: 2.75, dash: [8, 4], count: n });
        p.line(by, square, { color: ink.drift, width: 3, count: n });
      },
      over: (p, t, ink) => {
        const i = Math.round(t * 125);
        p.dot(by[i], bold[i], ink.theory);
        p.dot(by[i], square[i], ink.drift);
      },
    }),
  ],
  readouts: (_, { which }, t) => {
    const y = raised(Number(which), EXTRA * t);
    const [a, b] = [bestLine(HOURS, y), boldLine(HOURS, y)];
    const i = Number(which);
    return [
      { label: "Hour, least squares", value: num(a.b, 1), theory: num(FIT.b + ((HOURS[i] - 3) * EXTRA * t) / sumXX(HOURS), 1), ink: "drift" },
      { label: "Hour, least absolute misses", value: num(b.b, 1), ink: "theory" },
      { label: "Coming, least squares", value: num(a.a, 1), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Least squares: normal misses" },
    { mark: "dash", ink: "theory", label: "Least absolute misses" },
    { mark: "dot", ink: "random", label: "Bills" },
  ],
});

export const scenes = { "squares-on-a-line": onALine, "bells-on-a-line": onBells, "one-strange-bill": badBill };
