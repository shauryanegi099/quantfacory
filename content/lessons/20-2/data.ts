import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The least-squares slope of a standardised column is 0.05, and the columns are unrelated. Ridge uses a penalty as large as the number of days. What is the new slope?",
      options: [
        { text: "0.025", correct: true, why: "The factor is $n/(n+\\lambda) = 1/2$. Half of the days say what the data say, and half say zero." },
        { text: "0, because the penalty is so large", why: "Ridge never reaches zero exactly, unless the slope was zero before. Only a penalty on the absolute size can hold a slope there." },
        { text: "0.05, because the column is unrelated to the others", why: "A penalty also hits columns that are alone. For them it is the plain factor $n/(n+\\lambda)$." },
      ],
    },
    {
      question: "Why does the lasso set slopes to exactly zero, and ridge not?",
      options: [
        { text: "Its penalty is larger", why: "Size does not matter here. A huge ridge penalty makes slopes tiny, and still not zero." },
        { text: "It removes the columns with a small correlation before the fit", why: "Nothing is removed before. The zeros come out of the search for the lowest point." },
        { text: "The absolute value has a kink at zero, and the square is flat there", correct: true, why: "At the kink, leaving zero costs $\\lambda$ per unit at once. With a square, the first small step is free." },
      ],
    },
    {
      question: "Twenty unrelated signals explain 0.5% together. You have 2,520 days. What does the best ridge penalty do on average, on new days?",
      options: [
        { text: "It brings the score back to 0.5%", why: "That would need the true slopes. The noise in the estimates can be damped but not removed." },
        { text: "It brings the score to about 0.19%", correct: true, why: "$R^2\\,n/(n+n^*) = 0.5\\% \\times 2{,}520/6{,}500$." },
        { text: "It brings the score exactly to zero", why: "That is what an endless penalty does: all forecasts are zero. The best one does better." },
      ],
    },
    {
      question: "The lasso drops one of two signals that have a correlation of 0.98. What do you conclude?",
      options: [
        { text: "One of the two is enough, and the choice was mostly luck", correct: true, why: "The sum of the two slopes is known well, and their difference is not. A few other days would have kept the other one." },
        { text: "The dropped signal has no link with returns", why: "It has nearly the same link as the one that was kept. It only adds nothing beside its twin." },
        { text: "The kept signal is the cause and the dropped one is its shadow", why: "A regression does not know causes. Here it knows only which twin was luckier." },
      ],
    },
    {
      question: "You change the unit of one column from percent to decimals, so its numbers become 100 times smaller. You keep the penalty and do not standardise. What happens to the forecasts?",
      options: [
        { text: "Nothing, the slope becomes 100 times larger to make up for it", why: "That is true for least squares. Here a slope that is 100 times larger pays a much larger penalty." },
        { text: "They rely more on this column", why: "It is the other way round. Small numbers need large slopes, and large slopes are expensive." },
        { text: "They rely less on this column", correct: true, why: "Its slope would have to be 100 times larger, and in ridge 10,000 times as expensive. So it is shrunk far more than before." },
      ],
    },
    {
      question: "Two years of data are used to pick the penalty, for signals that explain 0.5%. What did the simulation show?",
      options: [
        { text: "The picked penalty is as good as the best one", why: "On average it kept 0.05% of a possible 0.19%." },
        { text: "The picks scatter from no penalty to dropping everything", correct: true, why: "In 500 days, the score of a penalty is mostly luck. Every choice that data make is paid for with noise." },
        { text: "Picking a penalty is worse than least squares", why: "Even the badly picked penalty did much better than none, which gave −0.29%." },
      ],
    },
  ],
  cards: [
    { id: "20.2/ridge", front: "What does ridge regression minimise, and what is its answer?", back: "The squared misses plus $\\lambda\\sum b_j^2$. The answer is $(X^\\top X + \\lambda I)^{-1}X^\\top y$, and it is unique for every $\\lambda > 0$." },
    { id: "20.2/zeros", front: "How can you read a ridge penalty $\\lambda$ on standardised signals as data?", back: "As $\\lambda$ extra days on which the signals were as usual and the result was exactly zero." },
    { id: "20.2/best", front: "What is the best ridge penalty for $p$ unrelated standardised signals with a true share $R^2$?", back: "$n^* = p(1-R^2)/R^2$, the break-even record. The score on new results is then $R^2\\,n/(n+n^*)$ on average." },
    { id: "20.2/soft", front: "What does the lasso do to the slope of a column that is unrelated to the others?", back: "It moves the slope towards zero by a fixed amount $\\lambda/n$ (columns standardised, penalty beside half the squared misses), and stops at zero." },
    { id: "20.2/twins", front: "What do least squares, ridge and the lasso do with two nearly equal columns?", back: "Least squares often gives them large slopes with opposite signs. Ridge gives them similar slopes. The lasso often keeps only one, and luck decides which." },
    { id: "20.2/units", front: "Why do you standardise columns before you use a penalty?", back: "The penalty sees the size of a slope, and this depends on the unit of its column. A column with small numbers needs a large slope and would be punished for its unit." },
    { id: "20.2/pick", front: "Why is it risky to pick the penalty by its score on two kept years?", back: "With weak signals the score of two years is mostly luck, so the picked penalty scatters widely. A modest belief about $R^2$ can do better." },
  ],
  model: {
    title: "Least squares with a penalty",
    decision: "Which penalty to put on the slopes of many weak signals, and how strong it should be.",
    equation: "\\min_b\\ \\tfrac12\\lVert y - Xb\\rVert^2 + \\lambda_1\\sum_j\\lvert b_j\\rvert + \\tfrac{\\lambda_2}2\\sum_j b_j^2",
    assumptions: "Zero is a sensible centre (reasonable). Slopes and noise stay the same (doubtful). The total strength is roughly known (doubtful). The signals are unrelated, for the formula of the best penalty (false).",
    check: "The loop agrees with scikit-learn up to rounding, and the average score of ridge agrees with the theorem.",
    matters: "Having a penalty at all. Its exact size matters little, if you err on the modest side.",
    trust: "That shrinking weak slopes helps.",
    doubt: "The list of columns that the lasso kept, and a penalty picked on a short stretch of days.",
  },
};
