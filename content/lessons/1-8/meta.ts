import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "halving-the-range", title: "Halving the range", line: "Ask \"too dear or too cheap?\" fourteen times, and you know a yield to a hundredth of a point." },
    { slug: "down-the-tangent", title: "Down the tangent", line: "Follow the slope to the price. Four steps give eleven correct decimals, and a flat start throws you to minus 62%." },
    { slug: "thrown-off-the-curve", title: "Thrown off the curve", line: "A start of 1.3 finds the answer. A start of 1.5 runs away from it for ever." },
  ],
  terms: [
    { id: "root", term: "Root", meaning: "A place where a function is zero." },
    { id: "bracket", term: "Bracket", meaning: "A range that is known to contain the answer, because the function has different signs at its two ends." },
    { id: "bisection", term: "Halving (bisection)", meaning: "Finding a root by cutting a bracket in half again and again and keeping the half with the change of sign." },
    { id: "newton-method", term: "Newton's method", meaning: "Finding a root by following the tangent to zero, and starting again from there." },
    { id: "stopping-rule", term: "Stopping rule", meaning: "The test that ends a search. It should say how far the answer can still be from the truth." },
    { id: "current-yield", term: "Current yield", meaning: "The coupon divided by the price. It ignores what you gain or lose when the bond pays back 100." },
  ],
  formulas: [
    { name: "Price of a bond at the yield y", tex: "P(y) = \\sum_{t=1}^{T} C e^{-yt} + 100\\,e^{-yT}", says: "Coupon C once a year for T years, continuously compounded. If all payments are positive, P falls as y rises, so each positive price has exactly one yield." },
    { name: "Halving", tex: "\\text{error} \\le \\frac{b-a}{2^{\\,n+1}}", says: "After n rounds, for the middle of the range. The function must be continuous and have different signs at a and b." },
    { name: "Newton's method", tex: "y_{n+1} = y_n - \\frac{f(y_n)}{f'(y_n)}", says: "Close to a root where the slope is not zero, the number of correct digits roughly doubles in each step. Far away there is no guarantee." },
    { name: "From a miss in price to an error in yield", tex: "\\Delta y \\approx \\frac{\\Delta P}{\\lvert P'(y)\\rvert}", says: "A flat curve turns a tiny miss in the price into a large error in the answer." },
  ],
};
