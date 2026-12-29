import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A person replaces the utility $u$ by $5u + 100$. What changes?",
      options: [
        { text: "The person becomes five times as careful", why: "The bend in relation to the slope stays the same: the factor 5 cancels in $u''/u'$." },
        { text: "The certainty equivalents grow by 100", why: "They are amounts of money. The same shift appears on both sides of $u(C) = \\mathbb E[u(W)]$." },
        { text: "Nothing, all choices stay the same", correct: true, why: "Only comparisons of average utilities matter, and a positive factor and a shift keep all of them." },
      ],
    },
    {
      question: "You own 40,000 and a gamble that is as good for you as a sure 46,603. Its average is 60,000. Somebody offers 50,000. With this utility you should",
      options: [
        { text: "sell, since 50,000 is more than 46,603", correct: true, why: "The certainty equivalent is your lowest price. Everything above it makes you better off." },
        { text: "keep it, since 50,000 is less than 60,000", why: "The average is the right price only for somebody without risk aversion, or with very deep pockets." },
        { text: "ask for a forecast first", why: "That could help, but the question is what to do with these chances. The offer is already better than the gamble." },
      ],
    },
    {
      question: "When is \"average minus half the risk aversion times the variance\" exact?",
      options: [
        { text: "For every concave utility", why: "In general it is an approximation for small risks. The crash in the lesson shows how far off it can be." },
        { text: "For exponential utility and normal wealth", correct: true, why: "Then the average utility is that of a lognormal, and the exponent is exactly this expression." },
        { text: "For the logarithm and a fair coin", why: "There the truth is the root of a product. For 50,000 and 150,000 the rule gives 87,500 and not 86,603." },
      ],
    },
    {
      question: "Two bets have the same average and the same variance. One has a rare, large loss. For a person with power utility and $\\gamma = 3$ the certainty equivalent",
      options: [
        { text: "is the same for both", why: "Only the approximation with half the variance is the same. The true values are 91 and 65 in the lesson." },
        { text: "is higher for the bet with the rare loss, since it wins more often", why: "It wins more often, but the curve is very steep where the loss lands." },
        { text: "is lower for the bet with the rare loss", correct: true, why: "The variance forgets the side. The utility weighs a loss near zero wealth far more than an equal gain." },
      ],
    },
    {
      question: "The best share in a fund is $\\mu/(\\gamma\\sigma^2) = 89\\%$. Somebody holds 178%. Compared with cash this is",
      options: [
        { text: "exactly as good", correct: true, why: "Twice the share doubles the average and makes the variance four times as large. The two cancel." },
        { text: "twice as good as the best share", why: "Nothing is better than the best share. The average doubles, but the cost of risk grows by four." },
        { text: "worse than cash", why: "Beyond 178% it is. At exactly twice the best share it is equal." },
      ],
    },
    {
      question: "What can a utility function tell you?",
      options: [
        { text: "How likely a crash is", why: "The chances have to be known before. Utility only weighs the outcomes." },
        { text: "Which of two gambles fits a person whose curve is known", correct: true, why: "That is what it is made for: it turns one curve into consistent choices." },
        { text: "Whether you gain more happiness from a deal than the buyer", why: "Utilities of two people cannot be compared. Each may be multiplied by any positive number." },
      ],
    },
  ],
  cards: [
    { id: "18.1/ce", front: "What is the certainty equivalent of a random wealth $W$?", back: "The sure wealth $C$ with $u(C) = \\mathbb E[u(W)]$. It is as good for the person as the gamble." },
    { id: "18.1/jensen", front: "Why is the certainty equivalent at most the average?", back: "For a concave $u$, $\\mathbb E[u(W)] \\le u(\\mathbb E[W])$ by Jensen, and $u$ is increasing. So $C \\le \\mathbb E[W]$." },
    { id: "18.1/half", front: "What is the risk discount of a small risk?", back: "About $\\tfrac12 A \\operatorname{Var}(W)$ with $A = -u''/u'$ at the average wealth. For a smooth utility with $u' > 0$ and a risk that is small against wealth. With one long bad side it can be far off." },
    { id: "18.1/exact", front: "Name two cases with an exact formula for the certainty equivalent.", back: "Exponential utility and normal wealth: $m - \\tfrac12 a\\sigma^2$. Power utility and lognormal wealth: $m\\,e^{-\\gamma s^2/2}$, with $s$ the standard deviation of the logarithm." },
    { id: "18.1/families", front: "How does the risk aversion depend on wealth for exponential and for power utility?", back: "Exponential: the same amount of money at every wealth, $A = a$. Power: the same share of wealth, $A = \\gamma/w$." },
    { id: "18.1/hold", front: "Which share of wealth goes into a fund with average $\\mu$ above cash and volatility $\\sigma$?", back: "$x^* = \\mu/(\\gamma\\sigma^2)$, from maximising $x\\mu - \\tfrac12\\gamma x^2\\sigma^2$. At twice this share the holding is only as good as cash." },
    { id: "18.1/cannot", front: "Name three things that utility cannot tell you.", back: "Which curve is yours, which of two people is happier, and what the probabilities are. It also fails to explain why people refuse small bets." },
  ],
  model: {
    title: "Certainty equivalent",
    decision: "At which price to sell a risk, or how much of it to hold.",
    equation: "u(C) = \\mathbb E[u(W)], \\qquad C \\approx \\mathbb E[W] - \\tfrac12 A\\operatorname{Var}(W)",
    assumptions: "More is better and risk is disliked (reasonable). The chances are known (doubtful). Only final wealth counts (doubtful). One risk aversion fits small and large bets (false).",
    check: "A million simulated outcomes give the exact formulas for exponential utility with normal wealth and for power utility with lognormal wealth.",
    matters: "The average return: from 3% to 9% the best share goes from 44% to 133%. For a risk with a long bad side, the shape matters more than the variance.",
    trust: "The direction: a risk costs more if it is large against the wealth of the person who carries it.",
    doubt: "Any precise value of the risk aversion, and the rule with half the variance when a rare loss is large.",
  },
};
