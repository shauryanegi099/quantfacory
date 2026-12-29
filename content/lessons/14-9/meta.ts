import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "thrown-ones-stay", title: "The cloud shrinks, the thrown ones stay", line: "The last weeks of an option, with two thousand futures. The bell closes, and the shares that jumped stay out." },
    { slug: "sheet-curls-up", title: "A sheet that curls up at the front", line: "Implied volatilities over strikes and expiries. Jumps lift the edge of the last weeks, and you can see which way they go." },
    { slug: "two-ways-to-fade", title: "Two ways to fade", line: "Price divided by time, on logarithmic axes. One line runs level into expiry, the other falls off the chart." },
  ],
  terms: [
    { id: "pricing-jump-rate", term: "Jump rate in prices", meaning: "The number of jumps a year under the pricing measure Q. It may differ from the number that really happens, because buyers of protection pay for more than the average loss." },
    { id: "incomplete-market", term: "Incomplete market", meaning: "A market in which some payoffs cannot be copied by trading. Then more than one pricing measure fits the prices that are quoted, and more than one price is free of arbitrage." },
    { id: "jump-premium", term: "Jump premium", meaning: "The part of the reward of a share, or of the price of an option, that is paid for carrying the risk of jumps." },
    { id: "term-decay-plot", term: "Term decay plot", meaning: "The logarithm of an option price divided by the time to expiry, drawn against the logarithm of that time, for a strike at a fixed distance. Level near expiry points to jumps." },
  ],
  formulas: [
    { name: "The share under Q", tex: "\\begin{aligned}\\frac{dS_t}{S_{t-}} &= (r - \\lambda k)\\,dt + \\sigma\\,dB_t + (e^{J}-1)\\,dN_t \\\\ k &= \\mathbb E^{\\mathbb Q}[e^{J}] - 1\\end{aligned}", says: "The rate λ and the sizes J are those of the pricing measure. The drift gives back what the jumps take on average." },
    { name: "What the reward pays for", tex: "\\mu - r = \\sigma\\theta + \\bigl(\\lambda k - \\lambda^{\\mathbb Q}k^{\\mathbb Q}\\bigr)", says: "Total growth μ in the real world. One equation for θ, the rate and the sizes under Q, so arbitrage alone does not fix them." },
    { name: "Far options near expiry", tex: "\\frac{P(T)}{T} \\to \\lambda\\,\\mathbb E^{\\mathbb Q}\\bigl[\\max(K - S_0e^{J},\\,0)\\bigr], \\qquad T \\to 0", says: "For a put below today's price, if jumps can carry the price past the strike. The price is proportional to the time left." },
    { name: "Without jumps", tex: "\\frac{d\\log(P/T)}{d\\log T} \\approx \\frac12 + \\frac{d^2}{2}, \\qquad d = \\frac{\\log(K/F)}{\\sigma\\sqrt T}", says: "For a constant volatility and a strike several typical moves d away. The slope grows without limit as T goes to 0." },
    { name: "Slope of the smile at the forward", tex: "\\frac{\\partial\\sigma_{\\text{imp}}}{\\partial \\log K} \\to \\frac{\\lambda k}{\\sigma}, \\qquad T \\to 0", says: "Negative if the jumps go down on average. Only for jumps at a finite rate and σ > 0." },
  ],
};
