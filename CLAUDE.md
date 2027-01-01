@AGENTS.md

# Random Walk: a quant course, and a guide to two research papers

Read `PROGRESS.md` and `DECISIONS.md` at the start of a session. `docs/BRIEF.md` is the full brief. Its order of priorities is: correct maths, then examples and uses for every idea, then interaction, then Python inside a model analysis.

## Commands

- `npm run dev` starts the site at http://localhost:3000. The first run copies Python for the browser (about 47 MB).
- `npm run look -- 0.1` photographs the animations of a lesson and `npm run cells -- 0.1` runs its Python, both in seconds and without a build.
- `npm run lesson -- 0.1` checks one lesson and takes pictures of it (`--quick` leaves out the build and the pictures).
- `npm run verify` runs every check. A lesson is only `ready` when this passes.
- `npm run test`, `npm run test:python` and `npm run test:pages` run the parts. Page tests need a build first.
- `npm run preview` serves the built site from `out/`.
- `PICTURES=1 npm run test:pages` also saves pictures of whole pages to `test-results/pages`. Animations are always saved to `test-results/shots`. Open them and look.

## Where things are

- `content/curriculum.ts`: every lesson, its prerequisites and its status. `WRITTEN` holds the ones with content.
- `content/lessons/<n-m>/`: everything about one lesson: `lesson.mdx`, `data.ts` (quiz, cards, model card), `python.ts` (cells), `scenes.ts` (animations as data), `facts.ts` (its numbers, computed again), `meta.ts` (status, and what it adds to the shared lists). `scripts/register.mjs` finds the folders and writes `content/generated/` and the status lines in `PROGRESS.md`.
- `content/drills/m0.ts` to `m23.ts`: practice questions with changing numbers, at least three for each lesson. `lib/drill.ts` deals the numbers, `lib/answer.ts` reads and checks what is typed. Shown by `<Drills lesson="N.M" />` and on `/questions/`.
- `content/papers/`: exam papers from MIT OpenCourseWare. `list.ts` names them, one file holds each. Shown on `/papers/`. `tests/practice.test.ts` holds both to their rules.
- `docs/WRITING.md`: how to write a lesson. Read it before writing or changing one.
- `content/research.ts` and `content/workshop.ts`: the research guide and the five functions.
- `lib/quant/`: all maths in TypeScript. Nothing else computes a price.
- `lib/engine/`: simulations and drawing. `components/engine/Stage.tsx` is the player around every animation.
- `lib/engine/scene.ts`: the format of an animation. `components/scenes/` holds the first eight, which are components of their own.
- `lib/storage.ts`: the only code that touches saved progress. `lib/streak.ts`, `lib/guess.ts` and `lib/exam.ts` hold the rules for streaks, guesses and exam papers.
- `components/lesson/Split.tsx`: the split screen. `components/site/HomeView.tsx`: today's plan. `components/site/ExamView.tsx`: exam mode.

## The interface the author chose

Asked on 2026-12-28. Do not change these without asking again.

- **Split screen lessons.** Text on the left, one tool in view on the right, one column below 1100 px. The number is in `lib/wide.ts` and in `app/globals.css`. The reader drags the line between them, and the line between Python code and its output (`components/lesson/Divider.tsx`, `lib/shares.ts`). Asked for on 2026-12-29.
- **Cinematic look, made of glass.** Dark by default, large pictures, little text at once. The bulb button gives the light theme. Panels use `.glass`. Bars, menus and notes that sharp things pass behind use `.glass-over`. The backdrop is drawn from simulated paths, and a page test measures that text on it keeps a contrast of 4.5 to 1.
- **Home is today's plan**: next lesson, cards due, next research step, the goal and the streak.
- **Predict first, exam mode, focus mode, streaks.**

Five sections in the header (a bar at the bottom on phones): Today, Course, Practice, Research, Library. Search opens with ⌘K or `/`. `lib/route.ts` decides which lesson comes next: what the papers need first, or the whole course in order. The end of a lesson always offers the next one.

How the split screen works: every tool in `mdx-components.tsx` is wrapped in `OnScreen`, which leaves a cue in the text and moves the live tool to the screen. `<Look at="tool" step={2}>text</Look>` brings a tool back and moves its story to a step (counted from 0). `<Look at="tool" />` is an invisible mark. Leave room between two cues, or the first tool is gone before it is read.

## Rules that must not be broken

1. **Never write a Python solution for the five functions the author writes themselves**: the Black-76 price, the implied volatility solver, the forward from put-call parity, the main statistical test (`gap_shift`) and the Merton series. Not in a lesson, hint, test or comment. Lessons on these topics teach the idea and link to the workshop.
2. **Never write a sentence meant for either paper.** The guide asks questions.
3. No NSE data on this site, and no code that fetches from NSE. Synthetic data is called synthetic where it is shown.
4. No number, quote, reference or historical figure from memory. Compute it, or open the source.
5. No backend, login, key or paid service.

## Writing a lesson

Follow `docs/WRITING.md`. Lesson 0.1 is the model for the format and 2.13 for the depth. The checks in `tests/lessons.test.ts` hold every lesson to the parts, the numbers, the animations and the rule about the five functions.

- Round every computed position in an SVG. The server and the browser differ in the last decimals, and React reports it in development. A canvas has no such problem.
