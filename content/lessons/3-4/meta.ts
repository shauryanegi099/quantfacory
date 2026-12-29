import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "one-review-at-a-time", title: "One review at a time", line: "A belief about a café starts from the whole town and moves with every review." },
    { slug: "where-the-beam-balances", title: "Where the beam balances", line: "Two weights on a beam: what is typical, and what the record says. The best guess is where it balances." },
    { slug: "ranges-of-the-winners", title: "The ranges of the winners", line: "Pick the best 20 of 400 managers, and their 95% ranges hold the truth 57% of the time." },
  ],
  terms: [
    { id: "beta-distribution", term: "Beta distribution", meaning: "A family of curves for an unknown share between 0 and 1. Beta(a, b) is like having seen a successes and b failures already." },
    { id: "precision", term: "Precision", meaning: "One divided by the variance. When independent normal pieces of information are combined, their precisions add up." },
    { id: "credible-interval", term: "95% credible range", meaning: "A range that holds the unknown number with a probability of 95%, given the data and the belief you started from." },
    { id: "empirical-bayes", term: "Empirical Bayes", meaning: "Estimating the starting belief from many similar cases, and then using it for each one of them." },
  ],
  formulas: [
    { name: "Bayes' rule for an unknown number", tex: "\\pi(\\theta \\mid x) = \\frac{f(x \\mid \\theta)\\,\\pi(\\theta)}{\\int f(x \\mid t)\\,\\pi(t)\\,dt}", says: "Belief after the data is proportional to likelihood times belief before." },
    { name: "Beta prior, k good out of n", tex: "\\text{Beta}(a,\\,b) \\;\\longrightarrow\\; \\text{Beta}(a+k,\\; b+n-k)", says: "Count the new successes and failures on top of the old ones. The tries are independent, given the share." },
    { name: "Normal prior, normal average", tex: "w = \\frac{1/\\mathrm{SE}^2}{1/\\tau^2 + 1/\\mathrm{SE}^2}, \\qquad \\mathbb E[\\theta \\mid \\bar x] = w\\,\\bar x + (1-w)\\,m", says: "The record is weighted by its precision. The precisions add up." },
    { name: "Size of real differences", tex: "\\operatorname{Var}(\\bar X) = \\tau^2 + \\mathrm{SE}^2", says: "Averages of many managers differ through skill and through luck. Subtract the luck to learn the prior." },
  ],
};
