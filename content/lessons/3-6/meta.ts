import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "own-news-fades", title: "Own news fades, common news stays", line: "Shares are added one by one. The cloud around the line shrinks, unless a factor is missing." },
    { slug: "whole-square", title: "The square that the ordinary formula skips", line: "The variance of an average is a sum over all pairs of days. Watch what each band of the square adds." },
    { slug: "bars-that-miss", title: "Error bars that miss the truth", line: "Linked days, ordinary 95% ranges, and a count of how many hold the truth." },
  ],
  terms: [
    { id: "beta", term: "Beta", meaning: "The slope of an asset's return on the market's return. With a beta of 1.2 the asset moves 1.2% on average when the market moves 1%." },
    { id: "alpha", term: "Alpha", meaning: "The average return that is left after the part explained by the factors in the model. It depends on which factors you put in." },
    { id: "own-risk", term: "Own risk", meaning: "The part of an asset's moves that the market and other common influences do not explain. It averages out in a large portfolio. Also called idiosyncratic risk." },
    { id: "factor-model", term: "Factor model", meaning: "A regression of returns on a few common influences, such as the market. Each influence is a factor, and each asset has its own slope on it." },
    { id: "uneven-variance", term: "Uneven variance", meaning: "Errors that are larger on some days than on others. The technical word is heteroskedastic." },
    { id: "robust-error", term: "Robust standard error", meaning: "A standard error that stays right in large samples when the errors of a regression have uneven variance, or also when they are linked over time." },
    { id: "white-error", term: "White standard error", meaning: "A standard error for regression in which each day keeps its own squared residual. It allows for uneven variance, but not for days that are linked." },
  ],
  formulas: [
    { name: "Market model", tex: "r = \\alpha + \\beta\\,r_m + e, \\qquad \\beta = \\frac{\\operatorname{Cov}(r, r_m)}{\\operatorname{Var}(r_m)}", says: "Returns above the risk-free rate. Beta is the common part, alpha what is left on average, e the asset's own news." },
    { name: "Share of the variance from the market", tex: "R^2 = \\frac{\\beta^2\\sigma_m^2}{\\beta^2\\sigma_m^2 + \\sigma_e^2/n}", says: "For n equal positions with the same beta and unlinked own news. It goes to 1 as n grows." },
    { name: "White standard error of a slope", tex: "\\sqrt{\\sum_i w_i^2\\,\\hat e_i^2}, \\qquad w_i = \\frac{x_i-\\bar x}{\\sum_j (x_j-\\bar x)^2}", says: "Each day keeps its own squared residual. Right for uneven variance when the days are not linked." },
    { name: "Newey-West variance", tex: "\\sum_i u_i^2 + 2\\sum_{\\ell=1}^{L}\\Bigl(1-\\frac{\\ell}{L+1}\\Bigr)\\sum_{i>\\ell} u_i\\,u_{i-\\ell}, \\qquad u_i = w_i \\hat e_i", says: "Also counts pairs of days up to L apart, with weights that fall with the distance. It is never negative." },
  ],
};
