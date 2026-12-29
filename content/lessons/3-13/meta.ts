import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "nothing-in-common", title: "Two funds with nothing in common", line: "The correlation is 0 on ordinary days, and still the terrible days can fall together." },
    { slug: "squeeze-the-bells-flat", title: "Squeeze the bells flat", line: "Replace every return by its rank. What is left in the square is the link alone." },
    { slug: "into-the-corner", title: "Into the corner", line: "Look at rarer and rarer days. One link fades away, and the other one stays." },
  ],
  terms: [
    { id: "copula", term: "Copula", meaning: "The link between quantities without the quantities themselves: the joint distribution of their ranks, each spread evenly between 0 and 1." },
    { id: "gaussian-copula", term: "Gaussian copula", meaning: "The link inside a joint normal, used with any distributions for the single quantities. Extreme values hardly ever come together." },
    { id: "t-copula", term: "Student t copula", meaning: "The link inside a joint Student t. One common wildness hits all quantities, so extreme values come together." },
    { id: "tail-dependence", term: "Tail dependence", meaning: "The chance that B has an extremely bad day given that A has one, in the limit of ever rarer days." },
    { id: "kendall-tau", term: "Kendall's tau", meaning: "The share of pairs of days on which two quantities move the same way, less the share on which they move in opposite ways. It uses only the order of the values." },
  ],
  formulas: [
    { name: "Sklar's theorem", tex: "F(x, y) = C\\bigl(F_X(x),\\, F_Y(y)\\bigr)", says: "A joint distribution is two single distributions and a link C. The link is unique if both single distributions are continuous." },
    { name: "Tail dependence", tex: "\\lambda = \\lim_{q \\to 0} \\frac{C(q,q)}{q}", says: "The chance that B is in its worst share q, given that A is, for ever smaller q." },
    { name: "Normal link", tex: "\\lambda = 0 \\quad\\text{for } \\lvert\\rho\\rvert < 1", says: "However large the correlation, the worst days separate in the end." },
    { name: "Student t link", tex: "\\lambda = 2\\,t_{\\nu+1}\\Bigl(-\\sqrt{\\tfrac{(\\nu+1)(1-\\rho)}{1+\\rho}}\\Bigr)", says: "t with the index ν+1 is the distribution function of a Student t. The value is above 0 even at correlation 0." },
    { name: "Correlation of the link from the order", tex: "\\rho = \\sin\\Bigl(\\frac{\\pi\\,\\tau}{2}\\Bigr)", says: "For the normal and the Student t link. τ is Kendall's tau." },
  ],
};
