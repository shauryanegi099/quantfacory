import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "forty-places-two-influences", title: "Forty places, two influences", line: "Every place has its own good and bad days. Put forty together, and only the sun and the holidays are left." },
    { slug: "table-from-few-numbers", title: "A big table from few numbers", line: "Forty shares and sixty days. One table is measured pair by pair, the other is built from three factors." },
    { slug: "risk-with-a-sign", title: "Risk with a minus sign", line: "A fund sells a second factor short. The risk report gives this position a negative share, until it is too large." },
  ],
  terms: [
    { id: "factor-return", term: "Factor return", meaning: "What a factor did on one day. All assets feel it, each through its own exposure." },
    { id: "factor-risk", term: "Factor risk", meaning: "The part of a portfolio's variance that comes from its exposures to the common factors. More assets do not remove it." },
    { id: "statistical-factor", term: "Statistical factor", meaning: "A factor computed from the returns alone, as a principal component. It has no name, and it can be turned into another set that fits equally well." },
    { id: "cross-sectional-regression", term: "Cross-sectional regression", meaning: "A regression over many assets on one single day. With the exposures given, the slopes are the factor returns of that day." },
  ],
  formulas: [
    { name: "Factor model", tex: "R = \\alpha + Bf + \\varepsilon", says: "Returns of n assets from K factors. B is n by K and holds the exposures. The residuals have average 0 and are uncorrelated with the factors." },
    { name: "Covariances from factors", tex: "\\Sigma = BFB^\\top + D", says: "F is the K by K covariance matrix of the factors. D is diagonal if the residuals are uncorrelated with each other." },
    { name: "Numbers needed", tex: "nK + \\tfrac{K(K+1)}2 + n \\quad\\text{instead of}\\quad \\tfrac{n(n+1)}2", says: "For 500 assets and 5 factors, 3,015 instead of 125,250." },
    { name: "Risk of a portfolio", tex: "w^\\top\\Sigma\\,w = x^\\top F x + w^\\top D\\,w, \\qquad x = B^\\top w", says: "Factor part and own part. x holds the exposures of the portfolio." },
    { name: "Share of one factor", tex: "x_k\\,(Fx)_k", says: "Adds up to the factor part. It can be negative if factors are correlated, and it is only one of several ways to divide the common terms." },
    { name: "Factor returns of one day", tex: "\\hat f = (B^\\top D^{-1}B)^{-1}B^\\top D^{-1} r", says: "Weighted regression of the returns of all assets on their given exposures." },
  ],
};
