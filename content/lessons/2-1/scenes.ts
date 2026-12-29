import type { Painter } from "@/lib/engine/draw";
import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { atLeastOne, bornOn, choose, selections, sharedBirthday } from "./maths";

/** The title of a panel that has no axes, in the same place as the title of a chart. */
function heading({ ctx, ink }: Painter, text: string) {
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = ink.ink2;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, 2, 13);
}

const MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const LETTERS = "JFMAMJJASOND";
const ROOMS = 500;
/** "Your" birthday in the second question: 19 July */
const YOURS = 199;
const place = (day: number) => {
  let month = 0;
  while (day >= MONTHS[month]) day -= MONTHS[month++];
  return [month, day];
};

/** People arrive one by one and are put on a calendar. */
const sharedBirthdays = scene<{ people: number; match: string; seed: number }, { days: Int16Array; at: Float64Array; share: Float64Array; exact: Float64Array; first: number }>({
  title: "One more person walks in",
  description: "A calendar of 365 days. People arrive one at a time and each is placed on their birthday. When two land on the same day, that day turns orange. Beside it, a curve gives the exact chance of a shared birthday for each number of people, and an orange line gives the share of 500 simulated rooms that have one. The chance passes one half at 23 people. A second setting asks for a match with one named day, and then it takes 253 people.",
  initial: { people: 60, match: "any", seed: 26 },
  seconds: 11,
  controls: [
    {
      choice: "match",
      label: "What counts as a match",
      options: [
        { value: "any", label: "Any two people" },
        { value: "yours", label: "Somebody and you" },
      ],
    },
    { slider: "people", label: "People who arrive", min: 10, max: 400, step: 10 },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 23 / 60,
      guess: {
        question: "People walk into a room. How many must there be before a shared birthday is more likely than not?",
        min: 2,
        max: 200,
        start: 100,
        truth: 23,
        format: int,
        why: "What counts is pairs. With 23 people there are 253 pairs, and each pair has a chance of 1 in 365.",
      },
      caption: "Each arrival is put on their birthday. Watch the curve on the right: it starts flat and then climbs fast, because every new person is compared with **everyone already there**.",
    },
    { from: 23 / 60, to: 1, caption: "Keep the door open. At 30 people the chance is 71%, and at 60 it is 99.4%. The calendar still looks almost empty." },
    {
      from: 0,
      to: 253 / 400,
      params: { people: 400, match: "yours" },
      predict: { question: "A different question. How many people until it is likely that somebody shares your birthday?", options: ["23", "183", "253"], answer: 2, reveal: "Only pairs with you in them count now, so you need as many people as there were pairs." },
      caption: "One named day against any day at all. \"Somebody\" and \"this one\" are different events, and mixing them up is the most expensive mistake in this lesson.",
    },
  ],
  time: { name: "People in the room", text: (t, _, { people }) => `${int(t * people)} people` },
  world: ({ people, match, seed }) => {
    const draw = (stream: number) => {
      const rng = createRng(mixSeed(seed, stream));
      return Int16Array.from({ length: people }, () => Math.floor(365 * rng.uniform()));
    };
    const firstMatch = (days: Int16Array) => {
      const seen = new Uint8Array(365);
      for (let i = 0; i < days.length; i++) {
        if (match === "yours" ? days[i] === YOURS : seen[days[i]]) return i + 1;
        seen[days[i]] = 1;
      }
      return people + 1;
    };
    const hits = new Float64Array(people + 2);
    for (let r = 1; r <= ROOMS; r++) hits[firstMatch(draw(r))]++;
    const at = range(0, people, people);
    let total = 0;
    const share = at.map((n) => (total += hits[n]) / ROOMS);
    const days = draw(0);
    return { days, at, share, exact: at.map((n) => (match === "yours" ? bornOn(n) : sharedBirthday(n))), first: firstMatch(days) };
  },
  panels: ({ days, at, share, exact }, { people, match }) => [
    {
      id: "calendar",
      label: "A calendar with a light on every birthday so far. Shared days are orange",
      height: 310,
      span: 6,
      draw(p, t) {
        heading(p, match === "yours" ? "Birthdays so far. The box is your day" : "Birthdays so far, by month and day");
        const { ctx, ink } = p;
        const [left, top] = [20, 26];
        const [cw, ch] = [(p.w - left) / 31, (p.h - top) / 12];
        const box = (day: number, grow = 0) => {
          const [m, d] = place(day);
          ctx.fillRect(left + d * cw + 1 - grow, top + m * ch + 2 - grow, cw - 2 + 2 * grow, ch - 4 + 2 * grow);
        };
        ctx.fillStyle = ink.ink3;
        for (let m = 0; m < 12; m++) ctx.fillText(LETTERS[m], 3, top + (m + 0.5) * ch + 4);
        ctx.fillStyle = ink.line;
        for (let d = 0; d < 365; d++) box(d);
        const now = t * people;
        const n = Math.round(now);
        const count = new Uint8Array(365);
        for (let i = 0; i < n; i++) count[days[i]]++;
        for (let d = 0; d < 365; d++) {
          if (!count[d]) continue;
          const hit = match === "yours" ? d === YOURS : count[d] > 1;
          ctx.fillStyle = hit ? ink.random : ink.ink2;
          box(d, hit ? 2.5 : 0);
        }
        if (n > 0 && t < 1) {
          // The latest arrival stands out for a moment.
          ctx.save();
          ctx.globalAlpha = 0.45;
          ctx.fillStyle = ink.ink;
          box(days[n - 1], 4);
          ctx.restore();
        }
        if (match === "yours") {
          const [m, d] = place(YOURS);
          ctx.strokeStyle = ink.random;
          ctx.lineWidth = 2;
          ctx.strokeRect(left + d * cw - 3, top + m * ch - 2, cw + 6, ch + 4);
        }
      },
    },
    chart({
      id: "chance",
      label: "Chance of a match against the number of people",
      height: 310,
      span: 6,
      scrub: true,
      x: { min: 0, max: people, label: "People in the room" },
      y: { min: 0, max: 1, label: "Chance of a match", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        p.rule("y", 0.5, { color: ink.ink3, dash: [3, 4] });
        p.line(at, exact, { color: ink.theory, width: 2, dash: [6, 4] });
        p.line(at, share, { color: ink.random, width: 2.25, count: Math.round(t * people) + 1 });
      },
      over: (p, t, ink) => {
        const n = Math.round(t * people);
        p.dot(n, exact[n], ink.theory);
      },
    }),
  ],
  readouts: ({ share, exact, first }, { people, match }, t) => {
    const n = Math.round(t * people);
    return [
      { label: "Rooms with a match", value: pct(share[n], 1), theory: pct(exact[n], 1), ink: "random" },
      { label: match === "yours" ? "Pairs with you in them" : "Pairs of people", value: int(match === "yours" ? n : (n * (n - 1)) / 2) },
      { label: "This room", value: n >= first ? `match at person ${first}` : "no match yet" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "500 simulated rooms" },
    { mark: "dash", ink: "theory", label: "Exact chance" },
    { mark: "bar", ink: "random", label: "A day that matches" },
  ],
});

const STALLS = 12;
/** the stalls with a fault, in the order in which they are switched on */
const FAULTS = [2, 7, 4, 9];
const [ACROSS, DOWN] = [4, 3];

/** The whole sample space of an inspection, one tile for each outcome. */
const everySelection = scene<{ checked: number; faults: number }, { all: number[][]; found: Uint8Array; rank: Int32Array; good: Int32Array }>({
  title: "Every inspection that could happen",
  description: "On the left twelve stalls, two of them with a broken fridge, and the stalls that one inspection checks. On the right, one small tile for every possible inspection. The animation goes through all of them. A tile is orange if the inspection finds a broken fridge. At the end the tiles are sorted, and the orange part of the wall is the probability.",
  initial: { checked: 3, faults: 2 },
  seconds: 12,
  controls: [
    { slider: "checked", label: "Stalls checked", min: 1, max: 8, step: 1 },
    { slider: "faults", label: "Stalls with a broken fridge", min: 1, max: 4, step: 1 },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two of 12 food stalls have a broken fridge. An inspector picks 3 stalls at random. In how many inspections out of 100 is a broken fridge found?",
        min: 0,
        max: 100,
        start: 25,
        truth: 45,
        format: int,
        why: "Of the 220 ways to pick 3 stalls, 120 miss both. That leaves 100, and 100/220 = 45.5%.",
      },
      caption: "Each tile is one possible inspection. Orange tiles contain a broken fridge. All tiles are equally likely, so the orange **share of the wall** is the probability.",
    },
    {
      from: 0,
      to: 1,
      params: { checked: 6 },
      predict: { question: "Check 6 stalls, twice as many. What happens to the 45.5%?", options: ["It doubles to 91%", "It rises to 77%", "It rises to 50%"], answer: 1, reveal: "Of 924 inspections, 210 still miss both. Sometimes the extra stalls find the second fault when the first was found already." },
      caption: "Twice the work does not find twice as much. The second three stalls are only needed when the first three found nothing.",
    },
    { from: 0, to: 1, params: { checked: 8 }, caption: "To be 90% sure, the inspector must check **8 of the 12** stalls. Certainty about a rare fault is expensive." },
  ],
  time: { name: "Inspections listed", text: (t, { all }) => `${int(all.length * phase(t, 0, 0.75) ** 2.4)} of ${int(all.length)}` },
  world: ({ checked, faults }) => {
    const all = selections(STALLS, checked);
    const bad = FAULTS.slice(0, faults);
    const found = Uint8Array.from(all, (s) => (s.some((i) => bad.includes(i)) ? 1 : 0));
    const good = new Int32Array(all.length + 1);
    for (let i = 0; i < all.length; i++) good[i + 1] = good[i] + found[i];
    let [hit, miss] = [0, good[all.length]];
    const rank = Int32Array.from(found, (f) => (f ? hit++ : miss++));
    return { all, found, rank, good };
  },
  panels: ({ all, found, rank, good }, { checked, faults }) => {
    const bad = FAULTS.slice(0, faults);
    const N = all.length;
    const shown = (t: number) => Math.round(N * phase(t, 0, 0.75) ** 2.4);
    return [
      {
        id: "stalls",
        label: "Twelve stalls. The ones checked have a frame, and the ones with a broken fridge an orange mark",
        height: 300,
        span: 5,
        draw(p, t) {
          heading(p, "One inspection");
          const { ctx, ink } = p;
          const now = all[Math.max(shown(t), 1) - 1];
          const top = 28;
          const [cw, ch] = [p.w / ACROSS, (p.h - top) / DOWN];
          const size = Math.min(cw, ch) * 0.74;
          for (let i = 0; i < STALLS; i++) {
            const [x, y] = [((i % ACROSS) + 0.5) * cw, top + (Math.floor(i / ACROSS) + 0.5) * ch];
            const [on, broken] = [now.includes(i), bad.includes(i)];
            ctx.fillStyle = on && broken ? ink.random : ink.wash;
            ctx.globalAlpha = 1;
            ctx.fillRect(x - size / 2, y - size / 2, size, size);
            // the awning
            ctx.fillStyle = on ? ink.ink2 : ink.line;
            ctx.fillRect(x - size / 2 - 3, y - size / 2, size + 6, size * 0.18);
            if (on) {
              ctx.strokeStyle = ink.ink;
              ctx.lineWidth = 2.5;
              ctx.strokeRect(x - size / 2 - 3, y - size / 2 - 2, size + 6, size + 5);
            }
            if (broken) {
              ctx.strokeStyle = on ? ink.sheet : ink.random;
              ctx.lineWidth = 3;
              const r = size * 0.17;
              ctx.beginPath();
              ctx.moveTo(x - r, y + size * 0.1 - r);
              ctx.lineTo(x + r, y + size * 0.1 + r);
              ctx.moveTo(x + r, y + size * 0.1 - r);
              ctx.lineTo(x - r, y + size * 0.1 + r);
              ctx.stroke();
            }
          }
        },
      },
      {
        id: "wall",
        label: "One tile for each possible inspection, orange if it finds a broken fridge",
        height: 300,
        span: 7,
        draw(p, t) {
          heading(p, `All ${int(N)} ways to check ${checked} of 12`);
          const { ctx, ink } = p;
          const [top, foot] = [28, 26];
          const [w, h] = [p.w - 4, p.h - top - foot];
          const columns = Math.max(Math.ceil(Math.sqrt((N * w) / h)), 1);
          const rows = Math.ceil(N / columns);
          const cell = Math.min(w / columns, h / rows);
          const [x0, y0] = [2 + (w - cell * columns) / 2, top + (h - cell * rows) / 2];
          const upTo = shown(t);
          const sort = ease(phase(t, 0.8, 0.97));
          const tile = cell - Math.max(1, cell * 0.12);
          ctx.fillStyle = ink.line;
          ctx.globalAlpha = 0.5;
          for (let i = upTo; i < N; i++) ctx.fillRect(x0 + cell * (i % columns), y0 + cell * Math.floor(i / columns), tile, tile);
          ctx.globalAlpha = 1;
          for (let i = 0; i < upTo; i++) {
            // from its place in the list to its place in the sorted wall, filled column by column
            const x = x0 + cell * ((1 - sort) * (i % columns) + sort * Math.floor(rank[i] / rows));
            const y = y0 + cell * ((1 - sort) * Math.floor(i / columns) + sort * (rank[i] % rows));
            ctx.globalAlpha = found[i] ? 0.34 : 1;
            ctx.fillStyle = found[i] ? ink.random : ink.wash;
            ctx.fillRect(x, y, tile, tile);
            ctx.globalAlpha = 1;
            const [dx, dy] = [tile / ACROSS, tile / DOWN];
            for (const s of all[i]) {
              ctx.fillStyle = bad.includes(s) ? ink.random : ink.ink3;
              ctx.fillRect(x + (s % ACROSS) * dx + dx * 0.12, y + Math.floor(s / ACROSS) * dy + dy * 0.12, dx * 0.76, dy * 0.76);
            }
          }
          if (sort > 0.98) {
            ctx.font = `600 12.5px ${ink.font}`;
            ctx.fillStyle = ink.random;
            ctx.fillText(`find one: ${int(good[N])}`, x0, p.h - 8);
            ctx.textAlign = "right";
            ctx.fillStyle = ink.ink2;
            ctx.fillText(`find none: ${int(N - good[N])}`, x0 + cell * columns, p.h - 8);
            ctx.textAlign = "left";
          }
        },
      },
    ];
  },
  readouts: ({ all, good }, { checked, faults }, t) => {
    const n = Math.round(all.length * phase(t, 0, 0.75) ** 2.4);
    const none = choose(STALLS - faults, checked) / choose(STALLS, checked);
    return [
      { label: "Share that find a broken fridge", value: n ? pct(good[n] / n) : "none listed yet", theory: `${pct(1 - none)} of all`, ink: "random" },
      { label: "Inspections listed", value: int(n), theory: `C(12, ${checked}) = ${int(all.length)}` },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Finds a broken fridge" },
    { mark: "cross", ink: "random", label: "Stall with a broken fridge" },
  ],
});

/** A crowd of managers without skill. Every year about half of them have a bad year and drop out of the running. */
const tenGoodYears = scene<{ managers: string; years: number; seed: number }, { lasts: Int16Array; left: Float64Array; n: number }>({
  title: "Ten good years in a row",
  description: "A thousand dots, one for each manager. Nobody has any skill: each year every manager does better or worse than the market with probability one half. Those with a bad year go dark. After ten years one dot is still lit, with a perfect record. Bars beside it count the managers with a perfect record after each year, next to the number that counting predicts.",
  initial: { managers: "1000", years: 10, seed: 5 },
  seconds: 10,
  controls: [
    { choice: "managers", label: "Managers", options: ["100", "1000", "4000"].map((value) => ({ value, label: int(Number(value)) })) },
    { slider: "years", label: "Years", min: 5, max: 15, step: 1 },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "1,000 managers have no skill at all. Each year is a fair guess. How likely is it, in percent, that at least one beats the market ten years in a row?",
        min: 0,
        max: 100,
        start: 1,
        truth: 62,
        format: (v) => `${num(v, 0)}%`,
        why: "One named manager has a chance of 1 in 1,024. But a thousand of them tried.",
      },
      caption: "Every year half of the lights go out. Nobody here can do anything special, and still one light is left after ten years. That manager gets the magazine cover.",
    },
    {
      from: 10 / 12,
      to: 1,
      params: { years: 12 },
      predict: { question: "The star has won ten years running. How likely is an eleventh good year?", options: ["Almost certain", "One half", "Less than one half, the luck must run out"], answer: 1, reveal: "The past record was luck, so next year is as open as the first one was." },
      caption: "Two more years. The record that looked like a gift was one of 1,024 equally likely records, and with 1,000 managers somebody was likely to draw it.",
    },
    { from: 0, to: 1, params: { managers: "100" }, caption: "The same ten years with only 100 managers. A perfect record now appears in 9% of such worlds. Before you admire a record, ask **out of how many**." },
  ],
  time: { name: "Year", text: (t, _, { years }) => `after year ${Math.floor(t * years + 1e-6)}` },
  world: ({ managers, years, seed }) => {
    const n = Number(managers);
    const rng = createRng(seed);
    const lasts = Int16Array.from({ length: n }, () => {
      let k = 0;
      while (k < 40 && rng.uniform() < 0.5) k++;
      return k;
    });
    const left = new Float64Array(years + 1);
    for (const k of lasts) for (let y = 0; y <= Math.min(k, years); y++) left[y]++;
    return { lasts, left, n };
  },
  panels: ({ lasts, left, n }, { years }) => [
    {
      id: "crowd",
      label: "One dot for each manager. Those with a perfect record so far are lit",
      height: 320,
      span: 6,
      draw(p, t) {
        heading(p, `${int(n)} managers. Lit: no bad year so far`);
        const { ctx, ink } = p;
        const top = 24;
        const columns = Math.ceil(Math.sqrt((n * p.w) / (p.h - top)));
        const rows = Math.ceil(n / columns);
        const cell = Math.min(p.w / columns, (p.h - top) / rows);
        const [x0, y0] = [(p.w - cell * columns) / 2 + cell / 2, top + (p.h - top - cell * rows) / 2 + cell / 2];
        const at = (i: number) => [x0 + (i % columns) * cell, y0 + Math.floor(i / columns) * cell] as const;
        p.layer("out", (c) => {
          c.fillStyle = ink.ink3;
          c.globalAlpha = 0.4;
          c.beginPath();
          for (let i = 0; i < n; i++) {
            const [x, y] = at(i);
            c.moveTo(x + cell * 0.2, y);
            c.arc(x, y, cell * 0.2, 0, 7);
          }
          c.fill();
        });
        const now = t * years + 1e-6;
        const year = Math.floor(now);
        const circle = (i: number, r: number) => {
          const [x, y] = at(i);
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, 7);
        };
        ctx.save();
        ctx.fillStyle = ink.random;
        // Those who have just had their first bad year fade.
        ctx.globalAlpha = Math.max(0, 0.6 - 1.5 * (now - year));
        ctx.beginPath();
        if (year > 0) for (let i = 0; i < n; i++) if (lasts[i] === year - 1) circle(i, cell * 0.34);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        for (let i = 0; i < n; i++) if (lasts[i] >= year) circle(i, cell * 0.36);
        ctx.fill();
        if (left[year] > 0 && left[year] <= 6) {
          ctx.strokeStyle = ink.random;
          ctx.lineWidth = 2;
          for (let i = 0; i < n; i++) {
            if (lasts[i] < year) continue;
            ctx.beginPath();
            circle(i, Math.max(9, cell * 0.8));
            ctx.stroke();
          }
        }
        ctx.restore();
      },
    },
    chart({
      id: "left",
      label: "Managers with a perfect record after each year",
      height: 320,
      span: 6,
      x: { min: -0.5, max: years + 0.5, ticks: Array.from({ length: years + 1 }, (_, i) => i).filter((i) => years <= 10 || i % 2 === 0), format: (v) => String(v), label: "Year" },
      y: { min: 0.25, max: 6000, log: true, ticks: [1, 10, 100, 1000], format: (v) => int(v), label: "Managers with a perfect record" },
      margin: { left: 50 },
      draw: (p, t, ink) => {
        const year = Math.floor(t * years + 1e-6);
        const done = left.slice(0, year + 1).map((v) => Math.max(v, 0.25));
        p.bars(done.map((_, i) => i - 0.36), 0.72, done, ink.random, { base: 0.25 });
        p.curve((x) => n / 2 ** x, { color: ink.theory, width: 2, dash: [6, 4], from: 0, to: years });
      },
      over: (p, t, ink) => {
        const year = Math.floor(t * years + 1e-6);
        if (left[year] < 100) p.note(int(left[year]), year, Math.max(left[year], 0.25), { dy: -9, align: "center", color: ink.random });
      },
    }),
  ],
  readouts: ({ left, n }, { years }, t) => {
    const year = Math.floor(t * years + 1e-6);
    return [
      { label: "Perfect records so far", value: int(left[year]), theory: num(n / 2 ** year, n / 2 ** year < 10 ? 2 : 0), ink: "random" },
      { label: `Chance for one named manager, ${years} years`, value: `1 in ${int(2 ** years)}`, ink: "theory" },
      { label: `Chance that somebody does it`, value: pct(atLeastOne(0.5 ** years, n)), ink: "theory" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Perfect record so far" },
    { mark: "dash", ink: "theory", label: "Expected number: halved every year" },
  ],
});

export const scenes = { "shared-birthdays": sharedBirthdays, "every-selection": everySelection, "ten-good-years": tenGoodYears };
