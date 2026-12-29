import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Phone calls reach a help desk at random, one every 6 minutes on average, with no memory. None has come for 12 minutes. How long until the next one, on average?",
      options: [
        { text: "It is overdue, so well under 6 minutes", why: "Overdue needs a timetable. Without memory the past 12 minutes carry no information about the next call." },
        { text: "6 minutes", correct: true, why: "$\\mathbb P(T > 12 + t \\mid T > 12) = \\mathbb P(T > t)$, so the wait from now on is the same as it was at the start." },
        { text: "18 minutes", why: "That is the average total wait of the people who wait at least 12 minutes. The question asks for the part still to come." },
      ],
    },
    {
      question: "A price is lognormal with an average of 100. What is the chance that it ends below 100?",
      options: [
        { text: "Exactly one half", why: "One half belongs to the median. In a lognormal the median is lower than the average." },
        { text: "Less than one half", why: "The long tail is on the right. A few very high prices pull the average up, so most outcomes end below it and not above." },
        { text: "More than one half", correct: true, why: "It is $\\Phi(s/2)$, which is above one half for every spread $s > 0$. The larger the spread, the further above." },
      ],
    },
    {
      question: "The density of a uniform on 0 to 0.5 is 2 everywhere in that range. Is something wrong?",
      options: [
        { text: "No, a density may be larger than 1", correct: true, why: "The probability is the **area**, $2 \\times 0.5 = 1$. Only areas have to stay at or below 1." },
        { text: "Yes, no probability can be larger than 1", why: "True for probabilities, but the height of a density is not one. It is probability per unit of $x$." },
        { text: "Yes, it should be 0.5 so that it matches the range", why: "Then the area would be $0.5 \\times 0.5 = 0.25$. A narrow range needs a taller density." },
      ],
    },
    {
      question: "Which story leads to a lognormal?",
      options: [
        { text: "The total weight of 1,000 packets", why: "Independent pushes that are **added** lead to the normal distribution." },
        { text: "A sum of money that grows by a random percentage every month", correct: true, why: "Percentages multiply. The logarithm turns them into a sum of many pushes, which is close to normal, so the money itself is close to lognormal." },
        { text: "The time until the next customer at a constant rate", why: "That is the exponential. It is positive and leans to the left too, but it comes from a different story." },
      ],
    },
    {
      question: "You need exponential waits with a mean of 5 and have uniform draws $u$ between 0 and 1. Which line is right?",
      options: [
        { text: "$1 - e^{-u/5}$", why: "This is the distribution function itself. It turns a wait into a height, which is the wrong way round." },
        { text: "$-\\tfrac15 \\log(1-u)$", why: "This gives an average of 0.2. The rate is $1/5$ and you divide by the rate, so the mean **multiplies**." },
        { text: "$-5\\log(1-u)$", correct: true, why: "Solve $u = 1 - e^{-x/5}$ for $x$. At $u = 0.5$ it gives 3.47, the middle wait." },
      ],
    },
    {
      question: "Why is a normal distribution a poor model for a share price ten years from now?",
      options: [
        { text: "It gives some probability to prices below zero", correct: true, why: "A normal runs to minus infinity. For a wide spread the part below zero is not small, and a share cannot be worth less than nothing." },
        { text: "Its average cannot be above today's price", why: "The mean $\\mu$ can be any number you like. The problem is the shape and not the average." },
        { text: "A normal has no standard deviation over long times", why: "It has one at every horizon. Distributions without a standard deviation are the subject of lesson 2.7." },
      ],
    },
  ],
  cards: [
    { id: "2.6/stories", front: "Which story belongs to each: uniform, exponential, normal, lognormal?", back: "**Uniform:** nothing is preferred. **Exponential:** a wait with no memory. **Normal:** many small effects added. **Lognormal:** many small effects multiplied." },
    { id: "2.6/exponential", front: "Events come at a constant rate $\\lambda$. Give the chance of waiting longer than $t$, the mean and the standard deviation.", back: "$e^{-\\lambda t}$. The mean and the standard deviation are both $1/\\lambda$." },
    { id: "2.6/memory", front: "What does it mean that the exponential has no memory?", back: "$\\mathbb P(T > s+t \\mid T > s) = \\mathbb P(T > t)$. After any wait, the clock starts again." },
    { id: "2.6/standardise", front: "How do you find $\\mathbb P(X \\le x)$ for a normal with mean $\\mu$ and standard deviation $\\sigma$?", back: "Count standard deviations: $\\Phi\\bigl((x-\\mu)/\\sigma\\bigr)$." },
    { id: "2.6/lognormal", front: "For $X = e^{m+sZ}$, what are the median and the mean?", back: "Median $e^{m}$, mean $e^{m+s^2/2}$. The mean is higher, and the chance of ending below it is $\\Phi(s/2)$." },
    { id: "2.6/inverse", front: "How does a computer turn a uniform draw $U$ into a draw from a distribution with function $F$?", back: "It returns $F^{-1}(U)$, the value that beats a share $U$ of all outcomes. For an exponential with mean $a$: $-a\\log(1-U)$." },
  ],
  model: {
    title: "Exponential waiting time for a trade",
    decision: "Whether to let an order wait at a good price, or pay more to trade now.",
    equation: "\\mathbb P(T > t) = e^{-t/a}, \\qquad T = -a\\log(1-U)",
    assumptions: "The rate stays the same all day (false). Gaps are independent of each other (doubtful). Nobody stands in front of us in the queue (doubtful). Trades do not come at the same instant (reasonable).",
    check: "Mean, mean square and tail all within three standard errors of the exact values. The further wait after 15 minutes is again the mean.",
    matters: "The number of orders ahead of ours, then the ratio of our patience to the average gap.",
    trust: "It for the average wait and as a first guess at the chance of a quick trade.",
    doubt: "It after a long silence. Trades often come in bursts, and then a long wait is a sign of more waiting to come.",
  },
};
