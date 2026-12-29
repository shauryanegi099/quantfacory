import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "deltas-lean-to-the-middle", title: "Deltas that lean to the middle", line: "Nobody touches the share. Only the volatility goes up, and every hedge is wrong. In which direction?" },
    { slug: "hole-between-two-greeks", title: "A hole between two Greeks", line: "A position with no delta, no gamma and no vega. The share moves: nearly nothing. The volatility moves: nothing. Then both move." },
    { slug: "hedge-over-the-weekend", title: "The hedge over the weekend", line: "The share closes at 100 on Friday and opens at 100 on Monday. How many of your 2,525 shares do you still need?" },
  ],
  terms: [
    { id: "vanna", term: "Vanna", meaning: "How much the delta changes when the volatility changes. The same number says how much the vega changes when the share price moves." },
    { id: "volga", term: "Volga", meaning: "How much the vega changes when the volatility changes. The bend of the price in the volatility." },
    { id: "charm", term: "Charm", meaning: "How much the delta changes per year when only time passes." },
    { id: "minimum-variance-delta", term: "Minimum-variance delta", meaning: "The number of shares that makes the hedged result vary least, if the volatility tends to move together with the share: the delta plus vega times that tendency." },
  ],
  formulas: [
    { name: "Vanna", tex: "\\frac{\\partial\\Delta}{\\partial\\sigma} = \\frac{\\partial\\mathcal V}{\\partial S} = -\\frac{\\varphi(d_1)\\,d_2}{\\sigma}", says: "Call or put, no dividends, τ > 0. Positive for strikes above the forward price, negative below (nearly)." },
    { name: "Volga", tex: "\\frac{\\partial\\mathcal V}{\\partial\\sigma} = \\mathcal V\\,\\frac{d_1d_2}{\\sigma}", says: "Nearly zero at the strike, positive on both sides of it." },
    { name: "Charm", tex: "\\frac{\\partial\\Delta}{\\partial t} = \\varphi(d_1)\\Bigl(\\frac{d_2}{2\\tau} - \\frac{r}{\\sigma\\sqrt\\tau}\\Bigr)", says: "Per year. Without interest it is −σ/(2τ) times vanna: less time works like less volatility." },
    { name: "A day, to second order", tex: "\\begin{aligned} dV \\approx{}& \\Delta\\,dS + \\mathcal V\\,d\\sigma + \\Theta\\,dt \\\\ &+ \\tfrac12\\Gamma\\,dS^2 + \\text{Vanna}\\,dS\\,d\\sigma \\\\ &+ \\tfrac12\\text{Volga}\\,d\\sigma^2 \\end{aligned}", says: "The parts with time in second order (charm among them) are small over a day, and large over a weekend near expiry." },
    { name: "The hedge that varies least", tex: "h = \\Delta + b\\,\\mathcal V", says: "If the volatility moves by b·dS on average, and the rest has no correlation with the share." },
  ],
};
