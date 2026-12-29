import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "per-day-or-per-skier", title: "Per day or per skier", line: "The average price on the board is 40, and the average skier pays 44. No price has been changed." },
    { slug: "ten-rates-one-at-home", title: "Ten rates, one of them at home", line: "Ten rates stand at 5%. Choose the bond in which you count, and see which one keeps its average." },
    { slug: "known-first-or-last-day", title: "Known on the first day, known on the last", line: "One rate is fixed when the year begins. The other goes on moving until the year is over, a little less every day." },
  ],
  terms: [
    { id: "forward-market-model", term: "Market model of forward rates", meaning: "A model of a row of simple forward rates, each lognormal in the unit of the bond that ends with it. Also called the LIBOR market model or BGM model." },
    { id: "terminal-measure", term: "Terminal measure", meaning: "The forward measure of the last date in a row. Under it only the last forward rate has no drift." },
    { id: "backward-looking-rate", term: "Backward-looking rate", meaning: "A rate for a period that is compounded from overnight rates and known on the last day of the period." },
    { id: "forward-looking-rate", term: "Forward-looking rate", meaning: "A rate for a period that is fixed on its first day." },
  ],
  formulas: [
    { name: "Simple forward rate", tex: "1 + \\tau_iF_i(t) = \\frac{P(t,T_{i-1})}{P(t,T_i)}", says: "Period i runs from T(i−1) to T(i) and is τ(i) years long. Two bonds decide about the rate." },
    { name: "A rate at home", tex: "dF_i = \\sigma_i(t)\\,F_i\\,dW_i \\ \\text{ under } \\mathbb Q^{T_i}", says: "No drift, if you count in the bond that ends with the period." },
    { name: "Drift counted in a later bond T(k), i < k", tex: "\\frac{dF_i}{F_i} = -\\sum_{j=i+1}^{k}\\rho_{ij}\\,\\sigma_i\\sigma_j\\,\\frac{\\tau_jF_j}{1+\\tau_jF_j}\\,dt + \\sigma_i\\,dW_i", says: "Counted in an earlier bond (i > k) the sign is plus, and j runs from k + 1 to i." },
    { name: "Compounded rate", tex: "1 + \\tau_iR_i = \\frac{M_{T_i}}{M_{T_{i-1}}}", says: "What the bank account earns in the period. Before the period begins, its forward rate is F(i)." },
    { name: "Variance of the two kinds of rate", tex: "s^2\\,T_{i-1} \\ \\text{ fixed at the start}, \\qquad s^2\\bigl(T_{i-1} + \\tfrac13\\tau_i\\bigr) \\ \\text{ compounded}", says: "All rates move together by s a year, normal moves. Exact for continuously compounded rates." },
  ],
};
