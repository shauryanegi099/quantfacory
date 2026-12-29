import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "ten-seconds-late", title: "Ten seconds late", line: "On 179 of 180 days nothing changes. On one day the cable car is gone. The average is still exactly ten seconds." },
    { slug: "how-small-a-bump", title: "How small may the bump be?", line: "Two prices with luck of their own ruin a delta. The same luck twice repairs it, unless the payoff jumps." },
    { slug: "what-each-path-says", title: "What each path says", line: "One method asks the payoff for its slope, the other asks the density. For a bet only one of them gets an answer." },
  ],
  terms: [
    { id: "pathwise-derivative", term: "Pathwise derivative", meaning: "The slope of the payoff on one path, with the random numbers held fixed. Its average is the slope of the price if the payoff has no jump." },
    { id: "likelihood-ratio-method", term: "Likelihood ratio method", meaning: "Finding the slope of a price as the average of payoff times score. The payoff itself is never differentiated, so it may jump." },
  ],
  formulas: [
    { name: "Bump with common numbers", tex: "\\frac1n\\sum_i \\frac{X_i(S+h) - X_i(S-h)}{2h}", says: "Both payoffs come from the same random numbers. Without a jump, h may be as small as you like." },
    { name: "Delta, path by path", tex: "\\mathbb E\\Bigl[e^{-rT}\\,\\mathbf 1\\{S_T > K\\}\\,\\frac{S_T}{S}\\Bigr]", says: "The slope of the call's payoff times the slope of the last price." },
    { name: "Delta, with weights", tex: "\\mathbb E\\Bigl[X\\,\\frac{Z}{S\\sigma\\sqrt T}\\Bigr]", says: "For a payoff X of the last price that does not contain S itself and grows no faster than a power. It may jump. The weight is the slope of the log density in S." },
    { name: "Gamma, one weight and one slope", tex: "\\mathbb E\\Bigl[e^{-rT}\\,\\mathbf 1\\{S_T > K\\}\\,\\frac{K\\,Z}{S^2\\sigma\\sqrt T}\\Bigr]", says: "First the weight, then the slope along the path. For the call." },
  ],
};
