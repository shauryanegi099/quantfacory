import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "rain-cancels", title: "Buy gas plants until the rain does not matter", line: "A hydro plant likes rain and a gas plant does not. At the right ratio the income is certain, and the price follows." },
    { slug: "swap-adds-nothing", title: "A swap adds nothing", line: "Shares and loan grow and shrink together. What is left moves only when the price does." },
    { slug: "bend-against-clock", title: "The bend against the clock", line: "Each day a dot lands on a cup that sinks. Over many days, what the bend earns and what the clock takes come out even." },
  ],
  terms: [
    { id: "black-scholes-equation", term: "Black-Scholes equation", meaning: "What the clock takes from an option, plus what its bend earns, equals the interest on the money tied up in the hedged position." },
  ],
  formulas: [
    { name: "Self-financing", tex: "d\\Pi_t = \\varphi_t\\,dS_t + \\psi_t\\,dM_t, \\qquad \\Pi_t = \\varphi_tS_t + \\psi_tM_t", says: "φ shares and ψ units of the bank account. The value changes only through prices, not through swaps." },
    { name: "The Black-Scholes equation", tex: "\\frac{\\partial V}{\\partial t} + \\tfrac12\\sigma^2S^2\\frac{\\partial^2V}{\\partial S^2} + rS\\frac{\\partial V}{\\partial S} - rV = 0", says: "For S > 0 and before expiry T, in the model of lesson 11.1. The payoff sets the values at T." },
    { name: "A hedged buyer's day", tex: "\\tfrac12\\,\\Gamma S^2\\Bigl[\\Bigl(\\frac{\\Delta S}{S}\\Bigr)^2 - \\sigma^2\\,\\Delta t\\Bigr]", says: "To second order. Zero when the share moves by one standard deviation, σ√Δt." },
  ],
};
