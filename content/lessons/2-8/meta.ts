import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "umbrellas-and-sunscreen", title: "Umbrellas and sunscreen", line: "The same two products, joined in three ways. The total is calm or wild, and only the joint table has changed." },
    { slug: "correlation-cloud", title: "Correlation as an average of rectangles", line: "Every point spans a rectangle that counts as plus or minus. The average area settles at the correlation." },
    { slug: "adding-risk", title: "Adding the risky one", line: "Move money into an asset that is twice as risky, and watch the total risk fall first." },
  ],
  terms: [
    { id: "joint-distribution", term: "Joint distribution", meaning: "The chances of all pairs of values of two random quantities. It holds more than the two separate distributions." },
    { id: "marginal-distribution", term: "Marginal distribution", meaning: "The distribution of one quantity alone, found by adding up the joint chances over all values of the other." },
    { id: "covariance", term: "Covariance", meaning: "The average product of two distances from the mean. Positive when the two tend to be high together." },
    { id: "correlation", term: "Correlation", meaning: "Covariance counted in standard deviations. It lies between −1 and 1 and measures how well a straight line describes the link." },
    { id: "diversification", term: "Diversification", meaning: "The risk that disappears when assets that do not move in perfect step are held together." },
    { id: "long-short", term: "Long-short trade", meaning: "Buying one asset and selling another short for the same amount. What they have in common cancels." },
  ],
  formulas: [
    { name: "Covariance", tex: "\\operatorname{Cov}(X,Y) = \\mathbb E\\bigl[(X-\\mu_X)(Y-\\mu_Y)\\bigr] = \\mathbb E[XY] - \\mu_X\\mu_Y", says: "The average product of the two distances from the mean." },
    { name: "Correlation", tex: "\\rho = \\frac{\\operatorname{Cov}(X,Y)}{\\sigma_X\\,\\sigma_Y}, \\qquad -1 \\le \\rho \\le 1", says: "Covariance without units." },
    { name: "Variance of a weighted sum", tex: "\\operatorname{Var}(aX+bY) = a^2\\sigma_X^2 + b^2\\sigma_Y^2 + 2ab\\,\\rho\\,\\sigma_X\\sigma_Y", says: "Risks add up only when ρ = 1." },
    { name: "Many equal assets", tex: "\\operatorname{Var}(\\text{average of } n) = \\sigma^2\\Bigl(\\rho + \\frac{1-\\rho}{n}\\Bigr)", says: "More assets remove only the part of the risk they do not share." },
  ],
};
