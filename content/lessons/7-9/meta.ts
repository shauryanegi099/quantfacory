import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "bets-copy-a-series", title: "A promise about a series, kept with bets on single games", line: "You owe 100 or are owed 100 when the series ends. Bets on single games get you there after every possible course." },
    { slug: "payoffs-climb-the-line", title: "Every payoff climbs onto the line", line: "Four hundred paths, one trading rule. During the year each dot finds the place where the rule has earned what the contract pays." },
    { slug: "one-asset-is-not-enough", title: "What one asset cannot copy", line: "A second source of chance leaves a cloud that no trading closes. Jumps leave parallel lines." },
  ],
  terms: [
    { id: "martingale-representation", term: "Martingale representation", meaning: "If all information comes from the path of a Brownian motion, every payoff with a finite variance is its average plus an Itô integral against that path." },
    { id: "unhedgeable-risk", term: "Unhedgeable risk", meaning: "The part of a payoff that no strategy in the traded assets can copy, because it comes from chance that does not show in their prices." },
  ],
  formulas: [
    { name: "Martingale representation", tex: "X = \\mathbb E[X] + \\int_0^T H_t\\,dB_t", says: "For X with a finite variance, decided by the path of B up to T. There is one such H with a finite average of the integral of H squared." },
    { name: "The holding, if the best guess is a smooth function", tex: "\\mathbb E[X \\mid \\mathcal F_t] = V(B_t, t) \\ \\Rightarrow\\ H_t = V_x(B_t, t)", says: "From Itô's lemma. V_x is the slope of V in its first argument." },
    { name: "From the holding to shares", tex: "\\varphi_t = \\frac{H_t}{\\sigma\\,\\tilde S_t}", says: "Number of shares that copy a claim under Q, in a market with one share, constant volatility σ and discounted price S-tilde." },
    { name: "What a second noise leaves", tex: "\\frac{\\text{spread left}}{\\text{spread}} = \\sqrt{1 - \\rho^2}", says: "For every payoff decided by a Brownian motion that has the constant correlation ρ with the traded one, after the best trading without pause." },
  ],
};
