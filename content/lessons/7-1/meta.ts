import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "square-corners", title: "Strips and corners", line: "A square rink grows and melts. The corners of its moves are small, all of one sign, and nobody counts them." },
    { slug: "smooth-or-rough", title: "The gap that closes and the gap that stays", line: "Slope times move rebuilds a smooth curve. On a Brownian path it stays behind, however finely you cut." },
    { slug: "seller-of-squares", title: "Trading more often makes the loss certain", line: "A thousand hedged traders close in on one result, and it is not zero." },
  ],
  terms: [
    { id: "chain-rule", term: "Chain rule", meaning: "For a smooth path, the change of a function of it is slope times move, added up over all moves." },
    { id: "second-order-term", term: "Second-order term", meaning: "The part of a small change that comes from the bend: half the second derivative times the squared move." },
  ],
  formulas: [
    { name: "The leftover of a square", tex: "B_T^2 = \\sum_i 2B_{t_i}\\,\\Delta B_i + \\sum_i (\\Delta B_i)^2, \\qquad \\sum_i (\\Delta B_i)^2 \\to T", says: "Slope times move, plus the squares of the moves. On a Brownian path the squares add up to the time that has passed." },
    { name: "Which powers of Brownian moves survive", tex: "\\mathbb E\\Bigl[\\sum_i |\\Delta B_i|^p\\Bigr] = c_p\\,T\\,h^{\\frac p2 - 1}", says: "For pieces of length h. The number c is the average of |Z| to the power p, for a standard normal Z. Sizes add up without limit, squares add up to the time, cubes vanish." },
  ],
};
