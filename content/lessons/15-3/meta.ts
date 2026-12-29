import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "seed-for-every-plot", title: "A seed for every plot", line: "72 random seeds leave 26 of 72 plots empty. 72 Halton points leave none, unless the base is too large." },
    { slug: "even-points", title: "Two ways to fill a line", line: "The same number of points, a ninth of the error. And sixteen random shifts to find out how large it is." },
    { slug: "first-number-decides", title: "The first number decides", line: "Fix the end of the path first, then the middle, and 95% of the average's luck is settled." },
  ],
  terms: [
    { id: "quasi-monte-carlo", term: "Quasi-Monte Carlo", meaning: "Simulation with points that a rule spreads evenly, in the place of random points." },
    { id: "star-discrepancy", term: "Star discrepancy", meaning: "The largest gap between the share of points in a box that starts at the origin and the volume of that box." },
    { id: "low-discrepancy-points", term: "Low-discrepancy points", meaning: "Points whose star discrepancy falls almost like 1/n. Halton points and Sobol points are examples." },
    { id: "random-shift", term: "Random shift", meaning: "One random amount per direction, added to all points at once, with whatever passes 1 coming in again at 0. Each point is then uniform, and all keep their pattern." },
  ],
  formulas: [
    { name: "Mirrored digits", tex: "i = \\sum_k a_k\\,b^k \\;\\Rightarrow\\; x_i = \\sum_k a_k\\,b^{-k-1}", says: "Write the counter in base b and mirror it at the point. In base 2: 1/2, 1/4, 3/4, 1/8, …" },
    { name: "Koksma's bound", tex: "\\Bigl|\\frac1n\\sum_i f(x_i) - \\int_0^1 f\\Bigr| \\le D_n^*\\int_0^1 |f'(u)|\\,du", says: "Error at most: the largest gap of the points times the way that the function goes up and down." },
    { name: "Range from R shifts", tex: "\\bar C \\pm t_{0.975,\\,R-1}\\,\\frac{s_R}{\\sqrt R}", says: "The R averages are independent and right on average. Their spread gives the error, not the spread of the payoffs." },
  ],
};
