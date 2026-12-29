# Writing a capstone project

A project is one file, `content/projects/<name>.ts`, of the type in `content/projects/types.ts`. `hedging.ts` (project B) is the standard to match. Read it with its output first: `PROJECT=delta-hedging-study npm run projects`, then `test-results/projects/delta-hedging-study.txt`.

## What makes a good one

- One question that a beginner would ask, and an honest answer at the end. The answer may be "the data cannot tell".
- The data are synthetic and say so. Choose how they are made so that something true is hidden in them, and so that a careless reader would be misled. The student may read how they are made.
- Five to nine milestones. Each one is a function or two that the student writes, and the next ones use it.
- One milestone tests the student's own tool in a world with a known answer, before it meets the data.
- One milestone gives the main number an error bar. Where something was chosen after looking at results, say so.
- Every sentence in `comment` is true of the output. Recompute it. If the text says "inside its error bar", look at the error bar. If a seed is lucky, say it is luck and show how you know.

## Rules

- A milestone starts with `raise NotImplementedError`, and its check says **what** is wrong for the two or three most likely mistakes. It never says how to fix it.
- Every function and constant that a later cell uses comes from an earlier cell of the same project. A cell that draws random numbers makes its own generator from a seed.
- No cell takes longer than about ten seconds in the test. Lines have at most 82 characters.
- `prints` holds the numbers that the comments mention.
- The student writes five functions alone: the Black-76 price and every closed price of its type, the search for an implied volatility, the forward from put-call parity, Newey-West errors, the Merton series. They stand in no cell, solution, check or comment. Prices come from averages over a grid, from simulation, from trees or from the PDE. Error bars come from the bootstrap or from independent runs. If the student's own function would be of use, a task may say "compare with your function from the workshop".
- `report` only asks. It never offers a sentence that could stand in a write-up.
- Facts about real markets need a source that you opened. Better: leave them out.
- Plain words and short sentences, as in `docs/WRITING.md`. No semicolons and no long dashes in the text.

## Before you hand it over

`PROJECT=<slug> npm run projects` runs everything with the reference solutions. `npx vitest run --project maths tests/projects.test.ts` checks the form. `npm run shots -- /projects/<slug>/` photographs the page in dark, light and on a phone. Look at the pictures, and at every plot in `test-results/projects/`.
