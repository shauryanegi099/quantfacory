import type { Painter } from "@/lib/engine/draw";
import { chart, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { GAMES, type How, OFFERS, type Search, searches, SEARCHES, type Stick, STICKS, sticks, TRIANGLE, type Wait, waits, win } from "./maths";

/** The title of a panel that has no axes, in the same place as the title of a chart. */
function heading({ ctx, ink }: Painter, text: string, x = 2, y = 13, color = ink.ink2, align: CanvasTextAlign = "left", weight = 500, size = 12) {
  ctx.globalAlpha = 1;
  ctx.font = `${weight} ${size}px ${ink.font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, x, y);
}

/** Offers come one by one. Look at the first ones, then take the first that beats them all. */
const bestOffer = scene<{ skip: number; view: string; seed: number }, { all: Search[]; share: Float64Array }>({
  title: "The best of a hundred offers",
  description:
    "A hundred offers come one after another in a random order, and each must be taken or refused at once. On the left, one search is drawn with a bar for each offer, higher for better ones. The first offers are only looked at and shaded. After that, the first offer that beats all of them is taken. It is blue if it is the very best of the hundred, and orange if not. On the right, the share of searches that ended with the best is drawn against the number of searches. In another view, a curve shows the chance of ending with the best, against the number of offers that are only looked at. It is one in a hundred without looking, about 37 percent for 37 offers, and falls again after that.",
  initial: { skip: 37, view: "share", seed: 2 },
  seconds: 12,
  controls: [
    { slider: "skip", label: "Offers only looked at", min: 0, max: 99, step: 1, text: (v) => int(v) },
    {
      choice: "view",
      label: "On the right",
      options: [
        { value: "share", label: "the searches so far" },
        { value: "curve", label: "every number to skip" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A hundred offers come one after another, in a random order. You must say yes or no at once, and you cannot go back. You win only with the very best of the hundred. With a good rule, in how many of 100 searches do you win?",
        min: 0,
        max: 100,
        start: 1,
        truth: 37,
        format: int,
        why: "Look at the first 37 and remember the best of them. Then take the first offer that beats it. This wins with probability 0.371, although nobody tells you how good the offers can get.",
      },
      caption: "The rule fails in two ways. The best offer was **among the first 37**, or a good one came before it and was taken.",
    },
    {
      from: 0,
      to: 1,
      params: { skip: 10 },
      predict: {
        question: "You are impatient and look at only 10 offers before you begin to choose. How often do you win now?",
        options: ["About 35%", "About 23%", "About 4%"],
        answer: 1,
        reveal: "The mark is set by too few offers. Some good but not best offer beats it early.",
      },
      caption: "Now the choice falls too early. Still, 23% is far more than the 1% of a blind choice.",
    },
    { from: 0, to: 1, params: { skip: 45, view: "curve" }, caption: "Eight more than needed, and the chance hardly falls. **The top of the curve is flat.** You need not hit the number 37 exactly." },
  ],
  time: { name: "Searches", text: (t) => `${int(t * SEARCHES)} of ${SEARCHES}` },
  world: ({ skip, seed }) => {
    const all = searches(skip, seed);
    const share = new Float64Array(SEARCHES + 1);
    let won = 0;
    all.forEach((s, i) => (share[i + 1] = (100 * (won += Number(s.won))) / (i + 1)));
    return { all, share };
  },
  panels: ({ all, share }, { skip, view }) => {
    const curve = view === "curve";
    const count = Float64Array.from({ length: SEARCHES }, (_, i) => i + 1);
    const rs = Float64Array.from({ length: OFFERS }, (_, r) => r);
    const chance = rs.map((r) => 100 * win(r, OFFERS));
    return [
      {
        id: "search",
        label: "One search: the offers in the order in which they come",
        height: 320,
        span: 7,
        draw: (p: Painter, t: number) => {
          const { ctx, w, h, ink } = p;
          const s = all[Math.max(Math.round(t * SEARCHES) - 1, 0)];
          const [top, foot] = [26, h - 26];
          const cw = (w - 4) / OFFERS;
          heading(p, `Search ${Math.max(Math.round(t * SEARCHES), 1)}: offers from first to last`);
          ctx.fillStyle = ink.wash;
          ctx.fillRect(2, top, skip * cw, foot - top);
          const tall = (i: number) => ((OFFERS + 1 - s.rank[i]) / OFFERS) * (foot - top - 8);
          for (let i = 0; i < OFFERS; i++) {
            const taken = i === s.taken;
            ctx.globalAlpha = i > s.taken ? 0.25 : taken ? 1 : 0.6;
            ctx.fillStyle = taken ? (s.won ? ink.drift : ink.random) : ink.ink3;
            ctx.fillRect(2 + i * cw + 0.5, foot - tall(i), Math.max(cw - 1, 1), tall(i));
          }
          ctx.globalAlpha = 1;
          if (skip) {
            let best = 0;
            for (let i = 1; i < skip; i++) if (s.rank[i] < s.rank[best]) best = i;
            const y = foot - tall(best);
            ctx.strokeStyle = ink.theory;
            ctx.lineWidth = 1.75;
            ctx.setLineDash([6, 4]);
            ctx.beginPath();
            ctx.moveTo(2 + best * cw, y);
            ctx.lineTo(w - 2, y);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          heading(p, skip > 12 ? "only looked at" : "", 4, h - 8, ink.ink3);
          heading(p, s.won ? "the very best" : `number ${s.rank[s.taken]} of 100`, w - 4, h - 8, s.won ? ink.drift : ink.random, "right", 600);
        },
      },
      chart({
        id: "curve",
        label: curve ? "Chance to end with the best, against the offers only looked at" : "Share of the searches that ended with the best",
        height: 320,
        span: 5,
        x: curve ? { min: 0, max: 100, ticks: [0, 25, 50, 75, 100], label: "Offers only looked at" } : { min: 0, max: SEARCHES, ticks: [0, 100, 200, 300], label: "Searches" },
        y: { min: 0, max: 60, ticks: [0, 20, 40, 60], label: "Searches won, %", format: (v) => int(v) },
        draw: (p, t, ink) => {
          const n = Math.round(t * SEARCHES);
          if (curve) {
            if (n) p.line(rs, chance, { color: ink.theory, width: 2.25, dash: [6, 4] });
            if (n > 5) p.dot(skip, Math.min(share[n], 60), ink.random, 6);
            return;
          }
          if (n) p.rule("y", 100 * win(skip, OFFERS), { color: ink.theory, dash: [6, 4] });
          p.line(count.subarray(5), share.subarray(6), { color: ink.random, width: 2.5, count: Math.max(n - 5, 0) });
        },
      }),
    ];
  },
  readouts: ({ share }, { skip }, t) => {
    const n = Math.round(t * SEARCHES);
    return [
      { label: "Searches", value: int(n) },
      { label: "Won", value: n ? `${num(share[n], 0)}%` : "not yet", theory: n ? `${num(100 * win(skip, OFFERS), 1)}%` : undefined, ink: "random" },
      { label: "A blind choice wins", value: "1%" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Taken, and the very best" },
    { mark: "bar", ink: "random", label: "Taken, but not the best" },
    { mark: "dash", ink: "theory", label: "Mark to beat, and exact chance" },
  ],
});

/** A stick breaks at two places. Do the pieces make a triangle? */
const brokenStick = scene<{ how: string; seed: number }, { all: Stick[]; share: Float64Array }>({
  title: "A stick in three pieces",
  description:
    "A stick of length one breaks at two places. Each stick is a point in a square, with the first break to the right and the second one upwards. If no piece is longer than one half, the pieces make a triangle and the point is blue. For two random breaks, the blue points fill two triangles with one quarter of the square. If instead the longer of the two first pieces is broken again, the share of triangles is about 39 percent, and it is 19 percent if a coin chooses the piece. On the right, the share is drawn against the number of sticks.",
  initial: { how: "both", seed: 4 },
  seconds: 10,
  controls: [
    {
      choice: "how",
      label: "The stick breaks",
      options: [
        { value: "both", label: "at two random places at once" },
        { value: "longer", label: "once, then the longer piece again" },
        { value: "coin", label: "once, then a piece chosen by a coin" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A stick breaks at two places, each chosen at random along its length. How often can you lay the three pieces out as a triangle, in percent?",
        min: 0,
        max: 100,
        start: 50,
        truth: 25,
        format: (v) => `${int(v)}%`,
        why: "It fails as soon as one piece is longer than half the stick. Each of the three pieces does this with probability 1/4, and never two at once. So it fails in 3/4 of the cases.",
      },
      caption: "The blue points fill **two of eight equal triangles** in the square. The share of the area is the probability.",
    },
    {
      from: 0,
      to: 1,
      params: { how: "longer" },
      predict: {
        question: "Now the stick is broken once at a random place, and then the longer piece is broken at a random place. How often do you get a triangle?",
        options: ["Still 25%", "About 39%", "About 60%"],
        answer: 1,
        reveal: "Exactly it is 2 ln 2 − 1 = 0.386. The longer piece is always broken, so one reason to fail is gone.",
      },
      caption: "The same words, \"broken into three pieces at random\", and another answer. **Ask how it is broken** before you calculate.",
    },
    {
      from: 0,
      to: 1,
      params: { how: "coin" },
      predict: {
        question: "A third reading: the stick breaks once, and a coin decides which of the two pieces breaks again. How often is there a triangle?",
        options: ["About 19%", "25%", "About 39%"],
        answer: 0,
        reveal: "In half of the cases the coin picks the shorter piece. Then the longer one stays longer than half the stick, and all is lost. So it is half of 38.6%.",
      },
      caption: "Three readings of one sentence: 25%, 39% and 19%. None of them is wrong, and **only one is meant**.",
    },
  ],
  time: { name: "Sticks", text: (t) => `${int(t * STICKS)} of ${int(STICKS)}` },
  world: ({ how, seed }) => {
    const all = sticks(how as How, seed);
    const share = new Float64Array(STICKS + 1);
    let good = 0;
    all.forEach((s, i) => (share[i + 1] = (100 * (good += Number(s.triangle))) / (i + 1)));
    return { all, share };
  },
  panels: ({ all, share }, { how }) => {
    const exact = 100 * TRIANGLE[how as How];
    const xs = Float64Array.from({ length: STICKS }, (_, i) => i + 1);
    return [
      chart({
        id: "square",
        label: "Each stick as a point: first and second break",
        height: 350,
        span: 6,
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "First break" },
        y: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Second break" },
        draw: (p, t, ink) => {
          const n = Math.round(t * STICKS);
          const { ctx } = p.p;
          ctx.save();
          for (const good of [false, true]) {
            ctx.fillStyle = good ? ink.drift : ink.random;
            ctx.globalAlpha = good ? 0.85 : 0.45;
            for (let i = 0; i < n; i++) if (all[i].triangle === good) ctx.fillRect(p.x(all[i].a) - 1.5, p.y(all[i].b) - 1.5, 3, 3);
          }
          ctx.restore();
          if (t > 0) {
            p.line([0, 0.5, 0.5, 0], [0.5, 0.5, 1, 0.5], { color: ink.theory, width: 1.75 });
            p.line([0.5, 0.5, 1, 0.5], [0, 0.5, 0.5, 0], { color: ink.theory, width: 1.75 });
          }
        },
      }),
      chart({
        id: "share",
        label: "Share of the sticks that make a triangle",
        height: 350,
        span: 6,
        scrub: true,
        x: { min: 0, max: STICKS, ticks: [0, 500, 1000, 1500], label: "Sticks" },
        y: { min: 0, max: 60, ticks: [0, 20, 40, 60], label: "Triangles, %", format: (v) => int(v) },
        draw: (p, t, ink) => {
          const n = Math.round(t * STICKS);
          if (n) p.rule("y", exact, { color: ink.theory, dash: [6, 4] });
          p.line(xs.subarray(10), share.subarray(11), { color: ink.random, width: 2.5, count: Math.max(n - 10, 0) });
        },
        over: (p, t, ink) => {
          const n = Math.round(t * STICKS);
          if (n > 10) p.dot(n, Math.min(share[n], 60), ink.random);
        },
      }),
    ];
  },
  readouts: ({ all, share }, { how }, t) => {
    const n = Math.round(t * STICKS);
    const s = all[Math.max(n - 1, 0)];
    const [low, high] = s.a < s.b ? [s.a, s.b] : [s.b, s.a];
    return [
      { label: "Sticks", value: int(n) },
      { label: "Triangles", value: n ? `${num(share[n], 1)}%` : "not yet", theory: n ? `${num(100 * TRIANGLE[how as How], 1)}%` : undefined, ink: "random" },
      { label: "Last pieces", value: n ? `${num(low, 2)}, ${num(high - low, 2)}, ${num(1 - high, 2)}` : "not yet" },
    ];
  },
  legend: [
    { mark: "dot", ink: "drift", label: "A triangle is possible" },
    { mark: "dot", ink: "random", label: "One piece is longer than half" },
    { mark: "line", ink: "theory", label: "Where triangles lie" },
  ],
});

/** Two patterns of heads and tails, in the same tosses. */
const hthHtt = scene<{ view: string; seed: number }, { all: Wait[]; mean: Float64Array[]; first: Float64Array; late: Float64Array[] }>({
  title: "HTH against HTT",
  description:
    "A coin is tossed until both patterns have come up, heads tails heads and heads tails tails. Each row is one such game, with the end of the first HTH in orange and the end of the first HTT in blue. On the right, the average waiting times are drawn against the number of games. HTT takes 8 tosses on average and HTH takes 10. Yet each of the two comes first in half of the games. When HTH loses it comes 10 tosses later on average, and when HTT loses it comes 6 tosses later.",
  initial: { view: "wait", seed: 6 },
  seconds: 11,
  controls: [
    {
      choice: "view",
      label: "On the right",
      options: [
        { value: "wait", label: "the average waits" },
        { value: "race", label: "who comes first" },
        { value: "late", label: "how late the loser is" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You toss a coin until heads, tails, tails come up in a row. That takes 8 tosses on average. How many does it take until heads, tails, heads come up in a row?",
        min: 4,
        max: 14,
        start: 8,
        truth: 10,
        format: (v) => num(v, 1),
        why: "Both patterns start with HT, and the next toss decides. If you want HTT and get H, that H is already a new start. If you want HTH and get T, you begin from nothing.",
      },
      caption: "The same length, the same chance for any three tosses, and still **two tosses more** on average. A failure costs more for one of them.",
    },
    {
      from: 0,
      to: 1,
      params: { view: "race" },
      predict: {
        question: "Now a race in the same row of tosses. Which pattern comes up first more often?",
        options: ["HTT, because its wait is shorter", "HTH", "Each in half of the games"],
        answer: 2,
        reveal: "Nobody can win before the first HT. The toss after it decides at once, with even chances.",
      },
      caption: "The average wait and the chance to be first are **two different questions**. So where do the two extra tosses come from?",
    },
    {
      from: 0,
      to: 1,
      params: { view: "late" },
      predict: {
        question: "HTT has just won a game. How many more tosses does it take on average until HTH comes up too?",
        options: ["2", "6", "10"],
        answer: 2,
        reveal: "The game ended with two tails, and nothing of HTH is there. It starts from zero, and that takes 10. If HTH wins, its last H is a start for HTT, which then needs only 6.",
      },
      caption: "The loser is 10 tosses late or 6, each in half of the games. **Half of the difference is 2**, and those are the two tosses.",
    },
  ],
  time: { name: "Games", text: (t) => `${int(t * GAMES)} of ${GAMES}` },
  world: ({ seed }) => {
    const all = waits(seed);
    const mean = [new Float64Array(GAMES + 1), new Float64Array(GAMES + 1)];
    const first = new Float64Array(GAMES + 1);
    const late = [new Float64Array(GAMES + 1), new Float64Array(GAMES + 1)];
    const lost = [0, 0];
    const extra = [0, 0];
    let [a, b, c] = [0, 0, 0];
    all.forEach((g, i) => {
      a += g.hth;
      b += g.htt;
      c += Number(g.hth < g.htt);
      mean[0][i + 1] = a / (i + 1);
      mean[1][i + 1] = b / (i + 1);
      first[i + 1] = (100 * c) / (i + 1);
      const loser = g.hth < g.htt ? 1 : 0;
      lost[loser]++;
      extra[loser] += Math.abs(g.hth - g.htt);
      for (const k of [0, 1]) late[k][i + 1] = lost[k] ? extra[k] / lost[k] : 0;
    });
    return { all, mean, first, late };
  },
  panels: ({ all, mean, first, late }, { view }) => {
    const race = view === "race";
    const lines = view === "late" ? late : mean;
    const exact = view === "late" ? [10, 6] : [10, 8];
    const xs = Float64Array.from({ length: GAMES }, (_, i) => i + 1);
    return [
      {
        id: "tosses",
        label: "The newest games, one row for each",
        height: 330,
        span: 7,
        draw: (p: Painter, t: number) => {
          const { ctx, w, h, ink } = p;
          const n = Math.round(t * GAMES);
          const rows = 12;
          const rh = (h - 26) / rows;
          const cell = Math.min(rh - 3, 22);
          const fit = Math.floor((w - 6) / cell);
          heading(p, "The newest games, from the first toss to the last");
          for (let i = 0; i < rows; i++) {
            const game = all[n - rows + i];
            const y = 24 + i * rh;
            ctx.globalAlpha = 1;
            ctx.fillStyle = ink.wash;
            ctx.fillRect(2, y, w - 4, cell);
            if (!game) continue;
            const { tosses, hth, htt } = game;
            for (let j = 0; j < Math.min(tosses.length, fit); j++) {
              const inHth = j >= hth - 3 && j < hth;
              const inHtt = j >= htt - 3 && j < htt;
              if (inHth || inHtt) {
                ctx.globalAlpha = 0.3;
                ctx.fillStyle = inHth ? ink.random : ink.drift;
                if (inHth && inHtt) {
                  ctx.fillRect(2 + j * cell, y, cell, cell / 2);
                  ctx.fillStyle = ink.drift;
                  ctx.fillRect(2 + j * cell, y + cell / 2, cell, cell / 2);
                } else ctx.fillRect(2 + j * cell, y, cell, cell);
              }
              heading(p, tosses[j], 2 + (j + 0.5) * cell, y + cell / 2 + 4, inHth || inHtt ? ink.ink : ink.ink3, "center", inHth || inHtt ? 600 : 500);
            }
          }
          ctx.globalAlpha = 1;
        },
      },
      chart({
        id: "means",
        label: race ? "Share of the games in which HTH came first" : view === "late" ? "Average number of tosses by which the loser is late" : "Average waiting times",
        height: 330,
        span: 5,
        scrub: true,
        x: { min: 0, max: GAMES, ticks: [0, 100, 200, 300, 400], label: "Games" },
        y: race ? { min: 0, max: 100, ticks: [0, 25, 50, 75, 100], label: "HTH came first, %" } : { min: 0, max: 16, ticks: [0, 4, 8, 12, 16], label: view === "late" ? "Tosses after the winner" : "Average wait, tosses" },
        draw: (p, t, ink) => {
          const n = Math.round(t * GAMES);
          if (race) {
            if (n) p.rule("y", 50, { color: ink.theory, dash: [6, 4] });
            p.line(xs, first.subarray(1), { color: ink.random, width: 2.5, count: n });
            return;
          }
          if (n) {
            p.rule("y", exact[0], { color: ink.theory, dash: [6, 4] });
            p.rule("y", exact[1], { color: ink.theory, dash: [6, 4] });
          }
          p.line(xs, lines[0].subarray(1), { color: ink.random, width: 2.5, count: n });
          p.line(xs, lines[1].subarray(1), { color: ink.drift, width: 2.5, count: n });
        },
      }),
    ];
  },
  readouts: ({ mean, first, late }, { view }, t) => {
    const n = Math.round(t * GAMES);
    if (view === "race")
      return [
        { label: "Games", value: int(n) },
        { label: "HTH came first", value: n ? `${num(first[n], 0)}%` : "not yet", theory: n ? "50%" : undefined, ink: "random" },
        { label: "HTT came first", value: n ? `${num(100 - first[n], 0)}%` : "not yet", ink: "drift" },
      ];
    if (view === "late")
      return [
        { label: "Games", value: int(n) },
        { label: "HTH, if it lost", value: n > 5 ? `${num(late[0][n], 1)} later` : "not yet", theory: n > 5 ? "10" : undefined, ink: "random" },
        { label: "HTT, if it lost", value: n > 5 ? `${num(late[1][n], 1)} later` : "not yet", theory: n > 5 ? "6" : undefined, ink: "drift" },
      ];
    return [
      { label: "Games", value: int(n) },
      { label: "Wait for HTH", value: n ? num(mean[0][n], 1) : "not yet", theory: n ? "10" : undefined, ink: "random" },
      { label: "Wait for HTT", value: n ? num(mean[1][n], 1) : "not yet", theory: n ? "8" : undefined, ink: "drift" },
    ];
  },
  legend: [
    { mark: "band", ink: "random", label: "First HTH" },
    { mark: "band", ink: "drift", label: "First HTT" },
    { mark: "dash", ink: "theory", label: "Exact averages" },
  ],
});

export const scenes = { "best-of-a-hundred": bestOffer, "stick-in-three": brokenStick, "hth-against-htt": hthHtt };
