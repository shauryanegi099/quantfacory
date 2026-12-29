import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "close-part-of-the-gap", title: "Close a part of the gap", line: "A roster follows a target that wanders. Every part of the gap is tried at once, and one of them is cheapest." },
    { slug: "aim-ahead", title: "Aim at where the target will be", line: "Two signals ask for 100 today. One fades quickly, and the aim for it is only 32." },
    { slug: "what-costs-leave", title: "What the costs leave", line: "Three rules with the same forecasts. After costs, one keeps 83 of each 100 earned and one keeps 30." },
  ],
  terms: [
    { id: "target-holding", term: "Target portfolio", meaning: "What you would hold today if trading cost nothing: the best mix for today's forecasts." },
    { id: "trading-rate", term: "Trading rate", meaning: "The part of the gap between your holding and your aim that you trade each day." },
    { id: "aim-portfolio", term: "Aim portfolio", meaning: "A weighted average of today's target and the targets expected for later days. With trading costs you move towards it and not towards today's target." },
    { id: "signal-decay", term: "Signal decay", meaning: "How quickly a forecast loses its strength from one day to the next. Also called alpha decay." },
  ],
  formulas: [
    { name: "Best mix of signals", tex: "m = \\sigma\\,\\rho^\\top C^{-1} z, \\qquad \\text{IC} = \\sqrt{\\rho^\\top C^{-1}\\rho}", says: "The signals z have average 0, spread 1 and correlations C. ρ holds their correlations with the next return, σ is its spread. It is the best forecast among all weighted sums." },
    { name: "Trading rate", tex: "k\\,a^2 + a = 1, \\qquad k = \\lambda/\\gamma", says: "For costs that grow with the square of a trade, in proportion to risk, and hardly any discounting. λ is the cost of trading and γ the price of risk." },
    { name: "Aim", tex: "J_t = \\sum_{j\\ge0} a(1-a)^j\\,\\mathbb E[M_{t+j}\\mid\\mathcal F_t]", says: "Average of the targets to come. Trade the part a of the gap between the aim and what you hold." },
    { name: "Aim of a fading signal", tex: "J_t = \\frac{a}{1-(1-a)\\varphi}\\,M_t", says: "If on average the share φ of the target is left after each day." },
  ],
};
