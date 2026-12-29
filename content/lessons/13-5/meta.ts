import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "cable-over-a-hill", title: "A cable pulled tight over a hill", line: "It finds on its own where to leave the ground, and it leaves without a corner." },
    { slug: "one-of-two-is-zero", title: "One of the two is always zero", line: "Value above payoff, or a cost of waiting: never both. The line runs between them, backward from the last minute." },
    { slug: "interest-below-the-line", title: "Interest lost below the line", line: "What the right to act early is worth, collected day by day where a path is below the line." },
  ],
  terms: [
    { id: "linear-complementarity", term: "Linear complementarity", meaning: "Two quantities that are never negative, and of which at least one is zero at every point. For an American option: value less payoff, and what waiting costs." },
    { id: "early-exercise-premium", term: "Early exercise premium", meaning: "The price of an American option less the price of the European one with the same terms: what the right to act early costs." },
  ],
  formulas: [
    { name: "The American option in one line", tex: "\\min\\bigl(V - g,\\ -\\mathcal L V\\bigr) = 0, \\qquad V(S,T) = g(S)", says: "Value at least the payoff, waiting never a gain on average, and at each point one of the two holds with equality." },
    { name: "Where the line ends", tex: "b(T-) = \\min\\Bigl(K,\\ \\frac{rK}{q}\\Bigr) \\ \\text{(put)}, \\qquad \\max\\Bigl(K,\\ \\frac{rK}{q}\\Bigr) \\ \\text{(call)}", says: "With r > 0 and dividend yield q. Without dividends: the strike for a put, and no line at all for a call." },
    { name: "Early exercise premium of a put", tex: "P^{\\text{am}} - P^{\\text{eu}} = \\mathbb E^{\\mathbb Q}\\int_0^T e^{-ru}(rK - qS_u)\\,\\mathbf 1\\{S_u < b(u)\\}\\,du", says: "Interest on the strike, less dividends, collected while the share is below the line." },
  ],
};
