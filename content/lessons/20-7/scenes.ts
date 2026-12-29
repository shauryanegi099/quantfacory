import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { answer, CORNER, DAYS, follow, garden, largestGap, LEARNED, learned, month, NARROW, PATH, posts, STEPS, target, train, truePrice, WIDE, withBand, worstInside, type Rule } from "./maths";

const MOST = 80;
const FROM = 4;
/** Number of panels at time t: grows by the same factor in equal times. */
const panels = (t: number) => Math.round(FROM * (MOST / FROM) ** t);

/** Straight panels along a curved path. */
const fence = scene<{ corner: boolean; moved: boolean }, { gaps: Float64Array }>({
  title: "Straight panels, curved path",
  description:
    "Left: a garden path seen from above, as a curve, and a fence of straight panels between posts on the path. The number of panels grows from 4 to 80. Right: the largest gap between fence and path for each number of panels, both axes in equal factors. For the smooth path the points stay just below a dashed line of slope minus two: ten times as many panels leave a hundredth of the gap. If the path has a sharp corner between two posts, the gap falls much more slowly. With one post moved onto the corner the old speed is back.",
  initial: { corner: false, moved: false },
  seconds: 9,
  controls: [
    { toggle: "corner", label: "The path has a sharp corner" },
    { toggle: "moved", label: "One post stands on the corner" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A fence of 8 straight panels follows a curved path of 40 metres. The largest gap between fence and path is 14 cm. How many panels do you need to make it about a hundred times smaller?",
        min: 0,
        max: 800,
        step: 5,
        start: 800,
        truth: 80,
        format: (v) => int(v),
        why: "Eighty. A panel of a tenth of the length leaves a hundredth of the gap, because a short piece of a smooth curve is almost straight.",
      },
      caption: "On the right both axes count in factors. The points fall two steps for each step to the right. **Ten times the panels, a hundredth of the gap.**",
    },
    {
      from: 0,
      to: 1,
      params: { corner: true },
      predict: { question: "Now the path has one sharp corner between two posts. How does the gap fall?", options: ["As fast as before", "Much more slowly", "It does not fall at all"], answer: 1, reveal: "Next to a corner no panel is almost straight. There the gap shrinks only with the length of the panel." },
      caption: "One corner spoils the whole fence. In finance the corner is a strike.",
    },
    { from: 0, to: 1, params: { corner: true, moved: true }, caption: "One post moves onto the corner, and the old speed is back. **A network learns two things: how steep the panels are, and where the posts stand.**" },
  ],
  time: { name: "Panels", text: (t) => `${panels(t)} panels` },
  world: ({ corner, moved }) => ({ gaps: Float64Array.from({ length: MOST + 1 }, (_, n) => (n >= FROM ? largestGap(posts(n, corner && moved), corner, 24) : 0)) }),
  panels: ({ gaps }, { corner, moved }) => [
    chart({
      id: "path",
      label: "The path from above, and the fence",
      height: 320,
      span: 7,
      x: { min: 0, max: PATH, label: "Metres along the garden" },
      y: { min: -3, max: corner ? 9 : 3, label: "Metres to the side" },
      draw: (p, t, ink) => {
        const at = posts(panels(t), corner && moved);
        if (corner) p.rule("x", CORNER, { color: ink.ink3, width: 1 });
        p.curve((x) => garden(x, corner), { color: ink.theory, width: 6, alpha: 0.45 });
        p.line(at, at.map((x) => garden(x, corner)), { color: ink.drift, width: 2.25 });
      },
      over: (p, t, ink) => {
        const at = posts(panels(t), corner && moved);
        if (at.length < 45) at.forEach((x) => p.dot(x, garden(x, corner), ink.drift, at.length < 20 ? 4 : 2.5));
      },
    }),
    chart({
      id: "gap",
      label: "Largest gap for each number of panels",
      height: 320,
      span: 5,
      x: { min: Math.log10(FROM), max: Math.log10(MOST), label: "Panels", ticks: [4, 8, 20, 40, 80].map(Math.log10), format: (v) => int(10 ** v) },
      y: { min: -3, max: 0.4, label: "Largest gap", ticks: [-3, -2, -1, 0], format: (v) => ["1 m", "10 cm", "1 cm", "1 mm"][Math.round(-v)] ?? "" },
      draw: (p, t, ink) => {
        const n = panels(t);
        p.curve((x) => Math.log10((2 * Math.PI) ** 2 / 4) - 2 * x, { color: ink.theory, width: 1.75, dash: [6, 4], alpha: t > 0.4 ? Math.min(1, (t - 0.4) * 4) : 0 });
        const { ctx } = p.p;
        ctx.save();
        ctx.fillStyle = ink.drift;
        for (let k = FROM; k <= n; k++) {
          ctx.beginPath();
          ctx.arc(p.x(Math.log10(k)), p.y(Math.log10(gaps[k])), 2.6, 0, 7);
          ctx.fill();
        }
        ctx.restore();
      },
    }),
  ],
  readouts: ({ gaps }, _, t) => {
    const n = panels(t);
    const cm = (v: number) => (v >= 1 ? `${num(v, 2)} m` : v >= 0.01 ? `${num(100 * v, 1)} cm` : `${num(1000 * v, 1)} mm`);
    return [
      { label: "Panels", value: int(n) },
      { label: "Largest gap", value: cm(gaps[n]), ink: "drift" },
      { label: "With 4 panels it was", value: cm(gaps[FROM]) },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Path" },
    { mark: "line", ink: "drift", label: "Fence, and its largest gap" },
    { mark: "dash", ink: "theory", label: "Bound of the theorem, smooth path" },
  ],
});

const NETS = 4;
const EDGE = 160;

/** Four networks learn the same prices from different starts. */
const outside = scene<{ reach: string; seed: number }, { paths: Float64Array[][]; half: number }>({
  title: "Outside the box",
  description:
    "Four small networks learn the price of a call with strike 100 from 41 examples. They begin with random numbers and are improved step by step. Left: their answers for share prices from 40 to 160, the true price as a dashed line, and the range with examples in grey. After 30 steps all four lie on the true curve inside the grey range. Outside they turn away: at 160 the price is 60, and they say between 34 and 37. Right: the largest miss inside the range falls ten thousand times, while the miss at 160 stays above 20.",
  initial: { reach: "narrow", seed: 1 },
  seconds: 10,
  controls: [
    {
      choice: "reach",
      label: "Examples between",
      options: [
        { value: "narrow", label: "80 and 120" },
        { value: "double", label: "80 and 120, twice as many" },
        { value: "wide", label: "40 and 160" },
      ],
    },
    { seed: true, label: "New starts" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A network learns the price of a call with strike 100 from 41 examples, with the share between 80 and 120. There it is never wrong by more than half a cent. Now the share is at 160, and the call is worth 60. What does the network say?",
        min: 0,
        max: 80,
        start: 60,
        truth: 35,
        format: (v) => int(v),
        why: "The network has bent curves that fit between 80 and 120. Nothing has told it what comes after that. Four networks from different starts give four different answers, all far too low.",
      },
      caption: "Inside the grey range the four networks agree with the true price and with each other. **Outside they invent.** Nothing in their answer warns you.",
    },
    {
      from: 0,
      to: 1,
      params: { reach: "double" },
      predict: { question: "We give the networks twice as many examples between 80 and 120. What happens at 160?", options: ["The answers move much closer to 60", "Almost nothing changes", "All four networks agree on one wrong number"], answer: 1, reveal: "Better knowledge of one place is not knowledge of another. On the left end some networks even give the call a price below zero." },
      caption: "The orange lines inside the range were good before. The blue lines at 160 stay where they were.",
    },
    {
      from: 0,
      to: 1,
      params: { reach: "wide" },
      caption: "**Only examples from out there repair it.** The price is a larger miss inside: 41 examples and 19 numbers have to cover three times the range.",
    },
  ],
  time: { name: "Training steps", text: (t) => `step ${int(t * STEPS)}` },
  world: ({ reach, seed }) => {
    const half = reach === "wide" ? WIDE : NARROW;
    return { half, paths: Array.from({ length: NETS }, (_, j) => train(seed * 10 + j, half, STEPS, reach === "double" ? 81 : 41)) };
  },
  panels: ({ paths, half }) => {
    const shares = range(40, EDGE, 60);
    const log = (v: number) => Math.log10(Math.max(v, 1e-4));
    const inside = paths.map((p) => p.map((q) => log(worstInside(q, half))));
    const far = paths.map((p) => p.map((q) => log(Math.abs(answer(q, EDGE, half) - truePrice(EDGE)))));
    const steps = range(0, STEPS, STEPS);
    const at = (t: number) => Math.round(t * STEPS);
    return [
      chart({
        id: "prices",
        label: "What four networks say, and the true price",
        height: 330,
        span: 7,
        x: { min: 40, max: EDGE, label: "Share price" },
        y: { min: -10, max: 65, label: "Price of the call" },
        draw: (p, t, ink) => {
          p.band([100 - half, 100 + half], [-10, -10], [65, 65], ink.ink3, 0.18);
          for (const path of paths) p.line(shares, shares.map((s) => answer(path[at(t)], s, half)), { color: ink.random, width: 2, alpha: 0.85 });
          p.line(shares, shares.map(truePrice), { color: ink.theory, width: 2.25, dash: [6, 4] });
        },
      }),
      chart({
        id: "miss",
        label: "Largest miss inside the range, and miss at 160",
        height: 330,
        span: 5,
        x: { min: 0, max: STEPS, label: "Training steps" },
        y: { min: -4, max: 2, label: "Miss", ticks: [-4, -3, -2, -1, 0, 1, 2], format: (v) => (v >= 0 ? int(10 ** v) : String(10 ** Math.round(v))) },
        draw: (p, t, ink) => {
          for (const line of inside) p.line(steps, line, { color: ink.random, width: 2, count: at(t) + 1 });
          for (const line of far) p.line(steps, line, { color: ink.drift, width: 2, count: at(t) + 1 });
        },
      }),
    ];
  },
  readouts: ({ paths, half }, _, t) => {
    const now = paths.map((p) => p[Math.round(t * STEPS)]);
    const far = now.map((q) => answer(q, EDGE, half));
    return [
      { label: "Largest miss inside, first network", value: num(worstInside(now[0], half), 3), ink: "random" },
      { label: "At 160, first network", value: num(far[0], 1), theory: num(truePrice(EDGE), 1), ink: "drift" },
      { label: "At 160, all four", value: `${num(Math.min(...far), 0)} to ${num(Math.max(...far), 0)}`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Networks (left), miss inside the range (right)" },
    { mark: "line", ink: "drift", label: "Miss at 160" },
    { mark: "dash", ink: "theory", label: "True price" },
    { mark: "band", ink: "ink3", label: "Range with examples" },
  ],
});

/** Delta, band and learned policy on one month. */
const lazy = scene<{ fee: string; seed: number }, { runs: ReturnType<typeof follow>[]; rules: Rule[] }>({
  title: "A hedge learns to wait",
  description:
    "The seller of a call hedges with shares for 30 days and pays a fee on each trade. Left: the shares held by the delta rule, which trades every day, and by a policy that a network learned from made-up months. The learned line moves in fewer and smaller steps. Right: with the share at the strike, the shares after the trade against the shares before it. The delta rule always goes to the same number. The learned policy leaves holdings near the delta almost alone, and moves those further away only to the edge of a middle zone. Nobody told it to do so. With a lower fee the zone is narrower.",
  initial: { fee: "0.5", seed: 4 },
  seconds: 11,
  controls: [{ choice: "fee", label: "Fee on each trade", options: ["0.1", "0.5", "1.0"].map((value) => ({ value, label: `${num(Number(value), 1)}%` })) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1 / 3,
      guess: {
        question: "You have sold an option on 100 shares and hold 45 shares. The share is at the strike, and the delta says 51. Each trade costs 0.5% of its value. A policy has learned from thousands of made-up months. How many shares does it buy?",
        min: 0,
        max: 10,
        start: 6,
        truth: 1,
        format: (v) => int(v),
        why: "Six missing shares hardly raise the risk. The fee for them is certain. So the policy waits until the gap is larger.",
      },
      caption: "On the right, where the blue line runs along the grey one, the policy does nothing. **It learned a zone in which it waits,** and nobody told it that such a zone exists.",
    },
    { from: 1 / 3, to: 1, caption: "Over the month the delta rule trades every day. The learned policy follows the large moves and leaves out the small ones. Compare the fees below." },
    {
      from: 0,
      to: 1,
      params: { fee: "0.1" },
      predict: { question: "The fee falls to a fifth. What happens to the zone in which the policy waits?", options: ["It disappears", "It becomes narrower", "It stays, because the risk is the same"], answer: 1, reveal: "Waiting is worth less when trading is cheap. But the first tiny step still costs its full fee, so a zone remains." },
      caption: "The blue line is flatter now: the policy goes most of the way to the delta, and still not all of it.",
    },
  ],
  time: { name: "Days", text: (t) => `day ${int(Math.min(DAYS - 1, t * DAYS))}` },
  world: ({ fee, seed }) => {
    const { fee: rate, band, numbers } = LEARNED[fee];
    const prices = month(createRng(seed));
    const rules: Rule[] = [(i, s) => target(i, s), (i, s, h) => learned(numbers, i, s, h), withBand(band)];
    return { rules, runs: rules.map((rule) => follow(prices, rule, rate)) };
  },
  panels: ({ runs, rules }) => {
    const at = (t: number) => Math.min(DAYS - 1, Math.round(t * DAYS));
    /** Holdings as steps: a trade is a jump at the start of its day. */
    const stairs = (h: Float64Array, n: number) => {
      const x: number[] = [];
      const y: number[] = [];
      for (let i = 0; i <= n; i++) {
        x.push(i, i + 1);
        y.push(100 * h[i], 100 * h[i]);
      }
      return [x, y] as const;
    };
    const before = range(0, 1, 60);
    return [
      chart({
        id: "held",
        label: "Shares held during the month",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: DAYS, label: "Days" },
        y: { min: 0, max: 100, label: "Shares held" },
        draw: (p, t, ink) => {
          const n = at(t);
          p.line(...stairs(runs[0].held, n), { color: ink.theory, width: 1.75 });
          p.line(...stairs(runs[1].held, n), { color: ink.drift, width: 3 });
        },
      }),
      chart({
        id: "rule",
        label: "Share at the strike: shares after the trade against shares before",
        height: 330,
        span: 5,
        x: { min: 0, max: 100, label: "Shares before the trade" },
        y: { min: 0, max: 100, label: "Shares after the trade" },
        draw: (p, t, ink) => {
          const i = at(t);
          p.line([0, 100], [0, 100], { color: ink.ink3, width: 1.75, dash: [5, 4] });
          p.rule("y", 100 * target(i, 100), { color: ink.theory, width: 1.75, dash: [] });
          p.line(before.map((h) => 100 * h), before.map((h) => 100 * rules[1](i, 100, h)), { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => p.dot(45, 100 * rules[1](at(t), 100, 0.45), ink.drift, 5),
      }),
    ];
  },
  readouts: ({ runs }, { fee }, t) => {
    const i = Math.min(DAYS - 1, Math.round(t * DAYS));
    return [
      { label: "Fees so far, delta", value: num(100 * runs[0].fees[i], 0), ink: "theory" },
      { label: "Fees so far, learned", value: num(100 * runs[1].fees[i], 0), ink: "drift" },
      { label: `Fees so far, fixed band of ${int(100 * LEARNED[fee].band)}`, value: num(100 * runs[2].fees[i], 0) },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Delta, every day" },
    { mark: "line", ink: "drift", label: "Learned policy" },
    { mark: "dash", ink: "ink3", label: "No trade" },
  ],
});

export const scenes = { "straight-panels": fence, "outside-the-box": outside, "hedge-learns-to-wait": lazy };
