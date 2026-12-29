import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "sea-wall", title: "A wall for 99 days out of 100", line: "The wall is right on 99 days out of 100. That it gets passed at least once a year has a chance of 92%." },
    { slug: "three-ways", title: "Three ways, one position", line: "Sold options, hedged against small moves. The formula sees no risk at all, the simulation sees 56,349." },
    { slug: "limit-with-luck", title: "Two years, two limits", line: "The same position and the same risk in two years. The two limits differ by 11%, from luck alone." },
  ],
  terms: [
    { id: "historical-simulation", term: "Historical simulation", meaning: "Value at Risk read from the sorted losses that today's position would have made on past days." },
    { id: "var-exception", term: "Exception", meaning: "A day on which the loss is larger than the Value at Risk that was stated before the day." },
  ],
  formulas: [
    { name: "Value at Risk", tex: "\\mathrm{VaR}_\\alpha(L) = \\inf\\{x : \\mathbb P(L \\le x) \\ge \\alpha\\}", says: "The smallest loss level that is not passed with probability α or more. L is a loss, so a positive number is bad." },
    { name: "Value at Risk, normal", tex: "\\mathrm{VaR}_\\alpha = -\\mu + z_\\alpha\\,\\sigma, \\qquad z_{0.99} = 2.326", says: "For a normal profit with average μ and standard deviation σ over the period." },
    { name: "Error of an estimated quantile", tex: "\\mathrm{SE}(\\hat q_\\alpha) \\approx \\frac{1}{f(q_\\alpha)}\\sqrt{\\frac{\\alpha(1-\\alpha)}{n}}", says: "For n independent days and a density f that is positive and continuous at the quantile. Large in the tail, since f is small there." },
    { name: "Square root of time", tex: "\\mathrm{VaR}(h) = \\sqrt h\\;\\mathrm{VaR}(1)", says: "Exact for independent normal days with the same spread and average zero. Otherwise a rough guide." },
  ],
};
