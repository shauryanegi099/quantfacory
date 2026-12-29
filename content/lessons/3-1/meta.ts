import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "estimate-cloud", title: "Counting taxis from five numbers", line: "Three rules look at the same five taxis. See which one is off, and which one is wild." },
    { slug: "n-minus-one", title: "Why divide by n − 1", line: "Three values always lie too close to their own average, and the squares show by how much." },
    { slug: "bias-variance-dial", title: "How much of an average to believe", line: "Turn an estimate down towards zero and watch the total error fall before it rises." },
  ],
  terms: [
    { id: "estimator", term: "Estimator", meaning: "A rule that turns data into a guess for an unknown number. The rule is fixed, but its answer changes with the data." },
    { id: "bias", term: "Bias", meaning: "How far the average answer of a rule is from the truth, over many samples. More samples of the same kind do not remove it." },
    { id: "unbiased", term: "Unbiased", meaning: "Right on average: the mean of the rule's answers, over all possible samples, is the true value." },
    { id: "mean-squared-error", term: "Mean squared error", meaning: "The average squared distance between estimate and truth. It equals the squared bias plus the variance." },
    { id: "root-mean-squared-error", term: "Typical error (RMSE)", meaning: "The square root of the mean squared error, in the units of the thing you estimate." },
    { id: "consistent", term: "Consistent estimator", meaning: "A rule whose answer settles on the truth as the sample grows without limit." },
    { id: "delta-method", term: "Delta method", meaning: "The standard error of a function of an estimate is about the slope of the function times the standard error of the estimate." },
    { id: "shrinkage", term: "Shrinkage", meaning: "Pulling an estimate towards a fixed value on purpose. It adds some bias and removes more variance." },
  ],
  formulas: [
    { name: "Error of an estimator", tex: "\\mathbb E\\bigl[(\\hat\\theta-\\theta)^2\\bigr] = \\operatorname{bias}(\\hat\\theta)^2 + \\operatorname{Var}(\\hat\\theta)", says: "A rule can be bad by being off, or by being unsteady. Both count, in squares." },
    { name: "Variance from a sample", tex: "s^2 = \\frac{1}{n-1}\\sum_{i=1}^n (X_i-\\bar X_n)^2", says: "Right on average for independent draws of any shape with a finite variance. Dividing by n would be too small." },
    { name: "Standard error of a volatility", tex: "\\operatorname{SE}(\\hat\\sigma) \\approx \\frac{\\sigma}{\\sqrt{2n}}", says: "For n independent normal returns. Twenty days give 16% of the volatility. Fat tails make it larger." },
    { name: "Delta method", tex: "\\operatorname{SE}\\bigl(g(\\hat\\theta)\\bigr) \\approx |g'(\\theta)|\\,\\operatorname{SE}(\\hat\\theta)", says: "Slope times standard error. Needs a small error and a smooth function." },
  ],
};
