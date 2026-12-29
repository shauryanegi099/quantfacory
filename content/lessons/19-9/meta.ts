import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "fast-or-slow", title: "Fast is dear, slow is dangerous", line: "The same shares, sold in one day and in five. The bills of many weeks pile up in two heaps." },
    { slug: "patience-to-hurry", title: "From patience to hurry", line: "The straight plan bends, and its average bill and risk trace the curve of the best plans." },
    { slug: "two-rules-of-impact", title: "Nine times as large, three times as dear", line: "Two rules agree for a small order. For a large one they disagree about the cost and about the plan." },
  ],
  terms: [
    { id: "implementation-shortfall", term: "Implementation shortfall", meaning: "The value of a trade on paper at the moment of the decision, minus what it really brought. It holds fees, impact, the market's moves and what was never traded." },
    { id: "permanent-impact", term: "Permanent impact", meaning: "The part of a price move by your own order that stays after you have finished." },
    { id: "temporary-impact", term: "Temporary impact", meaning: "The worse price that you accept for trading fast. It is gone when you stop." },
    { id: "square-root-law", term: "Square root law of impact", meaning: "The finding that a whole order moves the price in proportion to the square root of its size, over a middle range of sizes." },
    { id: "almgren-chriss", term: "Almgren-Chriss schedule", meaning: "The plan for selling a large position with the smallest sum of average cost and risk aversion times variance." },
  ],
  formulas: [
    { name: "Bill of a plan", tex: "C = cX + \\tfrac12gX^2 + \\eta\\int_0^T v_t^2\\,dt - \\sigma\\int_0^T x_t\\,dB_t", says: "x is what is left, v the speed, c half the spread plus fees, g the permanent and η the temporary impact." },
    { name: "Best plan (Almgren and Chriss)", tex: "x_t = X\\,\\frac{\\sinh(\\kappa(T-t))}{\\sinh(\\kappa T)}, \\qquad \\kappa = \\sqrt{\\frac{\\lambda\\sigma^2}{\\eta}}", says: "For impact in proportion to the speed and a price without drift. 1/κ is the time scale of the sale." },
    { name: "Best speed at every moment", tex: "v = \\kappa\\coth(\\kappa(T-t))\\,x", says: "Without risk aversion it is x/(T − t), and without a deadline κx." },
    { name: "Best speed without a deadline", tex: "\\min_v\\Bigl(f(v) + \\frac{\\lambda\\sigma^2x^2}{v}\\Bigr)", says: "f(v) is the price given up at the speed v. It works for every shape of the impact." },
    { name: "Square root law", tex: "\\Delta = Y\\sigma\\sqrt{\\frac QV}", says: "Price move of an order of Q shares, with the day's volatility σ and volume V. Y is of order one. For orders between about 0.1% and 10% of the volume." },
    { name: "Best size of an idea", tex: "Q^* = V\\Bigl(\\frac{e}{Y\\sigma}\\Bigr)^2", says: "e is the expected gain per share before costs. At this size the impact takes two thirds of it." },
  ],
};
