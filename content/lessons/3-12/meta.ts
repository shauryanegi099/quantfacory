import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "the-safest-mix-on-paper", title: "The safest mix on paper", line: "With every share you add, the promised risk falls and the real risk of the safest mix rises." },
    { slug: "pulled-towards-the-average", title: "Pulled towards the average", line: "Fifty eigenvalues are pulled together, and the error of the table falls before it rises." },
    { slug: "the-weights-calm-down", title: "The weights calm down", line: "Replace 5% of the table, and more than half of the extra risk is gone." },
  ],
  terms: [
    { id: "sample-covariance", term: "Sample covariance matrix", meaning: "The covariance matrix computed from the days you have. Each entry is right on average, and noisy." },
    { id: "shrinkage-target", term: "Target (of shrinkage)", meaning: "A simple table without noise, towards which the estimated table is pulled." },
    { id: "shrinkage-intensity", term: "Shrinkage intensity", meaning: "The share of the estimate that is replaced by the target, between 0 and 1." },
    { id: "on-paper", term: "In-sample risk", meaning: "The risk of a portfolio on the same days that were used to choose it. It is too low." },
  ],
  formulas: [
    { name: "Noise of one covariance", tex: "\\operatorname{Var}(S_{ij}) = \\frac{\\Sigma_{ij}^2 + \\Sigma_{ii}\\Sigma_{jj}}{n-1}", says: "For n independent normal days." },
    { name: "Safest mix on paper and in truth", tex: "\\frac{n-p}{n-1} \\qquad\\text{and}\\qquad \\frac{n-2}{n-p-1}", says: "Average promised and average real variance of the safest mix of p shares, as multiples of the lowest possible variance. Independent normal days, n > p + 1." },
    { name: "Shrunk table", tex: "\\hat\\Sigma = (1-\\delta)\\,S + \\delta\\,T", says: "Mix the noisy estimate with a simple target." },
    { name: "Best share to replace", tex: "\\delta^* = \\frac{\\text{luck}}{\\text{luck}+\\text{difference}}", says: "Luck is the average squared error of S. Difference is the squared distance between the target and the truth. Holds for a fixed target and an estimate that is right on average." },
  ],
};
