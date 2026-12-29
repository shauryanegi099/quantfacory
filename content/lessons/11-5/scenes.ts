import { normPdf } from "@/lib/quant/normal";
import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import type { Painter } from "@/lib/engine/draw";
import { num } from "@/lib/format";
import { CALL } from "../11-1/maths";
import { above, aboveByValue, byCargo, FUTURES, harbour, HARBOUR, hundred, reading } from "./maths";

/** Two bars from 0 to 100%, one under the other. The mark for the exact value stays hidden until the counting has begun. */
function twoShares(p: Painter, marks: boolean, rows: { name: string; share: number; goal: number; color: string }[]) {
  const { ctx, w, ink } = p;
  ctx.save();
  rows.forEach(({ name, share, goal, color }, k) => {
    const y = 40 + k * 84;
    const wide = w - 16;
    ctx.font = `600 13px ${ink.font}`;
    ctx.fillStyle = ink.ink2;
    ctx.textAlign = "left";
    ctx.fillText(name, 8, y - 10);
    ctx.fillStyle = ink.line;
    ctx.fillRect(8, y, wide, 30);
    ctx.fillStyle = color;
    ctx.fillRect(8, y, wide * share, 30);
    if (!marks) return;
    ctx.strokeStyle = ink.theory;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8 + wide * goal, y - 5);
    ctx.lineTo(8 + wide * goal, y + 35);
    ctx.stroke();
  });
  ctx.restore();
}

const ships = scene<{ big: number; seed: number }, { order: boolean[] }>({
  title: "Counting ships, counting cargo",
  description:
    "Thirty ships enter a harbour one after the other, eighteen small ones and twelve large ones. The size of each drawing stands for its cargo. Two bars run along: one shows which share of the ships so far were large, the other which share of the cargo came in large ships. At the end the first stands at 40 percent and the second at 73 percent. If the large ships are made larger still, only the second bar grows. If all ships have the same size, both bars agree.",
  initial: { big: 40, seed: 3 },
  seconds: 7,
  controls: [{ slider: "big", label: "Cargo of a large ship, thousand tonnes", min: 10, max: 100, step: 10, text: (v) => String(v) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "4 of 10 ships that enter a harbour are large. A large ship carries 40 thousand tonnes, a small one 10 thousand. Which part of all cargo arrives in large ships?",
        min: 30,
        max: 100,
        step: 1,
        start: 45,
        truth: 73,
        format: (v) => `${num(v, 0)}%`,
        why: "Four large ships carry 160 of every 220 thousand tonnes. Counted by ship it is 40%, counted by tonne it is 73%. Both are right.",
      },
      caption: "The same ships, counted in two ways. **You have to say what you count before a percentage means anything.**",
    },
    {
      from: 0,
      to: 1,
      params: { big: 80 },
      predict: {
        question: "The large ships now carry 80 thousand tonnes. What happens to the two shares?",
        options: ["Both rise", "Only the share of the cargo rises", "Only the share of the ships rises"],
        answer: 1,
        reveal: "Nobody has added a ship. The share of the cargo goes to 84%.",
      },
      caption: "The more the sizes differ, the further the two shares lie apart.",
    },
    { from: 0, to: 1, params: { big: 10 }, caption: "If all ships are the same size, both ways of counting agree. In the formula for a call, the sizes differ because of the **volatility**." },
  ],
  time: { name: "Arrived", text: (t) => `${Math.round(t * HARBOUR.ships)} ships` },
  world: ({ seed }) => ({ order: harbour(seed) }),
  panels: ({ order }, { big }) => {
    const seen = (t: number) => order.slice(0, Math.round(t * HARBOUR.ships));
    return [
      {
        id: "harbour",
        label: "Ships in the order in which they arrived",
        height: 320,
        span: 7,
        draw: (p, t) => {
          const { ctx, w, h, ink } = p;
          const cols = w < 420 ? 6 : 10;
          const rows = HARBOUR.ships / cols;
          const [dx, dy] = [w / cols, (h - 16) / rows];
          const unit = Math.min(dx / 2.5, dy * 0.8) / Math.sqrt(100);
          ctx.save();
          const arrived = Math.round(t * HARBOUR.ships);
          order.forEach((large, i) => {
            ctx.globalAlpha = i < arrived ? 1 : 0.14;
            const size = unit * Math.sqrt(large ? big : HARBOUR.small);
            const [x, y] = [dx * ((i % cols) + 0.5), 8 + dy * (Math.floor(i / cols) + 0.85)];
            ctx.fillStyle = large ? ink.drift : ink.random;
            ctx.beginPath();
            ctx.moveTo(x - size, y - size * 0.45);
            ctx.lineTo(x + size, y - size * 0.45);
            ctx.lineTo(x + size * 0.7, y);
            ctx.lineTo(x - size * 0.7, y);
            ctx.closePath();
            ctx.fill();
            ctx.fillRect(x - size * 0.55, y - size * 0.95, size * 0.8, size * 0.42);
          });
          ctx.restore();
        },
      },
      {
        id: "shares",
        label: "Share of large ships, by number and by cargo",
        height: 320,
        span: 5,
        draw: (p, t) => {
          const now = seen(t);
          const large = now.filter(Boolean).length;
          const cargo = large * big + (now.length - large) * HARBOUR.small;
          twoShares(p, t > 0, [
            { name: "Large ships, counted by ship", share: now.length ? large / now.length : 0, goal: HARBOUR.large / HARBOUR.ships, color: p.ink.random },
            { name: "Large ships, counted by tonne", share: cargo ? (large * big) / cargo : 0, goal: byCargo(big), color: p.ink.drift },
          ]);
        },
      },
    ];
  },
  readouts: ({ order }, { big }, t) => {
    const now = order.slice(0, Math.round(t * HARBOUR.ships));
    const large = now.filter(Boolean).length;
    const cargo = large * big + (now.length - large) * HARBOUR.small;
    return [
      { label: "By ship", value: now.length ? `${num((100 * large) / now.length, 0)}%` : "not yet", theory: "40%", ink: "random" },
      { label: "By tonne", value: now.length ? `${num((100 * large * big) / cargo, 0)}%` : "not yet", theory: `${num(100 * byCargo(big), 0)}%`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Large ship" },
    { mark: "bar", ink: "random", label: "Small ship" },
    { mark: "line", ink: "theory", label: "Value for all ships" },
  ],
});

const futures = scene<{ K: number; sigma: number }, { S: Float64Array; read: ReturnType<typeof reading>; first: number }>({
  title: "One hundred futures of a share",
  description:
    "One hundred columns stand side by side, sorted by height. Each is one future of the share after a year, all equally likely under the pricing probabilities, and its height is the share price. A dashed line marks the strike. The picture is swept from the left to the right, and the columns that end above the strike light up. Two bars count them: once by number, and once by the share price that they bring. The second is always larger, because the columns above the strike are the tall ones.",
  initial: { K: 100, sigma: 20 },
  seconds: 8,
  controls: [
    { slider: "K", label: "Strike", min: 70, max: 150, step: 5, text: (v) => String(v) },
    { slider: "sigma", label: "Volatility", min: 5, max: 60, step: 5, text: (v) => `${v}%` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share stands at 100. After a year it ends above 100 in 56 of 100 futures, counted as a price counts them. In those 56 futures, what is the average share price?",
        min: 100,
        max: 160,
        step: 0.1,
        start: 110,
        truth: 119.6,
        format: (v) => num(v, 1),
        why: "So when the call pays, you receive a share worth 119.6 on average, and you pay 100. In 56 of 100 futures this is worth 11.0 at the end, and 10.45 today.",
      },
      caption: "The blue columns are 56% of all columns. But they are the tall ones, so they hold 63.7% of the total height.",
    },
    {
      from: 0,
      to: 1,
      params: { K: 130 },
      predict: {
        question: "The strike goes up to 130, and the call pays in 12 of 100 futures. What part of the total share price do these futures hold?",
        options: ["Less than 12%", "12%", "More than 12%"],
        answer: 2,
        reveal: "17%. The futures that pay are the tallest of all.",
      },
      caption: "By number 12.3%, by share price 16.8%. For the seller, 0.17 shares is the hedge. For the client, 12% is the price of a claim that pays 1, before discounting.",
    },
    { from: 0, to: 1, params: { K: 100, sigma: 60 }, caption: "With a volatility of 60%, the call pays in *fewer* futures, 41%. But these are so tall that they hold 65% of the total. The two numbers of the formula have moved far apart." },
  ],
  time: { name: "Counted", text: (t) => `${Math.round(t * FUTURES)} of 100 futures` },
  world: ({ K, sigma }) => {
    const S = hundred(sigma / 100);
    return { S, read: reading(K, sigma / 100), first: S.findIndex((s) => s > K) };
  },
  panels: ({ S, read, first }, { K, sigma }) => {
    const total = S.reduce((a, b) => a + b, 0);
    return [
      chart({
        id: "futures",
        label: "One hundred futures, sorted by share price",
        height: 340,
        span: 7,
        x: { min: 0, max: FUTURES, ticks: [0, 25, 50, 75, 100], label: "Futures, from the lowest share price to the highest" },
        y: { min: 0, max: sigma > 35 ? 480 : 260, ticks: sigma > 35 ? [0, 100, 200, 300, 400] : [0, 50, 100, 150, 200, 250], label: "Share price after a year" },
        margin: { left: 34 },
        draw: (p, t, ink) => {
          const n = Math.round(t * FUTURES);
          const left = range(0, FUTURES, FUTURES).subarray(0, FUTURES);
          p.bars(left, 1, S, ink.random, { alpha: 0.35 });
          p.bars(left, 1, S.map((s, i) => (i < n && s > K ? s : 0)), ink.drift);
          p.rule("y", K, { color: ink.ink2 });
        },
        over: (p, _, ink) => p.note(`strike ${K}`, 1, K, { dy: -7, color: ink.ink2 }),
      }),
      {
        id: "counts",
        label: "The futures that pay, counted by number and by share price",
        height: 340,
        span: 5,
        draw: (p, t) => {
          const n = Math.round(t * FUTURES);
          const value = first < 0 ? 0 : S.subarray(first, Math.max(n, first)).reduce((a, b) => a + b, 0) / total;
          twoShares(p, t > 0, [
            { name: "By number: N(d₂)", share: first < 0 ? 0 : Math.max(n - first, 0) / FUTURES, goal: read.chance, color: p.ink.random },
            { name: "By share price: N(d₁)", share: value, goal: read.value, color: p.ink.drift },
          ]);
          const { ctx, w, h, ink } = p;
          const show = ease(phase(t, 0.96, 1));
          ctx.save();
          ctx.globalAlpha = show;
          ctx.textAlign = "left";
          const rows = [
            ["Share received, today", num(read.received, 2), ink.drift],
            ["Strike paid, today", `−${num(read.paid, 2)}`, ink.random],
            ["Price of the call", num(read.price, 2), ink.theory],
          ];
          rows.forEach(([name, value, color], k) => {
            const y = h - 84 + k * 28 + (k === 2 ? 6 : 0);
            ctx.font = `600 13px ${ink.font}`;
            ctx.fillStyle = ink.ink2;
            ctx.textAlign = "left";
            ctx.fillText(name, 8, y);
            ctx.font = `700 15px ${ink.font}`;
            ctx.fillStyle = color;
            ctx.textAlign = "right";
            ctx.fillText(value, w - 8, y);
          });
          ctx.strokeStyle = ink.ink3;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(8, h - 43);
          ctx.lineTo(w - 8, h - 43);
          ctx.stroke();
          ctx.restore();
        },
      },
    ];
  },
  readouts: ({ S, read, first }, _, t) => {
    const n = Math.round(t * FUTURES);
    const paid = first < 0 ? [] : Array.from(S.subarray(first, Math.max(n, first)));
    const sum = paid.reduce((a, b) => a + b, 0);
    return [
      { label: "By number", value: `${paid.length}%`, theory: `${num(100 * read.chance, 1)}%`, ink: "random" },
      { label: "By share price", value: `${num((100 * sum) / S.reduce((a, b) => a + b, 0), 1)}%`, theory: `${num(100 * read.value, 1)}%`, ink: "drift" },
      { label: "Average share price where it pays", value: t < 1 || !paid.length ? "at the end" : num(sum / paid.length, 1), theory: t < 1 ? undefined : num(read.average, 1) },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Futures under Q" },
    { mark: "bar", ink: "drift", label: "Counted, and above the strike" },
    { mark: "line", ink: "theory", label: "Exact value" },
  ],
});

const YEARS = 20;
const apart = scene<{ sigma: number; mu: number }, null>({
  title: "Delta and chance part ways",
  description:
    "Two charts for a call with a strike at today's share price. The left one shows, for expiries from zero to twenty years, the delta, the pricing probability of ending above the strike, and the real-world probability. All start near one half. With a volatility of forty percent, the delta climbs towards one while the pricing probability falls. The right chart shows the three bell curves of the logarithm of the share price at the chosen expiry, with the strike as a line. The curves have the same width and stand in different places.",
  initial: { sigma: 40, mu: 8 },
  seconds: 8,
  controls: [
    { slider: "sigma", label: "Volatility", min: 10, max: 60, step: 5, text: (v) => `${v}%` },
    { slider: "mu", label: "Real growth of the share, % a year", min: -5, max: 20, step: 1, text: (v) => `${v}%` },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "A share stands at 100, its volatility is 40%, and the bank pays 5%. A call with strike 100 runs for 10 years. Its delta is 0.85, so it moves almost like the share. Under Q, how likely is it that the share ends above 100?",
        min: 0,
        max: 100,
        step: 1,
        start: 85,
        truth: 41,
        format: (v) => `${num(v, 0)}%`,
        why: "Less than half. In most futures the call pays nothing, and in a few it pays a fortune. The delta counts the futures by share price, so those few count a lot.",
      },
      caption: "Both start near one half. As the expiry moves away, the **delta rises** and the **probability falls**.",
    },
    { from: 0.5, to: 1, caption: "At 20 years the delta is 0.93, and the probability under Q is 37%. The orange line is the real-world probability for a growth of 8% a year. The three curves on the right have the same width. They only stand in different places." },
    {
      from: 0,
      to: 1,
      params: { sigma: 20 },
      predict: {
        question: "With a volatility of 20%, what does the probability under Q do as the expiry moves away?",
        options: ["It falls again, only more slowly", "It stays near one half", "It rises"],
        answer: 2,
        reveal: "The log price drifts at $r - \\frac12\\sigma^2$. That is $+3\\%$ a year here, and it was $-3\\%$ before.",
      },
      caption: "The middle future of the share now grows, so more and more futures end above the strike. The delta is still larger than the probability. It always is.",
    },
    { from: 0, to: 0.05, params: { sigma: 20 }, caption: "At one year the numbers are 0.64, 56% and, in the real world, 62%. They are close, and that is why they are so easy to confuse. **Close is not the same.**" },
  ],
  time: { name: "Expiry", text: (t) => `${num(t * YEARS, 1)} years` },
  world: () => null,
  panels: (_, { sigma, mu }) => {
    const s = sigma / 100;
    const three = (T: number) => [above(100, T, CALL.r, s), aboveByValue(100, T, CALL.r, s), above(100, T, mu / 100, s)];
    const xs = range(0.02, YEARS, 240);
    const lines = [0, 1, 2].map((k) => xs.map((T) => 100 * three(T)[k]));
    return [
      chart({
        id: "lines",
        label: "Three numbers for each expiry",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: YEARS, ticks: [0, 5, 10, 15, 20], label: "Years to expiry" },
        y: { min: 0, max: 100, ticks: [0, 25, 50, 75, 100], label: "%" },
        margin: { left: 34 },
        draw: (p, t, ink) => {
          const count = Math.max(Math.round(t * 240) + 1, 2);
          p.line(xs, lines[2], { color: ink.random, width: 2.5, count });
          p.line(xs, lines[0], { color: ink.theory, width: 3, count });
          p.line(xs, lines[1], { color: ink.drift, width: 3, count });
          const T = Math.max(t * YEARS, 0.02);
          three(T).forEach((v, k) => p.dot(T, 100 * v, [ink.theory, ink.drift, ink.random][k], 5));
        },
      }),
      chart({
        id: "bells",
        label: "The share price at expiry, on a logarithmic axis",
        height: 330,
        span: 5,
        x: { min: Math.log(4), max: Math.log(8000), ticks: [10, 100, 1000].map(Math.log), format: (v) => num(Math.exp(v), 0), label: "Share price at expiry" },
        y: { min: 0, max: 0.44, ticks: [], label: "Same width, three places" },
        margin: { left: 12 },
        draw: (p, t, ink) => {
          const T = Math.max(t * YEARS, 0.25);
          const sd = s * Math.sqrt(T);
          for (const [growth, color] of [[mu / 100, ink.random], [CALL.r, ink.theory], [CALL.r + s ** 2, ink.drift]] as const)
            p.curve((v) => normPdf((v - Math.log(100) - (growth - s ** 2 / 2) * T) / sd), { color, width: 2.5, points: 400 });
          p.rule("x", Math.log(100), { color: ink.ink2 });
        },
        over: (p, _, ink) => p.note("strike", Math.log(100), 0.425, { dx: -6, align: "right", color: ink.ink2 }),
      }),
    ];
  },
  readouts: (_, { sigma, mu }, t) => {
    const T = Math.max(t * YEARS, 0.02);
    return [
      { label: "Delta, N(d₁)", value: num(aboveByValue(100, T, CALL.r, sigma / 100), 2), ink: "drift" },
      { label: "Chance under Q, N(d₂)", value: `${num(100 * above(100, T, CALL.r, sigma / 100), 0)}%`, ink: "theory" },
      { label: "Chance in the real world", value: `${num(100 * above(100, T, mu / 100, sigma / 100), 0)}%`, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Counted by share price: the delta" },
    { mark: "line", ink: "theory", label: "Under Q" },
    { mark: "line", ink: "random", label: "In the real world" },
  ],
});

export const scenes = { "ships-and-cargo": ships, "hundred-futures": futures, "delta-and-chance-part-ways": apart };
