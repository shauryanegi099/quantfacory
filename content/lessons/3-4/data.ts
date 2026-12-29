import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The belief about a share starts as Beta(12, 4). You see 6 good and 2 bad results. What happens to the best guess (the average of the belief)?",
      options: [
        { text: "It rises, because most results were good", why: "The data show 75% good, and 75% is what you expected already. Good results do not raise the guess, only results better than expected do." },
        { text: "It falls, because 6 of 8 is less than 12 of 16", why: "Both are 75%. The new belief is Beta(18, 6), with an average of 18/24." },
        { text: "It stays, and the belief gets narrower", correct: true, why: "Beta(18, 6) has the same average of 75%. It is worth 24 results in place of 16, so you are more sure of it." },
      ],
    },
    {
      question: "Skill has a standard deviation of 3 points between managers. A record has a standard error of 6 points. What weight does the record get?",
      options: [
        { text: "20%", correct: true, why: "The precisions are 1/9 and 1/36, which is 4 to 1. The record has one part in five." },
        { text: "33%", why: "This compares 3 with 6 directly. The weights go with the *squares*: 9 against 36." },
        { text: "50%", why: "Equal weights need equal precisions, so a standard error of 3 points. That takes four times as many years." },
      ],
    },
    {
      question: "A 95% confidence range for a manager's skill runs from 2% to 22%. Which sentence is right?",
      options: [
        { text: "The skill lies between 2% and 22% with a probability of 95%", why: "That is a statement about this one manager. It needs to know how skill is spread among managers, and the range does not use that." },
        { text: "A rule that builds such ranges holds the truth in 95% of samples", correct: true, why: "The promise is about the procedure, for whatever the true skill is. Whether this one range holds the truth, it does not say." },
        { text: "95% of managers have a skill in this range", why: "The range is about one manager's average. It says nothing about the others." },
      ],
    },
    {
      question: "Two analysts start from different beliefs, both with some weight on every possible value. They see the same large sample and use the same model. What happens?",
      options: [
        { text: "Their conclusions come close to each other", correct: true, why: "The weight of the data grows with the sample, and the weight of the first belief does not. In the end both follow the data." },
        { text: "Each one becomes more sure of the own view", why: "That happens to people. In Bayes' rule both multiply by the same likelihood, and it pulls both the same way." },
        { text: "They stay as far apart as at the start", why: "The first belief is a fixed amount of information, like 16 reviews. Next to 2,000 reviews it hardly counts." },
      ],
    },
    {
      question: "You pick the 20 best records out of 400. The credible ranges of these 20 still hold the truth 95% of the time. What makes that possible?",
      options: [
        { text: "They are wider than the confidence ranges", why: "Here they are narrower: 7.3 points against 19.6. Their *place* is what makes the difference." },
        { text: "The prior already contains how rare high skill is, if the prior is right", correct: true, why: "The probability is 95% for every possible record, so also for the high ones. This stands and falls with the prior." },
        { text: "Picking has no effect on any kind of range", why: "The confidence ranges of the same 20 managers hold the truth in only about 57% of cases." },
      ],
    },
    {
      question: "The averages of many funds have a variance of 40. One average has a standard error of 6. How far apart are the funds in true skill?",
      options: [
        { text: "A standard deviation of about 6.3 points", why: "That is the square root of 40. It counts luck as skill." },
        { text: "A standard deviation of 4 points", why: "$40 - 36 = 4$ is the *variance* of the skill. Take the square root." },
        { text: "A standard deviation of 2 points", correct: true, why: "If skill and luck are independent, the variances add: $40 = \\tau^2 + 36$. So $\\tau^2 = 4$." },
      ],
    },
  ],
  cards: [
    { id: "3.4/rule", front: "Say Bayes' rule for an unknown number in one line.", back: "Belief after is proportional to **likelihood × belief before**. Then rescale so that it adds up to 1." },
    { id: "3.4/beta", front: "The belief is Beta($a$, $b$). You see $k$ successes in $n$ independent tries. What is the new belief and its average?", back: "Beta($a+k$, $b+n-k$), with average $\\frac{a+k}{a+b+n}$. The first belief counts like $a+b$ tries." },
    { id: "3.4/normal", front: "The prior is normal with mean $m$ and spread $\\tau$, the average is normal with a known standard error SE. How is the best guess formed?", back: "$w\\bar x + (1-w)m$ with $w = \\frac{1/\\mathrm{SE}^2}{1/\\tau^2 + 1/\\mathrm{SE}^2}$. The precisions add up." },
    { id: "3.4/data", front: "What does the prior do with little data, and what with much?", back: "With little data it decides most of the answer. Its weight fades like $1/n$, unless it gave the truth no chance at all." },
    { id: "3.4/ranges", front: "What is the difference between a confidence and a credible range?", back: "Confidence: the *rule* holds the truth in 95% of samples, whatever the truth is. Credible: *this* range holds the truth with 95%, given the data and the prior." },
    { id: "3.4/winners", front: "Why do the confidence ranges of the best funds fail so often?", back: "The best records are partly the luckiest. The 95% is a promise about all funds and not about those chosen by their result." },
    { id: "3.4/learn", front: "How can you learn the prior from many funds?", back: "The variance of the averages is skill plus luck: $\\tau^2 + \\mathrm{SE}^2$. Subtract the known luck. This is empirical Bayes." },
  ],
  model: {
    title: "Skill of a manager from a short record",
    decision: "Whether a record is worth a fee of 2 points a year.",
    equation: "\\theta \\mid \\bar x \\sim N\\Bigl(w\\bar x + (1-w)m,\\ \\bigl(\\tfrac{1}{\\tau^2}+\\tfrac{1}{\\mathrm{SE}^2}\\bigr)^{-1}\\Bigr), \\qquad w = \\frac{1/\\mathrm{SE}^2}{1/\\tau^2+1/\\mathrm{SE}^2}",
    assumptions: "The average of the record is normal around the true skill (reasonable). We know how skill is spread among managers (doubtful). Skill is normal (doubtful). Skill does not change (false).",
    check: "A grid without formulas gives the same answer. Among two million made-up managers, those with a record near 12 have a true skill of 1.66 on average.",
    matters: "The spread of true skill between managers, then the length of the record and the measured average.",
    trust: "The direction and the rough size of the correction, also for winners picked from a long list.",
    doubt: "The forecast for the very best. If a few funds are far better than all others, a normal prior pulls them down too far.",
  },
};
