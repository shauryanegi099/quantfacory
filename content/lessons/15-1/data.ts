import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A simulation prints 9.57 ± 0.03 as a 95% range. What does the ± cover?",
      options: [
        { text: "All ways in which the price can be wrong", why: "It is computed from the spread of the simulated payoffs. A mistake that sits in every path alike does not make them spread." },
        { text: "Only the luck of having drawn these paths and no others", correct: true, why: "With other paths the average would have come out a little different, and the range says by how much. It surrounds the average of *what the program computes*." },
        { text: "The uncertainty about the volatility", why: "The program used one fixed volatility for all paths. What happens with another one is a separate question, and often a larger error." },
      ],
    },
    {
      question: "One payoff spreads by 20. You need a 95% range of ±0.10. How many paths?",
      options: [
        { text: "About 154,000", correct: true, why: "$(1.96 \\times 20/0.10)^2 = 392^2 = 153{,}664$." },
        { text: "About 40,000", why: "This is $(20/0.10)^2$. It gives one standard error of 0.10, which is a range of ±0.20." },
        { text: "About 392", why: "That is the square root of the answer. The error falls with the root of the number of paths, so the number is the square." },
      ],
    },
    {
      question: "Ten seeds give ten prices that lie within 0.02 of each other. What have you learned?",
      options: [
        { text: "That the price is right to about 0.02", why: "A forgotten term in the drift would give ten prices that agree just as well." },
        { text: "Nothing at all", why: "You know the size of the luck, and you can compare it with the range that the program prints. That is a real test, of one thing." },
        { text: "That the luck in one run is about that large", correct: true, why: "Seeds change the luck and nothing else. For the rest you need a case whose answer you know." },
      ],
    },
    {
      question: "The contract pays on the average of twelve month-end prices, and the share follows the model of module 11 with constant inputs. How many steps does each path need?",
      options: [
        { text: "As many as possible, for example one per trading day", why: "The step from one month end to the next has a known normal law in logs. Smaller steps give the same prices at the month ends, with 21 times the work." },
        { text: "Twelve, one from each date to the next", correct: true, why: "In this model the step is exact for any length. More steps would only be needed for prices that the contract looks at in between." },
        { text: "One, because only the average counts", why: "The average is made of twelve prices that depend on each other. No simple law is known for their sum, so all twelve are needed." },
      ],
    },
    {
      question: "The bias of a simulation halves when the steps per path are made four times as many. You split each budget in the best way. How much more work halves the total error?",
      options: [
        { text: "4 times", why: "That is the price of pure luck. Here each path must get longer as well, so not all of the work goes into more paths." },
        { text: "8 times", why: "That would be right if the bias halved with twice the steps." },
        { text: "16 times", correct: true, why: "Four times the steps halve the bias, and four times the paths halve the luck. Together that is $4 \\times 4$." },
      ],
    },
    {
      question: "The log return of a year is drawn from a Student t with 3 degrees of freedom. The program prints 9.38 ± 0.24 for a call. What is the average it tries to find?",
      options: [
        { text: "It is infinite", correct: true, why: "The chance of a huge log return falls like a power, and the price grows like $e^x$. The product has no finite average. A finite sample cannot show that." },
        { text: "Somewhere near 9.38", why: "Another seed gave more than a million. The range has no meaning if the average does not exist." },
        { text: "It is finite, but the variance is not", why: "That can happen with other payoffs. Here already the average is infinite." },
      ],
    },
  ],
  cards: [
    { id: "15.1/range", front: "Under which conditions does $\\hat C_n \\pm 1.96\\,\\hat s_n/\\sqrt n$ hold the average payoff in about 95% of cases?", back: "Independent payoffs from one distribution, with a **finite variance**, and many of them. If rare payoffs carry the average, \"many\" can be very many." },
    { id: "15.1/work", front: "How many paths does a 95% range of ± h need, and how do you find out?", back: "$n = (1.96\\,s/h)^2$. Measure $s$ in a pilot run. Half the range costs four times the paths." },
    { id: "15.1/two-errors", front: "Which two errors does a simulated price have, and which one does the range show?", back: "**Luck**, which falls like $1/\\sqrt n$ and is in the range. **Bias**, which every path shares and which the range does not show." },
    { id: "15.1/split", front: "A budget is shared between more paths and more steps per path. What is true at the best split if the bias falls like one over the root of the steps?", back: "Bias and standard error are equal. Half the total error then costs 16 times the work, not 4." },
    { id: "15.1/seed", front: "What can another seed show, and what can it not show?", back: "It shows how large the luck is. It cannot show a wrong drift, a missed barrier or a wrong model, because these are the same for every seed." },
    { id: "15.1/exact", front: "When does a simulated path need no small steps?", back: "When the step from one contract date to the next has a known law, as for geometric Brownian motion with constant inputs, and the contract looks only at those dates." },
  ],
  model: {
    title: "Call on an average price, by simulation",
    decision: "What to quote for a call on the average of twelve month ends, and how much computing the quote deserves.",
    equation: "\\hat C_n = \\frac1n\\sum_{i=1}^n e^{-rT}\\max\\bigl(A_i - K,\\,0\\bigr) \\pm 1.96\\,\\frac{\\hat s_n}{\\sqrt n}, \\qquad A = \\tfrac1{12}\\sum_{k=1}^{12} S_{t_k}",
    assumptions: "Independent draws (reasonable). Payoffs with a finite variance (true in this model). Volatility known (doubtful). Constant volatility and no jumps (false).",
    check: "The share itself and a call on the last price come out right, and about 95% of 1,000 small ranges hold the reference value 6.156.",
    matters: "For the price the strike, then the volatility and the number of dates. For the work, how rarely the option pays.",
    trust: "The range, as a statement about the luck of the paths.",
    doubt: "The price beyond the first decimal. One year of returns leaves the volatility open by two points, and that moves the price by far more than the paths do.",
  },
};
