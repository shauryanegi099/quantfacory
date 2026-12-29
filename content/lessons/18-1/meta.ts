import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "sure-price", title: "A price for the rain", line: "A concert brings 60,000 on average. Its organiser should sell it for 46,603, and an insurer with deep pockets should buy." },
    { slug: "same-variance", title: "Same variance, other price", line: "Two bets with the same average and the same standard deviation. One costs you 9% of your wealth in comfort, the other 35%." },
    { slug: "how-much-to-hold", title: "How much to hold", line: "More of a good fund is better, up to a point. At twice that point you might as well hold cash." },
  ],
  terms: [
    { id: "utility", term: "Utility", meaning: "A number for how good an amount of wealth is for one person. Only which average is larger matters, not the number itself." },
    { id: "certainty-equivalent", term: "Certainty equivalent", meaning: "The sure amount that is exactly as good for a person as a given risky one." },
    { id: "risk-discount", term: "Risk discount", meaning: "The average of a risky amount minus its certainty equivalent. Many books call it the risk premium of the gamble." },
    { id: "risk-aversion", term: "Risk aversion", meaning: "How strongly a utility curve bends. The absolute one is measured per unit of money, the relative one per share of wealth." },
    { id: "expected-utility", term: "Expected utility", meaning: "The average of the utility over all outcomes. A person who follows this rule picks the choice with the largest one." },
  ],
  formulas: [
    { name: "Certainty equivalent", tex: "u(C) = \\mathbb E[u(W)]", says: "C is the sure wealth that is as good as the risky wealth W. For a concave u it is at most the average of W." },
    { name: "Half the variance", tex: "C \\approx \\mathbb E[W] - \\tfrac12\\,A\\,\\operatorname{Var}(W), \\qquad A = -\\frac{u''}{u'}", says: "For risks that are small against wealth. Exact for exponential utility and normal wealth." },
    { name: "Power utility", tex: "u(w) = \\frac{w^{1-\\gamma}}{1-\\gamma}, \\quad \\gamma \\ne 1; \\qquad u(w) = \\ln w, \\quad \\gamma = 1", says: "Relative risk aversion γ at every wealth. Only for positive wealth." },
    { name: "How much to hold", tex: "x^* = \\frac{\\mu}{\\gamma\\,\\sigma^2}", says: "The share of wealth that maximises xμ − ½γx²σ², with μ the average return above cash." },
  ],
};
