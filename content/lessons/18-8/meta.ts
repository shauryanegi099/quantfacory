import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "ten-seasons-to-go", title: "Ten seasons to go", line: "Solve the last season first, then the last two. The curves grow, and their tops stay above the same share." },
    { slug: "one-half-means-trading", title: "One half means trading all the time", line: "A constant share buys after falls and sells after rises. With borrowed money it is the other way round." },
    { slug: "share-from-a-short-history", title: "The best share, from a short history", line: "The formula is exact and the average return is a guess. Twenty-five years of data waste most of the gain." },
  ],
  terms: [
    { id: "merton-problem", term: "Merton's portfolio problem", meaning: "How much of a fortune to hold in a risky fund, and how much to spend, at every moment, so that expected utility is largest." },
    { id: "merton-share", term: "Merton share", meaning: "The answer for constant parameters and power utility: average return above cash, divided by relative risk aversion times variance. It depends neither on wealth nor on the time left." },
    { id: "sure-rate", term: "Sure rate", meaning: "The interest rate without risk that is as good for an investor as a given strategy, over the whole horizon." },
  ],
  formulas: [
    { name: "Merton share", tex: "x^* = \\frac{\\mu}{\\gamma\\sigma^2}", says: "Share of wealth in the fund at every moment. μ is the average above cash. For constant μ, σ and r, power utility, trading at every moment without costs." },
    { name: "HJB equation of the portfolio problem", tex: "v_t + \\max_x\\bigl\\{(r + x\\mu)\\,w\\,v_w + \\tfrac12x^2\\sigma^2w^2\\,v_{ww}\\bigr\\} = 0", says: "v is the best expected utility from wealth w at time t, with v = u on the last day." },
    { name: "Sure rate of a constant share", tex: "c(x) = r + x\\mu - \\tfrac12\\gamma x^2\\sigma^2", says: "Exact for power utility and a share that is kept at every moment. The best value is r + μ²/(2γσ²)." },
    { name: "Trade that brings the share back", tex: "\\text{bought} = -x(1 - x)\\,R\\;W", says: "R is the return of the fund minus that of cash over the period, W the wealth at its start. Below 100% it buys after falls, above 100% it sells." },
    { name: "Worth of an estimated share", tex: "\\mathbb E[c] - r = \\frac{1}{2\\gamma}\\Bigl(S^2 - \\frac1T\\Bigr), \\qquad S = \\frac\\mu\\sigma", says: "The share comes from T earlier years, and the volatility is known. Below 1/S² years it is worse than cash." },
  ],
};
