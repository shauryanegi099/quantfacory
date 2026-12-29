import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "shift-the-weights", title: "Shift the weights until nothing is better than the bank", line: "Share, call, put and bank earn very different averages, until one set of weights makes them all equal." },
    { slug: "two-jobs", title: "Two jobs, two numbers", line: "Forecast with the pricing weight and you are wrong. Price with the real chance and you are robbed." },
    { slug: "reweigh-real-years", title: "Real years, corrected weights", line: "The same draws from the real world give an average payoff or a price, depending on what each one counts." },
  ],
  terms: [
    { id: "real-world-probability", term: "Real-world probability", meaning: "How often something really happens, written P. You estimate it from data, and it is what a forecast needs." },
    { id: "risk-premium", term: "Risk premium", meaning: "What an investment earns on average, under P, beyond the interest rate. It is the reward for carrying its risk." },
  ],
  formulas: [
    { name: "Risk-neutral weight of a rise", tex: "q = \\frac{S_0 e^{rT} - S_d}{S_u - S_d}", says: "One period, two outcomes, no dividends. It lies strictly between 0 and 1 exactly when there is no arbitrage." },
    { name: "Price as an average under Q", tex: "V_0 = e^{-rT}\\,\\mathbb E^{\\mathbb Q}[V_T]", says: "The same number as the cost of the copy." },
    { name: "Price as an average under P", tex: "V_0 = e^{-rT}\\,\\mathbb E^{\\mathbb P}[L\\,V_T], \\qquad L = \\frac{q}{p} \\text{ or } \\frac{1-q}{1-p}", says: "Real chances, corrected by a weight for each outcome. The weights average to 1 under P." },
  ],
};
