import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "suitcase-fees", title: "Two fees for one suitcase", line: "A fee per kilo leaves small things at home. A fee on the square makes everything smaller and drops nothing." },
    { slug: "days-that-say-zero", title: "Days that say zero", line: "Mix made-up days with a return of zero into the data. The best number of them is the break-even record." },
    { slug: "signal-twins", title: "Two signals that are nearly one", line: "Least squares sets twins against each other, the lasso drops one of them, and ridge lets them share." },
  ],
  terms: [
    { id: "ridge", term: "Ridge regression", meaning: "Least squares with a penalty on the sum of the squared slopes. It makes all slopes smaller and drops none." },
    { id: "lasso", term: "Lasso", meaning: "Least squares with a penalty on the sum of the absolute slopes. It makes slopes smaller and sets weak ones to exactly zero." },
    { id: "elastic-net", term: "Elastic net", meaning: "Least squares with both penalties, on the squares and on the absolute values. It can drop weak columns and lets similar ones share." },
    { id: "soft-threshold", term: "Soft threshold", meaning: "Moves a number towards zero by a fixed amount, and stops at zero. For one column it is what the lasso does." },
    { id: "coordinate-descent", term: "Coordinate descent", meaning: "Finds the lowest point of a function by improving one number at a time while the others stand still, round after round." },
  ],
  formulas: [
    { name: "Ridge slopes", tex: "\\hat\\beta_{\\text{ridge}} = (X^\\top X + \\lambda I)^{-1}X^\\top y", says: "Least squares with λ added on the diagonal. It exists for every λ > 0, also when columns repeat each other." },
    { name: "Ridge on unrelated columns", tex: "\\hat\\beta_j^{\\text{ridge}} = \\frac{n}{n+\\lambda}\\,\\hat\\beta_j", says: "For unrelated columns with average square 1. The penalty counts like λ extra days with the result zero." },
    { name: "Best ridge penalty", tex: "\\lambda^* = \\frac{p\\,\\sigma^2}{\\sum\\beta_j^2} = n^*", says: "For unrelated columns with average square 1: the break-even record of lesson 20.1. On new results it leaves the share n/(n + n*) of R²." },
    { name: "Soft threshold", tex: "S(z, \\lambda) = \\operatorname{sign}(z)\\,\\max(\\lvert z\\rvert - \\lambda, 0)", says: "What a penalty λ on the absolute value does to one number z." },
    { name: "Lasso, one slope at a time", tex: "b_j \\leftarrow \\frac{S\\bigl(x_j^\\top r_j,\\ \\lambda\\bigr)}{x_j^\\top x_j}", says: "r_j is what is left of y after all the other columns. For the penalty λ Σ|b| beside half the sum of squares." },
  ],
};
