import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "snail-race", title: "The fastest snail", line: "A hundred equal snails race for a hundred hours. The winner climbs 351 cm, and then 100 like everybody else." },
    { slug: "under-water", title: "Below the high", line: "A good strategy spends nine days out of ten below its own best day. That is not a sign that it is broken." },
    { slug: "picked-then-lived", title: "Picked, then lived", line: "Many tries, one winner, and what is left of its result in the next four years." },
  ],
  terms: [
    { id: "drawdown", term: "Drawdown", meaning: "How far the value is below its highest point so far, usually in percent of that highest point. The largest one of a record is the maximum drawdown." },
    { id: "running-high", term: "High so far", meaning: "The largest value reached up to now, also called the running maximum or the high-water mark." },
    { id: "number-of-trials", term: "Number of trials", meaning: "How many versions were tried before this one was shown, counting those that were dropped." },
    { id: "expected-best", term: "Expected best", meaning: "What the best of several useless strategies shows on average, by luck alone." },
    { id: "deflated-sharpe-ratio", term: "Deflated Sharpe ratio", meaning: "A probability and not a ratio: how surely a Sharpe ratio lies above the expected best of that many useless tries. It uses the length, skewness and kurtosis of the record, and the number and spread of the tries." },
  ],
  formulas: [
    { name: "Error of a Sharpe ratio", tex: "\\operatorname{SE}(\\hat S) \\approx \\frac{1}{\\sqrt Y}\\sqrt{1 - \\gamma\\,s + \\frac{\\kappa-1}{4}\\,s^2}", says: "Y years, s the ratio of one period, γ the skewness and κ the kurtosis of the returns. For independent, equally distributed returns with a finite fourth moment, and a long record." },
    { name: "Error for normal returns", tex: "\\operatorname{SE}(\\hat S) \\approx \\sqrt{\\frac{1}{Y}\\Bigl(1 + \\frac{S^2}{2q}\\Bigr)}", says: "With q periods in a year. For daily data the second term hardly matters." },
    { name: "Distance below the high", tex: "\\mathbb P(D > d) = e^{-2Sd/\\sigma}", says: "In the long run, for a log value that is a Brownian motion with drift, yearly ratio S > 0 and volatility σ." },
    { name: "Best of N useless strategies", tex: "\\mathbb E[\\text{best}] = \\frac{e_N}{\\sqrt Y} \\le \\sqrt{\\frac{2\\ln N}{Y}}", says: "e_N is the expected largest of N standard normal numbers: 1.54 for 10, 2.51 for 100, 3.24 for 1,000 independent ones. The upper limit holds for linked ones too." },
    { name: "What is left of a winner", tex: "\\mathbb E[S \\mid \\hat S] = \\frac{\\tau^2}{\\tau^2 + e^2}\\;\\hat S", says: "For true ratios that are normal with mean 0 and spread τ, and an independent error with spread e." },
  ],
};
