import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "compass-walk", title: "Two slopes give all the others", line: "Turn around on a hillside. The slope you feel is a cosine, and its peak is the gradient." },
    { slug: "budget-line", title: "Where the best plan touches the budget", line: "Slide along a budget. The best point is where the contour line stops crossing it." },
    { slug: "pnl-parts", title: "Where the money went", line: "One bad day on an options book, split into the part of each input." },
  ],
  terms: [
    { id: "partial-derivative", term: "Partial derivative", meaning: "The slope in one input while all the others are held still. Written with a round ∂." },
    { id: "gradient", term: "Gradient", meaning: "All partial derivatives side by side. It points in the direction in which the function grows fastest, and its length is the slope in that direction." },
    { id: "contour-line", term: "Contour line", meaning: "A line on a map along which a function keeps the same value." },
    { id: "total-derivative", term: "Total derivative", meaning: "The slope when one input moves and the others move with it, as they usually do. It adds the indirect effects to the partial derivative." },
    { id: "lagrange-multiplier", term: "Lagrange multiplier", meaning: "The number λ that makes the gradient of the goal equal to λ times the gradient of the constraint. It says about how much the best result improves if the constraint is loosened by one unit." },
    { id: "vega", term: "Vega", meaning: "The slope of an option's price in the volatility. Quoted here per 1.00, so one percentage point is one hundredth of it." },
    { id: "theta", term: "Theta", meaning: "The slope of an option's price as time passes, everything else held still. Here per year. It is negative for most options you own." },
    { id: "pnl-explain", term: "P&L explain", meaning: "Splitting the profit or loss of a day into the part that each input caused, and the part that stays unexplained." },
    { id: "minimum-variance", term: "Minimum-variance portfolio", meaning: "The mix of investments with the lowest variance. If they are independent, each gets a share in proportion to 1/σ²." },
  ],
  formulas: [
    { name: "Change by slopes, two inputs", tex: "f(x+a,\\,y+b) \\approx f(x,y) + f_x\\,a + f_y\\,b", says: "Each input's move times its own slope, added. Good for small moves." },
    { name: "Steepest slope", tex: "|\\nabla f| = \\sqrt{f_x^2 + f_y^2}", says: "The length of the gradient. In a direction at angle θ from it the slope is |∇f| cos θ." },
    { name: "Total derivative", tex: "\\frac{dV}{dS} = \\frac{\\partial V}{\\partial S} + \\frac{\\partial V}{\\partial\\sigma}\\,\\frac{d\\sigma}{dS}", says: "The direct effect, plus the effect through the other input that moves along." },
    { name: "Lagrange condition", tex: "\\nabla f = \\lambda\\,\\nabla g", says: "At the best point on g = c, moving along the constraint no longer helps." },
    { name: "Lowest risk, independent investments", tex: "w_i = \\frac{1/\\sigma_i^2}{\\sum_j 1/\\sigma_j^2}", says: "The calmer an investment, the larger its share." },
  ],
};
