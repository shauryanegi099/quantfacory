import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "wrapped-draws", title: "Arrows round a circle", line: "Turn an arrow by each random number, and the average arrow draws the characteristic function." },
    { slug: "density-from-waves", title: "A density built from waves", line: "Add wave after wave, and the waiting time of three patients appears." },
  ],
  terms: [
    { id: "moment-generating-function", term: "Moment generating function", meaning: "The average of e raised to s times a random quantity, for every number s. Its slopes at zero are the moments. It can be infinite." },
    { id: "characteristic-function", term: "Characteristic function", meaning: "The average of e raised to i times u times a random quantity: the average arrow when each value turns an arrow by u times itself. It always exists and fixes the distribution completely." },
    { id: "convolution", term: "Convolution", meaning: "The direct way to find the distribution of a sum: pair every value of one part with every value of the other and add up the probabilities." },
    { id: "imaginary-unit", term: "Imaginary unit", meaning: "The number i with i² = −1. Multiplying by e raised to iθ turns an arrow by the angle θ." },
  ],
  formulas: [
    { name: "Moment generating function", tex: "M_X(s) = \\mathbb E\\bigl[e^{sX}\\bigr], \\qquad \\mathbb E[X^k] = M_X^{(k)}(0)", says: "The slopes at zero give the moments. Needs M to be finite around zero." },
    { name: "Characteristic function", tex: "\\varphi_X(u) = \\mathbb E\\bigl[e^{iuX}\\bigr] = \\mathbb E[\\cos uX] + i\\,\\mathbb E[\\sin uX]", says: "Always exists, never longer than 1, and fixes the distribution." },
    { name: "Sums become products", tex: "\\varphi_{X+Y}(u) = \\varphi_X(u)\\,\\varphi_Y(u)", says: "For independent X and Y. The same holds for M." },
    { name: "The normal distribution", tex: "M(s) = e^{\\mu s + \\sigma^2 s^2/2}, \\qquad \\varphi(u) = e^{i\\mu u - \\sigma^2u^2/2}", says: "With μ = 0 and s = 1 it says that the average of e to a normal is e to half its variance." },
    { name: "A probability from a characteristic function", tex: "\\mathbb P(X > x) = \\frac12 + \\frac1\\pi\\int_0^\\infty \\operatorname{Im}\\bigl[e^{-iux}\\varphi_X(u)\\bigr]\\frac{du}{u}", says: "Where P(X = x) = 0. The step from a known φ to a tail probability or a digital option." },
  ],
};
