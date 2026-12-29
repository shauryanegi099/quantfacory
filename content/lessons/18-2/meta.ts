import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "two-crops-one-mix", title: "Two crops, one mix", line: "Tomatoes swing by 6 and cabbage by 3. Mixed in the right way they swing by less than 2." },
    { slug: "frontier-and-tangent", title: "The line that touches the frontier", line: "Hundreds of random portfolios fill a shape. A line from cash turns upwards until it touches the edge at one point." },
    { slug: "how-much-of-the-mix", title: "One mix, two clients", line: "A careful and a bold client hold the same funds in the same proportions. Only the amount of cash differs." },
  ],
  terms: [
    { id: "mean-variance", term: "Mean-variance optimisation", meaning: "Choosing portfolio weights by two numbers only: the average return, which should be high, and the variance, which should be low." },
    { id: "efficient-frontier", term: "Efficient frontier", meaning: "The mixes that have the highest average return for their risk. No other mix has the same risk and a higher average." },
    { id: "tangency-portfolio", term: "Tangency portfolio", meaning: "The mix without cash that has the highest average return above cash per unit of volatility. A line from cash touches the frontier there." },
    { id: "two-fund-separation", term: "Two-fund separation", meaning: "The result that all portfolios that are best by average and variance are mixes of the same two funds, whatever the investor's dislike of risk." },
  ],
  formulas: [
    { name: "Frontier without cash", tex: "\\sigma^2(m) = \\frac1a + \\frac ad\\Bigl(m - \\frac ba\\Bigr)^2, \\quad a = \\mathbf 1^\\top\\Sigma^{-1}\\mathbf 1,\\; b = \\mathbf 1^\\top\\Sigma^{-1}\\mu,\\; c = \\mu^\\top\\Sigma^{-1}\\mu,\\; d = ac - b^2", says: "Lowest variance for the average return m. Needs a positive definite Σ, averages that are not all equal, and short positions allowed." },
    { name: "Best holdings", tex: "w^* = \\frac1\\gamma\\,\\Sigma^{-1}(\\mu - r\\mathbf 1)", says: "Maximises the average minus γ/2 times the variance, with cash at the rate r for lending and borrowing. The rest of the money is in cash." },
    { name: "Tangency portfolio", tex: "t = \\frac{\\Sigma^{-1}(\\mu - r\\mathbf 1)}{\\mathbf 1^\\top\\Sigma^{-1}(\\mu - r\\mathbf 1)}", says: "The best mix without cash. It exists as the best one if r is below the average return of the safest mix." },
    { name: "Best ratio", tex: "S = \\sqrt{(\\mu - r\\mathbf 1)^\\top\\Sigma^{-1}(\\mu - r\\mathbf 1)}", says: "The largest average return above cash for one unit of volatility that any portfolio of these funds can have." },
  ],
};
