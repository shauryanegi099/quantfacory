import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "a-row-of-lamps", title: "One option lights one place", line: "Add option after option, and watch the light become even. But how many do you need of each?" },
    { slug: "squares-against-the-hedge", title: "The squares, and the hedge that pays them", line: "One share, one month, two running totals. Then one day goes wrong." },
    { slug: "index-from-a-price-list", title: "A volatility index, strike by strike", line: "Watch an index grow out of a price list, and see what happens when the list is short." },
  ],
  terms: [
    { id: "variance-swap", term: "Variance swap", meaning: "A contract that pays, on one date, the realised variance of a price less a variance fixed on the first day, times an amount of money." },
    { id: "variance-strike", term: "Variance strike", meaning: "The fixed variance in a variance swap. It is chosen so that the contract costs nothing on the first day." },
    { id: "log-contract", term: "Log contract", meaning: "A payoff made of the logarithm of the price at expiry. It bends by the same amount for the same percentage, wherever the price is." },
    { id: "option-strip", term: "Strip of options", meaning: "Puts and calls of one expiry at many strikes, held together in fixed numbers, so that their payoffs add up to a curve." },
    { id: "volatility-index", term: "Volatility index", meaning: "A number computed again and again from the prices of many options: the root of the variance that a strip of them costs, for a fixed number of days." },
  ],
  formulas: [
    { name: "The squares as a gain and a logarithm", tex: "\\int_0^T\\sigma_t^2\\,dt = 2\\int_0^T\\frac{dF_t}{F_t} - 2\\log\\frac{F_T}{F_0}", says: "On every path of a positive price without jumps. The volatility may be random." },
    { name: "Any curve from options", tex: "\\begin{aligned} f(x) &= f(F) + f'(F)(x-F) \\\\ &+ \\int_0^F f''(K)\\,(K-x)^+\\,dK \\\\ &+ \\int_F^\\infty f''(K)\\,(x-K)^+\\,dK \\end{aligned}", says: "For x > 0 and an f with a continuous second derivative on the positive numbers. The bend says how many options." },
    { name: "Expected variance from a strip", tex: "\\begin{aligned} &\\mathbb E^{\\mathbb Q}\\Bigl[\\frac1T\\int_0^T\\sigma_t^2\\,dt\\Bigr] = \\frac{2}{T D}\\Bigl(\\int_0^{F}\\frac{P(K)}{K^2}\\,dK \\\\ &\\qquad + \\int_{F}^\\infty\\frac{C(K)}{K^2}\\,dK\\Bigr) \\end{aligned}", says: "No jumps, European options at every strike, interest known in advance. F is the forward price today." },
    { name: "A jump, for swap and strip", tex: "\\text{swap: } x^2 \\qquad \\text{strip: } 2\\,(e^x - 1 - x) \\approx x^2 + \\tfrac13x^3", says: "x is the log of the new price over the old. After a fall the strip brings less than the swap costs." },
    { name: "Gaps between strikes", tex: "\\text{variance too high by about } \\frac{h^2}{6\\,F^2\\,T}", says: "For strikes a distance h apart, if the price at expiry spreads over many of them. Per year." },
  ],
};
