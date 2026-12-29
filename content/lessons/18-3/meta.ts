import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "barrels-and-vines", title: "Two workshops in a wine valley", line: "Both bring in 20 on average and swing by the same amount. One is worth 18 and the other 22." },
    { slug: "prices-find-the-line", title: "Prices find the line", line: "Four funds start with the same average return. People trade until somebody wants every share, and the dots land on one line." },
    { slug: "alpha-and-its-error", title: "Alpha and its error bar", line: "Twenty-four funds with no skill at all. Watch how many years pass before their alphas stop looking like something." },
  ],
  terms: [
    { id: "capm", term: "CAPM", meaning: "Capital asset pricing model. If everybody holds the best mix, an asset's average return above cash is its beta times that of the market." },
    { id: "market-portfolio", term: "Market portfolio", meaning: "All risky assets together, each with its share of the total value. It is what all investors hold between them." },
    { id: "security-market-line", term: "Security market line", meaning: "The straight line that gives the average return for each beta. It starts at cash and passes through the market at a beta of 1." },
    { id: "arbitrage-pricing", term: "Arbitrage pricing theory", meaning: "If a few factors move all returns, average returns above cash must be exposures times one fixed price for each factor. Otherwise there is a profit without risk, or nearly without." },
    { id: "exposure", term: "Exposure", meaning: "How strongly a return reacts to a factor. With an exposure of 2, it moves 2% when the factor moves 1%." },
    { id: "factor-premium", term: "Factor premium", meaning: "The average return above cash for one unit of exposure to a factor and none to the others." },
  ],
  formulas: [
    { name: "CAPM", tex: "\\mu_i - r = \\beta_i\\,(\\mu_M - r), \\qquad \\beta_i = \\frac{\\operatorname{Cov}(R_i, R_M)}{\\operatorname{Var}(R_M)}", says: "Average return of asset i if everybody holds the best mix of the same assets with the same beliefs. M is the portfolio of all risky assets." },
    { name: "Share of the risk", tex: "\\sum_i w_i\\beta_i = 1", says: "The weight times the beta is the part of the portfolio's variance that comes from asset i." },
    { name: "Error of a measured alpha", tex: "\\operatorname{se}(\\hat\\alpha) \\approx \\frac{\\sigma_e}{\\sqrt T}\\sqrt{1 + \\frac{\\bar r_M^2}{s_M^2}}", says: "Own risk a year divided by the root of the number of years. In the second factor the average and the spread of the market are those of one period of the data, so for monthly data it is close to 1. It needs independent residuals with a constant variance." },
    { name: "Arbitrage pricing, no residuals", tex: "\\mu - r\\mathbf 1 = B\\lambda", says: "Exact if returns are averages plus exposures times factors, with nothing left over, and no riskless profit exists." },
    { name: "Arbitrage pricing with residuals", tex: "\\sum_i \\frac{\\alpha_i^2}{\\sigma_i^2} \\le S^2", says: "If no portfolio has a ratio above S, only few assets can be far from the line. It needs uncorrelated residuals and short positions." },
  ],
};
