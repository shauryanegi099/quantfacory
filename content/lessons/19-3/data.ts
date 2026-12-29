import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The best of 100 equally good snails climbs 351 cm in 100 hours. The average is 100 cm. What do you expect from it in the next 100 hours?",
      options: [
        { text: "About 351 cm", why: "That would need the luck of the first race again. All snails are equal." },
        { text: "Less than 100 cm, because luck evens out", why: "Luck does not remember. There is no debt to pay back." },
        { text: "About 100 cm", correct: true, why: "The winner is a snail like the others. Picking added 251 cm to its first result, and nothing to its speed." },
      ],
    },
    {
      question: "A fund sells insurance against crashes. Its monthly returns have a high ratio and a strongly negative skewness. The plain error $1/\\sqrt Y$ is",
      options: [
        { text: "too small", correct: true, why: "In $1 - \\gamma s + \\ldots$ a negative $\\gamma$ with a positive $s$ adds to the variance. Rare crashes decide the result, and few have been seen." },
        { text: "too large", why: "Look at the sign: minus a negative number is a plus." },
        { text: "right, skewness only moves the average", why: "Skewness links the errors of the average and of the spread. That changes the error of their ratio." },
      ],
    },
    {
      question: "Strategy A has run for 20 years, B for 3 years. The largest fall of A is 18%, that of B 11%. What follows?",
      options: [
        { text: "B is the safer strategy", why: "The largest fall grows with the length of the record, also for one and the same strategy." },
        { text: "Not much, the records have different lengths", correct: true, why: "Compare falls over equal periods, or compare volatility and ratio with their errors." },
        { text: "A has stopped working", why: "A fall of 18% somewhere in 20 years is normal for a good strategy with 10% volatility." },
      ],
    },
    {
      question: "You go from 100 to 1,000 independent useless tries. The expected best ratio",
      options: [
        { text: "grows by a factor of 10", why: "The tail of a normal is thin. Ten times as many tries find a value that is only a little larger." },
        { text: "grows by about 30%", correct: true, why: "From 2.51 to 3.24 standard errors. It grows about like $\\sqrt{2\\ln N}$, which is very slow." },
        { text: "stays the same, since all are useless", why: "The average strategy stays at zero. The best one has more chances to be lucky." },
      ],
    },
    {
      question: "Hundred versions of one idea have a correlation of 0.9. Compared with 100 unrelated useless ideas, their expected best is",
      options: [
        { text: "about a third as large", correct: true, why: "The factor is $\\sqrt{1 - 0.9} = 0.32$. Only the part in which versions differ can be picked." },
        { text: "the same, 100 is 100", why: "Versions that move together do not give separate chances." },
        { text: "zero", why: "They still differ a little, and the best of the differences is positive." },
      ],
    },
    {
      question: "The best of 100 tries passes the test after the correction for many tries. What about its size?",
      options: [
        { text: "The test has corrected it, so take it as it is", why: "The test says that luck alone is unlikely. It does not take the luck out of the number." },
        { text: "Its true ratio is zero", why: "The test speaks against that." },
        { text: "On average it is still too high", correct: true, why: "It was picked because it was the highest, and good luck helped. Shrink it, or measure it on new data." },
      ],
    },
  ],
  cards: [
    { id: "19.3/error", front: "What is the standard error of a yearly Sharpe ratio, for independent returns and a long record?", back: "$\\frac{1}{\\sqrt Y}\\sqrt{1 - \\gamma s + \\frac{\\kappa-1}{4}s^2}$, with $s$ the ratio of one period, $\\gamma$ the skewness and $\\kappa$ the kurtosis. For daily normal returns it is close to $1/\\sqrt Y$." },
    { id: "19.3/skew", front: "What does a negative skewness do to the error of a good Sharpe ratio?", back: "It widens it, since the term $-\\gamma s$ is positive. Fat tails widen it too. For monthly returns with rare crashes the error can be 64% larger." },
    { id: "19.3/drawdown", front: "What is the drawdown of a strategy today?", back: "The fall from the highest value so far, in percent of that highest value." },
    { id: "19.3/below", front: "How is the distance $D$ below the high distributed in the long run?", back: "$\\mathbb P(D > d) = e^{-2Sd/\\sigma}$ for a log value that is a Brownian motion with yearly ratio $S > 0$ and volatility $\\sigma$. A strategy with $S = 1$ is below its high on 91% of its days." },
    { id: "19.3/best", front: "What does the best of $N$ useless independent strategies show after $Y$ years, on average?", back: "$e_N/\\sqrt Y$, where $e_N$ is the expected largest of $N$ standard normal numbers: 1.54, 2.51 and 3.24 for 10, 100 and 1,000. Linked or not, it is at most $\\sqrt{2\\ln N/Y}$." },
    { id: "19.3/link", front: "How does a common correlation $\\rho$ between the tries change the expected best?", back: "It multiplies it by $\\sqrt{1-\\rho}$. Versions of one idea are fewer tries than their number says." },
    { id: "19.3/two", front: "Which two questions do you ask about the winner of many tries?", back: "Is it more than luck? Compare it with the best of all tries without skill. How large is it? Less than it shows, because it was picked for being high." },
  ],
  model: {
    title: "The best of many strategies",
    decision: "Whether to fund the best strategy of a table with 120 tested versions.",
    equation: "\\operatorname{SE}(\\hat S) = \\sqrt{\\tfrac qn\\bigl(1 - \\gamma s + \\tfrac{\\kappa-1}{4}s^2\\bigr)}, \\qquad \\mathbb E[\\text{best}] = \\frac{e_N}{\\sqrt Y}",
    assumptions: "The ratio of a useless strategy is close to normal after four years of days (reasonable). Periods are independent and alike (doubtful). We know the number of tries (doubtful). The tries are independent (false).",
    check: "20,000 simulated records give the error of the formula for normal returns. The best of N simulated ratios agrees with the integral.",
    matters: "The number of years: four times as many halve the hurdle. From 100 to 1,000 tries it grows by 30% only.",
    trust: "The comparison with the best of all tries, redrawn together with their links.",
    doubt: "The size of the winner's ratio, and any ratio of a record in which the rare loss has not happened yet.",
  },
};
