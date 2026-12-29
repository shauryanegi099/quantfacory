import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "In Merton's model with power utility, an investor has ten years left. How should the share in the fund change over these years?",
      options: [
        { text: "It should fall, because there is less and less time to recover", why: "Returns are independent, so time does not help to recover. The time left has dropped out of the formula." },
        { text: "It should rise, to use the last chances", why: "The value function has the same shape in wealth at every moment. The last year is no different." },
        { text: "It should stay the same", correct: true, why: "The future only multiplies the utility by a factor. The best share is $\\mu/(\\gamma\\sigma^2)$ at every moment." },
      ],
    },
    {
      question: "You hold 50% in the fund, and that is your best share. The fund falls by 10% and nothing else has changed. What do you do?",
      options: [
        { text: "Buy for 2.5% of the old wealth", correct: true, why: "$-x(1-x)R = 0.25 \\times 10\\%$. The fund is now less than half of the wealth." },
        { text: "Nothing, a constant share means no trades", why: "The share has moved by itself, from 50% to 47.4%. To keep it constant you must trade." },
        { text: "Sell, because the fund has become risky", why: "The question says that nothing else has changed. A past fall is not in the formula." },
        { text: "Buy for 5%, to replace the loss", why: "Your wealth has fallen too, so half of it is now less than before." },
      ],
    },
    {
      question: "Why do we need the verification step after solving the HJB equation?",
      options: [
        { text: "To find the constant in the solution", why: "The condition on the last day already gives the constant." },
        { text: "Because the equation was derived for a guess, and we must show that no allowed rule does better", correct: true, why: "The proof follows $v(t, W_t)$ along any rule. Its average cannot rise, and for the best rule it stays level." },
        { text: "Because the equation has no solution for a risk aversion above 1", why: "It has the same solution for every $\\gamma > 0$. Only the logarithm needs its own formula." },
      ],
    },
    {
      question: "The volatility of the fund doubles and everything else stays. What happens to the best share?",
      options: [
        { text: "It falls to a quarter", correct: true, why: "$\\sigma^2$ stands in the denominator, and it is four times as large." },
        { text: "It halves", why: "That would be the answer if the volatility and not the variance stood in the formula." },
        { text: "It stays, because the average has not changed", why: "The reward is the same, but it now comes with four times the variance." },
      ],
    },
    {
      question: "A fund has $S = \\mu/\\sigma = 0.25$. You compute the best share from 16 years of its returns. What is the fund worth to you on average, compared with cash?",
      options: [
        { text: "Almost the full gain, because 16 years are a long time", why: "With a ratio of 0.25 the standard error of the average is as large as the average itself after 16 years." },
        { text: "About half of the full gain", why: "Half would need $1/T = S^2/2$, so 32 years." },
        { text: "Nothing: it is as good as cash", correct: true, why: "$S^2 - 1/T = 0.0625 - 0.0625 = 0$. The errors eat all of the gain." },
      ],
    },
    {
      question: "When is \"average minus half the variance times $\\gamma$\" exact for power utility?",
      options: [
        { text: "Always, by the definition of $\\gamma$", why: "For one period and general outcomes it is an approximation for small risks, as in lesson 18.1." },
        { text: "When the share is kept constant at every moment and the parameters are constant", correct: true, why: "Then final wealth is lognormal, and the rule holds for its yearly growth." },
        { text: "Only for the best share", why: "It holds for every constant share. That is why we can say what a wrong share costs." },
      ],
    },
  ],
  cards: [
    { id: "18.8/share", front: "What is the Merton share, and what is not in it?", back: "$x^* = \\mu/(\\gamma\\sigma^2)$, with $\\mu$ above cash. Wealth, the time left and past gains or losses are not in it." },
    { id: "18.8/conditions", front: "Under which conditions is the Merton share the best rule?", back: "Constant and known $r$, $\\mu$, $\\sigma$, no jumps, power (or log) utility, free trading at every moment, no other income or needs." },
    { id: "18.8/why", front: "Why does the time left not matter for power utility?", back: "$u(\\lambda w) = \\lambda^{1-\\gamma}u(w)$, so $v(t,w) = h(t)\\,u(w)$. The future is a factor, and a factor moves no maximum." },
    { id: "18.8/rate", front: "What is the sure rate of a constant share $x$?", back: "$r + x\\mu - \\frac12\\gamma x^2\\sigma^2$, exact for power utility. It is $\\frac12\\gamma\\sigma^2(x - x^*)^2$ below the best one." },
    { id: "18.8/trade", front: "Which trade brings the share back to $x$ after a return $R$ above cash?", back: "$-x(1-x)R$ of the wealth. Below 100% it buys after falls. Above 100% it sells after falls." },
    { id: "18.8/verify", front: "How does the verification step work?", back: "Itô's lemma for $v(t,W_t)$: the drift is never positive and is zero for $x^*$. So $\\mathbb E[u(W_T)] \\le v(0,w)$, with equality for $x^*$." },
    { id: "18.8/error", front: "What is a Merton share from $T$ years of data worth on average, above cash?", back: "$\\frac{1}{2\\gamma}(S^2 - 1/T)$ if the volatility is known. With $S = 0.25$ and 25 years, 0.45% of a possible 1.25% a year." },
  ],
  model: {
    title: "Merton's portfolio problem",
    decision: "Which share of a fortune to hold in a risky fund at every moment.",
    equation: "x^* = \\frac{\\mu}{\\gamma\\sigma^2}",
    assumptions: "The parameters are constant and known (false). Relative risk aversion is constant (doubtful). Trading is free and there is no other income (doubtful). No jumps (reasonable for shares far below 100%).",
    check: "A search backwards from the last day finds 50% for every wealth and time. Five rules on 40,000 histories: none beats one half.",
    matters: "The average return. With 25 years of data the computed share lies between −28% and 128% in 95% of the cases.",
    trust: "For the structure: what belongs in the decision, and that past losses do not.",
    doubt: "For the size of the share, and whenever costs, wages, needs or changing chances matter.",
  },
};
