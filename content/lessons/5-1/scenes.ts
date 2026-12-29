import type { Painter } from "@/lib/engine/draw";
import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { CLOSES, DAILY, isCut, LEVEL, PAGES, PLACES, settled, settles, touch, touchWeek } from "./maths";

/** The title of a panel that has no axes, in the same place as the title of a chart. */
function heading({ ctx, ink }: Painter, text: string) {
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = ink.ink2;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, 2, 13);
}

const QUESTIONS = 256;
/** questions looked at so far, slowly at first */
const asked = (t: number) => Math.min(QUESTIONS, Math.max(1, Math.round(QUESTIONS * phase(t, 0, 0.82) ** 3)));

/** Every yes-or-no question about eight places, and whether a tracking page settles it. */
const parcelQuestions = scene<{ page: string }, { order: Int32Array; yes: Uint8Array; before: Int32Array; rank: Int32Array; total: number }>({
  title: "Which questions can the page answer?",
  description:
    "On the left a list of eight places where a parcel can be, grouped by the message that the tracking page shows. One yes-or-no question at a time is marked on the list: the places for which the answer is yes. If a message holds both a yes and a no, the page cannot settle the question, and the message turns orange. On the right a wall with one tile for each of the 256 questions. Tiles that the page can settle are teal. At the end they are sorted. With four messages, 16 questions are settled.",
  initial: { page: "4" },
  seconds: 13,
  controls: [
    {
      choice: "page",
      label: "Messages the page can show",
      options: Object.keys(PAGES).map((value) => ({ value, label: value === "8" ? "8, the exact place" : value })),
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A parcel is in one of 8 places, so there are 256 yes-or-no questions about where it is. The tracking page shows one of 4 messages. How many of the 256 can it always settle?",
        min: 2,
        max: 256,
        start: 128,
        truth: 16,
        format: int,
        why: "The page settles a question only if the answer is the same for all places behind one message. Each of the 4 messages is a yes or a no: 2 × 2 × 2 × 2.",
      },
      caption: "Each tile is one question. It is teal if no message holds both a yes and a no.",
    },
    {
      from: 0,
      to: 1,
      params: { page: "5" },
      predict: { question: "The page gets one new message, \"At customs\". How many questions can it settle now?", options: ["17", "20", "32"], answer: 2, reveal: "The new message can be a yes or a no, for each of the 16 questions from before." },
      caption: "One more message **doubles** the list. \"Is it at customs?\" had no answer before, and now it has one.",
    },
    { from: 0, to: 1, params: { page: "8" }, caption: "A page that shows the exact place settles all $2^8 = 256$ questions. This is full information." },
    { from: 0, to: 1, params: { page: "1" }, caption: "A page that says only \"we have it\" settles two: \"is it somewhere?\" and \"is it nowhere?\". Knowing nothing still answers two questions." },
  ],
  time: { name: "Questions looked at", text: (t) => `${int(asked(t))} of 256` },
  world: ({ page }) => {
    const rng = createRng(51);
    const order = Int32Array.from({ length: QUESTIONS }, (_, i) => i);
    for (let i = QUESTIONS - 1; i > 0; i--) {
      const j = Math.floor(rng.uniform() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const yes = Uint8Array.from(order, (q) => (settles(page, q) ? 1 : 0));
    const total = settled(page);
    // Where each tile goes when the wall is sorted: settled questions first.
    let [a, b] = [0, total];
    const rank = Int32Array.from(order, (_, i) => (yes[i] ? a++ : b++));
    let n = 0;
    const before = Int32Array.from({ length: QUESTIONS + 1 }, (_, i) => (i ? (n += yes[i - 1]) : 0));
    return { order, yes, before, rank, total };
  },
  panels: ({ order, yes, rank, total }, { page }) => [
    {
      id: "places",
      label: "Eight places, with the places that count as yes for the current question filled in, and the messages of the page",
      height: 316,
      span: 6,
      draw(p, t) {
        heading(p, "One question: is it in a marked place?");
        const { ctx, ink } = p;
        const question = order[asked(t) - 1];
        const top = 26;
        const row = (p.h - top) / 8;
        const split = Math.min(p.w * 0.56, 190);
        for (const m of PAGES[page]) {
          const [name, a, b] = m;
          const cut = isCut(question, m);
          const y = top + a * row + 2;
          const h = (b - a + 1) * row - 4;
          const colour = cut ? ink.random : ink.theory;
          ctx.save();
          ctx.globalAlpha = 0.16;
          ctx.fillStyle = colour;
          ctx.beginPath();
          ctx.roundRect(0, y, p.w, h, 7);
          ctx.fill();
          ctx.restore();
          ctx.fillStyle = colour;
          ctx.fillRect(split + 4, y + 5, 3, h - 10);
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.font = `600 12.5px ${ink.font}`;
          ctx.fillStyle = ink.ink;
          const tall = h > 40;
          ctx.fillText(name, split + 15, y + h / 2 - (tall ? 8 : 0));
          if (tall) {
            ctx.font = `500 12px ${ink.font}`;
            ctx.fillStyle = colour;
            ctx.fillText(cut ? "yes or no? open" : (question >> a) & 1 ? "always yes" : "always no", split + 15, y + h / 2 + 9);
          }
        }
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.font = `500 12.5px ${ink.font}`;
        for (let i = 0; i < 8; i++) {
          const y = top + (i + 0.5) * row;
          const on = (question >> i) & 1;
          ctx.strokeStyle = on ? ink.ink : ink.ink3;
          ctx.fillStyle = ink.ink;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(9, y - 7, 14, 14, 3);
          if (on) ctx.fill();
          ctx.stroke();
          ctx.fillStyle = on ? ink.ink : ink.ink2;
          ctx.fillText(PLACES[i], 31, y);
        }
      },
    },
    {
      id: "wall",
      label: "One tile for each of the 256 questions, teal if the page settles it",
      height: 316,
      span: 6,
      draw(p, t) {
        heading(p, "All 256 questions");
        const { ctx, ink } = p;
        const [top, foot] = [26, 24];
        const cw = p.w / 16;
        const ch = (p.h - top - foot) / 16;
        const n = asked(t);
        const f = ease(phase(t, 0.84, 0.98));
        ctx.fillStyle = ink.line;
        if (n < QUESTIONS) for (let i = n; i < QUESTIONS; i++) ctx.fillRect((i % 16) * cw + 1.5, top + Math.floor(i / 16) * ch + 1.5, cw - 3, ch - 3);
        for (let i = 0; i < n; i++) {
          const r = rank[i];
          const x = ((i % 16) * (1 - f) + (r % 16) * f) * cw;
          const y = top + (Math.floor(i / 16) * (1 - f) + Math.floor(r / 16) * f) * ch;
          ctx.globalAlpha = yes[i] ? 1 : 0.32;
          ctx.fillStyle = yes[i] ? ink.theory : ink.random;
          ctx.fillRect(x + 1.5, y + 1.5, cw - 3, ch - 3);
          // The question itself, as a small map of the eight places
          ctx.globalAlpha = 1;
          ctx.fillStyle = yes[i] ? ink.sheet : ink.ink;
          for (let k = 0; k < 8; k++)
            if ((order[i] >> k) & 1) ctx.fillRect(x + 3 + ((cw - 6) / 4) * (k % 4), y + 3 + ((ch - 6) / 2) * (k >> 2), Math.max((cw - 6) / 4 - 1, 1), Math.max((ch - 6) / 2 - 1, 1));
        }
        if (f > 0.9) {
          ctx.textBaseline = "alphabetic";
          ctx.font = `600 12.5px ${ink.font}`;
          ctx.fillStyle = ink.theory;
          ctx.textAlign = "left";
          ctx.fillText(`settled: ${total}`, 2, p.h - 6);
          if (total < QUESTIONS) {
            ctx.fillStyle = ink.random;
            ctx.textAlign = "right";
            ctx.fillText(`open: ${QUESTIONS - total}`, p.w - 2, p.h - 6);
          }
        }
      },
    },
  ],
  readouts: ({ before }, { page }, t) => [
    { label: "Questions settled so far", value: int(before[asked(t)]), theory: `2^${page} = ${int(2 ** Number(page))} in all`, ink: "theory" },
    { label: "Still open for this page", value: int(asked(t) - before[asked(t)]), ink: "random" },
  ],
  legend: [
    { mark: "bar", ink: "theory", label: "The page settles it" },
    { mark: "bar", ink: "random", label: "A message holds both a yes and a no" },
  ],
});

/** Points of the wheel are looked at in this many small cells within each of the equal arcs. */
const DUST = 720;

/** One scattered piece, turned again and again until it fills the wheel. */
const wheelCopies = scene<{ copies: number; size: number; view: string }, { turn: Uint8Array; arc: number }>({
  title: "A piece that cannot have a size",
  description:
    "On the left a wheel. A piece made of many scattered slices is orange. Turned copies of it are placed one after another, and they fill the wheel without a gap and without an overlap. On the right the sizes of the copies are added up. With 20 copies, a size of 5% each adds up to exactly one wheel. If infinitely many copies are needed, a size of zero adds up to nothing, and any size above zero passes the whole wheel after finitely many copies. No number is right.",
  initial: { copies: 20, size: 5, view: "finite" },
  seconds: 10,
  controls: [
    { slider: "copies", label: "Copies that fill the wheel", min: 4, max: 60, step: 4 },
    {
      choice: "view",
      label: "Add up the sizes of",
      options: [
        { value: "finite", label: "these copies" },
        { value: "endless", label: "infinitely many copies" },
      ],
    },
    { when: (p) => p.view === "endless", slider: "size", label: "Size claimed for one copy", min: 0, max: 5, step: 0.25, text: (v) => `${num(v, 2)}%` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The orange piece is made of many thin slices, scattered around the wheel. Turn it 20 times by a twentieth of a circle, and the 20 copies fill the wheel with no gap and no overlap. What percentage of the wheel is the piece?",
        min: 0,
        max: 20,
        step: 0.5,
        start: 12,
        truth: 5,
        format: (v) => `${num(v, v % 1 ? 1 : 0)}%`,
        why: "You need not measure a single slice. Turning does not change a size, so 20 equal sizes add up to 100%.",
      },
      caption: "Each turned copy lands in the gaps of the others. Equal pieces that fill the wheel must share 100% between them.",
    },
    {
      from: 0,
      to: 1,
      params: { copies: 60, view: "endless", size: 0.5 },
      predict: { question: "Mathematics can build a piece that needs infinitely many turned copies to fill the wheel, still without overlap. What size could it have?", options: ["A tiny size above zero", "Exactly zero", "No size works"], answer: 2, reveal: "Zero adds up to zero. Anything above zero adds up to more than the wheel." },
      caption: "Claim 0.5% for each copy. After 200 copies the wheel is full, and infinitely many are still to come. (No picture can show such a piece. The wheel on the left uses 60 copies in its place.)",
    },
    { from: 0, to: 1, params: { copies: 60, view: "endless", size: 0 }, caption: "Claim zero, and the total stays at zero for ever. But the copies together **are** the wheel, which has size 1. So this piece gets no size at all, and we must leave it off the list of events." },
  ],
  time: { name: "Copies placed", text: (t, _, { copies, view }) => (view === "finite" ? `${int(t * copies)} of ${int(copies)}` : `${int(t * 400)} counted`) },
  world: ({ copies }) => {
    const rng = createRng(mixSeed(11, copies));
    // For each cell of the first arc, choose which of its turned positions belongs to the piece.
    const cells = Math.round(DUST / copies);
    return { turn: Uint8Array.from({ length: cells }, () => Math.floor(rng.uniform() * copies)), arc: (2 * Math.PI) / copies };
  },
  panels: ({ turn, arc }, { copies, size, view }) => {
    const endless = view === "endless";
    const last = endless ? 400 : copies;
    const each = (endless ? size : 100 / copies) / 100;
    return [
      {
        id: "wheel",
        label: "A wheel that is filled by turned copies of one scattered piece",
        height: 320,
        span: 6,
        draw(p, t) {
          heading(p, "The piece, and its turned copies");
          const { ctx, ink } = p;
          const cx = p.w / 2;
          const cy = 26 + (p.h - 30) / 2;
          const R = Math.min(p.w / 2, (p.h - 30) / 2) - 2;
          const r = R * 0.52;
          const cell = arc / turn.length;
          const copy = (by: number, colour: string, alpha: number, outer = R) => {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = colour;
            ctx.beginPath();
            for (let c = 0; c < turn.length; c++) {
              const a = c * cell + turn[c] * arc + by - Math.PI / 2;
              ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
              ctx.arc(cx, cy, outer, a, a + cell * 1.02);
              ctx.arc(cx, cy, r, a + cell * 1.02, a, true);
            }
            ctx.fill();
          };
          ctx.save();
          ctx.globalAlpha = 1;
          ctx.fillStyle = ink.line;
          ctx.beginPath();
          ctx.arc(cx, cy, R, 0, 7);
          ctx.arc(cx, cy, r, 7, 0, true);
          ctx.fill();
          const now = 1 + t * (copies - 1);
          const placed = Math.floor(now + 1e-9);
          for (let k = 1; k < placed; k++) copy(k * arc, ink.drift, 0.35 + (0.5 * ((k * 7) % copies)) / copies, R * 0.93);
          // The next copy turns into place.
          if (placed < copies) copy((placed - 1 + ease(now - placed)) * arc, ink.drift, 0.75, R * 0.93);
          copy(0, ink.random, 1);
          ctx.restore();
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = ink.ink;
          ctx.font = `650 20px ${ink.font}`;
          ctx.fillText(pct(placed / copies, 0), cx, cy - 7);
          ctx.font = `500 12px ${ink.font}`;
          ctx.fillStyle = ink.ink2;
          ctx.fillText("of the wheel filled", cx, cy + 13);
        },
      },
      chart({
        id: "total",
        label: "The sizes of the copies added up",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: last, label: endless ? "Copies counted, and it never ends" : "Copies placed" },
        y: { min: 0, max: endless ? 2.1 : 1.15, label: "Sizes added up, in wheels", format: (v) => num(v, v % 1 ? 1 : 0), ticks: endless ? [0, 0.5, 1, 1.5, 2] : [0, 0.5, 1] },
        draw: (p, t, ink) => {
          p.rule("y", 1, { color: ink.theory, width: 2 });
          const n = Math.floor(t * last + 1e-9);
          if (endless) {
            for (const s of [0.0025, 0.01]) if (Math.abs(s - each) > 1e-9) p.line([0, t * last], [0, t * last * s], { color: ink.ink3, width: 1.5, alpha: 0.7 });
            p.line([0, t * last], [0, t * last * each], { color: ink.random, width: 3 });
          } else p.bars(Array.from({ length: n }, (_, k) => k), 1, Array.from({ length: n }, (_, k) => (k + 1) * each), ink.drift, { alpha: 0.75, gap: copies > 40 ? 1 : 2 });
        },
        over: (p, t, ink) => {
          p.note("the whole wheel", 0, 1, { dx: 6, dy: -8, color: ink.theory });
          if (!endless) return;
          const at = Math.min(t * last, 2.1 / Math.max(each, 1e-9));
          p.dot(at, at * each, ink.random);
          if (t > 0.6) {
            p.note(`${num(size, 2)}% each`, last, Math.min(last * each, 1.75), { dx: -6, dy: size ? 16 : -10, align: "right", color: ink.random });
            if (Math.abs(each - 0.0025) > 1e-9) p.note("0.25% each", last, 0.0025 * last, { dx: -6, dy: -10, align: "right", color: ink.ink2 });
          }
        },
      }),
    ];
  },
  readouts: (_, { copies, size, view }, t) => {
    const endless = view === "endless";
    const each = endless ? size / 100 : 1 / copies;
    const n = Math.round(t * (endless ? 400 : copies));
    return [
      { label: "Size of one copy", value: pct(each, 2), theory: endless ? "a claim" : `1/${copies}`, ink: "random" },
      { label: "Added up so far", value: num(n * each, 2), theory: "must end at 1", ink: "random" },
      { label: "Passes the wheel after", value: each ? `${int(1 / each)} copies` : "never" },
    ];
  },
  legend: ({ view }) => [
    { mark: "bar", ink: "random", label: "The scattered piece" },
    { mark: "bar", ink: "drift", label: "Its turned copies" },
    { mark: "dash", ink: "theory", label: view === "endless" ? "The size that all copies must add up to" : "The whole wheel" },
  ],
});

const FINE = 64;
const WEEKS = 600;
const SHOWN = 140;
const DAYS = CLOSES.length - 1;
/** weeks looked at so far, slowly at first */
const seen = (t: number) => Math.max(1, Math.round(WEEKS * t ** 2.2));

/** Many weeks with the same known prices. Between them, anything can have happened. */
const betweenTheCloses = scene<{ looks: string; seed: number }, { x: Float64Array; paths: Float64Array[]; hit: Uint8Array; share: Float64Array; known: { x: number[]; y: number[] }; exact: number; at: Float64Array }>({
  title: "Same closes, different weeks",
  description:
    "Six closing prices of one week are fixed, and none of them is below 90.8. Hundreds of possible weeks are drawn through the same closes, one after another. Those that touch the level of 90 between two closes are orange. A second chart shows the share of weeks that touched. It settles at 44%. When more prices per day are known, all paths must pass through those as well, and the share moves towards 0% or 100%.",
  initial: { looks: "1", seed: 15 },
  seconds: 10,
  controls: [
    {
      choice: "looks",
      label: "Prices you know",
      options: [
        { value: "1", label: "one a day, the close" },
        { value: "4", label: "4 a day" },
        { value: "16", label: "16 a day" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A price closes the week at 93, after closes of 91.1, 90.8, 91.5 and 92.2. An ordinary day moves it by about 1.2. The lowest close is 90.8. In how many of 100 such weeks did the price touch 90 at some moment between the closes?",
        min: 0,
        max: 100,
        start: 10,
        truth: 44,
        format: int,
        why: "The price was within 1.1 of the level at two closes in a row, and a day has many moments at which it can wander.",
      },
      caption: "Every path has the same six closes. Some touch 90 and some do not. So nobody who sees only the closes can answer the question.",
    },
    {
      from: 0,
      to: 1,
      params: { looks: "4" },
      predict: { question: "Now you may see four prices a day. The true week is one of the paths from before. What does the share do?", options: ["It stays at 44%", "It must fall", "It moves, up or down"], answer: 2, reveal: "It depends on what the new prices are. On average over all true weeks it stays at 44%." },
      caption: "More information removes the paths that do not fit. In this week the chance falls to 20%. That looks safer, but the question is **still open**.",
    },
    { from: 0, to: 1, params: { looks: "16" }, caption: "With 16 prices a day, one of them is 89.94. Every path that fits has touched, and the share is 100%. The question has become one that **your information can answer**." },
  ],
  time: { name: "Weeks drawn", text: (t) => int(seen(t)) },
  world: ({ looks, seed }) => {
    const steps = DAYS * FINE;
    const dt = 1 / FINE;
    const x = range(0, DAYS, steps);
    const every = FINE / Number(looks);
    /** A path that passes through known prices at every `gap` steps. */
    const fill = (rng: ReturnType<typeof createRng>, y: Float64Array, gap: number) => {
      for (let a = 0; a < steps; a += gap) {
        const b = a + gap;
        for (let i = a + 1; i < b; i++) {
          const left = b - i + 1;
          const mean = y[i - 1] + (y[b] - y[i - 1]) / left;
          y[i] = mean + DAILY * Math.sqrt((dt * (left - 1)) / left) * rng.normal();
        }
      }
      return y;
    };
    const start = new Float64Array(steps + 1);
    CLOSES.forEach((c, d) => (start[d * FINE] = c));
    // The true week does not depend on how often you look.
    const truth = fill(createRng(mixSeed(seed, 0)), start.slice(), FINE);
    const known = { x: [] as number[], y: [] as number[] };
    const pins = new Float64Array(steps + 1);
    for (let i = 0; i <= steps; i += every) {
      known.x.push(x[i]);
      known.y.push(truth[i]);
      pins[i] = truth[i];
    }
    const rng = createRng(mixSeed(seed, 100 + Number(looks)));
    const paths: Float64Array[] = [];
    const hit = new Uint8Array(WEEKS);
    let count = 0;
    const share = new Float64Array(WEEKS + 1);
    for (let w = 0; w < WEEKS; w++) {
      const y = fill(rng, pins.slice(), every);
      // A touch between two neighbouring steps is decided with its exact chance.
      for (let i = 1; i <= steps && !hit[w]; i++) if (rng.uniform() < touch(y[i - 1], y[i], dt)) hit[w] = 1;
      if (w < SHOWN) paths.push(y);
      count += hit[w];
      share[w + 1] = count / (w + 1);
    }
    share[0] = share[1];
    return { x, paths, hit, share, known, exact: touchWeek(known.y, 1 / Number(looks)), at: range(0, WEEKS, WEEKS) };
  },
  panels: ({ x, paths, hit, share, known, exact, at }) => [
    chart({
      id: "weeks",
      label: "Possible weeks through the same known prices",
      height: 330,
      span: 8,
      x: { min: 0, max: DAYS, label: "Day", ticks: [0, 1, 2, 3, 4, 5] },
      y: { min: 87.6, max: 95.4, label: "Price", ticks: [88, 90, 92, 94], format: (v) => num(v, 0) },
      draw: (p, t, ink) => {
        const n = Math.min(seen(t), SHOWN);
        for (const touched of [0, 1]) for (let i = 0; i < n; i++) if (hit[i] === touched) p.line(x, paths[i], { color: touched ? ink.random : ink.ink3, width: 1, alpha: touched ? 0.38 : 0.3 });
        const last = n - 1;
        p.line(x, paths[last], { color: hit[last] ? ink.random : ink.ink2, width: 2 });
        p.rule("y", LEVEL, { color: ink.ink, width: 2 });
      },
      over: (p, t, ink) => {
        known.x.forEach((v, i) => p.dot(v, known.y[i], ink.drift, known.x.length > 30 ? 3 : 5));
        p.note("the level, 90", 5, LEVEL, { dx: -4, dy: 16, align: "right" });
      },
    }),
    chart({
      id: "share",
      label: "Share of the weeks that touched the level",
      height: 330,
      span: 4,
      x: { min: 0, max: WEEKS, label: "Weeks drawn", ticks: [0, 300, 600] },
      y: { min: 0, max: 1.02, label: "Share that touched", format: (v) => pct(v, 0), ticks: [0, 0.25, 0.5, 0.75, 1] },
      draw: (p, t, ink) => {
        // Not before the first question is answered: the line is the answer.
        if (t > 0) p.rule("y", exact, { color: ink.theory, width: 2 });
        p.line(at, share, { color: ink.random, width: 2.25, count: seen(t) + 1 });
      },
      over: (p, t, ink) => p.dot(seen(t), share[seen(t)], ink.random),
    }),
  ],
  readouts: ({ share, exact, known }, _, t) => [
    { label: "Weeks that touched 90", value: pct(share[seen(t)], 1), theory: pct(exact, 1), ink: "random" },
    { label: "Lowest price you know", value: num(Math.min(...known.y), 2), ink: "drift" },
    { label: "Can you answer?", value: exact < 0.001 ? "yes, no touch" : exact > 0.999 ? "yes, a touch" : "no" },
  ],
  legend: [
    { mark: "bar", ink: "drift", label: "Prices you know" },
    { mark: "line", ink: "random", label: "A week that touched 90" },
    { mark: "line", ink: "ink", label: "A week that did not" },
    { mark: "dash", ink: "theory", label: "Exact share" },
  ],
});

export const scenes = { "parcel-questions": parcelQuestions, "wheel-copies": wheelCopies, "between-the-closes": betweenTheCloses };
