import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The hazard rate of a firm is a constant 30% a year. What is the chance that it fails within the next year?",
      options: [
        { text: "30%", why: "The rate is a chance per year for the next instant. Over a whole year the firm may be gone before the year is over, and it cannot fail twice." },
        { text: "About 26%", correct: true, why: "$1 - e^{-0.3} = 0.259$. For small rates the two numbers nearly agree. At 30% they are four points apart." },
        { text: "About 35%", why: "$e^{0.3} - 1 = 0.35$ is what interest at 30% would do. Survival shrinks, so the exponent is negative." },
      ],
    },
    {
      question: "Two hazard rates have different shapes, but the area under each from 0 to 5 years is 0.1. What do you know?",
      options: [
        { text: "Both firms have the same chance to fail in the first year", why: "The first year depends on the area under the first year only, and the shapes differ." },
        { text: "Both firms fail at the same time on average", why: "The averages depend on the whole curve, also after year five." },
        { text: "Both firms have the same chance to be alive after five years", correct: true, why: "Survival to a date is $e^{-\\text{area}}$ up to that date. Here it is $e^{-0.1} = 90.5\\%$ for both." },
      ],
    },
    {
      question: "A five-year bond has a spread of 1.2% and a recovery rate of 40%. Which statement follows?",
      options: [
        { text: "Prices contain a hazard rate of about 2% a year", correct: true, why: "$1.2\\%/(1 - 0.4) = 2\\%$. This is a number under $Q$. It says what the risk costs and not how often such firms fail." },
        { text: "About 1.2% of such firms fail in a year", why: "Two things are missing: the 40% that comes back, and the payment for bearing the risk." },
        { text: "About 2% of such firms will fail in a year", why: "The division is right, but the result belongs to $Q$. The rate at which firms really fail has to come from records." },
      ],
    },
    {
      question: "You watched 200 firms. Some joined late, some left early. In all you have 800 firm-years and 8 failures. What is the best estimate of a constant hazard rate?",
      options: [
        { text: "4% a year, 8 out of 200", why: "That is failures per firm. It counts a firm that was watched for a month as much as one watched for ten years." },
        { text: "1% a year, 8 out of 800", correct: true, why: "Failures divided by the time spent at risk. The years of the survivors count as well, because each was a chance to fail." },
        { text: "It cannot be estimated, because we do not know when the others will fail", why: "We do not need to know it. A firm that was alive for three years tells us that it did not fail in three years." },
      ],
    },
    {
      question: "Why is the default probability in prices usually higher than the one in records?",
      options: [
        { text: "Traders make mistakes about how often firms fail", why: "The gap is there even if everybody knows the true rate. A price is not a forecast." },
        { text: "The records leave out the firms that failed", why: "That would be a fault in the records. It is not needed to explain the gap." },
        { text: "Defaults cluster in bad years, when money is worth more, and investors want to be paid for that", correct: true, why: "$Q$ gives more weight to the futures in which money is scarce. More failures happen there, so the average under $Q$ is higher. Other costs, such as bonds that are hard to sell, can be in the spread too." },
      ],
    },
  ],
  cards: [
    { id: "17.1/hazard", front: "What does a hazard rate of 2% a year mean?", back: "Among the firms that are still alive, the chance to fail in a short time $h$ (in years) is about $0.02\\,h$." },
    { id: "17.1/area", front: "How do you get the survival probability from a hazard rate that changes with time?", back: "$\\mathbb P(\\tau > t) = e^{-\\int_0^t\\lambda(u)\\,du}$. Only the **area** under the hazard rate counts." },
    { id: "17.1/recipes", front: "Name two ways to simulate a default time with hazard rate $\\lambda(t)$.", back: "**Area:** draw $E$ exponential with mean 1, and default when the area reaches $E$. **Thinning:** shocks at a rate $\\bar\\lambda \\ge \\lambda(t)$, each deadly with chance $\\lambda(t)/\\bar\\lambda$. The first deadly one counts." },
    { id: "17.1/spread", front: "Rule of thumb for the credit spread, and when is it good?", back: "$s \\approx \\lambda_Q(1-R)$. It is good for a constant hazard rate and a small $\\lambda_Q T$. At 2% and five years it says 1.20% where 1.18% is right. At 30% it says 18% where 12.6% is right." },
    { id: "17.1/two", front: "Which default probability do you use for a reserve, and which one for a price?", back: "Reserve and planning: the one from records, under $\\mathbb P$. Price and hedge: the one in prices, under $\\mathbb Q$. They answer different questions, and the second is usually larger." },
    { id: "17.1/estimate", front: "How do you estimate a constant hazard rate from records in which firms join late and leave early?", back: "Failures divided by firm-years: $\\hat\\lambda = d/\\sum_i t_i$. The standard error is about $\\hat\\lambda/\\sqrt d$ if the failures are independent. Bad years make the true error larger." },
  ],
  model: {
    title: "Default as the first jump, with a hazard rate",
    decision: "What spread to ask for a loan, and how large a reserve to hold for it.",
    equation: "\\mathbb P(\\tau > t) = e^{-\\int_0^t\\lambda(u)\\,du}, \\qquad V = D(T)\\bigl[G_Q(T) + R\\,(1 - G_Q(T))\\bigr]",
    assumptions: "Default comes as a surprise, at a rate that is known in advance (doubtful). It is independent of interest rates (doubtful). The recovery rate is known (false). Firms fail independently of each other (false).",
    check: "200,000 default times from two different recipes agree with the survival curve within the simulation error.",
    matters: "The hazard rate and the recovery rate, about equally. The length of the loan hardly matters for the spread while the hazard rate is small.",
    trust: "It as a dictionary between spreads, hazard rates and survival probabilities.",
    doubt: "A hazard rate read from prices as a forecast, and an error bar on a historical rate that assumes independent failures.",
  },
};
