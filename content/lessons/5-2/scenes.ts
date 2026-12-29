import type { Painter } from "@/lib/engine/draw";
import { chart, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { closedBy, closedEver, covered, fractions } from "./maths";

/** The title of a panel that has no axes, in the same place as the title of a chart. */
function heading({ ctx, ink }: Painter, text: string) {
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = ink.ink2;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, 2, 13);
}

const TILES = 2000;
const FRACTIONS = fractions(TILES);
/** tiles laid so far, slowly at first */
const laid = (t: number) => Math.max(1, Math.round(TILES ** t));

/** A tile on every fraction, each half as wide as the one before. */
const fractionsCovered = scene<{ first: number; list: string; seed: number }, { x: Float64Array; y: Float64Array; at: Float64Array; cover: Float64Array }>({
  title: "A tile on every fraction",
  description:
    "The line from 0 to 1. The fractions 1/2, 1/3, 2/3, 1/4, 3/4 and so on appear as dots, ordered by their denominator, and they soon fill the picture. Each gets a tile, drawn as a blue stripe. The first tile covers 5% of the line and each later tile is half as wide as the one before. A second chart shows the covered length. It never passes 10%, however many fractions are covered. The same happens with a list of random numbers.",
  initial: { first: 5, list: "fractions", seed: 7 },
  seconds: 11,
  controls: [
    { slider: "first", label: "Width of the first tile", min: 0.5, max: 20, step: 0.5, text: (v) => `${num(v, 1)}% of the line` },
    {
      choice: "list",
      label: "Cover a list of",
      options: [
        { value: "fractions", label: "all fractions" },
        { value: "random", label: "random numbers" },
      ],
    },
    { when: (p) => p.list === "random", seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Between any two numbers there is a fraction. Put a tile on every fraction from 0 to 1. The first covers 5% of the line, and each next one is half as wide. How much of the line can the infinitely many tiles cover at most?",
        min: 0,
        max: 100,
        start: 100,
        truth: 10,
        format: (v) => `${int(v)}%`,
        why: "The widths are 5% + 2.5% + 1.25% + … and never pass 10%, however many tiles you lay.",
      },
      caption: "Each dot is a fraction, and each blue stripe is its tile. The dots seem to be everywhere. The covered length stops below 10%.",
    },
    { from: 0, to: 1, params: { first: 0.5 }, caption: "Now the first tile is ten times narrower. Every fraction is covered again, and the total stays below 1%. You can make it **as small as you like**. So the fractions together have length 0." },
    {
      from: 0,
      to: 1,
      params: { first: 5, list: "random" },
      predict: { question: "Can the same trick cover every point of the line, with 10% of tiles?", options: ["Yes, points have no length", "No, the points cannot be put in a list"], answer: 1, reveal: "Tiles of 10% in total leave at least 90% of the line bare. So every list, however long, misses most points." },
      caption: "Here is a list of random numbers instead. Tiles of 10% cover it as well. The trick works for **every list**, and that proves that the points of a line do not fit into any list.",
    },
  ],
  time: { name: "Tiles laid", text: (t) => int(laid(t)) },
  world: ({ first, list, seed }) => {
    const random = list === "random";
    const rng = createRng(seed);
    const x = Float64Array.from({ length: TILES }, (_, i) => (random ? rng.uniform() : FRACTIONS[i][0] / FRACTIONS[i][1]));
    return { x, y: x.map((_, i) => (random ? i + 1 : FRACTIONS[i][1])), at: range(1, TILES, TILES - 1), cover: covered(x, first / 100) };
  },
  panels: ({ x, y, at, cover }, { first, list }) => {
    const random = list === "random";
    return [
      chart({
        id: "line",
        label: "The points of the list and their tiles on the line from 0 to 1",
        height: 330,
        span: 7,
        x: { min: 0, max: 1, label: "The line from 0 to 1", format: (v) => num(v, v % 1 ? 1 : 0), ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] },
        y: random ? { min: 0.7, max: 3000, log: true, label: "Place in the list", ticks: [1, 10, 100, 1000] } : { min: 1.6, max: 100, log: true, label: "Denominator of the fraction", ticks: [2, 5, 10, 20, 50], format: int },
        draw: (p, t, ink) => {
          const n = laid(t);
          const { ctx } = p.p;
          const { top, bottom } = p.box;
          ctx.save();
          ctx.globalAlpha = 0.45;
          ctx.fillStyle = ink.drift;
          for (let i = Math.min(n, 60) - 1; i >= 0; i--) {
            const half = first / 100 / 2 ** (i + 1);
            const a = p.x(x[i] - half);
            const w = Math.max(p.x(x[i] + half) - a, 1);
            ctx.fillRect(a, top, w, bottom - top);
          }
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = ink.random;
          for (let i = 0; i < n; i++) {
            const r = Math.max(4.2 - Math.log10(i + 1) * 1.15, 0.9);
            ctx.beginPath();
            ctx.arc(p.x(x[i]), p.y(y[i]), r, 0, 7);
            ctx.fill();
          }
          ctx.restore();
        },
      }),
      chart({
        id: "length",
        label: "Covered length against the number of tiles",
        height: 330,
        span: 5,
        x: { min: 1, max: TILES, log: true, label: "Tiles laid", ticks: [1, 10, 100, 1000], format: int },
        y: { min: 0, max: Math.max(2.5 * first, 5) / 100, label: "Covered length", format: (v) => pct(v, v * 100 >= 1 && first >= 2 ? 0 : 1) },
        draw: (p, t, ink) => {
          p.rule("y", (2 * first) / 100, { color: ink.theory, width: 2 });
          p.line(at, cover, { color: ink.drift, width: 2.75, count: laid(t) });
        },
        over: (p, t, ink) => {
          p.dot(laid(t), cover[laid(t) - 1], ink.drift);
          p.note(`never more than ${num(2 * first, first % 0.5 ? 1 : 0)}%`, 1, (2 * first) / 100, { dx: 6, dy: -9, color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ cover }, { first }, t) => [
    { label: "Covered length", value: pct(cover[laid(t) - 1], 3), theory: `at most ${num(2 * first, 0)}%`, ink: "drift" },
    { label: "Width of the latest tile", value: laid(t) > 40 ? "too small to print" : `${(first / 2 ** (laid(t) - 1)).toPrecision(2)}%` },
    { label: "Left bare", value: pct(1 - cover[laid(t) - 1], 1) },
  ],
  legend: ({ list }) => [
    { mark: "bar", ink: "random", label: list === "random" ? "Random numbers" : "Fractions" },
    { mark: "bar", ink: "drift", label: "Tiles" },
    { mark: "dash", ink: "theory", label: "The widths of all tiles, added up" },
  ],
});

const FLIPS = 7;
const PIECES = 2 ** FLIPS;
/** Flip n (from 1) of a piece of the line: its nth binary digit, 1 for heads. */
const flip = (piece: number, n: number) => (piece >> (FLIPS - n)) & 1;
type Status = "in" | "out" | "open";

/** What is known about a piece of the line after n flips have been read. */
function status(event: string, piece: number, n: number, marked: number): Status {
  let heads = 0;
  let same = true;
  for (let k = 1; k <= n; k++) {
    heads += flip(piece, k);
    same &&= flip(piece, k) === flip(marked, k);
  }
  if (event === "five") return heads >= 5 ? "in" : heads + FLIPS - n < 5 ? "out" : "open";
  if (event === "same") return same ? "open" : "out";
  return heads === n ? "open" : "out";
}

/** A line from 0 to 1 holds every series of coin flips, and the probability of an event is a length. */
const flipsOnALine = scene<{ event: string; point: number }, { sure: number[]; open: number[]; exact: number; marked: number }>({
  title: "Every series of coin flips lives on one line",
  description:
    "Seven rows of stripes over the line from 0 to 1. In the first row the right half is heads, in the second row every other quarter, in the third every other eighth. A vertical mark at one point reads off seven coin flips. The bottom row shows an event. As more rows are read, pieces of the line are decided to be in the event or out of it, and the undecided part shrinks. The length of the event at the end is its probability.",
  initial: { event: "five", point: 0.7 },
  seconds: 11,
  controls: [
    {
      choice: "event",
      label: "The event",
      options: [
        { value: "five", label: "At least 5 heads in 7 flips" },
        { value: "same", label: "The same flips as the mark, for ever" },
        { value: "heads", label: "Heads for ever" },
      ],
    },
    { slider: "point", label: "Position of the mark", min: 0.005, max: 0.995, step: 0.005, text: (v) => num(v, 3) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A fair coin is flipped 7 times. How likely are at least 5 heads, in percent?",
        min: 0,
        max: 60,
        start: 35,
        truth: 23,
        format: (v) => `${int(v)}%`,
        why: "The line splits into 128 equal pieces, one for each series. 29 of them have 5, 6 or 7 heads, and 29/128 = 22.7%.",
      },
      caption: "Pick a point of the line and read down: blue is heads, blank is tails. So **an event is a set of points, and its probability is its length**.",
    },
    {
      from: 0,
      to: 1,
      params: { event: "same" },
      predict: { question: "How much of the line shares all 7 flips with the mark?", options: ["1/7", "1/14", "1/128"], answer: 2, reveal: "Each flip keeps half of what was left, and half of a half of a half …" },
      caption: "Each flip cuts the piece in half. After 7 flips it is 0.8% of the line, and after 20 flips a millionth. Only the mark itself agrees for ever, and **one point has length 0**.",
    },
    { from: 0, to: 1, params: { event: "heads" }, caption: "Heads for ever: the pieces are nested, and their lengths 1/2, 1/4, 1/8 tend to 0. The event is not empty, because the point 1 is in it. It has probability zero all the same." },
  ],
  time: { name: "Flips read", text: (t) => `${int(Math.floor(t * FLIPS + 1e-9))} of ${FLIPS}` },
  world: ({ event, point }) => {
    const marked = Math.min(Math.floor(point * PIECES), PIECES - 1);
    const share = (n: number, s: Status) => {
      let c = 0;
      for (let i = 0; i < PIECES; i++) if (status(event, i, n, marked) === s) c++;
      return c / PIECES;
    };
    const n = Array.from({ length: FLIPS + 1 }, (_, i) => i);
    return { sure: n.map((i) => share(i, "in")), open: n.map((i) => share(i, "open")), exact: event === "five" ? 29 / 128 : 0, marked };
  },
  panels: ({ sure, open, exact, marked }, { event, point }) => [
    {
      id: "stripes",
      label: "Seven rows of stripes, one for each coin flip, and the event in the row below",
      height: 330,
      span: 8,
      draw(p, t) {
        heading(p, "Blue is heads. Each point is one series");
        const { ctx, ink } = p;
        const [left, right, top] = [48, p.w - 8, 28];
        const width = right - left;
        const row = (p.h - top - 62) / FLIPS;
        const read = t * FLIPS;
        const done = Math.floor(read + 1e-9);
        ctx.textBaseline = "middle";
        for (let n = 1; n <= FLIPS; n++) {
          const y = top + (n - 1) * row;
          const seen = phase(read, n - 1, n - 0.4);
          ctx.fillStyle = seen ? ink.ink2 : ink.ink3;
          ctx.font = `500 12px ${ink.font}`;
          ctx.textAlign = "left";
          ctx.fillText(`Flip ${n}`, 2, y + row / 2 - 1);
          ctx.fillStyle = ink.line;
          ctx.fillRect(left, y, width, row - 3);
          ctx.fillStyle = ink.drift;
          const w = width / 2 ** n;
          for (let k = 1; k < 2 ** n; k += 2) {
            // Each row is uncovered from left to right.
            const a = k * w;
            const b = Math.min(a + w, seen * width);
            if (b > a) ctx.fillRect(left + a, y, b - a, row - 3);
          }
        }
        // The event below
        const y = p.h - 52;
        ctx.fillStyle = ink.ink;
        ctx.font = `600 12px ${ink.font}`;
        ctx.textAlign = "left";
        ctx.fillText("Event", 2, y + 13);
        for (let i = 0; i < PIECES; i++) {
          const s = status(event, i, done, marked);
          ctx.globalAlpha = s === "open" ? 0.38 : 1;
          ctx.fillStyle = s === "in" ? ink.random : s === "open" ? ink.ink3 : ink.line;
          ctx.fillRect(left + (i * width) / PIECES, y, width / PIECES + 0.3, 26);
        }
        ctx.globalAlpha = 1;
        // The mark, with the flips it reads
        const x = left + point * width;
        ctx.strokeStyle = ink.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, top - 3);
        ctx.lineTo(x, y + 26);
        ctx.stroke();
        ctx.font = `600 12.5px ${ink.font}`;
        ctx.textAlign = "left";
        ctx.fillStyle = ink.ink;
        const text = Array.from({ length: done }, (_, k) => (flip(marked, k + 1) ? "H" : "T")).join(" ");
        ctx.fillText(done ? `The mark reads  ${text}` : "The mark reads", left, p.h - 11);
      },
    },
    chart({
      id: "length",
      label: "Length of the line that is in the event, and length that is still open, after each flip",
      height: 330,
      span: 4,
      x: { min: -0.5, max: FLIPS + 0.5, label: "Flips read", ticks: [0, 1, 2, 3, 4, 5, 6, 7] },
      y: { min: 0, max: 1.02, label: "Length", ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => num(v, v % 1 ? 2 : 0) },
      draw: (p, t, ink) => {
        const done = Math.floor(t * FLIPS + 1e-9);
        for (let n = 0; n <= done; n++) {
          p.bars([n - 0.4], 0.8, [sure[n] + open[n]], ink.ink3, { alpha: 0.38, base: sure[n] });
          p.bars([n - 0.4], 0.8, [sure[n]], ink.random);
        }
        p.rule("y", exact, { color: ink.theory, width: 2.5 });
      },
      over: (p, _, ink) => p.note(exact ? pct(exact, 1) : "0", FLIPS + 0.5, exact, { dx: -4, dy: -8, align: "right", color: ink.theory }),
    }),
  ],
  readouts: ({ sure, open, exact }, _, t) => {
    const done = Math.floor(t * FLIPS + 1e-9);
    return [
      { label: "Surely in the event", value: pct(sure[done], 1), theory: `${pct(exact, 1)} in the end`, ink: "random" },
      { label: "Still open", value: pct(open[done], 1) },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Heads" },
    { mark: "bar", ink: "random", label: "In the event" },
    { mark: "band", ink: "ink", label: "Still open" },
    { mark: "dash", ink: "theory", label: "Length in the end" },
  ],
});

const DESKS = 240;
const TRADES = 5000;
const EVERY = 20;

/** Closed by trade 100, by trade 1,000, ever: a growing chain of events and the limit of its probabilities. */
const everClosed = scene<{ win: number; stop: number; seed: number }, { x: Float64Array; paths: Float64Array[]; end: Int32Array; share: Float64Array; exact: Float64Array; limit: number }>({
  title: "Closed one day",
  description:
    "240 trading desks start at zero. Each trade wins or loses 1, and a win has a chance of 51%. A desk that is ever 20 down is closed for good, and its path turns orange and stops. A second chart shows the share of desks closed so far with the exact probability. It climbs quickly at first and then levels off below a dashed line at 45%, the probability of ever being closed. Without an edge that line stands at 100%.",
  initial: { win: 0.51, stop: 20, seed: 5 },
  seconds: 12,
  controls: [
    { slider: "win", label: "Chance to win a trade", min: 0.5, max: 0.53, step: 0.0025, text: (v) => pct(v, 2) },
    { slider: "stop", label: "Closed when down by", min: 5, max: 60, step: 5 },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A desk wins 1 with a chance of 51% and loses 1 otherwise, trade after trade. If it is ever 20 down, it is closed for good. Out of 100 such desks, how many are closed one day, if they may trade for ever?",
        min: 0,
        max: 100,
        start: 80,
        truth: 45,
        format: int,
        why: "The winners drift away from the limit, and after a while hardly any come back. The chance of ever being closed is (49/51) to the power of 20.",
      },
      caption: "\"Closed by trade 100\" is part of \"closed by trade 1,000\". So both curves can only rise. The exact one, in teal, never passes the dashed line, the probability of **ever** being closed.",
    },
    { from: 0, to: 0.05, caption: "Look at the first 250 trades alone. The exact chance of being closed by then is only 13%. A report that stops here calls the risk small." },
    {
      from: 0,
      to: 1,
      params: { win: 0.5 },
      predict: { question: "Take the edge away: wins and losses are equally likely. How many desks are closed one day, if they trade for ever?", options: ["About 50%", "About 78%", "All of them"], answer: 2, reveal: "After 5,000 trades it is 78%, and the curve has not levelled off. Its limit is 100%." },
      caption: "Without an edge nothing pulls the paths away from the limit. The probabilities keep growing towards 1, slowly.",
    },
    { from: 0, to: 1, params: { win: 0.51, stop: 40 }, caption: "Twice the room for losses. The chance is squared, $0.45^2 = 0.20$, because the desk has to lose 20 and then 20 more." },
  ],
  time: { name: "Trades", text: (t) => `${int(t * TRADES)} trades` },
  world: ({ win, stop, seed }) => {
    const points = TRADES / EVERY;
    const x = range(0, TRADES, points);
    const end = new Int32Array(DESKS).fill(TRADES + 1);
    const paths = Array.from({ length: DESKS }, (_, d) => {
      const rng = createRng(mixSeed(seed, d));
      const y = new Float64Array(points + 1);
      let s = 0;
      for (let n = 1; n <= TRADES && end[d] > TRADES; n++) {
        s += rng.uniform() < win ? 1 : -1;
        if (s === -stop) {
          end[d] = n;
          y.fill(-stop, Math.ceil(n / EVERY));
        } else if (n % EVERY === 0) y[n / EVERY] = s;
      }
      return y;
    });
    const share = x.map((n) => end.reduce((c, e) => c + (e <= n ? 1 : 0), 0) / DESKS);
    const all = closedBy(win, stop, TRADES);
    return { x, paths, end, share, exact: x.map((n) => all[n]), limit: closedEver(win, stop) };
  },
  panels: ({ x, paths, end, share, exact, limit }, { win, stop }) => {
    const high = Math.max(120, 3.4 * Math.sqrt(TRADES) * 0.6 + (2 * win - 1) * TRADES);
    return [
      chart({
        id: "desks",
        label: "Profit of each desk, trade by trade. Desks that are closed turn orange",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: TRADES, label: "Trades", ticks: [0, 1000, 2000, 3000, 4000, 5000], format: int },
        y: { min: -stop - high * 0.07, max: high, label: "Profit of a desk" },
        draw: (p, t, ink) => {
          const now = t * TRADES;
          const upTo = Math.floor(now / EVERY) + 1;
          for (const closed of [false, true])
            for (let d = 0; d < DESKS; d++) {
              if (end[d] <= now !== closed) continue;
              const count = closed ? Math.min(Math.ceil(end[d] / EVERY) + 1, upTo) : upTo;
              p.line(x, paths[d], { color: closed ? ink.random : ink.drift, width: 1, alpha: closed ? 0.6 : 0.28, count });
            }
          p.rule("y", -stop, { color: ink.random, width: 2, dash: [] });
        },
      }),
      chart({
        id: "share",
        label: "Share of desks closed so far, with the exact probability and its limit",
        height: 330,
        span: 5,
        scrub: true,
        x: { min: 0, max: TRADES, label: "Trades", ticks: [0, 2500, 5000], format: int },
        y: { min: 0, max: limit > 0.55 ? 1.08 : 0.6, label: "Closed so far", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const upTo = Math.floor((t * TRADES) / EVERY) + 1;
          // Not before the question is answered: the line is the answer.
          if (t > 0) p.rule("y", limit, { color: ink.theory, width: 2 });
          p.line(x, exact, { color: ink.theory, width: 2.25, count: upTo });
          p.line(x, share, { color: ink.random, width: 2.25, count: upTo });
        },
        over: (p, t, ink) => {
          const i = Math.floor((t * TRADES) / EVERY);
          p.dot(x[i], share[i], ink.random);
          if (t > 0) p.note(`ever: ${pct(limit, 0)}`, 0, limit, { dx: 6, dy: -8, color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ share, exact, limit }, _, t) => {
    const i = Math.floor((t * TRADES) / EVERY);
    return [
      { label: "Desks closed so far", value: pct(share[i], 1), theory: pct(exact[i], 1), ink: "random" },
      { label: "Closed one day", value: pct(limit, 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Desks at work" },
    { mark: "line", ink: "random", label: "Closed desks, and their share" },
    { mark: "line", ink: "theory", label: "Exact chance so far" },
    { mark: "dash", ink: "theory", label: "Exact chance of ever" },
  ],
});

export const scenes = { "fractions-covered": fractionsCovered, "flips-on-a-line": flipsOnALine, "ever-closed": everClosed };
