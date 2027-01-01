# How to write a lesson

Read this once from top to bottom, then read the two model lessons in full:

- `content/lessons/0-1/` (all six files): the newest format. **Copy its structure.**
- `content/lessons/2-13/lesson.mdx`: the depth to reach.
- `content/lessons/2-4/lesson.mdx` or `content/lessons/0-4/lesson.mdx`, when they are there: what the best lessons do. One everyday situation carries the whole lesson, the same numbers come back in the animation, the code and the market, and both sides of `Compare` end in a decision.

Then read the rows about your lessons in `docs/BRIEF.md`: section 3 (the table of seeds), section 5 (signature scenes, with the fact each must show), section 6 (syllabus) and section 8 (reference values your numbers must match). Titles and prerequisites are in `content/curriculum.ts`.

## Who reads it

One student who starts as a beginner in probability, finance and Python, studies alone, and will write two research papers about Nifty index options. They read on a split screen: your text on the left, one tool at a time on the right. They want to understand, and then to use it.

- Modules 0 to 3: assume school maths. Explain every line of Python that is new.
- Modules 4 to 15: assume the lessons listed as prerequisites. Remind the reader in one sentence, with a link by number ("lesson 6.4").
- Modules 16 to 21: closer to professional style.

## Work order for one lesson

1. Decide the one question, one everyday example with real arithmetic, one quant use with a worked number, one analysis that comes out differently with the idea, and the two or three animations. Decide what the reader will be surprised by.
2. Compute the numbers first (a scratch script, or the Python cells).
3. Write the six files.
   While you work, two fast commands that need no free slot: `npm run cells -- 7.4` runs the Python (about 12 seconds), prints what every cell prints and saves the plots, and `npm run look -- 7.4` (or `npm run look -- 7.4 one-slug`) photographs the animations without building the site (about 8 seconds each). Use them as often as you like, and the slow check below only when you think the lesson is done.
4. `npm run lesson -- 7.4 --quick` checks text, numbers, animations and Python. Fix until it passes. Read `test-results/lesson/7-4-output.txt` and make sure your text says what the cells really print.
5. `npm run lesson -- 7.4` also builds the site and takes pictures. It can wait several minutes for a free slot, so run it in the background. **Open every `scene-….png` in `test-results/lesson/`, and the plots of your cells, and look.** Fix what is ugly, cut off, empty, or does not show what the caption says. Open `lesson-….png` once and skim for broken layout.
6. Commit only your lesson folder: `git add content/lessons/7-4 && git commit -m "Lesson 7.4: …"`.

Never edit files outside your lesson folders, `content/generated/` or `PROGRESS.md` by hand. If something shared is wrong or missing, say so in your report. Do not run other builds or servers. Checks wait for a free slot, because others work on the same computer.

## The six files

| File | Holds |
|---|---|
| `meta.ts` | `status: "draft"` (it becomes `"ready"` after a second reader has checked the lesson), the animations (slug, title, one line), new glossary words, key formulas. No imports except the type |
| `scenes.ts` | the animations, as data |
| `python.ts` | the cells: `prints` for what must appear in the output, `check` and `solution` for the exercise |
| `data.ts` | 5 or 6 quiz questions, 5 to 7 review cards, the model card |
| `facts.ts` | every number the text states, computed again in TypeScript, plus `guess: <slug>` for each animation |
| `lesson.mdx` | the text |

Put calculations that several of these need in `maths.ts` in the same folder. Use what is in `lib/quant/` first: `options.ts` (Black-Scholes, Greeks, Black-76, Bachelier, digital, barrier, Asian, exchange, implied volatility), `heston.ts`, `jumps.ts`, `trees.ts`, `rates.ts`, `risk.ts`, `stats.ts`, `normal.ts`, `binomial.ts`, `distributions.ts`, `simulate.ts`, `rng.ts`.

Python has NumPy, SciPy, pandas, Matplotlib and scikit-learn (module 20 only: importing it takes a few seconds, so build the idea by hand first and then compare with the library). `import sqlite3` works too, for lesson 21.3.

A glossary word is `<Term id="…">` in the text. Look in `content/glossary.ts` and `content/generated/lists.ts` for existing ones, and add your own to `meta.ts`. A word is defined once, in the lesson that teaches it, and the checks fail on a second definition. If a word is missing because its lesson is not written yet, define it yourself. The definition then moves when that lesson arrives. Animation slugs must be unique on the site, so make them specific.

## lesson.mdx

The twelve parts in this order, each with a title that says something about *this* lesson (not "Intuition"):

`Question` (no title), `Intuition`, `RealWorld`, `Maths`, `Animation`, `QuantUse`, `ChangesTheAnalysis`, `PythonAnalysis`, `WhenItBreaks`, `Practice` (title "Practice"), `QuickQuiz` (title "Quick quiz"), `Recap` (title "What to keep").

Inside `PythonAnalysis`, the eight steps in order: `modelling`, `assumptions`, `equations`, `code`, `check`, `sensitivity`, `fit`, `verdict`.

| Component | Use |
|---|---|
| `<Statement kind="Theorem" name="…">` | every definition and theorem, **with its conditions** |
| `<Derivation><Step>…<Why>…</Why></Step></Derivation>` | one line at a time, and in `Why` the reason it is allowed |
| `<Compare title="…"><Without>…</Without><With>…</With></Compare>` | the same analysis without and with the idea, with numbers, ending in **different conclusions** |
| `<Aside>` | something to take on trust for now, and which lesson settles it |
| `<InYourPapers>` | only where it is true: how the idea meets the two papers. Ask questions. **Never write a sentence that could go into a paper** |
| `<SceneBySlug slug="…" />` | an animation. It moves to the screen beside the text |
| `<Look at="tool" step={2}>text</Look>` | brings a tool back while this text is read, and moves its story to a step (from 0). A cell's tool name is its id, such as `7.4/check` |
| `<EquationCode tex terms lines />` | the formula linked to its code. Close it with `/>` on a line of its own. Code lines of at most 36 characters stand beside the formula, longer ones below it |
| `<PythonCell cell={cells.x} before={[cells.a]} />` | `before` lists the cells it needs |
| `<Program program={programs.layout} />` | a C++ program (module 21). It lives in `programs.ts`, `export const programs: Record<string, Program>`, type in `lib/programs.ts`. Each one is a whole file that compiles alone without a warning. `output` is what it really printed on this computer. The test compiles it, runs it and compares, and runs it again with guards against bad memory use. `steady` lists what must stay the same when the program measures time |
| `<UploadPrices />` | where a CSV of prices makes sense, before the `fit` cell, which then reads `prices.csv` if it exists |

Inside maths in a table write `\mid`, `\lvert` and `\rvert`, because an upright bar ends the cell. Short texts in the data files (quiz, cards, captions, guesses) understand `$maths$`, `**bold**`, `*italic*` and `` `code` ``.

Leave a blank line after every opening tag and before every closing tag, or Markdown inside is not read. In JSX attributes, `term=` names are plain letters.

Length: about 2,000 to 3,000 words with 4 to 6 problems (Easy, Medium, Interview, Hard, and at least one that needs code). Go deeper where the subject needs it. Never pad.

Leave some text between two tools (a paragraph at least), or the first is gone before it is read. After the last tool of `Practice`'s notebook, bring the notebook back with `<Look at="notebook" />` if a code problem came between.

**Phones.** A display formula wider than about 340 px scrolls sideways. Break long ones with `\begin{aligned} … \end{aligned}`. The checker lists the ones that are too wide.

## Animations

Two or three per lesson: one in `Intuition` or `RealWorld`, one in `Animation`, perhaps one in `QuantUse` or `WhenItBreaks`. If the brief names a signature scene for your lesson, build that one, and test its fact in `facts.ts`. Lessons 6.1, 6.4 and 7.4 already have `coin-flips`, `quadratic-variation` and `ito-lemma`: use them and add others.

An animation shows something **happening** that explains the idea. It is not a chart that fades in. Good ones let the reader see a quantity build up, a cloud take shape, a path split, a guess fail. Ask what changes as `t` runs from 0 to 1, and why watching it teaches more than the end picture.

The format is in `lib/engine/scene.ts`, with helpers `chart`, `range`, `histogram`, `phase`, `ease`. The drawing tools are in `lib/engine/draw.ts` (`line`, `band`, `curve`, `bars`, `area`, `rule`, `dot`, `note`, `text`). For a surface over two inputs use `drawSurface` in `lib/engine/surface.ts` inside a panel's `draw`. For anything that is not a chart (urns, grids of people, trees, a hedge being adjusted), write a panel with its own `draw(p, t)`: `p.ctx` is a canvas context, `p.w` and `p.h` its size, `p.ink` the colours.

- A pure function of the seed, the parameters and `t`. Random numbers only from `createRng(seed)` in `lib/quant/rng.ts`, inside `world`.
- Everything computed. Never a curve drawn to look right.
- `range()` gives a list of numbers of fixed type. `range(...).map(...)` to objects gives NaN and an empty picture, without an error. Use `Array.from(range(...), ...)`.
- Put heavy drawing that does not change with `t` in `still`. With `reveal: true` it is uncovered from left to right, which suits paths over time.
- `world` under 30 ms on an ordinary laptop. Hundreds of paths with a few hundred points are fine.
- **Blue (`drift`) is the average direction or the known part, orange (`random`) is chance, teal (`theory`) is the exact answer.** The same in formulas and code.
- 3 to 5 steps. The first has a `guess`: a question whose answer is one number that most people get wrong, with the reason. Another may have a `predict` with options. Captions are one to three short sentences that tell the reader where to look and what it means.
- After a guess, its result and `why` stand in place of the caption, so `why` must carry the point. The caption is one tap away, under "What the picture showed". `question`, `why` and `reveal` may use `$maths$` and `**bold**`. The `options` are plain text.
- The `params` of a step are added to `initial`, never to those of the step before it.
- Start the slider of a guess at the naive answer. The site praises a guess only if it comes clearly closer to the truth than that start. If the naive answer lies within 10% of the truth, ask for the difference and not for the level.
- No step may answer the question of a later one, neither in its caption nor in its live numbers.
- The scene opens with `initial` plus the `params` of the first step. A `guess` may only stand in the first step, a `predict` in any.
- A readout must hold a finite number or words. For "no value yet" write "not yet", not a dash.
- While a question is open, the numbers under the picture are hidden and the picture stands at `from`. Make sure that this first picture, with its `still` curves, does not give the answer away.
- `range(a, b, n)` cuts into n pieces and so returns n + 1 points. A `Plot` puts its `y` label at the top of the canvas: two plots belong in two panels.
- `readouts`: two or three live numbers, with the theoretical value beside the simulated one. The field `theory` is shown as "theory 3.2", so give only the number.
- `legend`: marks are `line`, `dash`, `cross`, `dot`, `bar` and `band` (a filled area). Inks are `drift`, `random`, `theory`, `ink` and `ink3` (grey).
- `range()` gives a typed array. To make objects from it, write `Array.from(range(…), (x) => ({ … }))`; `.map` would silently give NaN.
- Labels must not collide, at 330 px wide either. Keep text on the canvas short. Give `y` a label, because it is the title of the chart.
- Under a long caption the panels get less height than you gave them. Custom drawings must take all sizes from `p.w` and `p.h`.
- Panels sit side by side when their `span`s add up to 12. Heights of 250 to 340.
- The step should end on the picture that makes the point.

## Python

The Python answers a question about a mathematical model. It never teaches syntax alone. Cells run in order in the browser with NumPy, SciPy, pandas and Matplotlib.

- `code`, `check`, `sensitivity`, `fit` get a cell each, and one exercise has `raise NotImplementedError`, a hidden `check` and a `solution`.
- The check compares with a closed form, a limit or a known value, and prints the **error**, not only the answer. For anything simulated, compare the error with its standard error.
- Sensitivity ends in a table or chart, and the text says which input matters most.
- Fit uses data made in the code and called SYNTHETIC in the output, with a known truth, gives the uncertainty of the estimate, and shows what the model fails to explain. Never present invented numbers as market history.
- Each cell must also work alone, after only the cells in its `before` list. The check tries that.
- A cell that draws random numbers, also through a function of an earlier cell, starts with a generator of its own: `rng = np.random.default_rng(seed=22)`. With the generator of an earlier cell, the numbers in your text are wrong as soon as the reader runs a cell twice. The check finds this.
- NumPy in the browser returns `nan` for a Cholesky factor or an inverse that does not exist, where desktop NumPy raises an error. Test eigenvalues or `np.isfinite` instead of catching the error.
- `np.random.default_rng(seed=…)` for every random number. No line over 82 characters. A cell runs in under about 5 seconds.
- `prints`: two or three strings that must appear, chosen so that a wrong result fails.
- `Painter`, for a panel that draws itself, comes from `@/lib/engine/draw`.
- In a hidden check, `expect(condition, message)` stops with the message, and `close(value, target, tolerance)` compares two single numbers. For arrays use `np.allclose`.
- The hidden check says **what** is wrong ("That is the variance. The standard error is its square root"), for the two or three most likely mistakes.
- Colours in plots: `C0` blue, `C1` orange, `C2` teal, with the meaning above, then `C3` for the text colour and `C4` for grey. End with `plt.show()`.

### Five functions you must never write in Python

The student writes these for the papers. No lesson, hint, solution or comment may contain Python that gives one away:

1. the Black-76 price, and so also the closed Black-Scholes formula (`d1`, `d2`, `norm.cdf` of them),
2. an implied volatility solver, whatever the method: also no grid of volatilities from which the one closest to a quoted price is picked. In a fit step, measure the volatility from past returns,
3. the forward price from put-call parity across strikes,
4. the shift test with Newey-West errors, and so any Newey-West or HAC calculation,
5. the Merton jump series.

Teach the idea, the formula in maths notation and the pitfalls, and link to the workshop: `[the workshop](/research/workshop/)`. TypeScript for animations may use `lib/quant`. When a cell needs an option price, average the payoff instead, which is honest and exact enough:

```python
def price_by_averaging(payoff, S, T, sigma, r=0.05):
    """Average the payoff over all prices at expiry, under Q, and discount."""
    z = np.linspace(-8, 8, 4001)
    density = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    S_T = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    return np.exp(-r * T) * np.trapezoid(payoff(S_T) * density, z)
```

Or simulate, use a tree, or solve the PDE. Known values may be typed as numbers with a note on where they come from.

## Getting it right

The order of priorities is: correct maths, then examples and uses, then interaction, then Python.

- **Every number in the text is computed.** Put it in `facts.ts` with the calculation, not the answer twice. Numbers printed by a cell are guarded by `prints`.
- State the conditions of every theorem, and say what fails without them. If a full proof is too long, prove a special case and say so.
- Say which probabilities an expectation uses: real-world P or risk-neutral Q, from module 7 on.
- Conventions: continuously compounded rates, yearly volatility, time in years. Theta per year. Vega and rho per 1.00.
- **Nothing from memory about the real world**: no historical prices, dates, market sizes, quotes, or paper references. Use a made-up example and call it one, or leave it out. The names of theorems are fine. Market rules change, so describe how something works and not today's contract terms.
- No NSE data and no code that fetches data.
- How markets behave in general ("large losses come in clusters") may be said when it is widely known, in words and without figures. Trading hours, tick sizes, tax rates and contract sizes are assumptions of your example: say so.
- If you are not sure that something is true, work it out, simulate it, or leave it out. Report what you could not settle.

## Style

- Short sentences. Plain words. One idea per paragraph. Define a term the first time, and each symbol directly under its formula.
- Say what a formula means in words before or after it.
- Never "clearly", "obviously", "simply", "trivial", "of course", "just note", "it is easy to see". No exclamation marks, no em dashes, no hype, no jokes at the reader's cost.
- Do not announce ("In this section we will"). Start with the thing itself.
- Vary the examples. Insurers, casinos and coins are used in 2.13. Take others: buses, clinics, bakeries, football, weather, factories, elections, harbours. Pick what fits the idea best.
- Headings and titles in sentence case.
- Quiz options are plausible mistakes. The right answer stands in different places. Every `why` explains the misunderstanding behind that option.
- Review cards ask one thing each and can be answered aloud.

## What checkers found most often

The first 25 lessons were checked by a second reader. Nearly every correction was one of these:

- **A condition left out**: independence, a finite average or variance, a probability above zero, a function that is defined there, a sum that may be reordered. Say it where the statement is made, also in cards and quiz answers.
- **A word that says too much**: always, never, nobody, any, completely, the same thing, "do not add" for "need not add". Look for the case where it is false.
- **A caption or a sentence that describes what the writer had in mind and not what is drawn or printed.** Run through every step and read the text beside it. After a change of seed or settings, read all of it again.
- **A claim about markets or practice without support.** Make it an assumption of the example ("suppose that") or leave it out.
- **Hidden checks that refuse a right answer or accept a wrong one.** Try both. Test the edge (`>` or `>=`), and make each message fit the mistake that triggers it.
- **A cell that needs an import or a name from a cell that is not in its `before` list.** Import what a cell uses in the cell itself.
- **A lesson number that points to the wrong topic.** The lesson check prints every lesson your text names beside its real title. Read that list. It finds "lesson 3.1", not a bare "3.3".
- **Numbers that disagree after rounding**: a table that shows 0.01 for 0.008, or 2.3 in one place and 2.2 in another.

## Before you call a lesson finished

- Would a sceptical professor accept every statement and every condition?
- Does each animation make its point without its caption?
- Do the two sides of `Compare` really reach different decisions?
- Could the reader do the Medium problems from the text alone?
- Did you look at the pictures?

## Practice questions and exam papers

- Each lesson has at least three questions in `content/drills/m<module>.ts`, and `<Drills lesson="N.M" />` stands right after `<Practice title="Practice">`. A question is a function of its numbers. Every choice of numbers must give a sensible question, so try the extreme ones.
- Compute the answer in the question from its numbers, and use `lib/quant` for prices. Recompute some answers by another way.
- Exam papers: open the original and its official solution. Tell each question in your own words, write the solution yourself, and link both files. Keep the points of the original. Say in the note what was changed or added, and name slips in the official solution.
- Use only papers whose licence allows it, and name the licence on the page. Never copy the text of a paper.

## The two papers

`InYourPapers` must fit the plans as they are now. Both are in the main folder, `PLAN_1.md` and `PLAN_2.md`, and hold open questions that the author decides alone.

- **Paper 1:** did the shape of the Nifty option smile change after a reform of index options? The smile is measured each day at a fixed maturity from settlement prices. One main test compares its average before and after, with errors that allow for linked days. Fake reform dates show how often the test fires on nothing.
- **Paper 2:** do prices of Nifty options below the forward fade towards expiry the way jumps predict, or the way continuous movement predicts? It uses the test of Carr and Wu: the slope of the price against the time left, on logarithmic axes. It is *not* a race between pricing models any more. Merton and Heston serve as curves to compare with.

Never say or hint what either paper will find. Never decide one of the open questions for the author.

## Working beside other writers

Several lessons are written at the same time, each writer in an own copy of the project on an own branch.

- Work only in your copy. The shell may go back to another folder between commands, so begin each command with `cd` to your copy.
- Write one lesson at a time: finish all six files, get `npm run lesson -- <id>` to pass, open the pictures it names and fix what looks wrong, commit that one folder, then go on.
- Commit message: `Lesson 7.4: Itô's lemma`, with the usual `Co-Authored-By` line of your session. Do not push.
- Lessons that yours builds on may be in the making in another copy. `content/curriculum.ts` says what each one covers. Refer to them by number, and repeat in a sentence what the reader needs.
- Lessons already merged are in `content/lessons/`. Skim the ones you build on, so that symbols, numbers and examples agree and no everyday example is used twice.
- Do not start servers or other builds, and do not hand work to others.
- Report at the end, in under 200 words: which lessons are committed, every statement or number you are not fully sure of, and what in the shared tools or this guide was wrong or slowed you down.

## Checking somebody else's lessons

Read as a sceptical professor of the subject who has to sign it. Do not praise.

1. Definitions, theorems, conditions, derivation steps: correct and complete? False in an edge case? A condition left out?
2. Every number and worked solution: compute it again on your own, in a scratch script with the Python in `../.venv` of the main project. Do not rely on `facts.ts`, since the writer made it.
3. Quiz: exactly one right option, the marked one is right, and every explanation is correct.
4. Text and captions say what the cells (`test-results/lesson/<n-m>-output.txt`) and the animations really show.
5. Hidden checks accept a right answer written another way, and refuse the likely wrong ones.
6. No claim about the real world without support, and no invented figure presented as real.
7. What is said about other lessons agrees with `content/curriculum.ts` and with those already written.
8. None of the five protected functions in Python, not even in pieces.
9. `InYourPapers` holds questions and pointers, and no sentence that could stand in a paper.

Correct clear errors in the lesson folder with the smallest change that makes them right, in the same plain style. Do not rewrite for taste. Run `npm run lesson -- <ids> --quick` until it passes, commit only `content/lessons`, and report in under 300 words: each error (lesson, what it said, what is right), open questions of judgement, and which numbers you did not check.
