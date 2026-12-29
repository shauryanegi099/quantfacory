import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "evenings-from-a-notebook", title: "Eight evenings from a notebook", line: "A line through past days decides whether the shop stays open. It is a good rule, and wrong on two of eight days." },
    { slug: "learned-from-the-last-date", title: "A rule learned from the last date", line: "One curve per date, fitted to what waiting brought on each path. Only the place where it crosses the payoff counts." },
    { slug: "two-sides-of-the-truth", title: "Two sides of the truth", line: "With few paths the average price is too high on the paths that taught the rule, and too low on new ones." },
  ],
  terms: [
    { id: "least-squares-monte-carlo", term: "Least-squares Monte Carlo", meaning: "Pricing an option with early exercise from simulated paths. At each date, from the last to the first, a regression on the paths estimates what waiting is worth, and the money of each path follows the decision." },
    { id: "continuation-value", term: "Continuation value", meaning: "The value of waiting: what an option is worth at a date if it is not used there, given the prices now." },
  ],
  formulas: [
    { name: "The decision at each date", tex: "V_k = \\max(g_k,\\ W_k), \\qquad W_k(s) = e^{-r\\Delta}\\,\\mathbb E^{\\mathbb Q}\\bigl[V_{k+1} \\mid S_k = s\\bigr]", says: "Use the option if it pays at least what waiting is worth. What waiting is worth is an average, given the price now." },
    { name: "What a wrong curve costs", tex: "V_0 - J = \\sum_k \\mathbb E^{\\mathbb Q}\\bigl[e^{-rk\\Delta}\\,\\lvert g_k - W_k\\rvert\\,\\mathbf 1\\{\\text{wrong side at date } k\\}\\bigr]", says: "The rule loses the distance between payoff and waiting, and only where it still holds the option and picks the wrong side." },
  ],
};
