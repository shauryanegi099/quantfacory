import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "All teams of a league are equally good. Backing the team that is higher in the final table wins 59% of the matches. Why?",
      options: [
        { text: "Some teams were in better form that season", why: "Every match was a coin flip. There was no form, only results." },
        { text: "The final table contains the result of the match itself", correct: true, why: "A team is high because it won, also in this match. Before the match that table does not exist." },
        { text: "380 matches are too few, it is luck", why: "It happens on average in every season, not only in lucky ones." },
      ],
    },
    {
      question: "You run your backtest on pure noise with costs. Over many worlds the average result should be",
      options: [
        { text: "zero", why: "That is the answer without costs. Each trade still has to be paid." },
        { text: "a small profit if the rule is good", why: "On noise no honest rule is good. A profit larger than chance allows means that the program looks ahead or forgets costs." },
        { text: "minus the costs of trading", correct: true, why: "This is the theorem of the empty market. An average further away than chance allows points to an error in the program." },
      ],
    },
    {
      question: "A rule earns 121% a year. With one extra day of delay it earns 0%. What is the first suspicion?",
      options: [
        { text: "A date or a shift is wrong, and the rule reads the day it trades", correct: true, why: "A single needle at one shift is what a leak looks like. Compare the time stamps with a second source." },
        { text: "The signal is very fast, so trade faster", why: "It could be. But a wrong date looks exactly like this, and checking the dates costs far less than trading on them." },
        { text: "The costs are too high", why: "Costs do not depend on the delay. Both versions trade about as much." },
      ],
    },
    {
      question: "You have 8 years of daily data and look at 20-day returns that start on every day. How many independent pieces do you have, roughly?",
      options: [
        { text: "About 2,000", why: "That is the number of rows. Neighbours share 19 of 20 days." },
        { text: "About 100", correct: true, why: "$2{,}000/20 = 100$. The usual standard error is too small by about $\\sqrt{20}$." },
        { text: "8, one for each year", why: "That is too strict. Months one after the other are separate pieces, if daily returns are independent." },
      ],
    },
    {
      question: "Your price file lists the companies that exist today. Which rule is flattered the most?",
      options: [
        { text: "Buying shares after a large fall", correct: true, why: "The fallen companies in the file are those that survived the fall. The others are missing." },
        { text: "Holding cash", why: "Cash has no companies in it. Nothing is missing." },
        { text: "Buying the largest companies of each year", why: "It is flattered too, but large companies disappear less often than those in trouble." },
      ],
    },
    {
      question: "You choose the best of eight windows on the years so far and trade it in the next year. On average, the next year is",
      options: [
        { text: "about as good as the past of the chosen window", why: "The chosen past contains the luck of being the best of eight. That part does not come back." },
        { text: "better, because the window has been tested", why: "Testing does not change the market. It only tells you about the past." },
        { text: "worse than the past of the chosen window", correct: true, why: "In the lesson the ratio falls from 1.03 to 0.63 without any change in the markets." },
      ],
    },
  ],
  cards: [
    { id: "19.2/rule", front: "What makes a backtest honest?", back: "On each day of the replay the rule uses only what was known on that day: numbers, dates, the list of companies, and the choice of the rule itself." },
    { id: "19.2/net", front: "What is the net gain of day $t+1$ for a holding $H_t$?", back: "$H_t\\,r_{t+1} - c\\,\\lvert H_t - H_{t-1}\\rvert$: the holding decided the day before, minus the cost of each unit traded to get there." },
    { id: "19.2/empty", front: "What does an honest rule earn on noise, on average?", back: "Minus its costs. If the returns have mean zero given the past, nothing else is possible for a bounded holding. A program that shows more than chance allows looks ahead or books its costs wrongly." },
    { id: "19.2/delay", front: "How do you search for a leak without reading the code?", back: "Run it on noise, and run it again with one extra day of delay. A leak often shows as a single needle: huge at one shift, nothing at the next." },
    { id: "19.2/survivors", front: "Why does a file of today's companies flatter a rule?", back: "Those that left, often after losses, are missing. Today's list was not known in the past, so using it is a look into the future." },
    { id: "19.2/overlap", front: "By which factor is the usual standard error too small for overlapping $h$-day returns?", back: "About $\\sqrt h$, if daily returns are independent. $n$ overlapping returns are worth $n/h$." },
    { id: "19.2/walk", front: "What is a walk-forward test?", back: "Choose with the data so far, trade the next stretch with that choice, move on. Only the traded stretches count." },
  ],
  model: {
    title: "A backtest with costs",
    decision: "Whether to put money into a rule that worked on old data.",
    equation: "g_{t+1} = H_t\\,r_{t+1} - c\\,\\lvert H_t - H_{t-1}\\rvert",
    assumptions: "Each unit costs the same (reasonable for small orders). We trade at the price of the signal (doubtful). Our orders do not move the price (doubtful). The next years are like the last ones (false).",
    check: "On noise the average result is minus the costs. A file that is one day early earns 108% instead.",
    matters: "The dates: 10% wrong dates give noise a ratio of 0.75. Then the cost per unit, for a rule that trades every day.",
    trust: "A test that was also run on noise, with an extra day of delay and with higher costs.",
    doubt: "The level of the profit. The best of several choices looks better on its own past than afterwards.",
  },
};
