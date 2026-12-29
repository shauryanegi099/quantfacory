import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A file is adjusted for splits. Which feature of day $t$ is free of later splits?",
      options: [
        { text: "The price on day $t$", why: "Each later split divides it. A low value tells you that many splits followed." },
        { text: "The change of the price over the last 20 days, in money", why: "Both prices are divided by the later splits, and so is their difference." },
        { text: "The change of the price over the last 20 days, in percent", correct: true, why: "Later splits divide both prices by the same number, and the ratio does not see it." },
      ],
    },
    {
      question: "You replace all prices after day 1,000 by random numbers. Your signal up to day 1,000 stays the same. What do you know?",
      options: [
        { text: "Your code does not use later rows of the file", correct: true, why: "This is what the test checks. What the supplier worked into the earlier rows stays invisible." },
        { text: "The signal has no look-ahead", why: "The file may have been rewritten before you got it, as with adjusted prices." },
        { text: "The signal is worthless", why: "The test says nothing about the value. A good signal passes it as well." },
      ],
    },
    {
      question: "A feature is the average return of a group of 100 rows, the row itself included. All returns are unrelated. What share of the variance does it explain?",
      options: [
        { text: "Nothing, since one part in 100 is too small", why: "It is small, but twice what the true signals of lesson 20.1 explain together." },
        { text: "About 1%", correct: true, why: "The correlation is $1/\\sqrt{100} = 0.1$, and squared this is 1%." },
        { text: "About 10%", why: "0.1 is the correlation. The share of the variance is its square." },
      ],
    },
    {
      question: "You choose the 10 best of 1,000 columns on all rows. Then you run a perfectly purged cross-validation with these 10. What is wrong?",
      options: [
        { text: "The choice has already seen the labels of every test block", correct: true, why: "The columns are good on these blocks by selection. The choice must be repeated inside each block." },
        { text: "Nothing, since purging removes all leaks", why: "Purging removes shared days between rows. The leak here is in the columns." },
        { text: "10 columns are too few", why: "The number is not the problem. Even one column chosen this way would look too good." },
      ],
    },
    {
      question: "The walls of a label are twice as far away. A fair walk without a time limit starts in the middle. How does the average length of the label change?",
      options: [
        { text: "It doubles", why: "That would hold for a price that moves steadily in one direction." },
        { text: "It grows by the factor 1.4", why: "This is how the spread grows when the time doubles. Here the question runs the other way." },
        { text: "It is four times as long", correct: true, why: "The average wait is $w^2$. The overlap of the labels grows with it." },
      ],
    },
    {
      question: "The gain of a signal shrinks year by year and is close to zero at the end of the file. Which explanation should you check first?",
      options: [
        { text: "The market has learned about the signal", why: "This is possible, but it is the flattering explanation. Rule out the other one first." },
        { text: "The early rows know more of the future than the late ones", correct: true, why: "Whatever was worked in later reaches the early rows more often. It is quick to check with an older copy of the file." },
        { text: "The early years had larger moves", why: "Then the gain of a worthless signal would still be around zero in all years." },
      ],
    },
  ],
  cards: [
    { id: "20.5/question", front: "Which question do you ask about every feature?", back: "Could I have written down this number, in this form, at the moment of the decision?" },
    { id: "20.5/own", front: "An average of $k$ unrelated results contains the row's own one. What is its correlation with that result?", back: "$1/\\sqrt k$. It explains the share $1/k$ of the variance, with no true skill." },
    { id: "20.5/splits", front: "Why does a low old price in an adjusted file mean a good future?", back: "Later splits are divided into old prices, and shares are split after they have risen." },
    { id: "20.5/ratio", front: "Which features from adjusted prices are safe from later splits?", back: "Those that do not change if all prices are multiplied by the same number, such as returns in percent." },
    { id: "20.5/supplier", front: "Which leak does the test \"change the future\" miss?", back: "What was worked into earlier rows before you got the file. Compare with an older copy of the file." },
    { id: "20.5/choice", front: "Where does the choice of columns belong in cross-validation?", back: "Inside each block, with training rows only. Everything that looks at labels is training." },
    { id: "20.5/barrier", front: "What does a triple-barrier label say, and what must be stored with it?", back: "Which came first: the upper wall, the lower wall or the time limit. Store the last day of each label, since purging needs it." },
  ],
  model: {
    title: "Features and labels with dates",
    decision: "Which features and labels may enter a model at all.",
    equation: "A_t = P_t\\,\\frac{C_t}{C_T}, \\qquad \\operatorname{corr}(\\bar y, y_i) = \\frac{1}{\\sqrt k}",
    assumptions: "Every row has a moment of decision and every label a last day (reasonable). Trades close exactly at the wall (doubtful). The supplier tells you what was changed later (doubtful). Past dates mean past knowledge (false).",
    check: "Two exact results are met by simulation, and choosing columns inside the blocks agrees with a pipeline in scikit-learn.",
    matters: "How many columns are screened, how small the groups are, and how much of the file was rewritten.",
    trust: "Features for which you can name the day on which they were known in this form.",
    doubt: "Price levels in adjusted files, filled gaps, filters, and a gain that fades towards the end of the file.",
  },
};
