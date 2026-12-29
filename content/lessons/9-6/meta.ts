import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "stack-the-legs", title: "Stack the legs", line: "Add simple options one on top of another, and a V, a step, a tent or a ramp appears." },
    { slug: "fair-straddle", title: "A fair price, and most buyers lose", line: "Hundreds of futures of the same bet. The average is zero, and more than half of the buyers lose." },
    { slug: "bend-the-line", title: "Bend a line into any shape", line: "Each call bends a straight line at its strike. A few of them build a bank's product, many of them a curve." },
  ],
  terms: [
    { id: "option-strategy", term: "Option strategy", meaning: "Several options, and sometimes the share itself, held together so that their payoffs add up to a wanted shape." },
    { id: "leg", term: "Leg", meaning: "One of the options in a strategy." },
    { id: "break-even", term: "Break-even price", meaning: "A final price at which a strategy pays exactly what it cost." },
    { id: "straddle", term: "Straddle", meaning: "A call and a put with the same strike and expiry. It pays the distance between the final price and the strike." },
    { id: "strangle", term: "Strangle", meaning: "A put with a lower strike and a call with a higher one. Cheaper than a straddle, and it needs a larger move." },
    { id: "butterfly", term: "Butterfly", meaning: "One call bought, two sold at a strike in the middle, one bought above, at equal distances. It pays most if the price ends in the middle." },
    { id: "collar", term: "Collar", meaning: "A share with a put bought below and a call sold above. The loss is limited, and so is the gain." },
    { id: "protective-put", term: "Protective put", meaning: "A put bought by somebody who owns the share. It limits the loss and keeps the gain." },
    { id: "structured-product", term: "Structured product", meaning: "An investment sold by a bank that is built from a bond and options and has a payoff of its own." },
  ],
  formulas: [
    { name: "Any payoff with corners", tex: "g(S) = g(0) + m_0 S + \\sum_{i=1}^{n} (m_i - m_{i-1})\\max(S - K_i, 0)", says: "For a continuous payoff made of straight pieces. The m are the slopes between the corners K. Each corner takes one strike." },
    { name: "Payoff of a straddle", tex: "\\max(S_T-K,0) + \\max(K-S_T,0) = |S_T - K|", says: "The buyer gains only if the move is larger than the price paid." },
    { name: "Price of a straddle, roughly", tex: "\\text{straddle} \\approx 0.8\\; S\\,\\sigma\\sqrt{T}", says: "For a strike at the current price, no interest, and a small σ√T, in the Black-Scholes model." },
  ],
};
