import type { Painter } from "@/lib/engine/draw";
import { chart, ease, histogram, phase, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { BLOCKS, blur, dist2, landscape, meanSquare, onLine, onPlane, SIDE, type Vec, waitValue } from "./maths";

/** The title of a panel that has no axes, in the same place as the title of a chart. */
function heading({ ctx, ink }: Painter, text: string) {
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = ink.ink2;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, 2, 13);
}

const stage = (t: number) => Math.min(Math.floor(t * BLOCKS.length), BLOCKS.length - 1);

/** A picture that is known only block by block. */
const oneGreyPerBlock = scene<{ from: "picture" | "last"; off: number }, { views: Float64Array[]; lost: number[]; total: number; apart: number[] }>({
  title: "One grey for each block",
  description:
    "A small landscape of 32 by 32 squares with a sun, hills and a path. Step by step it is painted with larger blocks, and each block gets one single grey, the average of its squares. The picture gets coarser until one grey is left. A bar chart splits the variety of the picture into a part that the blocks still show and a part that is lost. The two parts always add up to the same total.",
  initial: { from: "picture", off: 0 },
  seconds: 10,
  controls: [
    {
      choice: "from",
      label: "Each block is the average of",
      options: [
        { value: "picture", label: "the picture itself" },
        { value: "last", label: "the blocks before" },
      ],
    },
    { slider: "off", label: "Paint brighter than the average by", min: -30, max: 30, step: 1 },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A block has four squares with brightness 10, 20, 30 and 80. You must paint all four with one grey, and the sum of the squared errors should be as small as possible. Which brightness do you take?",
        min: 0,
        max: 100,
        start: 25,
        truth: 35,
        format: int,
        why: "The average, 140/4 = 35. For squared errors nothing beats the average.",
      },
      caption: "The blocks are what you know. Inside a block you cannot tell the squares apart, so you give all of them the **average**. This picture is a conditional expectation.",
    },
    {
      from: 0.4,
      to: 0.6,
      params: { off: 15 },
      caption: "Paint every block 15 brighter than its average. The loss grows by exactly $15^2 = 225$, whatever the picture is. So the average is the best choice, in every block at once.",
    },
    {
      from: 0,
      to: 1,
      params: { off: 0, from: "last" },
      predict: { question: "Now each picture is made from the blurred one before it, and not from the original. What is different at the end?", options: ["The picture is darker", "The errors have added up", "Nothing"], answer: 2, reveal: "An average of averages over equal blocks is the average of everything." },
      caption: "Blur a little and then more, or blur a lot at once: the same picture. This is the **tower property**. The coarser information wins.",
    },
  ],
  time: { name: "Block", text: (t) => `${BLOCKS[stage(t)]} × ${BLOCKS[stage(t)]} squares` },
  world: ({ from, off }) => {
    const picture = landscape();
    const direct = BLOCKS.map((b) => blur(picture, b));
    const chain: Float64Array[] = [picture];
    for (const b of BLOCKS.slice(1)) chain.push(blur(chain[chain.length - 1], b));
    const views = (from === "last" ? chain : direct).map((v) => v.map((x) => x + off));
    const all = blur(picture, SIDE);
    return {
      views,
      lost: views.map((v) => meanSquare(v, picture)),
      total: meanSquare(all, picture),
      apart: chain.map((v, k) => Math.max(...v.map((x, i) => Math.abs(x - direct[k][i])))),
    };
  },
  panels: ({ views, lost, total }, { off }) => [
    {
      id: "picture",
      label: "A landscape, painted with one grey for each block",
      height: 330,
      span: 6,
      draw(p, t) {
        heading(p, "The picture, as far as you know it");
        const { ctx } = p;
        const size = Math.min(p.w - 4, p.h - 26);
        const left = (p.w - size) / 2;
        const cell = size / SIDE;
        const view = views[stage(t)];
        for (let i = 0; i < SIDE * SIDE; i++) {
          // A picture keeps its own colours in light and dark mode.
          ctx.fillStyle = `hsl(212 28% ${Math.min(Math.max(view[i], 0), 100) * 0.92 + 4}%)`;
          ctx.fillRect(left + (i % SIDE) * cell, 22 + Math.floor(i / SIDE) * cell, cell + 0.8, cell + 0.8);
        }
      },
    },
    chart({
      id: "split",
      label: "For each block size, the variety that the blocks show and the variety that is lost",
      height: 330,
      span: 6,
      x: { min: -0.6, max: BLOCKS.length - 0.4, label: "Side of a block", ticks: BLOCKS.map((_, i) => i), format: (i) => int(BLOCKS[i] ?? 0) },
      y: { min: 0, max: total * 1.12 + off * off, label: "Average squared distance", format: int },
      draw: (p, t, ink) => {
        for (let i = 0; i <= stage(t); i++) {
          p.bars([i - 0.4], 0.8, [lost[i]], ink.random);
          // What the averages show is the total less what they lose. A shift adds to the loss only.
          const shown = total - (lost[i] - off * off);
          p.bars([i - 0.4], 0.8, [lost[i] + shown], ink.theory, { base: lost[i], alpha: 0.75 });
        }
        p.rule("y", total, { color: ink.ink, width: 1.25 });
      },
      over: (p, _, ink) => p.note("variance of the picture", -0.6, total, { dx: 6, dy: -8, color: ink.ink2 }),
    }),
  ],
  readouts: ({ lost, total, apart }, { from }, t) => [
    { label: "Lost inside the blocks", value: num(lost[stage(t)], 0), ink: "random" },
    { label: "Variance of the picture", value: num(total, 0) },
    from === "last"
      ? { label: "Largest gap to averaging in one go", value: num(apart[stage(t)], 6) }
      : { label: "Greys in use", value: int((SIDE / BLOCKS[stage(t)]) ** 2) },
  ],
  legend: [
    { mark: "bar", ink: "random", label: "Lost" },
    { mark: "bar", ink: "theory", label: "Still shown" },
    { mark: "dash", ink: "ink", label: "All of it" },
  ],
});

/** The view turns from the face of the plane almost to its edge. */
const TILT = (24 * Math.PI) / 180;
const turnAt = (t: number) => ((-38 + 57 * ease(phase(t, 0.1, 0.9))) * Math.PI) / 180;
const flat = ([a, b, c]: Vec, turn: number): [number, number] => [Math.cos(turn) * b - Math.sin(turn) * a, Math.cos(TILT) * c - Math.sin(TILT) * (Math.cos(turn) * a + Math.sin(turn) * b)];
const PLANE: Vec[] = [[0, 0, 0], [8.5, 0, 0], [8.5, 8.5, 8.5], [0, 8.5, 8.5]];
const AXES: Vec[] = [[9, 0, 0], [0, 9, 0], [0, 0, 9]];
/** Left, right, bottom and top of everything that is drawn, seen from one side. */
function frame(turn: number) {
  const seen = [...PLANE, ...AXES].map((v) => flat(v, turn));
  const [h, w] = [seen.map((s) => s[0]), seen.map((s) => s[1])];
  return { left: Math.min(...h), right: Math.max(...h), low: Math.min(...w), high: Math.max(...w) };
}
const FRAMES = Array.from({ length: 21 }, (_, i) => frame(turnAt(i / 20)));
const WIDE = Math.max(...FRAMES.map((f) => f.right - f.left));
const HIGH = Math.max(...FRAMES.map((f) => f.high - f.low));

/** A quantity in three futures is a point in space. Allowed answers form a plane. */
const footOnThePlane = scene<{ one: number; two: number; three: number; right: number; up: number }, { x: Vec; foot: Vec; mean: Vec; guess: Vec }>({
  title: "The best guess is the foot of a perpendicular",
  description:
    "Three futures are equally likely, and a payoff is 2, 3 or 7 in them. These three numbers are drawn as one point in space. The answers that you may give, if you cannot tell the second future from the third, form a plane through the origin. The best guess is the point of the plane closest to the payoff, at the foot of the perpendicular. The picture turns until the plane is seen almost from its edge and the right angle shows. A bar chart compares squared distances: 14 in all is 8 plus 6.",
  initial: { one: 2, two: 3, three: 7, right: 0, up: 0 },
  seconds: 9,
  controls: [
    { slider: "one", label: "Payoff in future 1", min: 0, max: 8, step: 0.5 },
    { slider: "two", label: "Payoff in future 2", min: 0, max: 8, step: 0.5 },
    { slider: "three", label: "Payoff in future 3", min: 0, max: 8, step: 0.5 },
    { slider: "right", label: "Move the answer for future 1 by", min: -4, max: 4, step: 0.5 },
    { slider: "up", label: "Move the answer for futures 2 and 3 by", min: -4, max: 4, step: 0.5 },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The squared distance from the payoff to its foot on the plane is 8. From the foot to the point of the plain average it is 6. How much is the squared distance from the payoff straight to the plain average?",
        min: 0,
        max: 30,
        start: 7,
        truth: 14,
        format: int,
        why: "The two legs meet at a right angle, so Pythagoras adds them: 8 + 6 = 14.",
      },
      caption: "The payoff (2, 3, 7) is one point. Your answers must have the same number in futures 2 and 3, so they lie in a **plane**. The closest one is (2, 5, 5).",
    },
    {
      from: 0.5,
      to: 1,
      params: { right: 1, up: 2 },
      predict: { question: "Someone answers (3, 7, 7) in place of (2, 5, 5). What happens to the squared error of 8?", options: ["It grows by 1 + 4 + 4 = 9", "It grows by 3", "It can also get smaller"], answer: 0, reveal: "The way from the foot to the answer lies in the plane, at a right angle to the first leg." },
      caption: "Every other answer in the plane is farther away. The error is **8 plus the squared step away from the foot**, so 17 here.",
    },
    {
      from: 0,
      to: 1,
      params: { two: 8, three: 2, right: 0, up: 0 },
      caption: "Another payoff, (2, 8, 2), and the same foot (2, 5, 5). With your information these payoffs look alike. What differs is the part at a right angle to the plane, the part you cannot see.",
    },
  ],
  time: { name: "View", text: (t) => (t < 0.35 ? "onto the plane" : t < 0.85 ? "turning" : "along the plane") },
  world: ({ one, two, three, right, up }) => {
    const x: Vec = [one, two, three];
    const foot = onPlane(x);
    return { x, foot, mean: onLine(x), guess: [foot[0] + right, foot[1] + up, foot[2] + up] };
  },
  panels: ({ x, foot, mean, guess }) => {
    const moved = dist2(foot, guess) > 1e-9;
    const top = Math.max(dist2(x, mean), dist2(x, guess), 6);
    return [
      {
        id: "space",
        label: "The payoff as a point in space, the plane of allowed answers, and the perpendicular between them",
        height: 380,
        span: 8,
        draw(p, t) {
          const { ctx, ink } = p;
          heading(p, "One axis for each future");
          const turn = turnAt(t);
          const f = frame(turn);
          const scale = Math.min((p.w - 40) / WIDE, (p.h - 44) / HIGH);
          const at = (v: Vec): [number, number] => {
            const [h, w] = flat(v, turn);
            return [p.w / 2 + (h - (f.left + f.right) / 2) * scale, (p.h + 20) / 2 - (w - (f.low + f.high) / 2) * scale];
          };
          const line = (a: Vec, b: Vec, color: string, width: number, dash: number[] = []) => {
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.setLineDash(dash);
            ctx.beginPath();
            ctx.moveTo(...at(a));
            ctx.lineTo(...at(b));
            ctx.stroke();
            ctx.setLineDash([]);
          };
          const label = (text: string, v: Vec, color: string, dx: number, dy: number, align: CanvasTextAlign = "left") => {
            const [h, w] = at(v);
            ctx.font = `600 12.5px ${ink.font}`;
            ctx.textAlign = align;
            ctx.textBaseline = "middle";
            ctx.fillStyle = color;
            ctx.fillText(text, h + dx, w + dy);
          };
          const spot = (v: Vec, color: string, r: number) => {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(...at(v), r, 0, 7);
            ctx.fill();
          };
          // The plane of answers with the same number in futures 2 and 3
          ctx.save();
          ctx.globalAlpha = 0.16;
          ctx.fillStyle = ink.drift;
          ctx.beginPath();
          for (const v of PLANE) ctx.lineTo(...at(v));
          ctx.closePath();
          ctx.fill();
          ctx.globalAlpha = 0.45;
          for (let k = 0; k <= 8; k += 2) {
            line([k, 0, 0], [k, 8.5, 8.5], ink.drift, 1);
            line([0, k, k], [8.5, k, k], ink.drift, 1);
          }
          ctx.restore();
          for (const [k, end] of AXES.entries()) {
            line([0, 0, 0], end, ink.ink3, 1.25);
            const [h] = at(end);
            label(`${k + 1}`, end, ink.ink2, h > p.w / 2 ? 6 : -6, k === 2 ? -6 : 4, h > p.w / 2 ? "left" : "right");
          }
          // The line of constant answers
          line([0, 0, 0], [8.5, 8.5, 8.5], ink.ink2, 1.25, [5, 4]);
          // Payoff, foot, average
          line(x, foot, ink.random, 2.75);
          line(foot, mean, ink.theory, 2.75);
          line(x, mean, ink.ink3, 1.5, [3, 4]);
          if (moved) {
            line(x, guess, ink.random, 1.5, [6, 4]);
            line(foot, guess, ink.drift, 2.5);
            spot(guess, ink.drift, 5.5);
          }
          // A small right angle at the foot
          const unit = (a: Vec, b: Vec): Vec => {
            const d = Math.sqrt(dist2(a, b)) || 1;
            return [(b[0] - a[0]) / d, (b[1] - a[1]) / d, (b[2] - a[2]) / d];
          };
          const [u, v] = [unit(foot, x), unit(foot, mean)];
          const add = (k: number, l: number): Vec => [0, 1, 2].map((i) => foot[i] + 0.65 * (k * u[i] + l * v[i])) as Vec;
          line(add(1, 0), add(1, 1), ink.ink, 1.25);
          line(add(1, 1), add(0, 1), ink.ink, 1.25);
          spot(mean, ink.theory, 5);
          spot(foot, ink.theory, 6);
          spot(x, ink.random, 6.5);
          const right = at(x)[0] > at(foot)[0];
          label("payoff X", x, ink.random, right ? 10 : -10, -4, right ? "left" : "right");
          label("best guess", foot, ink.theory, right ? -10 : 10, 14, right ? "right" : "left");
          label("average", mean, ink.theory, right ? -10 : 10, 12, right ? "right" : "left");
        },
      },
      chart({
        id: "legs",
        label: "Squared distances: from the payoff to the average, and the two legs of the triangle",
        height: 380,
        span: 4,
        x: { min: -0.6, max: moved ? 2.6 : 1.6, ticks: moved ? [0, 1, 2] : [0, 1], format: (v) => ["to average", "by legs", "your answer"][v] ?? "" },
        y: { min: 0, max: top * 1.15, label: "Squared distance from X" },
        draw: (p, t, ink) => {
          const open = dist2(x, foot);
          p.bars([-0.38], 0.76, [dist2(x, mean)], ink.ink3, { alpha: 0.6 });
          p.bars([0.62], 0.76, [open], ink.random);
          p.bars([0.62], 0.76, [open + dist2(foot, mean)], ink.theory, { base: open });
          // Not before the question of step 2 is answered: the bar is the answer.
          if (moved && t > 0.5) {
            p.bars([1.62], 0.76, [open], ink.random);
            p.bars([1.62], 0.76, [open + dist2(foot, guess)], ink.drift, { base: open });
          }
        },
        over: (p, t, ink) => {
          p.note(num(dist2(x, mean), 1), 0, dist2(x, mean), { dy: -8, align: "center", color: ink.ink2 });
          p.note(`${num(dist2(x, foot), 1)} + ${num(dist2(foot, mean), 1)}`, 1, dist2(x, mean), { dy: -8, align: "center", color: ink.theory });
          if (moved && t > 0.5) p.note(num(dist2(x, guess), 1), 2, dist2(x, guess), { dy: -8, align: "center", color: ink.drift });
        },
      }),
    ];
  },
  readouts: ({ x, foot, mean, guess }) => {
    const tell = (v: Vec) => `(${v.map((c) => num(c, c % 1 ? 1 : 0)).join(", ")})`;
    return [
      { label: "Payoff", value: tell(x), ink: "random" },
      { label: "Best guess", value: tell(foot), ink: "theory" },
      { label: "Average", value: tell(mean), ink: "theory" },
      ...(dist2(foot, guess) > 1e-9 ? [{ label: "Your answer", value: tell(guess), ink: "drift" as const }] : []),
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Allowed answers" },
    { mark: "line", ink: "random", label: "What the information leaves open" },
    { mark: "line", ink: "theory", label: "What it tells you" },
  ],
});

const PATHS = 4000;
const FROM = 60;
const TO = 150;
const paths = (t: number) => Math.round(40 * (PATHS / 40) ** t);

/** Single payoffs are noise. Their average for each price today is a price curve. */
const priceFromNoise = scene<{ width: number; at: number; seed: number }, { s: Float64Array; pay: Float64Array }>({
  title: "A price curve out of noise",
  description:
    "Each dot is one simulated future: the price after half a year, and the discounted payoff of a call half a year later. The dots are scattered from zero to sixty and seem to say little. They are put into groups by the price after half a year, and the average of each group is drawn as a short line. As dots are added, these averages settle on a smooth curve, the value of the option after half a year. The cloud itself stays as wide as it was.",
  initial: { width: 10, at: 110, seed: 8 },
  seconds: 11,
  controls: [
    { slider: "width", label: "Width of a group", min: 2, max: 30, step: 2 },
    { slider: "at", label: "Look at the price", min: 75, max: 135, step: 5 },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A call with strike 100 has half a year left, and the price stands at 110. Used now it would bring 10. What is it worth on average if you wait? (Rate 5%, volatility 20%, under Q)",
        min: 5,
        max: 25,
        start: 10,
        step: 0.1,
        truth: 14.1,
        format: (v) => num(v, 1),
        why: "The price may rise further, and if it falls the option can lose no more than what it is worth.",
      },
      caption: "One dot tells you next to nothing about the value at 110. **The average of the dots in a group does.** The short lines settle on the exact curve.",
    },
    {
      from: 0,
      to: 1,
      params: { width: 2 },
      predict: { question: "Make the groups five times narrower. What happens to the averages?", options: ["They get more exact", "They jump about more", "Nothing changes"], answer: 1, reveal: "Each group now holds a fifth of the dots, so its average is less certain." },
      caption: "Finer groups mean finer information, but fewer dots in each. A regression solves this by borrowing from the neighbours.",
    },
    { from: 0, to: 1, params: { width: 10, at: 90 }, caption: "At a price of 90 most dots lie at zero, and a few lie far above. The average, about 2.3, is a value that almost no single future pays." },
  ],
  time: { name: "Futures", text: (t) => int(paths(t)) },
  world: ({ seed }) => {
    const rng = createRng(seed);
    const s = new Float64Array(PATHS);
    const pay = new Float64Array(PATHS);
    const [drift, vol] = [(0.05 - 0.02) * 0.5, 0.2 * Math.SQRT1_2];
    for (let i = 0; i < PATHS; i++) {
      // Starting prices spread around 100, so that all groups fill up.
      s[i] = 100 * Math.exp(drift + 1.35 * vol * rng.normal());
      pay[i] = Math.exp(-0.025) * Math.max(s[i] * Math.exp(drift + vol * rng.normal()) - 100, 0);
    }
    return { s, pay };
  },
  panels: ({ s, pay }, { width, at }) => {
    /** the payoffs of the first n futures that belong to the group with this centre */
    const group = (centre: number, n: number) => {
      const out: number[] = [];
      for (let i = 0; i < n; i++) if (Math.abs(s[i] - centre) <= width / 2) out.push(pay[i]);
      return out;
    };
    const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
    const centres: number[] = [];
    for (let c = at; c - width / 2 >= FROM; c -= width) centres.unshift(c);
    for (let c = at + width; c + width / 2 <= TO; c += width) centres.push(c);
    return [
      chart({
        id: "cloud",
        label: "Discounted payoffs against the price after half a year, with the average of each group and the exact curve",
        height: 350,
        span: 8,
        x: { min: FROM, max: TO, label: "Price after half a year", ticks: [60, 80, 100, 120, 140] },
        y: { min: -1.5, max: 62, label: "Payoff, discounted", ticks: [0, 20, 40, 60] },
        draw: (p, t, ink) => {
          const n = paths(t);
          const { ctx } = p.p;
          p.p.ctx.save();
          ctx.fillStyle = ink.wash;
          ctx.fillRect(p.x(at - width / 2), p.box.top, p.x(at + width / 2) - p.x(at - width / 2), p.box.bottom - p.box.top);
          ctx.globalAlpha = 0.32;
          ctx.fillStyle = ink.random;
          for (let i = 0; i < n; i++) if (s[i] > FROM && s[i] < TO) ctx.fillRect(p.x(s[i]) - 1, p.y(pay[i]) - 1, 2.2, 2.2);
          ctx.restore();
          p.curve(waitValue, { color: ink.theory, width: 2.25 });
          for (const c of centres) {
            const inside = group(c, n);
            if (inside.length > 1) p.line([c - width / 2, c + width / 2], [mean(inside), mean(inside)], { color: ink.drift, width: 3.5 });
          }
        },
        over: (p, _, ink) => p.dot(at, waitValue(at), ink.theory),
      }),
      chart({
        id: "group",
        label: "Payoffs of the futures in the chosen group",
        height: 350,
        span: 4,
        x: { min: 0, max: 62, label: `Payoffs, price near ${at}`, ticks: [0, 20, 40, 60] },
        y: { min: 0, max: at < 100 ? 1 : 0.5, label: "Share of the group", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const inside = group(at, paths(t));
          if (!inside.length) return;
          const bins = histogram(inside, 0, 60, 12);
          p.bars(bins.left, bins.width, bins.density.map((d) => d * bins.width), ink.random, { alpha: 0.75 });
          p.rule("x", waitValue(at), { color: ink.theory, width: 2 });
          p.rule("x", mean(inside), { color: ink.drift, width: 2.5, dash: [] });
        },
      }),
    ];
  },
  readouts: ({ s, pay }, { width, at }, t) => {
    let [n, sum] = [0, 0];
    for (let i = 0; i < paths(t); i++) if (Math.abs(s[i] - at) <= width / 2) [n, sum] = [n + 1, sum + pay[i]];
    return [
      { label: `Average near ${at}`, value: n ? num(sum / n, 2) : "no dots yet", theory: num(waitValue(at), 2), ink: "drift" },
      { label: "Futures in this group", value: int(n) },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Single futures" },
    { mark: "line", ink: "drift", label: "Average of each group" },
    { mark: "line", ink: "theory", label: "Exact value" },
  ],
});

export const scenes = { "one-grey-per-block": oneGreyPerBlock, "foot-on-the-plane": footOnThePlane, "price-from-noise": priceFromNoise };
