import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The label of row $i$ is the return over the days $i+1$ to $i+5$. The test holds the rows 100 to 119. Which training rows does purging remove?",
      options: [
        { text: "99 and 120", why: "These are the closest ones. But row 97 uses the days 98 to 102, and the first test label uses the days 101 to 105." },
        { text: "95 to 99 and 120 to 124", why: "One too many on each side. Row 95 ends on day 100, before the first test day 101." },
        { text: "96 to 99 and 120 to 123", correct: true, why: "$h - 1 = 4$ rows on each side. Row 96 ends on day 101, and row 123 starts on day 124, the last day of the last test label." },
      ],
    },
    {
      question: "Labels cover 20 days. The test rows are drawn at random from all rows. Can purging repair this test?",
      options: [
        { text: "In principle, but almost no training rows would be left", correct: true, why: "Each test row pushes out 19 rows on each side. With a fifth of all rows in the test, nearly every row is a relative of one." },
        { text: "Yes, a random draw makes the rows independent", why: "The draw changes their order. Two labels that share 19 days still share them." },
        { text: "It needs no repair, since no row is in both parts", why: "No row is, but nearly all of the days are." },
      ],
    },
    {
      question: "Daily returns are pure noise and labels cover 50 days. Somebody forecasts each label by the average of the one before and the one after. Which score does this get?",
      options: [
        { text: "About 0%", why: "This would be the score for days that are still to come. Here 49 of the 50 days are already in the neighbours." },
        { text: "About 98%", correct: true, why: "$1 - 1/50$. The longer the label, the better it looks, and nothing is forecast." },
        { text: "About 50%", why: "Half would be right for labels that cover two days." },
      ],
    },
    {
      question: "Why does an embargo stand only after the test, and not before it?",
      options: [
        { text: "Because rows before the test were known when the test began", correct: true, why: "After purging, their labels were finished by then. If they help through the memory of the data, a trader could have used the same help." },
        { text: "Because the memory of data runs only forwards", why: "Correlation has no direction. The difference is what could have been known." },
        { text: "Because purging already removes everything before the test", why: "Purging removes $h-1$ rows on each side. The older rows stay." },
      ],
    },
    {
      question: "You compare 30 settings by purged cross-validation. The best one scores 1.2%. What do you report as its skill?",
      options: [
        { text: "1.2%, since the test was purged", why: "Purging removes shared days. It does not remove the luck of the best of 30." },
        { text: "The average score of the 30 settings", why: "This describes the settings that you do not use." },
        { text: "Its score on later days that took no part in the choice", correct: true, why: "The choice used up the first score. This is the lesson about many tries, 19.3." },
      ],
    },
    {
      question: "Two models were compared with five large blocks and daily returns that have almost no memory. What did an embargo of 25 rows add to purging?",
      options: [
        { text: "It repaired most of the shuffled test's error", why: "Cutting in blocks did most of that, and purging the rest." },
        { text: "Nothing that could be measured", correct: true, why: "Without memory, labels that share no day are unlinked. There was nothing left to repair." },
        { text: "It made the score too low", why: "It costs a few rows. The change was within the error." },
      ],
    },
  ],
  cards: [
    { id: "20.4/cv", front: "How does cross-validation work?", back: "Cut the rows into parts. Each part is the test once, while a model is trained on the others. The score is taken over all parts." },
    { id: "20.4/purge", front: "Test rows $a$ to $b$, and the label of row $i$ uses the days $i+1$ to $i+h$. Which rows are purged?", back: "All rows with $a-h+1 \\le i \\le b+h-1$: the test itself and $h-1$ rows on each side." },
    { id: "20.4/general", front: "When do two labels with the time spans $[s, e]$ and $[s', e']$ share a day?", back: "If $s \\le e'$ and $s' \\le e$. This also covers the case that one contains the other." },
    { id: "20.4/copy", front: "What does copying the two neighbouring labels explain, if returns are independent and labels cover $h$ days?", back: "$1 - 1/h$. For 20 days 95%, with nothing to forecast." },
    { id: "20.4/embargo", front: "What does an embargo repair that purging does not?", back: "The memory of the data. Rows right after the test share no day with it, but may still be linked to it." },
    { id: "20.4/before", front: "Why is there no embargo before the test?", back: "Those labels were finished when the test began. A trader could have learned from them too." },
    { id: "20.4/choice", front: "Why is the best cross-validation score of many settings too good?", back: "It is the best of many noisy numbers. Judge the chosen setting on days that took no part in the choice." },
  ],
  model: {
    title: "Purged cross-validation",
    decision: "Which model to use, when the labels of neighbouring rows share days.",
    equation: "\\text{leave out } \\; a-h+1 \\le i \\le b+h-1+e",
    assumptions: "The label of each row has a known first and last day (reasonable). Beyond the embargo, rows are unlinked (doubtful). Rows from the future of the test describe the same world (doubtful). Rows can be shuffled (false).",
    check: "Writing down the days of each label gives the same rows, and walk-forward in scikit-learn with a gap of h − 1 agrees.",
    matters: "The length of the label, the size of the test blocks, and the memory of the data.",
    trust: "The order of two models that differ by much more than the error of the score.",
    doubt: "Any score from shuffled rows, and the best score of many settings.",
  },
};
