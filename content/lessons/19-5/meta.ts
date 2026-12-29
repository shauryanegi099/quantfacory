import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "same-moves-other-gap", title: "Same moves, other gap", line: "Two pairs with the same correlation of 0.9. One gap stays within two percent, the other wanders off." },
    { slug: "wait-for-the-band", title: "Wait for the band", line: "A far band earns more per trade and less per year. The best one depends on the cost, not on the speed." },
    { slug: "when-the-rope-breaks", title: "When the rope breaks", line: "A gap loses its pull and nobody notices. The average stays near zero, and a long tail of losses grows." },
  ],
  terms: [
    { id: "pairs-trading", term: "Pairs trading", meaning: "Buying the cheap one and selling the dear one of two related shares when their gap is wide, and closing both when it is back at its level." },
    { id: "statistical-arbitrage", term: "Statistical arbitrage", meaning: "Trading many small, hedged bets on prices coming back to each other. Each bet can lose. The hope lies in their number." },
    { id: "formation-period", term: "Formation period", meaning: "The stretch of past days on which slope, level and width of a gap are fitted. The trading days come after it." },
  ],
  formulas: [
    { name: "Drift apart without a pull", tex: "\\sigma\\sqrt{2(1-\\rho)\\,n}", says: "Spread of the gap after n independent days, for two shares with daily spread σ and correlation ρ of their moves." },
    { name: "Gap in spreads", tex: "z_t = \\frac{Y_t - \\beta X_t - m}{d}", says: "Slope β, level m and width d come from days before the trade." },
    { name: "Length of a cycle", tex: "C(a) = \\frac1\\kappa\\sqrt{\\frac{\\pi}{2}}\\int_0^a e^{x^2/2}\\,dx", says: "Average time from the level out to a band of a spreads on either side and back, for an Ornstein-Uhlenbeck gap with speed κ that is watched all the time." },
    { name: "Best entry band", tex: "\\int_0^a e^{x^2/2}\\,dx = (a-c)\\,e^{a^2/2}", says: "Maximises the gain per day for a round trip cost of c spreads. The speed of the gap is not in it." },
  ],
};
