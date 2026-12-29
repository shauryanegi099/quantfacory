import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "average-swings-less", title: "The average swings less than the price", line: "Twelve month-end prices, one average. It moves three fifths as far as the last price." },
    { slug: "months-that-count", title: "How many months count?", line: "The first move of the year is in every price of the average, the last one in only one." },
    { slug: "hedge-falls-asleep", title: "A hedge that falls asleep", line: "Near the end the ordinary call must be hedged harder and harder. The average call hardly at all." },
  ],
  terms: [
    { id: "path-dependent", term: "Path-dependent", meaning: "Said of a payoff that needs prices along the way, such as their average or their lowest value, and not only the last one." },
    { id: "asian-option", term: "Asian option", meaning: "An option on the average of prices on several fixed dates. The average moves less than the last price, so the option costs less." },
    { id: "averaging-window", term: "Averaging window", meaning: "The stretch of time in which the dates of an average lie. It may cover the whole life of a contract or only its last days." },
  ],
  formulas: [
    { name: "Spread of an average of logs", tex: "\\operatorname{Var}(\\log G) = \\frac{\\sigma^2}{n^2}\\sum_{i,j}\\min(t_i, t_j)", says: "G is the geometric average of the prices on n dates. For even dates up to T and many of them, this comes close to σ²T/3." },
    { name: "Two bounds", tex: "C_G \\;\\le\\; C_A \\;\\le\\; C_G + D\\bigl(\\mathbb E[A] - \\mathbb E[G]\\bigr)", says: "The call on the arithmetic average A lies just above the call on the geometric average G. True in every model, same dates and strike." },
    { name: "Price of the geometric call", tex: "C_G = D\\,\\bigl(\\bar F\\,N(d_+) - K\\,N(d_-)\\bigr), \\qquad d_\\pm = \\frac{\\log(\\bar F/K)}{\\sigma_G} \\pm \\frac{\\sigma_G}{2}", says: "With F̄ the average of G under Q and σ_G the spread of log G. For constant rate and volatility." },
    { name: "Average over the last stretch", tex: "\\text{time that counts} = T - \\tfrac23 w", says: "Averaging over every moment of the last stretch w leaves the variance of an option that lives T − 2w/3. Constant volatility, logs of prices." },
  ],
};
