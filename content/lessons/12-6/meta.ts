import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "sun-and-shade", title: "The same sun, two results", line: "Two solar panels, one sky, and exactly as much sun as the forecast said. What is left for the two owners?" },
    { slug: "same-volatility-other-result", title: "Sixty years with the same volatility", line: "Every share moves with exactly 25%, and every option was paid for at 20%. Do all buyers earn the same?" },
    { slug: "which-volatility-to-hedge-with", title: "Which volatility goes into the delta?", line: "The volatility you paid, the one that comes, or your own forecast: watch what each does to forty buyers." },
  ],
  terms: [
    { id: "realised-against-implied", term: "Realised against implied", meaning: "The two sides of a hedged option: the squared moves that the share makes, against the squared moves that were paid for in the option's price." },
    { id: "gamma-weighting", term: "Gamma weighting", meaning: "The rule by which a hedged option counts the squared moves of the share: each day with the weight S² times gamma of that day." },
    { id: "mark-to-model", term: "Marking an option", meaning: "Writing down the value of an option today at a stated volatility, before it has been sold or has expired." },
  ],
  formulas: [
    { name: "Hedged at the implied volatility", tex: "\\Pi_T = \\int_0^T e^{r(T-t)}\\,\\tfrac12 S_t^2\\,\\Gamma_i(S_t,t)\\,\\bigl(\\sigma_t^2 - \\sigma_i^2\\bigr)\\,dt", says: "Result at expiry of an owner who paid the price at σᵢ and hedges with it at every moment. No jumps, no fees, no dividends, constant rate." },
    { name: "Hedged at another volatility", tex: "\\begin{aligned} e^{-rT}\\,\\Pi_T &= V_h - V_i \\\\ &+ \\int_0^T e^{-rt}\\,\\tfrac12 S_t^2\\,\\Gamma_h\\,\\bigl(\\sigma_t^2 - \\sigma_h^2\\bigr)\\,dt \\end{aligned}", says: "Paid at σᵢ, hedged with σₕ. If σₕ is the constant volatility that the share really has, the integral is 0." },
    { name: "A jump, for the hedged owner", tex: "V(S+J) - V(S) - \\Delta\\,J", says: "Never negative for a call or a put. Use it in place of the half square." },
    { name: "Rule of thumb", tex: "e^{-rT}\\,\\Pi_T \\approx \\mathcal V\\,\\bigl(\\sigma_{\\text{real}} - \\sigma_i\\bigr)", says: "Only an average, for a small gap, a constant real volatility and a share that grows with the rate r. A single path can be far away." },
  ],
};
