import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "car-park-questions", title: "One question after the other", line: "Adding up effects gives minus ten cars on a quiet day. Two questions in a row get every day right." },
    { slug: "crowd-of-trees", title: "A crowd of trees", line: "Averaging many trees calms them, but only down to what they have in common." },
    { slug: "boosting-rounds", title: "Learning from what is left", line: "Each round repairs a bit of the last misses. With weak signals it soon repairs luck." },
  ],
  terms: [
    { id: "decision-tree", term: "Decision tree", meaning: "A forecast made by asking yes-or-no questions about the inputs, one after the other. Each end group forecasts its own average." },
    { id: "interaction", term: "Interaction", meaning: "The effect of one input depends on the value of another one. Adding up separate effects cannot describe it." },
    { id: "bagging", term: "Bagging", meaning: "Growing many trees, each on its own bootstrap sample of the rows, and averaging their forecasts." },
    { id: "random-forest", term: "Random forest", meaning: "Bagging in which each question may only use a few columns drawn at random, so that the trees resemble each other less." },
    { id: "out-of-bag", term: "Out-of-bag score", meaning: "A test without extra data: each row is forecast only by the trees whose bootstrap sample did not contain it." },
    { id: "boosting", term: "Boosting", meaning: "Growing small trees one after the other, each on what the sum of the earlier ones still misses." },
    { id: "learning-rate", term: "Learning rate", meaning: "The share of each new tree that boosting adds to the forecast. Small steps need more rounds and follow the noise more slowly." },
  ],
  formulas: [
    { name: "What a question brings", tex: "\\Delta = \\frac{n_L\\,n_R}{n_L+n_R}\\,(\\bar y_L - \\bar y_R)^2", says: "The fall of the sum of squared misses when a group is cut into a left and a right part, and each part forecasts its average." },
    { name: "Average of B trees", tex: "\\operatorname{Var}(\\bar T) = \\rho\\,\\sigma_T^2 + \\frac{1-\\rho}{B}\\,\\sigma_T^2", says: "For trees with equal variance and the same correlation ρ between any two. More trees remove only the second part." },
    { name: "Rows left out of a bootstrap sample", tex: "\\Bigl(1 - \\frac1n\\Bigr)^n \\approx e^{-1} = 36.8\\%", says: "The chance that a given row is not in a sample of n draws with replacement." },
    { name: "One round of boosting", tex: "F \\leftarrow F + \\nu\\,h, \\qquad h \\text{ fitted to } y - F", says: "ν is the learning rate. The residual y − F is the direction in which half the squared misses fall fastest." },
  ],
};
