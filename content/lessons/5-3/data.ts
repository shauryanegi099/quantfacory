import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Your information consists of two closing prices, of Monday and Tuesday. Which quantity does it settle?",
      options: [
        { text: "The highest price during Tuesday", why: "Two histories with the same closes can have different highs. So the value is not settled." },
        { text: "The larger of the two closing prices", correct: true, why: "It is a function of the two closes. A quantity is settled by a piece of information exactly when it can be written as a function of it." },
        { text: "Wednesday's closing price", why: "Histories that agree up to Tuesday still differ on Wednesday." },
      ],
    },
    {
      question: "In what way does the Lebesgue integral count a heap of coins?",
      options: [
        { text: "It asks how many coins there are of each value, or above each value", correct: true, why: "It cuts the axis of the values. For each value it needs only the size of a set." },
        { text: "It adds the coins from left to right in thin strips", why: "That is the way of the Riemann integral, which cuts the axis on which the coins lie." },
        { text: "It takes a random sample of the coins", why: "That is simulation. It comes close to the integral but does not define it." },
      ],
    },
    {
      question: "A payoff is 0 with chance 70%, 10 with chance 20% and 30 with chance 10%. What are its layers?",
      options: [
        { text: "$10 \\cdot 0.2 + 30 \\cdot 0.1 = 5$", why: "The result is right, but this sorts by value. Layers use the chance to be above a level." },
        { text: "$10 \\cdot 0.3 + 30 \\cdot 0.1 = 6$", why: "The second layer runs from 10 to 30, so it is only 20 thick. The first 10 are already counted." },
        { text: "$10 \\cdot 0.3 + 20 \\cdot 0.1 = 5$", correct: true, why: "The first layer runs from 0 to 10 and is reached with chance 30%. The second runs from 10 to 30 and is reached with chance 10%." },
      ],
    },
    {
      question: "Why does the area under strips fail for the function that is 1 on fractions and 0 elsewhere?",
      options: [
        { text: "Because the function takes too many values", why: "It takes only two values, 0 and 1. That is why it is easy for layers." },
        { text: "Because every strip holds points of both kinds, so its lowest and highest values stay 0 and 1", correct: true, why: "Thinner strips do not help. The function jumps at every single point." },
        { text: "Because the set of fractions has no length", why: "It has a length, namely 0. This is what makes the layers work." },
      ],
    },
    {
      question: "A call with strike 100 costs 10.45 and one with strike 120 costs 3.25. What do the layers from 100 to 120 cost?",
      options: [
        { text: "7.20", correct: true, why: "All layers above 100, without those above 120. No model is needed for this, only the two prices." },
        { text: "13.70", why: "Adding the two counts the layers above 120 twice." },
        { text: "It depends on the volatility", why: "The volatility is behind both prices. Once the prices are known, their difference is known." },
      ],
    },
    {
      question: "A model quantity $X$ has $\\mathbb E[X^+] = \\infty$ and $\\mathbb E[X^-] = \\infty$. What is its average?",
      options: [
        { text: "0, because the two sides cancel", why: "Infinity minus infinity has no value. By adding in another order you could get any number." },
        { text: "Infinite", why: "That would be right if only the positive part were infinite." },
        { text: "It has none", correct: true, why: "The integral is not defined. A computer still prints an average of the draws, and that number never settles." },
      ],
    },
  ],
  cards: [
    { id: "5.3/measurable", front: "When is $X$ measurable with respect to a set of information $\\mathcal G$?", back: "When every question \"is $X \\le x$?\" is an event of $\\mathcal G$. In words: the information **settles** the value of $X$." },
    { id: "5.3/atoms", front: "The information consists of finitely many messages. Which quantities does it settle?", back: "Those that are **constant** on each group of outcomes with the same message, which means functions of the message." },
    { id: "5.3/integral", front: "How is $\\mathbb E[X]$ defined for $X \\ge 0$?", back: "Approach $X$ from below by staircases with finitely many values. For each, add up **value times probability**, then take the limit." },
    { id: "5.3/layers", front: "Write $\\mathbb E[X]$ in layers. What is the condition?", back: "$\\mathbb E[X] = \\int_0^\\infty \\mathbb P(X > x)\\,dx$, for $X \\ge 0$." },
    { id: "5.3/integrable", front: "When does $X$ have a finite average?", back: "Exactly when $\\mathbb E|X| < \\infty$. If both $X^+$ and $X^-$ have infinite averages, there is **no** average at all." },
    { id: "5.3/riemann", front: "On which bounded functions do strips (Riemann) work?", back: "On those whose points of discontinuity form a set of **length 0**. There, strips and layers give the same area." },
    { id: "5.3/call", front: "Write the price of a call as a stack of layers.", back: "$C = e^{-rT}\\int_K^\\infty \\mathbb Q(S_T > s)\\,ds$. The layers between two strikes cost the difference of the two calls." },
  ],
  model: {
    title: "A call, layer by layer",
    decision: "What to charge a client who wants only the rise of a price from 110 to 130.",
    equation: "C = e^{-rT}\\int_K^\\infty \\mathbb Q(S_T > s)\\,ds",
    assumptions: "The option pays only at the end (reasonable). No loss from a failing partner (doubtful). One volatility for all levels (false).",
    check: "Thinner layers squeeze the average of the payoffs from both sides. The exact price is 10.4506.",
    matters: "The volatility, and for a high volatility the far layers. Below 150 lie 97% of the value at 20%.",
    trust: "The cutting itself. It is an identity and holds for every model and every set of prices.",
    doubt: "The chances from one bell curve. The quotes gave 4.12 for the layers from 110 to 130, and the model 4.34.",
  },
};
