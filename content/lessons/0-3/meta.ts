import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "bus-forecast", title: "Where will the bus be?", line: "Speed gives a rough forecast, acceleration a better one, and far ahead both are useless." },
    { slug: "terms-add-up", title: "A curve built term by term", line: "Slope, bend and twist wrap a polynomial around a curve, up to a point." },
    { slug: "squares-left-over", title: "The squares that refuse to vanish", line: "Smooth steps leave no squares behind. Random steps always leave the same amount." },
  ],
  terms: [
    { id: "taylor-series", term: "Taylor series", meaning: "A curve rebuilt from what can be measured at one point: its value, its slope, its bend and so on, each multiplied by a higher power of the distance." },
    { id: "second-derivative", term: "Second derivative", meaning: "The slope of the slope. It says how strongly a curve bends, and in which direction." },
    { id: "gamma", term: "Gamma", meaning: "How much an option's delta changes when the stock moves by one. It is the second derivative of the option price." },
    { id: "convexity", term: "Convexity", meaning: "An upward bend. A convex position gains a little more, or loses a little less, than its slope predicts, whichever way the input moves." },
    { id: "delta-hedged", term: "Delta-hedged", meaning: "Holding just enough stock against an option that a small move of the stock changes nothing." },
  ],
  formulas: [
    { name: "Taylor, second order", tex: "f(x+h) \\approx f(x) + f'(x)\\,h + \\tfrac12 f''(x)\\,h^2", says: "Value, slope and bend. The error shrinks with the third power of the move." },
    { name: "Taylor remainder", tex: "|R_n| \\le \\frac{M\\,|h|^{n+1}}{(n+1)!}", says: "A cap on the error after the term with the n-th derivative. M is the largest size of the next derivative on the way." },
    { name: "Exponential and logarithm as series", tex: "e^x = 1 + x + \\frac{x^2}{2} + \\cdots, \\qquad \\log(1+x) = x - \\frac{x^2}{2} + \\frac{x^3}{3} - \\cdots", says: "The first works for every x, the second only for −1 < x ≤ 1." },
    { name: "Delta-gamma estimate", tex: "\\Delta V \\approx \\Delta\\,dS + \\tfrac12\\,\\Gamma\\,dS^2", says: "What an option gains when the stock moves by dS. The second part never changes sign." },
  ],
};
