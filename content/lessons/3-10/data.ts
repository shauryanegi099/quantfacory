import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You regress the price level of one share on that of another. R² is 0.7 and the t ratio is 25. What do you know?",
      options: [
        { text: "The two are linked with near certainty", why: "Unrelated random walks give such numbers all the time. The t ratio assumes errors that are not linked from day to day." },
        { text: "Very little, until you look at the changes or test the gap", correct: true, why: "For wandering series these numbers are large with or without a link." },
        { text: "The first share is 70% of the second", why: "R² is a share of variance explained and says nothing about the size of one price against the other." },
      ],
    },
    {
      question: "Why does the Dickey-Fuller test need its own table?",
      options: [
        { text: "For a random walk, the ratio is not centred on zero", correct: true, why: "Its average is about $-1.5$ when a constant is fitted, so $-1.65$ is an ordinary value." },
        { text: "Because prices have fat tails", why: "Fat tails matter little here in long samples, as long as the variance is finite. The table is different even with perfectly normal shocks." },
        { text: "Because the samples are small", why: "The difference does not go away with more data. The limit stays near $-2.86$ for any long sample." },
      ],
    },
    {
      question: "A test on one year of data does not reject the random walk. What follows?",
      options: [
        { text: "The series is a random walk", why: "With $\\varphi = 0.97$ the test finds the pull in only about one year out of five." },
        { text: "The data cannot tell a slow pull from none", correct: true, why: "No evidence of a pull is not evidence that there is none. The pull may be too slow for this sample." },
        { text: "The test was done wrong", why: "Failing to reject is a normal result for a correct test when the pull is slow." },
      ],
    },
    {
      question: "Two series are cointegrated. What does that say?",
      options: [
        { text: "Their daily changes are highly correlated", why: "That is a different thing. Changes can be highly correlated while the levels drift apart for ever." },
        { text: "Both series are stationary", why: "Then there would be nothing special about a stationary combination. The word is for series that wander." },
        { text: "Both wander, and one combination of them does not", correct: true, why: "The gap $Y - \\beta X$ is stationary, so the two cannot drift apart without limit." },
      ],
    },
    {
      question: "Why is the 5% limit for the gap of a fitted pair, $-3.36$, stricter than the one for a single series, $-2.87$?",
      options: [
        { text: "Because two series contain twice the noise", why: "The size of the noise cancels in the ratio. The reason is how the gap was made." },
        { text: "Because the slope was chosen to make the gap small", correct: true, why: "Least squares picks the calmest gap it can find. Luck gets a head start, and the limit has to take it back." },
        { text: "Because pairs are traded more often", why: "Trading plays no part in the table. It comes from random walks alone." },
      ],
    },
    {
      question: "You test all pairs of 40 unrelated shares at 5% with the correct table. How many links do you expect to find?",
      options: [
        { text: "39", correct: true, why: "There are $40 \\times 39/2 = 780$ pairs, and 5% of them is 39." },
        { text: "2", why: "That is 5% of 40. But you test pairs, and there are 780 of them." },
        { text: "None, if the table is right", why: "The right table makes each single test honest. It does not protect a search." },
      ],
    },
  ],
  cards: [
    { id: "3.10/unit-root", front: "What is a unit root?", back: "The case $\\varphi = 1$ in $X_t = \\varphi X_{t-1} + \\varepsilon_t$. Shocks are never forgotten. The changes are stationary, the level is not." },
    { id: "3.10/spurious", front: "What happens if you regress one random walk on an unrelated one?", back: "The usual test sees a link in 85 of 100 cases with 250 days, and in 93 with 1,000. The t ratio grows like $\\sqrt n$." },
    { id: "3.10/df", front: "How does the Dickey-Fuller test work?", back: "Regress $X_t - X_{t-1}$ on $X_{t-1}$ with a constant. A ratio below about $-2.87$ speaks against a random walk, at 5% and 250 days. Without a constant, or with a trend, the limit is another one." },
    { id: "3.10/power", front: "What does it mean if the Dickey-Fuller test does not reject?", back: "Either there is no pull, or it is too slow for the sample. With $\\varphi = 0.97$ and 250 days it finds the pull in 21 of 100 cases." },
    { id: "3.10/coint", front: "When are $X$ and $Y$ cointegrated?", back: "Each of them has a unit root, and $Y - \\beta X$ is stationary for some $\\beta$. That $\\beta$ is the only one." },
    { id: "3.10/two-step", front: "What are the two steps, and which limit applies?", back: "Fit $Y$ on $X$, then run Dickey-Fuller on the gap. The 5% limit is about $-3.36$, because the slope was fitted to make the gap calm." },
    { id: "3.10/search", front: "How many links do you find among $k$ unrelated series?", back: "On average $0.05 \\times \\frac{k(k-1)}{2}$. For 20 series that is 9.5." },
  ],
  model: {
    title: "Cointegrated pair",
    decision: "Whether the gap between two prices can be expected to close, and how much to stake on it.",
    equation: "Y_t = a + \\beta X_t + u_t, \\qquad u_t = \\varphi u_{t-1} + \\varepsilon_t, \\quad |\\varphi| < 1",
    assumptions: "Each price wanders like a random walk (reasonable). The slope and the pull stay the same (doubtful). The shocks have a constant spread (doubtful). The pair was chosen before looking at the data (false after a search).",
    check: "Limits from 20,000 pairs of unrelated walks. The exact identity behind the lopsided table holds in every simulated world.",
    matters: "The half-life of the gap against the length of the data, and the number of pairs that were tried.",
    trust: "A rejection with the right table, for one pair named in advance.",
    doubt: "The best pair of a search, until new data or a reason outside the data supports it.",
  },
};
