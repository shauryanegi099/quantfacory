import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "promise-and-truth", title: "What the mix promises and what it keeps", line: "The best mix is computed from ten years of data, again and again. Each time it promises more than exists." },
    { slug: "one-opinion-moves-all", title: "One opinion, four averages", line: "You have a view on property only. Watch what it does to the averages of all funds, and to what you hold." },
    { slug: "how-much-to-believe", title: "How much of the best mix to hold", line: "The formula says 100%. With ten years of data, a third of that is better on average." },
  ],
  terms: [
    { id: "plug-in", term: "Plug-in portfolio", meaning: "The best mix computed as if the estimated averages were the true ones." },
    { id: "robust-optimisation", term: "Robust optimisation", meaning: "Choosing the decision that is best in the worst case, among all inputs that you still think possible." },
    { id: "reverse-optimisation", term: "Reverse optimisation", meaning: "Asking which average returns would make a given portfolio the best one." },
    { id: "black-litterman", term: "Black-Litterman method", meaning: "Start from the average returns that make the market portfolio the best one, and update them with your own opinions by Bayes' rule." },
    { id: "investor-view", term: "View (of an investor)", meaning: "An opinion about the average return of one portfolio, with a number for how uncertain it is." },
  ],
  formulas: [
    { name: "What an estimated mix is worth", tex: "\\frac1{2\\gamma}\\Bigl(S^2 - \\frac nT\\Bigr) \\quad\\text{and not}\\quad \\frac{S^2}{2\\gamma}", says: "Average worth above cash of the plug-in portfolio of n assets from T years. It needs a known covariance matrix and independent years. The returns need not be normal." },
    { name: "Best scale", tex: "c^* = \\frac{S^2}{S^2 + n/T}", says: "The part of the plug-in portfolio that is best on average, under the same conditions." },
    { name: "Worst case", tex: "\\min_e w^\\top e = w^\\top\\hat e - \\kappa\\sqrt{w^\\top\\Omega\\,w}", says: "Over all e with (e − ê)ᵀ Ω⁻¹ (e − ê) ≤ κ²." },
    { name: "Averages behind a portfolio", tex: "\\Pi = \\gamma\\,\\Sigma\\,w_M", says: "Reverse optimisation: with these averages above cash, the portfolio w_M is the best one for the risk aversion γ." },
    { name: "Black-Litterman", tex: "\\bar e = \\Pi + \\tau\\Sigma P^\\top\\bigl(P\\,\\tau\\Sigma P^\\top + \\Omega\\bigr)^{-1}(q - P\\Pi)", says: "New averages after k views Pe = q with error covariances Ω. P is k by n, q has k entries, Ω is k by k." },
  ],
};
