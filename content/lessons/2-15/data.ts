import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Log returns are normal. The price is $S = 100\\,e^{X}$. Where is the density of $S$ pulled down most, compared with that of $X$?",
      options: [
        { text: "At low prices, where the curve is flat", why: "Where the curve is flat, many inputs land close together, and the density goes up." },
        { text: "At high prices, where the curve is steep", correct: true, why: "There a small step in $X$ becomes a large step in $S$, so the same chance is spread over more room. That makes the long right tail of the lognormal." },
        { text: "Nowhere, a formula cannot change chances", why: "It does not change the chance of an event, but it changes how much room the event takes. Density is chance per unit of room." },
      ],
    },
    {
      question: "You need draws with the distribution function $F(x) = x^2$ on $(0,1)$. You have a uniform number $U$. What do you return?",
      options: [
        { text: "$U^2$", why: "That puts $U$ into $F$ and not into its inverse. $U^2$ has the distribution function $\\sqrt x$, with a heap near 0." },
        { text: "$2U$", why: "That is the density. It can even be larger than 1." },
        { text: "$\\sqrt U$", correct: true, why: "$\\mathbb P(\\sqrt U \\le x) = \\mathbb P(U \\le x^2) = x^2$. The quantile function is the inverse of $F$." },
      ],
    },
    {
      question: "A fund company starts 100 funds without any skill and closes all but the best after three years. What do you conclude from the good record of the one that is left?",
      options: [
        { text: "Very little, because a good best record was almost certain", correct: true, why: "The best of 100 scores about 2.5 standard errors above zero on average. You see the maximum, not a typical fund." },
        { text: "Three years is long enough to show skill", why: "With three years, one standard error of the Sharpe ratio is 0.58. The best of 100 shows about 1.45 by luck." },
        { text: "The company knows how to pick funds", why: "It picked after seeing the results. Anyone can do that." },
      ],
    },
    {
      question: "The best of 100 useless strategies shows a Sharpe ratio of 1.12 on average, with 5 years of data. What would the best of 10,000 show?",
      options: [
        { text: "About 112", why: "A maximum does not grow in proportion to the number of draws. The normal tail is far too thin for that." },
        { text: "About 1.7", correct: true, why: "The average best goes from 2.51 to 3.85 standard errors. A hundred times more tries make it about half as large again." },
        { text: "About 1.12, it does not depend on the number", why: "It does rise, only slowly. More draws always give the maximum more chances." },
      ],
    },
    {
      question: "Ten independent machines each work with chance 99% on a given day. A process needs all ten. How often does it stop?",
      options: [
        { text: "On about 10% of days", correct: true, why: "$1 - 0.99^{10} = 9.6\\%$. The weakest of ten decides." },
        { text: "On 1% of days", why: "That is one machine. All ten must work at the same time." },
        { text: "Almost never, because all ten rarely fail together", why: "It does not take ten failures. One is enough to stop the process." },
      ],
    },
  ],
  cards: [
    { id: "2.15/change", front: "$Y = g(X)$ with $g$ one-to-one and smooth. What is the density of $Y$?", back: "$f_Y(y) = f_X(x)\\,|dx/dy|$ at $x = g^{-1}(y)$. Flat curve, high density." },
    { id: "2.15/inverse", front: "How do you make a draw with distribution function $F$ from a uniform number?", back: "Return $F^{-1}(U)$. Proof: $\\mathbb P(F^{-1}(U)\\le x)=\\mathbb P(U\\le F(x))=F(x)$. Example: $-m\\log(1-U)$ for a waiting time." },
    { id: "2.15/max", front: "Distribution of the largest and of the smallest of $n$ independent draws?", back: "Largest: $\\mathbb P(\\max\\le x)=F(x)^n$. Smallest: $\\mathbb P(\\min>x)=(1-F(x))^n$." },
    { id: "2.15/last", front: "Ten friends are each late by an exponential time with mean 10 minutes. How long until all are there, on average?", back: "$10\\,(1+\\frac12+\\dots+\\frac1{10})=29.3$ minutes." },
    { id: "2.15/best", front: "What Sharpe ratio does the best of 200 useless strategies show on 5 years of data?", back: "About 1.23 on average: 2.75 standard errors of $1/\\sqrt5$ each." },
    { id: "2.15/hurdle", front: "Which score does the best of $n$ independent lucky results pass only 5% of the time?", back: "$\\Phi^{-1}(0.95^{1/n})$ standard errors: 1.64 for one, 2.57 for 10, 3.47 for 200." },
    { id: "2.15/uniform", front: "Average of the $k$-th smallest of $n$ uniform draws on $(0,1)$?", back: "$k/(n+1)$. The draws cut the interval into $n+1$ pieces of equal average length." },
  ],
  model: {
    title: "A hurdle for the best of many backtests",
    decision: "Whether to put money into the winner of a search.",
    equation: "\\text{hurdle}=\\frac{\\Phi^{-1}\\bigl((1-\\alpha)^{1/n}\\bigr)}{\\sqrt T}",
    assumptions: "Scores without skill are close to normal (reasonable). The number of tries is known (doubtful). The tries are independent (false). The data were not chosen after looking (doubtful).",
    check: "In 10,000 simulated searches, luck passed the 5% hurdle 5.4% of the time, 1.8 standard errors away. For one strategy it is the usual rule.",
    matters: "Years of data first. Then the first few tries. After that, the correlation between the strategies.",
    trust: "As the lowest bar for the best of n separate ideas.",
    doubt: "As a proof of skill. With one good strategy among 200 and 5 years of data, only half of the winners above the hurdle were the good one.",
  },
};
