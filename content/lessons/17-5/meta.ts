import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "running-tab", title: "Two friends and a running tab", line: "A tab that is zero on average, and what is lost if one of the two disappears." },
    { slug: "exposure-profile", title: "From exposure to CVA", line: "The value of a swap in many futures, the average amount owed to you, and the price of the danger that it is not paid." },
    { slug: "wrong-way-risk", title: "When trouble comes at the worst time", line: "The same number of failures costs more when they come while much is owed to you. With the link of this example, more than twice as much." },
  ],
  terms: [
    { id: "counterparty-risk", term: "Counterparty risk", meaning: "The danger that the other side of a contract fails before it has paid what it owes you." },
    { id: "credit-exposure", term: "Credit exposure", meaning: "What the other side would owe you if it failed now: the value of the contract to you, or zero if the value is negative." },
    { id: "expected-exposure", term: "Expected exposure", meaning: "The average of the credit exposure on one future date. Its average over all dates is called expected positive exposure." },
    { id: "cva", term: "Credit valuation adjustment", meaning: "The value today of what you may lose because the other side fails, called CVA. The contract is worth its usual value minus the CVA." },
    { id: "margin-period-of-risk", term: "Margin period of risk", meaning: "The time between the last collateral that was paid and the day on which a failed partner's trades are closed." },
    { id: "wrong-way-risk", term: "Wrong-way risk", meaning: "A link that makes the other side fail more often when it owes you much. The opposite is right-way risk." },
  ],
  formulas: [
    { name: "Exposure", tex: "E(t) = \\max(V(t),\\,0)", says: "V is the value of all netted trades to you." },
    { name: "CVA", tex: "\\mathrm{CVA} = (1-R)\\sum_i \\mathbb E^{\\mathbb Q}\\bigl[D(t_i)\\,E(t_i)\\bigr]\\,\\bigl(G(t_{i-1}) - G(t_i)\\bigr)", says: "Loss share, times average exposure in today's money, times the chance of a failure in each period. Needs independence of default and exposure, and a known R." },
    { name: "Quick estimate", tex: "\\mathrm{CVA} \\approx \\text{spread} \\times \\text{risky annuity} \\times \\text{average exposure}", says: "For a constant hazard rate, independent of the exposure." },
    { name: "Exposure with late collateral", tex: "\\mathbb E[E] \\approx \\sigma_V\\sqrt{\\frac{\\delta}{2\\pi}}", says: "Both sides deposit in full, the last deposit covers the value of δ years ago, and the value moves like a normal number without drift." },
  ],
};
