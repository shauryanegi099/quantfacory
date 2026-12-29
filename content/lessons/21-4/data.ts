import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A pricer passes the test with share 100, strike 100 and a term of one year. What do you know?",
      options: [
        { text: "It is right for this example", correct: true, why: "And for nothing else yet. In this case $T$, $\\sqrt T$ and 1 are the same number, so several mistakes cannot show." },
        { text: "It is right for all options with a term of one year", why: "With share equal to strike, a mix-up of the two is invisible. Another strike may be wrong." },
        { text: "It is right, because a wrong formula would not give 10.45", why: "Four of the eight broken pricers in this lesson give exactly 10.45 here." },
      ],
    },
    {
      question: "You halve the step of a method that should have order 2. The error falls from 0.080 to 0.040. What does this tell you?",
      options: [
        { text: "All is well, the error becomes smaller", why: "It does, but too slowly. A method of order 2 should have reached about 0.020." },
        { text: "The step is still too large to say anything", why: "That can happen for very large steps. Then you halve again. A ratio that stays at 2 is a sign of a mistake." },
        { text: "The method behaves like order 1, so look for a mistake", correct: true, why: "The ratio is 2 and not 4. A single wrong point or weight often costs exactly one order." },
      ],
    },
    {
      question: "85 right tests with a limit of 3 standard errors run each night with new random numbers. Why is one of them red about every fifth night?",
      options: [
        { text: "Each test has a small chance to fail, and there are 85 chances", correct: true, why: "$1 - 0.9973^{85} = 0.205$. One test alone would be red once in a year." },
        { text: "The random numbers are of poor quality", why: "Perfect random numbers do the same. A value more than 3 errors away has probability 0.27%, and it happens." },
        { text: "One of the functions must be wrong now and then", why: "All functions are right here. The alarms come from chance alone." },
      ],
    },
    {
      question: "You add the line data/raw/* to .gitignore. A file in that folder was committed last week. What happens to it?",
      options: [
        { text: "Git forgets it from now on", why: "The line only keeps out files that git does not know yet. This one is known." },
        { text: "Git goes on tracking it, and it stays in the history", correct: true, why: "You have to remove it from git yourself, and old commits still contain it. `git ls-files data` shows it." },
        { text: "The next commit fails with an error", why: "Git says nothing. That is why the command `git check-ignore -v` is worth knowing." },
      ],
    },
    {
      question: "How does a reader know that your plan was written before the results?",
      options: [
        { text: "From the date of the commit", why: "The date comes from your computer and can be set by hand." },
        { text: "From a time stamp that somebody else keeps", correct: true, why: "You cannot change it later. That is what a public registry is for." },
        { text: "From the fingerprint of the commit", why: "The fingerprint proves the content and the order. It does not say when the commit was made." },
      ],
    },
    {
      question: "Two readers search a program for mistakes. Each finds 10, and 8 are the same. The estimate is 10 × 10 / 8 = 12.5. How should you read it?",
      options: [
        { text: "As a number that is more likely too low than too high", correct: true, why: "Mistakes that are hard to see are missed by both, and they leave no trace in the three counts." },
        { text: "As an upper limit", why: "It would be too high only if the readers find different kinds of mistakes. Usually both see the easy ones." },
        { text: "As the number of mistakes that are left", why: "It estimates all of them. Twelve were seen, so it says that about half a mistake is left." },
      ],
    },
  ],
  cards: [
    { id: "21.4/awkward", front: "Why is a call with share = strike = 100 and a term of one year a poor only test?", back: "$T = \\sqrt T = 1$, and share and strike cannot be told apart. In the lesson, four of eight planted mistakes stayed invisible." },
    { id: "21.4/sources", front: "Name six sources of known answers for a numerical function.", back: "Another method, limits, symmetries, directions, the order of convergence, and made-up data with a known truth." },
    { id: "21.4/order", front: "You halve the step. By which factor should the error of a method of order $q$ fall?", back: "By $2^q$. Order 1 gives 2, and order 2 gives 4. A wrong ratio is a sign of a mistake, even if the error is small." },
    { id: "21.4/alarm", front: "$m$ right tests each fail with probability $p$. How often does at least one fail?", back: "With probability $1 - (1-p)^m$. For 85 tests at 3 standard errors that is 20.5%." },
    { id: "21.4/halving", front: "Something broke within the last $n$ versions. How many looks does it take to find the version?", back: "At most $\\lceil \\log_2 n \\rceil$, always at the middle of what is left. In git: `git bisect`." },
    { id: "21.4/result", front: "What must be written beside a result so that it can be made again?", back: "The fingerprint of the data, the seed, the versions of the packages and the commit of the code." },
    { id: "21.4/red-first", front: "Why should a test be red once before it is green?", back: "Only then has it shown that it can tell right from wrong. Write it before the function, or plant a mistake." },
  ],
  model: {
    title: "A set of tests as a net for mistakes",
    decision: "Whether the tests are good enough to use the function.",
    equation: "\\mathbb{P}(\\text{false alarm}) = 1 - (1 - p)^m, \\qquad \\widehat N = \\frac{a\\,b}{g}",
    assumptions: "A right function passes every test (reasonable). The planted mistakes are like the ones that people make (doubtful). All mistakes are equally easy to find (false).",
    check: "The right pricer passes all six tests. Eight versions with planted mistakes are all caught, but only four of them by the first test.",
    matters: "The limit of a test with chance in it. Too narrow gives false alarms, too wide lets mistakes pass. More paths help with both.",
    trust: "The tests, for the kinds of mistakes that have turned them red.",
    doubt: "The number of green tests, and any estimate of the mistakes that are left. In the made-up review it says 26, and there are 40.",
  },
};
