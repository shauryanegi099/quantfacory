import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "calls-build-a-distribution", title: "Three neighbouring calls build a distribution", line: "The slope of a line of call prices is a chance, and its bend is a density. Bars from three prices each draw it." },
    { slug: "small-errors-large-errors", title: "Small errors in prices, large errors in chances", line: "Errors that nobody can see in the prices turn the density into noise. Strikes that lie closer make it worse." },
    { slug: "whose-probability", title: "Whose probability is it?", line: "Two worlds with the same option prices and different chances of a crash." },
  ],
  terms: [
    { id: "breeden-litzenberger", term: "Breeden-Litzenberger result", meaning: "The second derivative of European option prices in the strike is the discounted density of the price at expiry, under the pricing probabilities." },
    { id: "option-implied-density", term: "Option-implied density", meaning: "The density of the price at expiry that is contained in option prices. It is a density under Q, so it mixes chances with what people pay to avoid the bad cases." },
    { id: "second-difference", term: "Second difference", meaning: "Three neighbouring values on an even grid, left minus twice the middle plus right. It measures the bend of a line." },
    { id: "smoothness-penalty", term: "Smoothness penalty", meaning: "A cost that a fit pays for every kink in its answer. It trades a little accuracy at the data for an answer that is not ruled by their errors." },
    { id: "strike-range", term: "Strike range", meaning: "The strikes that are quoted for an expiry, from the lowest to the highest. Beyond it, prices tell only the total chance and the average excess." },
  ],
  formulas: [
    { name: "Density from option prices", tex: "q(K) = \\frac{1}{D}\\,\\frac{\\partial^2 C}{\\partial K^2} = \\frac{1}{D}\\,\\frac{\\partial^2 P}{\\partial K^2}", says: "The Breeden-Litzenberger result. European options, one expiry, a discount factor known today, and a density that is continuous at K. The density is the one under Q." },
    { name: "Chance from option prices", tex: "\\mathbb Q(S_T > K) = -\\frac{1}{D}\\,\\frac{\\partial C}{\\partial K}, \\qquad \\mathbb Q(S_T \\le K) = \\frac{1}{D}\\,\\frac{\\partial P}{\\partial K}", says: "With slopes taken to the right of K. Where no single price has a chance of its own, both sides agree." },
    { name: "Chance on a smile", tex: "\\mathbb Q(S_T > K) = N(d_2) - F\\sqrt T\\,\\varphi(d_1)\\,\\sigma'(K)", says: "With the implied volatility of the strike K in d₁ and d₂. The second part vanishes only on a flat smile." },
    { name: "Error of a density from three prices", tex: "\\text{noise } \\frac{\\sqrt 6\\,\\varepsilon}{D\\,h^2}, \\qquad \\text{bias } \\approx \\frac{h^2}{12}\\,q''(K)", says: "For independent price errors of size ε and strikes a distance h apart. A smaller h makes the first larger and the second smaller." },
  ],
};
