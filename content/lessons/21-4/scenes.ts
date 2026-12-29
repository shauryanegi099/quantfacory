import type { Painter } from "@/lib/engine/draw";
import { chart, phase, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { alarm, BUGS, chain, MATRIX, nights, pricer, TESTS } from "./maths";

/** The title of a panel that has no axes, in the same place as the title of a chart. */
function heading({ ctx, ink }: Painter, text: string, x = 2, y = 13, color = ink.ink2, align: CanvasTextAlign = "left", weight = 500, size = 12) {
  ctx.globalAlpha = 1;
  ctx.font = `${weight} ${size}px ${ink.font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, x, y);
}

const SHOWN = BUGS.map((_, b) => pricer(b)(100, 100, 0.05, 0.2, 1));

/** Eight broken versions of a pricer go through a growing list of tests. */
const bugsAgainstTests = scene<{ tests: number }, boolean[][]>({
  title: "Eight mistakes against six tests",
  description:
    "Eight versions of a pricer each contain one planted mistake. They are the rows of a table, and the tests are its columns. A test that notices the mistake turns red. The first test compares the price with a known value for share and strike at 100, 20 percent and one year. Four of the eight mistakes pass it, because they change nothing in this special case. With the second test, which sets the strike to zero and the time to two years, seven are found. The fourth test finds the last one. The third test never turns red.",
  initial: { tests: 1 },
  seconds: 8,
  controls: [{ slider: "tests", label: "Tests", min: 1, max: 6, step: 1, text: (v) => int(v) }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Eight versions of a pricer each have one mistake in them. One test compares the price with the known value 10.4506, for a share at 100, strike 100, 5%, 20% and one year. How many of the eight does it find?",
        min: 0,
        max: 8,
        start: 8,
        truth: 4,
        format: int,
        why: "The case is too smooth. With one year, $T$ and $\\sqrt T$ are both 1. With share and strike at 100, nobody sees them swapped. And 20% is the number that somebody typed in.",
      },
      caption: "Four broken versions print 10.45, the right answer. **A test finds only what its example can show.**",
    },
    {
      from: 0,
      to: 1,
      params: { tests: 2 },
      predict: {
        question: "The second test sets the strike to 0 and the time to two years. This contract is the share itself, worth 100. One of the four hidden mistakes stays hidden. Which one?",
        options: ["Discounted for one year in the place of two", "The volatility is typed in", "S and K swapped"],
        answer: 1,
        reveal: "The value of the share today does not depend on the volatility, so a wrong one changes nothing.",
      },
      caption: "One more test with an **unusual** example finds three more. It needs no table of known values, only a thought about what the contract becomes.",
    },
    { from: 0, to: 1, params: { tests: 6 }, caption: "All eight are found, each of them by at least two tests. The third test has never been red. It would find a strike that somebody typed in, but nobody has shown that yet." },
  ],
  time: { name: "Versions", text: (t) => `${int(t * BUGS.length)} of ${BUGS.length} tested` },
  world: ({ tests }) => MATRIX.map((row) => row.slice(0, tests)),
  panels: (rows) => {
    const hit = rows.map((r) => r.some(Boolean));
    return [
      {
        id: "matrix",
        label: "Which test finds which mistake",
        height: 330,
        span: 8,
        draw: (p: Painter, t: number) => {
          const { ctx, w, h, ink } = p;
          const k = Math.round(t * BUGS.length);
          const small = w < 520;
          const names = small ? 66 : 176;
          const value = small ? 44 : 62;
          const top = 44;
          const rh = (h - top - 4) / BUGS.length;
          const cw = (w - names - value - 4) / TESTS.length;
          heading(p, "Mistake", 2, 34, ink.ink3);
          heading(p, small ? "price" : "1st price", names + value - 10, 34, ink.ink3, "right");
          TESTS.forEach((test, j) => {
            if (j >= rows[0].length) return;
            heading(p, small ? `${j + 1}` : test.short, names + value + (j + 0.5) * cw, 34, ink.ink3, "center");
          });
          heading(p, small ? "" : "Tests", names + value, 13, ink.ink2);
          BUGS.forEach((bug, i) => {
            const y = top + i * rh;
            const done = i < k;
            heading(p, small ? bug.short : bug.name, 2, y + rh / 2 + 4, done ? ink.ink : ink.ink3);
            if (done) heading(p, num(SHOWN[i], 2), names + value - 10, y + rh / 2 + 4, Math.abs(SHOWN[i] - 10.45) < 0.01 ? ink.theory : ink.ink2, "right");
            rows[i].forEach((red, j) => {
              ctx.globalAlpha = 1;
              ctx.fillStyle = done && red ? ink.random : ink.wash;
              ctx.fillRect(names + value + j * cw + 2, y + 3, cw - 4, rh - 6);
              if (done && !red) {
                ctx.fillStyle = ink.ink3;
                ctx.fillRect(names + value + (j + 0.5) * cw - 5, y + rh / 2 - 1, 10, 2);
              }
            });
          });
        },
      },
      chart({
        id: "found",
        label: "Mistakes found so far",
        height: 330,
        span: 4,
        x: { min: 0, max: 8.6, ticks: [0, 2, 4, 6, 8], label: "Versions tested" },
        y: { min: 0, max: 8.6, ticks: [0, 2, 4, 6, 8], label: "Mistakes found" },
        draw: (p, t, ink) => {
          const k = Math.round(t * BUGS.length);
          p.line([0, 8], [0, 8], { color: ink.theory, width: 2, dash: [6, 4] });
          const xs = [0];
          const ys = [0];
          for (let i = 0; i < k; i++) {
            xs.push(i + 1);
            ys.push(ys[i] + Number(hit[i]));
          }
          p.line(xs, ys, { color: ink.random, width: 2.75 });
          p.dot(k, ys[k], ink.random);
        },
      }),
    ];
  },
  readouts: (rows, { tests }, t) => {
    const k = Math.round(t * BUGS.length);
    const some = rows.slice(0, k).filter((r) => r.some(Boolean)).length;
    return [
      { label: "Tests", value: int(tests) },
      { label: "Mistakes found", value: `${some} of ${k}`, ink: "random" },
      { label: "Broken, but all green", value: int(k - some), ink: "theory" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Red: the test finds the mistake" },
    { mark: "line", ink: "ink3", label: "Green: nothing noticed" },
    { mark: "dash", ink: "theory", label: "Every mistake found" },
  ],
});

const NIGHTS = 100;

/** Right functions, tested with new random numbers every night. */
const cryWolf = scene<{ limit: number; tests: number; seed: number }, number[][]>({
  title: "Tests that cry wolf",
  description:
    "A set of tests runs every night with new random numbers. Each test compares a simulated value with a known one and turns red if they differ by more than a limit. Nothing is wrong with any of the functions. On the left, each red test is a dot, with the nights from left to right. With 85 tests and a limit of three standard errors, about one night in five has a false alarm. With two errors nearly every night has one, and with four errors about one night in two hundred. On the right, the chance of a false alarm grows with the number of tests.",
  initial: { limit: 3, tests: 85, seed: 3 },
  seconds: 9,
  controls: [
    { slider: "limit", label: "Limit, standard errors", min: 2, max: 5, step: 0.25, text: (v) => num(v, 2) },
    { slider: "tests", label: "Tests", min: 1, max: 200, step: 1, text: (v) => int(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "85 tests run every night with new random numbers. Each fails if a simulated value is more than 3 standard errors away from the known one. For a right function this happens once in 370 times. All functions are right. In how many of 100 nights is at least one test red, on average?",
        min: 0,
        max: 100,
        start: 0,
        truth: 20.5,
        format: (v) => num(v, 0),
        why: "One test is quiet with probability 0.9973. All 85 are quiet with probability $0.9973^{85} = 0.795$. That leaves about one night in five.",
      },
      caption: "Each dot is a red test, and **none** of them means anything. After a few weeks nobody looks at a red test any more.",
    },
    {
      from: 0,
      to: 1,
      params: { limit: 2 },
      predict: {
        question: "A colleague wants the tests to be stricter, with a limit of 2 standard errors. In how many nights is something red now?",
        options: ["About 5 of 100", "About 50 of 100", "About 98 of 100"],
        answer: 2,
        reveal: "One right test fails with probability 4.6%. Of 85 tests, about four fail each night.",
      },
      caption: "Stricter for one test means **useless** for the whole set.",
    },
    { from: 0, to: 1, params: { limit: 4 }, caption: "With 4 standard errors, a false alarm comes about once in 190 nights. Now a red test means something. The price: a real mistake must be larger to be seen." },
  ],
  time: { name: "Night", text: (t) => `${int(t * NIGHTS)} of ${NIGHTS}` },
  world: ({ limit, tests, seed }) => nights(NIGHTS, tests, limit, seed),
  panels: (red, { limit, tests }) => {
    const seen = (t: number) => red.slice(0, Math.round(t * NIGHTS));
    return [
      chart({
        id: "nights",
        label: "Red tests in each night",
        height: 320,
        span: 7,
        scrub: true,
        x: { min: 0, max: NIGHTS + 1, ticks: [0, 25, 50, 75, 100], label: "Night" },
        y: { min: 0, max: Math.max(tests, 4) + 1, label: "Number of the test", format: (v) => int(v) },
        draw: (p, t, ink) => {
          seen(t).forEach((fails, n) => {
            if (fails.length) p.bars([n + 0.5], 1, [Math.max(tests, 4) + 1], ink.random, { alpha: 0.14, gap: 0 });
          });
          seen(t).forEach((fails, n) => fails.forEach((f) => p.dot(n + 1, f + 1, ink.random, 3.5)));
          const n = Math.round(t * NIGHTS);
          p.rule("x", n + 0.5, { color: ink.ink3, width: 1, dash: [] });
        },
      }),
      chart({
        id: "chance",
        label: "Chance of a false alarm against the number of tests",
        height: 320,
        span: 5,
        x: { min: 0, max: 200, ticks: [0, 50, 100, 150, 200], label: "Tests" },
        y: { min: 0, max: 100, ticks: [0, 25, 50, 75, 100], label: "Nights with an alarm, %", format: (v) => int(v) },
        draw: (p, t, ink) => {
          if (t > 0) p.curve((m) => 100 * alarm(m, limit), { color: ink.theory, width: 2, dash: [6, 4] });
          const some = seen(t);
          if (some.length) p.dot(tests, (100 * some.filter((f) => f.length).length) / some.length, ink.random, 6);
        },
      }),
    ];
  },
  readouts: (red, { limit, tests }, t) => {
    const some = red.slice(0, Math.round(t * NIGHTS));
    const bad = some.filter((f) => f.length).length;
    return [
      { label: "Nights", value: int(some.length) },
      { label: "Nights with a red test", value: int(bad), theory: some.length ? num(some.length * alarm(tests, limit), 1) : undefined, ink: "random" },
      { label: "Real mistakes", value: "0" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "A red test, a false alarm" },
    { mark: "dash", ink: "theory", label: "Expected share" },
  ],
});

const CONTENTS = ["plan: 200 throws", "script reads the list", "test: fair list gives 0.5", "result: 0.47", "plot", "note in the log", "second coin", "result: 0.52", "table", "plot, larger", "note in the log", "report"];
const N = CONTENTS.length;
/** Moments at which somebody wrote the newest fingerprint down outside the folder. */
const NOTED = [2, 6, 12];

/** Commits whose fingerprints depend on everything before them. */
const chainScene = scene<{ edit: number }, { before: string[]; after: string[] }>({
  title: "A chain of fingerprints",
  description:
    "Twelve commits stand below each other, each with its content and a fingerprint of seven signs. The fingerprint is made from the content and from the fingerprint of the commit before. When one digit in commit 4 is changed later, its fingerprint changes, and with it every fingerprint below, nine in all. The folder is consistent again afterwards, and nothing inside it shows the change. On the right, three fingerprints were noted outside the folder at an earlier time. The two from after the change no longer agree.",
  initial: { edit: 4 },
  seconds: 8,
  controls: [{ slider: "edit", label: "Later, somebody changes commit", min: 1, max: 12, step: 1, text: (v) => int(v) }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A folder has twelve commits in a row. Each has a fingerprint, made from its content and from the fingerprint before it. Later somebody changes one digit in commit 4. How many of the twelve fingerprints change?",
        min: 0,
        max: 12,
        start: 1,
        truth: 9,
        format: int,
        why: "Commit 4 gets a new fingerprint. Commit 5 contains that fingerprint, so it changes too, and so on down to commit 12. Only the first three stay.",
      },
      caption: "A change in the past runs through **everything that came after it**.",
    },
    {
      from: 1,
      to: 1,
      params: { edit: 8 },
      predict: {
        question: "Somebody has rebuilt the whole folder with a new commit 8, and all fingerprints fit together again. How can a reader notice?",
        options: ["Git reports an error when the folder is opened", "By comparing with a fingerprint that was noted outside", "By the dates of the commits"],
        answer: 1,
        reveal: "Inside, everything fits. The dates can be set by whoever makes the commits. Only a note that they cannot change gives them away.",
      },
      caption: "The notes from commits 2 and 6 still agree, and the one from commit 12 does not. So the change lies **between 6 and 12**.",
    },
    {
      from: 0,
      to: 1,
      params: { edit: 12 },
      predict: {
        question: "You note one fingerprint outside the folder today, after commit 12. Which commits does this note protect?",
        options: ["Only commit 12", "All twelve", "None, because the folder can be rebuilt"],
        answer: 1,
        reveal: "The fingerprint of commit 12 depends on all the commits before it. A change in any of them gives another fingerprint here.",
      },
      caption: "Even a change in the very last commit shows. **Only what comes after your newest note is open.** So note one now and then.",
    },
  ],
  time: { name: "Fingerprints", text: (t, _, { edit }) => `${Math.round(phase(t, 0.1, 1) * (N - edit + 1))} made again` },
  world: ({ edit }) => ({ before: chain(CONTENTS), after: chain(CONTENTS.map((c, i) => (i === edit - 1 ? `${c} (changed)` : c))) }),
  panels: ({ before, after }, { edit }) => {
    const reached = (t: number) => edit - 1 + Math.round(phase(t, 0.1, 1) * (N - edit + 1));
    return [
      {
        id: "chain",
        label: "The commits and their fingerprints",
        height: 350,
        span: 7,
        draw: (p: Painter, t: number) => {
          const { ctx, w, h, ink } = p;
          const to = reached(t);
          const top = 24;
          const rh = (h - top - 2) / N;
          heading(p, "Commit and content");
          heading(p, "Fingerprint", w - 4, 13, ink.ink2, "right");
          CONTENTS.forEach((c, i) => {
            const y = top + i * rh;
            const edited = i === edit - 1 && t > 0.02;
            const fresh = i >= edit - 1 && i < to;
            ctx.globalAlpha = 1;
            ctx.fillStyle = ink.wash;
            ctx.fillRect(2, y + 1.5, w - 4, rh - 3);
            if (fresh || edited) {
              ctx.globalAlpha = 0.24;
              ctx.fillStyle = ink.random;
              ctx.fillRect(edited ? 2 : w - 92, y + 1.5, edited ? w - 4 : 90, rh - 3);
            }
            heading(p, `${i + 1}`, 24, y + rh / 2 + 4, ink.ink3, "right");
            heading(p, edited ? `${c}  (changed)` : c, 34, y + rh / 2 + 4, ink.ink);
            heading(p, fresh ? after[i] : before[i], w - 10, y + rh / 2 + 4, fresh ? ink.random : ink.ink, "right", 600);
          });
        },
      },
      {
        id: "outside",
        label: "Fingerprints that were noted outside the folder",
        height: 350,
        span: 5,
        draw: (p: Painter, t: number) => {
          const { ctx, w, h, ink } = p;
          const to = reached(t);
          const box = Math.min((h - 26) / NOTED.length, 104);
          const line = (box - 10) / 3;
          heading(p, "Noted outside at the time");
          NOTED.forEach((n, j) => {
            const y = 24 + j * box;
            const row = (k: number) => y + (k + 0.5) * line + 4;
            const fresh = n >= edit && n <= to;
            ctx.globalAlpha = 1;
            ctx.fillStyle = ink.wash;
            ctx.fillRect(2, y, w - 4, box - 8);
            ctx.fillStyle = fresh ? ink.random : ink.theory;
            ctx.fillRect(2, y, 4, box - 8);
            heading(p, `after commit ${n}`, 16, row(0), ink.ink2);
            heading(p, "noted", 16, row(1), ink.ink3);
            heading(p, before[n - 1], 72, row(1), ink.theory, "left", 600, 13);
            heading(p, "today", 16, row(2), ink.ink3);
            heading(p, fresh ? after[n - 1] : before[n - 1], 72, row(2), fresh ? ink.random : ink.theory, "left", 600, 13);
            heading(p, fresh ? "They do not agree" : "They agree", w - 12, row(2), fresh ? ink.random : ink.theory, "right", 600);
          });
        },
      },
    ];
  },
  readouts: ({ before, after }, { edit }, t) => {
    const made = Math.round(phase(t, 0.1, 1) * (N - edit + 1));
    return [
      { label: "Changed commit", value: int(edit) },
      { label: "New fingerprints", value: `${made} of ${N}`, ink: "random" },
      { label: "Newest fingerprint", value: made === N - edit + 1 ? after[N - 1] : before[N - 1] },
    ];
  },
  legend: [
    { mark: "band", ink: "random", label: "Changed" },
    { mark: "bar", ink: "theory", label: "Noted outside, cannot be changed" },
  ],
});

export const scenes = { "bugs-against-tests": bugsAgainstTests, "tests-that-cry-wolf": cryWolf, "chain-of-fingerprints": chainScene };
