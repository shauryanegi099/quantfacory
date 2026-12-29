import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The weekend brings more cars, but only if it is warm. Which model can express this without help?",
      options: [
        { text: "A regression with a number for warm and a number for weekend", why: "It adds the same amount for a weekend on cool and on warm days. It would need a third column, \"warm and weekend\"." },
        { text: "A tree with two questions in a row", correct: true, why: "The second question is asked only in the warm group. That is what \"only if\" means." },
        { text: "Boosting with one question per tree", why: "A sum of single questions is a sum of separate effects again, even after many rounds." },
      ],
    },
    {
      question: "You average 1,000 trees. Every two of them have a correlation of 0.4. What is left of the variance of a single tree?",
      options: [
        { text: "About 0.1%", why: "That would be right for unrelated trees. These share a large part of their noise." },
        { text: "About 60%", why: "This is the part that averaging removes, and not the part that stays." },
        { text: "About 40%", correct: true, why: "$0.4 + 0.6/1{,}000$. More trees cannot get below the correlation." },
      ],
    },
    {
      question: "Why does a random forest let each question use only a few columns, drawn at random?",
      options: [
        { text: "To make the trees less alike", correct: true, why: "Else a strong column would be asked first in nearly every tree. Different trees have more to average away." },
        { text: "To make each single tree better", why: "Each single tree gets worse, because the best column is often not on offer." },
        { text: "To leave rows aside for testing", why: "Rows are left aside by the bootstrap sample. This is about columns." },
      ],
    },
    {
      question: "During boosting the misses on the training data fall in each round. What does this tell you about the right moment to stop?",
      options: [
        { text: "Stop when they no longer fall", why: "With squared misses and group averages they go on falling as long as a tree finds any difference, also on pure noise." },
        { text: "Go on, since each round is an improvement", why: "It is an improvement on days that are already known." },
        { text: "Nothing", correct: true, why: "It is a theorem and holds for any data. Only days that were not used can show the turn." },
      ],
    },
    {
      question: "The training data hold days with a volatility index between 10 and 35. Today it is 60. What does a tree forecast?",
      options: [
        { text: "A value about twice as high as for 30", why: "That would be a straight line through zero. A tree knows no lines." },
        { text: "The average of its highest group", correct: true, why: "60 answers all questions about the index like 35 does. So it lands in the same end group." },
        { text: "Nothing, it gives an error", why: "The questions can be answered for any number. That is what makes this failure silent." },
      ],
    },
    {
      question: "Ten years of daily returns, and an effect that you suspect only on calm days. What did the simulation favour?",
      options: [
        { text: "One column for momentum on calm days, with one slope", correct: true, why: "It keeps nearly all of the 0.5%, because it pays for one number only. The trees have to pay for the search." },
        { text: "A deep tree, since only a tree finds interactions", why: "On 2,520 rows a single tree did worst of all. It found mostly luck." },
        { text: "A regression with all ten signals", why: "It sees at most half of the effect, and it pays for nine useless slopes." },
      ],
    },
  ],
  cards: [
    { id: "20.3/gain", front: "How much does a cut lower the sum of squared misses on the training data?", back: "$\\frac{n_L n_R}{n}(\\bar y_L - \\bar y_R)^2$, if each side forecasts its own average." },
    { id: "20.3/interaction", front: "What is an interaction, and how does a tree express it?", back: "The effect of one input depends on another one. A tree asks the second question only inside one group of the first." },
    { id: "20.3/crowd", front: "What is the variance of an average of $B$ trees with variance $\\sigma_T^2$ and pairwise correlation $\\rho$?", back: "$\\rho\\,\\sigma_T^2 + \\frac{1-\\rho}{B}\\sigma_T^2$. More trees remove only the second part." },
    { id: "20.3/forest", front: "What does a random forest add to bagging, and why?", back: "Each question may use only a few randomly drawn columns. The trees resemble each other less, so the average is calmer." },
    { id: "20.3/oob", front: "What is the out-of-bag score, and when is it too good?", back: "Each row is forecast by the trees that did not see it, about 37% of all trees. It is too good if rows are linked, because neighbours of a left-out row were seen." },
    { id: "20.3/boost", front: "What does one round of boosting do?", back: "It fits a small tree to what is left, $y - F$, and adds the share $\\nu$ of its answer to $F$." },
    { id: "20.3/noise", front: "Why is a search over all columns and cuts dangerous for returns?", back: "The best of many questions looks good by luck. On ten years of noise and 20 columns, one question \"explains\" 0.5%, as much as the true signals of lesson 20.1." },
  ],
  model: {
    title: "Trees, forests and boosting",
    decision: "Whether to let trees search for a condition, or to build the conditional signal by hand.",
    equation: "\\Delta = \\frac{n_L n_R}{n}(\\bar y_L-\\bar y_R)^2, \\qquad F_m = F_{m-1} + \\nu\\,h_m",
    assumptions: "Effects depend on conditions (reasonable). Rows are independent draws of one world (doubtful). Each question helps already alone (doubtful). There are enough rows to try everything (false for one market).",
    check: "Our trees and our boosting agree with scikit-learn up to rounding, and the variance of a crowd agrees with the formula.",
    matters: "The number of rows, and how much is searched: columns, cuts, depth and rounds.",
    trust: "A condition found on many rows that also holds on new days.",
    doubt: "Scores on the training data, the order of the questions, and any forecast outside the range that was seen.",
  },
};
