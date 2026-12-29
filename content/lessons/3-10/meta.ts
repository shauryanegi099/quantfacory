import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "two-strangers", title: "Two strangers", line: "Two random walks that never met give a t ratio of 22, and more data makes it worse." },
    { slug: "a-table-of-its-own", title: "A table of its own", line: "With the usual limit, almost half of all random walks are said to come back." },
    { slug: "many-pairs", title: "190 pairs, none of them real", line: "Test all pairs of 20 unrelated shares and you find about ten. Then follow the best one for a year." },
  ],
  terms: [
    { id: "unit-root", term: "Unit root", meaning: "The case φ = 1: a shock is never forgotten, as in a random walk. The changes of the series are stationary, its level is not." },
    { id: "integrated-series", term: "Integrated series, I(1)", meaning: "A series that is not stationary itself, while its changes from day to day are." },
    { id: "spurious-regression", term: "Spurious regression", meaning: "A regression between unrelated wandering series that reports a strong link. The usual t ratio grows with the number of days." },
    { id: "dickey-fuller", term: "Dickey-Fuller test", meaning: "Regress today's change on yesterday's level. A strongly negative ratio speaks against a random walk. It needs its own table, not the normal one." },
    { id: "cointegration", term: "Cointegration", meaning: "Two wandering series are cointegrated if some combination y − βx of them is stationary." },
    { id: "two-step-test", term: "Two-step test (Engle-Granger)", meaning: "First fit the slope between two series, then test whether the gap comes back. The limit is stricter than for one series, because the slope was chosen to make the gap calm." },
  ],
  formulas: [
    { name: "Spread of a random walk", tex: "\\operatorname{sd}(X_{t+n}\\mid X_t) = s\\sqrt n", says: "It grows for ever. There is no level to come back to." },
    { name: "Dickey-Fuller regression", tex: "X_t - X_{t-1} = c + \\gamma X_{t-1} + \\varepsilon_t,\\qquad \\gamma = \\varphi - 1", says: "γ = 0 is a random walk, and γ < 0 a pull back. The 5% limit for the ratio of γ is about −2.87 for 250 days." },
    { name: "Cointegration", tex: "Y_t - \\beta X_t \\ \\text{is stationary}", says: "X and Y wander, and their gap does not." },
    { name: "False finds among k series", tex: "0.05 \\times \\frac{k(k-1)}{2}", says: "The number of links that a 5% test finds on average when there are none." },
  ],
};
