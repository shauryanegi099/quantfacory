import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "thinner-bars", title: "Nothing at a point, something in every stretch", line: "Cut the bars of a histogram thinner and thinner, and a density appears." },
    { slug: "area-becomes-height", title: "Area on the left, height on the right", line: "A line sweeps over a distribution and draws its distribution function." },
    { slug: "uniform-to-loss", title: "A machine for making random months", line: "Evenly spread random numbers go in on one side, and option payouts come out on the other." },
  ],
  terms: [
    { id: "random-variable", term: "Random variable", meaning: "A number attached to each outcome, such as the total of two dice or the payout of an option. Which number you get depends on chance." },
    { id: "distribution-function", term: "Distribution function", meaning: "F(x), the probability that the result is at most x. It exists for every random variable. Also called the cumulative distribution function, or CDF." },
    { id: "mass-function", term: "Probability mass function", meaning: "The list of probabilities of single values, for quantities that can only take separate values." },
    { id: "density", term: "Density", meaning: "Probability per unit of the axis, for quantities that can take any value. Areas under it are probabilities. Its height is not, and may exceed 1." },
    { id: "quantile", term: "Quantile", meaning: "The value that a given share of results stays at or below. The 99% quantile of a loss covers 99 cases out of 100." },
    { id: "value-at-risk", term: "Value at Risk", meaning: "A quantile of the loss over a set time. The 99% Value at Risk is the loss that 99 periods out of 100 do not exceed." },
    { id: "inverse-transform", term: "Inverse transform sampling", meaning: "Making draws from a distribution by feeding evenly spread random numbers between 0 and 1 into its quantile function." },
  ],
  formulas: [
    { name: "Distribution function", tex: "F(x) = \\mathbb P(X \\le x), \\qquad \\mathbb P(a < X \\le b) = F(b) - F(a)", says: "The one description that every random variable has." },
    { name: "Mass and density", tex: "F(x) = \\sum_{k \\le x} p(k) \\qquad\\text{or}\\qquad F(x) = \\int_{-\\infty}^{x} f(u)\\,du", says: "Add up points, or add up area." },
    { name: "A density near a point", tex: "\\mathbb P(x < X \\le x + h) \\approx f(x)\\,h", says: "Height times width, for a small width h. The height alone is not a probability." },
    { name: "Change of units", tex: "Y = aX,\\ a > 0: \\qquad f_Y(y) = \\frac1a\\, f_X\\!\\Bigl(\\frac ya\\Bigr)", says: "Stretch the axis, and the density gets lower by the same factor." },
    { name: "Inverse transform", tex: "U \\sim \\text{uniform}(0,1) \\;\\Rightarrow\\; q(U) \\text{ has distribution function } F", says: "Here q is the quantile function of F. It turns evenly spread random numbers into draws from F." },
  ],
};
