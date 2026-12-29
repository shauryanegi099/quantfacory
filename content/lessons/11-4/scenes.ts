import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { drawSurface } from "@/lib/engine/surface";
import { num } from "@/lib/format";
import { butterfly, DROPS, fourChanges, grams, HIGH, ink, LEFT, LOW, RIVER, TICKS, WING, worth, type Claim } from "./maths";

type View = "bridge" | "boat" | "all";
const HALF = 20;

const river = scene<{ view: View; flow: number; seed: number }, { drops: ReturnType<typeof ink> }>({
  title: "Ink in a river, seen from a bridge and from a boat",
  description:
    "A river from above with a cloud of ink in it, and below it the amount of ink per metre as a histogram. Seen from the bridge, the cloud drifts downstream, spreads and fades. Seen from a boat that drifts with the water, the cloud stays in the middle, and only spreads and fades. If the faded ink is counted as well, the cloud only spreads, and the total stays at one hundred grams.",
  initial: { view: "bridge", flow: RIVER.flow, seed: 5 },
  seconds: 8,
  controls: [
    {
      choice: "view",
      label: "Look from",
      options: [
        { value: "bridge", label: "the bridge" },
        { value: "boat", label: "the boat" },
        { value: "all", label: "the boat, faded ink counted" },
      ],
    },
    { slider: "flow", label: "The river flows, metres a minute", min: 0, max: 3, step: 0.5, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "100 grams of ink fall from a bridge into a river that flows 2 metres a minute. The ink spreads, and it fades continuously, at a rate of 5% a minute. A post stands 20 metres downstream. After 8 minutes, how many grams of ink are there per metre of river at the post?",
        min: 0,
        max: 20,
        step: 0.1,
        start: 9,
        truth: 3.5,
        format: (v) => `${num(v, 1)} g`,
        why: "The middle of the cloud has come 16 metres, so the post is 4 metres ahead of it. And a third of the ink has faded.",
      },
      caption: "From the bridge, three things happen at once: the ink drifts, it spreads, and it fades.",
    },
    {
      from: 0,
      to: 1,
      params: { view: "boat" },
      predict: {
        question: "Now you sit in a boat that drifts with the water. What does the ink do, seen from there?",
        options: ["It moves downstream, but more slowly", "It only spreads and fades", "It stays as it was poured"],
        answer: 1,
        reveal: "The water, the ink and the boat all drift together. The drift has gone from the picture.",
      },
      caption: "It is the bridge and the post that move now. **The drift has not been solved. It has been removed, by choosing where to look from.**",
    },
    { from: 0, to: 1, params: { view: "all" }, caption: "Now count all ink that was poured, faded or not. The total stays at 100 grams, and the cloud **only spreads**. That is the heat equation, and we know its solution. To get back to the post, take away the faded third and add the 16 metres." },
  ],
  time: { name: "Time", text: (t) => `minute ${num(t * RIVER.minutes, 1)}` },
  world: ({ seed }) => ({ drops: ink(seed) }),
  panels: ({ drops }, { view, flow }) => {
    const min = view === "bridge" ? 10 - HALF : -HALF;
    const x = { min, max: min + 2 * HALF, ticks: Array.from(range(min, min + 2 * HALF, 4)) };
    const shift = (minute: number) => (view === "bridge" ? flow * minute : 0);
    return [
      {
        id: "river",
        label: "The river from above",
        height: 130,
        draw: (p, t) => {
          const { ctx, w, h } = p;
          const minute = t * RIVER.minutes;
          const at = (v: number) => ((v - min) / (2 * HALF)) * (w - 24) + 12;
          const [up, down] = [26, h - 14];
          ctx.save();
          ctx.fillStyle = p.ink.drift;
          ctx.globalAlpha = 0.12;
          ctx.fillRect(0, up, w, down - up);
          // Ripples that move with the water.
          ctx.strokeStyle = p.ink.drift;
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 1.5;
          const water = view === "bridge" ? flow * minute : 0;
          for (let k = -20; k < 30; k++) {
            const px = at(k * 4 + water + (k % 2 ? 1 : 0));
            const py = up + 14 + ((k * 37) % 5) * ((down - up - 28) / 4) * Math.sign(k || 1);
            if (px < -20 || px > w + 20 || py < up || py > down) continue;
            ctx.beginPath();
            ctx.moveTo(px - 9, py);
            ctx.quadraticCurveTo(px, py - 4, px + 9, py);
            ctx.stroke();
          }
          ctx.globalAlpha = 0.75;
          ctx.fillStyle = p.ink.random;
          const i = Math.round(t * TICKS);
          for (const d of drops) {
            if (view !== "all" && d.fades < minute) continue;
            ctx.beginPath();
            ctx.arc(at(d.path[i] + shift(minute)), up + 10 + d.lane * (down - up - 20), 1.7, 0, 2 * Math.PI);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
          const back = view === "bridge" ? 0 : flow * minute;
          ctx.font = `600 12px ${p.ink.font}`;
          ctx.textAlign = "center";
          for (const [name, place] of [["bridge", 0], ["post", RIVER.post]] as const) {
            const px = at(place - back);
            if (px < 14 || px > w - 14) continue;
            ctx.fillStyle = p.ink.ink2;
            ctx.fillRect(px - (name === "bridge" ? 3 : 1), up - 4, name === "bridge" ? 6 : 2, down - up + 8);
            ctx.fillText(name, px, up - 10);
          }
          if (view !== "bridge") {
            const [bx, by] = [at(0), down - 12];
            ctx.fillStyle = p.ink.ink;
            ctx.beginPath();
            ctx.moveTo(bx - 14, by - 4);
            ctx.lineTo(bx + 14, by - 4);
            ctx.lineTo(bx + 8, by + 5);
            ctx.lineTo(bx - 8, by + 5);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        },
      },
      chart({
        id: "grams",
        label: "Ink per metre of river",
        height: 230,
        x: { ...x, label: view === "bridge" ? "Metres from the bridge" : "Metres from the boat" },
        y: { min: 0, max: 30, ticks: [0, 10, 20, 30], label: view === "all" ? "Grams per metre, faded ink counted" : "Grams per metre" },
        margin: { left: 30 },
        draw: (p, t, c) => {
          const minute = t * RIVER.minutes;
          const i = Math.round(t * TICKS);
          const boxes = new Float64Array(2 * HALF);
          for (const d of drops) {
            if (view !== "all" && d.fades < minute) continue;
            const k = Math.floor(d.path[i] + shift(minute) - min);
            if (k >= 0 && k < boxes.length) boxes[k] += 100 / DROPS;
          }
          p.bars(range(min, min + 2 * HALF, 2 * HALF).subarray(0, 2 * HALF), 1, boxes, c.random, { alpha: 0.65 });
          if (minute > 0.2) p.curve((v) => grams(v, minute, view === "bridge" ? flow : 0, view === "all" ? 0 : RIVER.fade), { color: c.theory, width: 2.5 });
          if (view === "bridge") p.rule("x", RIVER.post, { color: c.ink2 });
        },
      }),
    ];
  },
  readouts: ({ drops }, { view, flow }, t) => {
    const minute = t * RIVER.minutes;
    const i = Math.round(t * TICKS);
    const seen = drops.filter((d) => view === "all" || d.fades >= minute).map((d) => d.path[i] + (view === "bridge" ? flow * minute : 0));
    const mean = seen.reduce((a, b) => a + b, 0) / seen.length;
    const sd = Math.sqrt(seen.reduce((a, b) => a + (b - mean) ** 2, 0) / seen.length);
    return [
      { label: view === "bridge" ? "Middle of the cloud, from the bridge" : "Middle of the cloud, from the boat", value: `${num(Math.abs(mean) < 0.05 ? 0 : mean, 1)} m`, theory: `${num(view === "bridge" ? flow * minute : 0, 1)} m`, ink: "random" },
      { label: "Spread of the cloud", value: `${num(sd, 2)} m`, theory: `${num(Math.sqrt(2 * RIVER.D * minute), 2)} m`, ink: "random" },
      { label: "Ink that is counted", value: `${num((100 * seen.length) / DROPS, 0)} g`, theory: `${num(view === "all" ? 100 : 100 * Math.exp(-RIVER.fade * minute), 0)} g`, ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Ink" },
    { mark: "line", ink: "theory", label: "Theory" },
  ],
});

const PRICES = [50, 75, 100, 150, 200];
const STAGES = [
  { name: "a clock that runs backwards", at: -1 },
  { name: "S in front of the slopes", at: 0 },
  { name: "a loss of interest", at: 1 },
  { name: "a drift", at: 2 },
];
const stage = (t: number, k: number) => ease(phase(t, k / 3 + 0.02, (k + 1) / 3 - 0.04));

const changes = scene<{ r: number; sigma: number }, ReturnType<typeof fourChanges>>({
  title: "Four changes, and what is left",
  description:
    "Price curves of a butterfly with half a year, one year and two years left, and its payoff. First the axis changes from share prices to logarithms, and the curves become nearly symmetric. Then the interest is added back, and the curves grow until all have the same area. Then every curve moves to the right by the drift over its time left, until all of them stand over the payoff. At the end the curves agree with dashed curves that come from the heat equation. A list beside the picture crosses out what disturbs the heat equation, one thing after the other.",
  initial: { r: 10, sigma: 20 },
  seconds: 9,
  controls: [
    { slider: "r", label: "Interest rate, % a year", min: 0, max: 12, step: 1, text: (v) => `${v}%` },
    { slider: "sigma", label: "Volatility", min: 10, max: 30, step: 5, text: (v) => `${v}%` },
  ],
  steps: [
    { from: 0, to: 1 / 3, caption: "The curves are labelled by the time that is left, so the clock already runs the right way. Now measure share prices by their **logarithm**. Equal distances now mean equal percentages, and the volatility is the same everywhere." },
    {
      from: 1 / 3,
      to: 2 / 3,
      predict: {
        question: "The rate is 10%, and the curve with two years left has lost area. The next change multiplies each curve by e to the power of rate times time left. What will the areas do?",
        options: ["All become as large as that of the payoff", "The longest one becomes the largest", "They keep their order"],
        answer: 0,
        reveal: "The two-year curve had 82% of the area, and that was the discount factor and nothing else.",
      },
      caption: "The interest is gone. In the language of heat: **no heat is lost any more**, it only spreads.",
    },
    { from: 2 / 3, to: 1, caption: "Every curve moves by the drift of the log price, $(r - \\frac12\\sigma^2)$ times its time left. Now they all stand over the payoff. The dashed curves come from the **heat equation**, started from the payoff. They agree." },
  ],
  time: { name: "Change", text: (t) => (t <= 1 / 3 ? "2 of 4: logarithms" : t <= 2 / 3 ? "3 of 4: interest" : "4 of 4: drift") },
  world: ({ r, sigma }) => fourChanges(r / 100, sigma / 100),
  panels: ({ x, payoff, curves, drift }, { r }) => {
    const place = (v: number, m: number) => (1 - m) * ((Math.exp(v) - LOW) / (HIGH - LOW)) + (m * (v - Math.log(LOW))) / Math.log(HIGH / LOW);
    return [
      chart({
        id: "curves",
        label: "Price curves in the current coordinates",
        height: 330,
        span: 8,
        x: { min: 0, max: 1, ticks: [], label: "" },
        y: { min: 0, max: WING * 1.08, ticks: [0, 10, 20, 30], label: "Value" },
        margin: { left: 30 },
        draw: (p, t, c) => {
          const [logs, interest, moved] = [0, 1, 2].map((k) => stage(t, k));
          const at = (v: number) => place(v, logs);
          for (const S of PRICES) p.rule("x", at(Math.log(S)), { color: c.line, dash: [], width: 1 });
          p.line(x.map(at), payoff, { color: c.ink2, width: 2 });
          curves.forEach(({ T, price, heat }, k) => {
            const lift = Math.exp((r / 100) * T * interest);
            p.line(x.map((v) => at(v + drift * T * moved)), price.map((v) => v * lift), { color: c.drift, width: 2.5, alpha: 0.45 + 0.27 * k });
            if (moved > 0) p.line(x.map(at), heat, { color: c.theory, width: 2, dash: [5, 5], alpha: moved });
          });
        },
        over: (p, t, c) => {
          const [logs, interest, moved] = [0, 1, 2].map((k) => stage(t, k));
          for (const S of PRICES) p.note(String(S), place(Math.log(S), logs), 0, { dy: 17, align: "center", color: c.ink3, weight: 500 });
          p.note("payoff", place(Math.log(108), logs), butterfly(108, 0, WING, 0.2), { dx: 8, color: c.ink2 });
          curves.forEach(({ T, price }) => {
            let top = 0;
            price.forEach((v, i) => (top = v > price[top] ? i : top));
            p.note(T === 0.5 ? "6 months" : T === 1 ? "1 year" : "2 years", place(x[top] + drift * T * moved, logs), price[top] * Math.exp((r / 100) * T * interest), { dy: -7, align: "center", color: c.drift });
          });
        },
      }),
      {
        id: "list",
        label: "What disturbs the heat equation",
        height: 330,
        span: 4,
        draw: (p, t) => {
          const { ctx, w, ink: c } = p;
          ctx.save();
          ctx.font = `600 12px ${c.font}`;
          ctx.fillStyle = c.ink2;
          ctx.textAlign = "left";
          ctx.fillText("Not in the heat equation", 6, 14);
          STAGES.forEach(({ name, at }, k) => {
            const gone = at < 0 ? 1 : stage(t, at);
            const y = 52 + k * 42;
            ctx.font = `600 14px ${c.font}`;
            ctx.globalAlpha = 1 - 0.55 * gone;
            ctx.fillStyle = c.ink;
            ctx.fillText(name, 6, y);
            const wide = Math.min(ctx.measureText(name).width, w - 12);
            ctx.globalAlpha = 1;
            ctx.strokeStyle = c.random;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(4, y - 5);
            ctx.lineTo(4 + (wide + 4) * gone, y - 5);
            if (gone > 0) ctx.stroke();
          });
          const y = 52 + STAGES.length * 42 + 12;
          ctx.font = `600 12px ${c.font}`;
          ctx.fillStyle = c.ink2;
          ctx.fillText("What stays", 6, y);
          ctx.font = `600 14px ${c.font}`;
          ctx.fillStyle = c.theory;
          ctx.fillText("the spreading", 6, y + 30);
          ctx.restore();
        },
      },
    ];
  },
  readouts: ({ curves, middle, drift }, { r }, t) => {
    const last = curves[LEFT.length - 1];
    const [, interest, moved] = [0, 1, 2].map((k) => stage(t, k));
    let gap = 0;
    if (t === 1) last.heat.forEach((v, i) => (gap = Math.max(gap, Math.abs(v - Math.exp((r / 100) * last.T) * priceAt(last.price, i, (drift * last.T) / (Math.log(HIGH / LOW) / (last.price.length - 1)))))));
    return [
      { label: "Area of the 2-year curve, payoff = 100", value: num(100 * last.area * Math.exp((r / 100) * last.T * interest), 1), ink: "drift" },
      { label: "Its middle", value: num(Math.exp(last.middle + drift * last.T * moved), 1), theory: `payoff ${num(Math.exp(middle), 1)}`, ink: "drift" },
      { label: "Largest gap to the heat equation", value: t === 1 ? num(gap, 2) : "not yet", ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink", label: "Payoff" },
    { mark: "line", ink: "drift", label: "Price, by time left" },
    { mark: "dash", ink: "theory", label: "Heat equation, started from the payoff" },
  ],
});

/** Reads a curve on the grid `by` steps to the left of point i, with a straight line between grid points. */
function priceAt(u: Float64Array, i: number, by: number): number {
  const k = Math.min(Math.max(i - by, 0), u.length - 1.000001);
  const low = Math.floor(k);
  return u[low] + (k - low) * (u[low + 1] - u[low]);
}

const [FROM, UPTO, COLS, ROWS] = [60, 140, 40, 40];
const TOPS: Record<Claim, number> = { butterfly: 10, call: 45, digital: 10 };

const melts = scene<{ claim: Claim; sigma: number; turn: number }, { z: Float64Array[]; S: Float64Array }>({
  title: "A payoff melts back through time",
  description:
    "A surface over two directions: the share price from left to right, and the time left from the back to the front. At the back edge stands the payoff at expiry, a sharp tent. As the clock runs back, the surface grows towards the reader, and the tent sinks and widens until it is a low hill one year before expiry. A line on the surface follows a share price of 100. Beside it, the same slice as a plain curve. A digital payoff starts as a cliff and is smooth at once.",
  initial: { claim: "butterfly", sigma: 20, turn: -28 },
  seconds: 8,
  controls: [
    {
      choice: "claim",
      label: "Payoff",
      options: [
        { value: "butterfly", label: "butterfly 90, 100, 110" },
        { value: "digital", label: "10 if above 100" },
        { value: "call", label: "call at 100" },
      ],
    },
    { slider: "sigma", label: "Volatility", min: 10, max: 60, step: 5, text: (v) => `${v}%` },
    { slider: "turn", label: "Turn the picture", min: -60, max: 60, step: 4, text: (v) => `${v}°` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A butterfly pays 10 if the share ends at exactly 100, less the further away it ends, and nothing below 90 or above 110. The share stands at 100 now, with one year to go and a volatility of 20%. What is the butterfly worth?",
        min: 0,
        max: 10,
        step: 0.01,
        start: 6,
        truth: 1.84,
        format: (v) => num(v, 2),
        why: "In a year the share can go far, and most of the places where it can end pay nothing. The peak of 10 has melted into a low hill.",
      },
      caption: "The back edge is expiry, and the front edge is one year before. The equation runs from the back to the front.",
    },
    {
      from: 0,
      to: 1,
      params: { claim: "digital" },
      predict: {
        question: "This claim pays 10 if the share ends above 100, and nothing otherwise. The payoff has a cliff. What does the price look like one week before expiry?",
        options: ["Still a cliff, a little lower", "A steep slope without any corner", "A slope with small waves on it"],
        answer: 1,
        reveal: "The heat equation removes every corner and every cliff **at once**. After that it only gets flatter.",
      },
      caption: "At the back edge the surface falls straight down. One step further it is already smooth. Before expiry the price has a slope everywhere, even at the cliff, where the payoff has none.",
    },
    {
      from: 0,
      to: 1,
      params: { claim: "butterfly", sigma: 40 },
      predict: {
        question: "The volatility is twice as high now. After which time left has the butterfly melted as far as before in one year?",
        options: ["About 6 months", "About 3 months", "About 1 month"],
        answer: 1,
        reveal: "What counts is $\\sigma^2\\tau$. Twice the volatility needs a quarter of the time.",
      },
      caption: "With 40% the hill has nearly the old height after 3 months, and it keeps sinking. **Volatility and time enter only together**, as $\\sigma^2\\tau$, apart from the interest.",
    },
  ],
  time: { name: "Time left", text: (t) => `${num(12 * t, 1)} months` },
  world: ({ claim, sigma }) => {
    const S = range(FROM, UPTO, COLS);
    return { S, z: Array.from({ length: ROWS + 1 }, (_, i) => S.map((s) => worth(claim, s, i / ROWS, sigma / 100))) };
  },
  panels: ({ z }, { claim, sigma, turn }) => [
    {
      id: "surface",
      label: "The value over share price and time left",
      height: 360,
      span: 7,
      draw: (p, t) => {
        const path = Array.from(range(0, Math.max(Math.round(t * ROWS), 1) / ROWS, 60), (y) => ({ x: (100 - FROM) / (UPTO - FROM), y, z: worth(claim, 100, y, sigma / 100) }));
        drawSurface(p, {
          z,
          zMin: 0,
          zMax: TOPS[claim],
          xLabel: "Share price",
          yLabel: "Time left",
          zLabel: "Value",
          xEnds: [String(FROM), String(UPTO)],
          yEnds: ["0", "1 year"],
          turn,
          shown: Math.max(t, 1 / ROWS),
          color: p.ink.drift,
          path,
          pathColor: p.ink.random,
        });
      },
    },
    chart({
      id: "slice",
      label: "The front edge as a curve",
      height: 360,
      span: 5,
      x: { min: FROM, max: UPTO, ticks: [60, 80, 100, 120, 140], label: "Share price" },
      y: { min: 0, max: TOPS[claim] * 1.06, ticks: claim === "call" ? [0, 10, 20, 30, 40] : [0, 2, 4, 6, 8, 10], label: "Value at the front edge" },
      margin: { left: 30 },
      draw: (p, t, c) => {
        p.curve((s) => worth(claim, s, 0, sigma / 100), { color: c.ink, width: 1.5, dash: [5, 4], points: 640 });
        p.curve((s) => worth(claim, s, t, sigma / 100), { color: c.drift, width: 3, points: 640 });
        p.dot(100, worth(claim, 100, t, sigma / 100), c.random, 5.5);
      },
    }),
  ],
  readouts: (_, { claim, sigma }, t) => [
    { label: "Worth at a share price of 100", value: num(worth(claim, 100, t, sigma / 100), 2), ink: "random" },
    { label: "Spread so far, σ√τ", value: `${num(sigma * Math.sqrt(t), 1)}%` },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Value" },
    { mark: "line", ink: "random", label: "Share price of 100" },
    { mark: "dash", ink: "ink", label: "Payoff at expiry" },
  ],
});

export const scenes = { "ink-in-a-river": river, "four-changes": changes, "payoff-melts-back": melts };
