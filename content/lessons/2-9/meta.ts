import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "odd-pair", title: "Ordinary, ordinary, and very strange", line: "A child's height stays the same and its weight slides down. Both numbers are ordinary. The pair is not." },
    { slug: "the-slice", title: "What one tells you about the other", line: "A slice moves through a cloud. The best guess follows a line, and the spread never changes." },
    { slug: "two-bells", title: "Two bells do not make a bell", line: "The same two bells and the same correlation, but one link has a crash corner." },
  ],
  terms: [
    { id: "multivariate-normal", term: "Multivariate normal", meaning: "Several quantities are jointly normal when every weighted sum of them is normal. Means and a covariance matrix then say everything." },
    { id: "covariance-matrix", term: "Covariance matrix", meaning: "A square table with the variance of each quantity on the diagonal and the covariance of each pair beside it." },
    { id: "mahalanobis", term: "Mahalanobis distance", meaning: "Distance from the middle of a cloud, measured in the cloud's own shape. It is the length of the independent draws behind a point." },
    { id: "conditional-distribution", term: "Conditional distribution", meaning: "The distribution of one quantity once you know the value of another." },
    { id: "regression-to-the-mean", term: "Regression to the mean", meaning: "When one of two linked quantities is extreme, the other is on average less extreme, because the link is not perfect." },
    { id: "hedge-ratio", term: "Hedge ratio", meaning: "How much of one asset to sell to cancel as much as possible of the risk of another." },
    { id: "stale-price", term: "Stale price", meaning: "An old price that is shown again because no new one has arrived. It looks like a move of zero." },
  ],
  formulas: [
    { name: "Building a multivariate normal", tex: "X = \\mu + L Z, \\qquad \\Sigma = L L^\\top", says: "Z holds independent standard normals. Every multivariate normal can be made this way." },
    { name: "Distance of a pair", tex: "r^2 = \\frac{z_1^2 - 2\\rho\\,z_1 z_2 + z_2^2}{1-\\rho^2}, \\qquad \\mathbb P(\\text{further out}) = e^{-r^2/2}", says: "z₁ and z₂ are counted in standard deviations. The chance formula is for two quantities." },
    { name: "Best guess given the other", tex: "\\mathbb E[Y \\mid X = x] = \\mu_Y + \\rho\\,\\frac{\\sigma_Y}{\\sigma_X}\\,(x - \\mu_X)", says: "For a joint normal. ρ standard deviations for every one that X is away from its mean." },
    { name: "Spread that is left", tex: "\\operatorname{sd}(Y \\mid X = x) = \\sigma_Y\\sqrt{1-\\rho^2}", says: "The same for every x." },
  ],
};
