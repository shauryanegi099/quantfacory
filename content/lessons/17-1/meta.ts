import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "mugs-in-the-kitchen", title: "A hundred mugs in the office kitchen", line: "A tenth of what is left goes missing each month. What is left after a year depends only on the area under the hazard rate." },
    { slug: "first-deadly-shock", title: "The first deadly shock", line: "Shocks hit every firm at the same rate. The first deadly one ends it, and a survival curve appears." },
    { slug: "spread-and-losses", title: "What the spread brings and what defaults cost", line: "Thirty years with a thousand bonds: a steady income, small losses in most years, and a few very bad ones." },
  ],
  terms: [
    { id: "default", term: "Default", meaning: "The failure of a borrower to pay what was agreed, when it was agreed." },
    { id: "hazard-rate", term: "Hazard rate", meaning: "The chance per year of failing in the next instant, among those that have not failed yet. Also called default intensity." },
    { id: "survival-curve", term: "Survival curve", meaning: "For each date, the probability that a borrower has not defaulted by then. It is e to the minus area under the hazard rate." },
    { id: "recovery-rate", term: "Recovery rate", meaning: "The share of a claim that the lender still gets after a default." },
    { id: "loss-given-default", term: "Loss given default", meaning: "The share of a claim that is lost after a default: 1 minus the recovery rate." },
    { id: "credit-spread", term: "Credit spread", meaning: "The extra yield of a bond over a bond of the same length that is sure to be paid." },
    { id: "default-probability-in-prices", term: "Default probability in prices", meaning: "The probability of default under Q that makes a price come out right. It contains a payment for bearing the risk and is not a forecast." },
    { id: "firm-year", term: "Firm-year", meaning: "One firm watched for one year. Failures divided by firm-years estimate a hazard rate, also when some firms join late or leave early." },
  ],
  formulas: [
    { name: "Hazard rate", tex: "\\lambda(t) = \\lim_{h \\to 0}\\frac{\\mathbb P(\\tau \\le t + h \\mid \\tau > t)}{h}", says: "τ is the time of default. The chance per year of failing now, given survival until now." },
    { name: "Survival from the hazard rate", tex: "\\mathbb P(\\tau > t) = e^{-\\int_0^t \\lambda(u)\\,du}", says: "Only the area under the hazard rate counts." },
    { name: "Hazard rate and yearly probability", tex: "p = 1 - e^{-\\lambda}, \\qquad \\lambda = -\\log(1-p)", says: "For a hazard rate that is constant during the year. Nearly equal when both are small." },
    { name: "Bond that can default", tex: "V = D(T)\\,\\bigl[\\,G_Q(T) + R\\,(1 - G_Q(T))\\,\\bigr]", says: "One payment of 1 at T, or the share R of it at T after a default. G is the survival curve under Q, and default is independent of interest rates." },
    { name: "Spread, roughly", tex: "s \\approx \\lambda_Q\\,(1 - R)", says: "For a constant hazard rate under Q and a small product of hazard rate and years." },
  ],
};
