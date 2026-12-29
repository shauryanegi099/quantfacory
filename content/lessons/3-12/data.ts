import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "How many different numbers does the covariance matrix of 100 shares hold?",
      options: [
        { text: "100", why: "That is the number of variances. There is one covariance for each pair as well." },
        { text: "5,050", correct: true, why: "100 variances and $100 \\times 99/2 = 4{,}950$ pairs. The number grows with the square of the number of shares." },
        { text: "10,000", why: "The table has 10,000 entries, but it is symmetric, so nearly every covariance stands in it twice." },
      ],
    },
    {
      question: "Every entry of the estimated table is right on average. Why does the safest mix still promise too little risk?",
      options: [
        { text: "The search goes to the places where the errors make risk look small", correct: true, why: "The lowest of many noisy numbers is too low on average. The weights are chosen to use exactly those errors." },
        { text: "Variances are estimated too low", why: "With $n-1$ in the denominator they are right on average. The trouble starts with the search." },
        { text: "Volatility rises after the choice", why: "It may, but the effect is there even when nothing changes at all, as in the lesson's simulation." },
      ],
    },
    {
      question: "You have 40 shares and 41 days, normal and independent. What does the estimated table say about the safest mix?",
      options: [
        { text: "Its risk is about right", why: "The promised variance is $(n-p)/(n-1) = 1/40$ of the lowest possible one." },
        { text: "Its risk is much too low, and the real risk is huge", correct: true, why: "On paper the variance is one fortieth of the lowest possible. In truth it has no finite average, because $n - p - 1 = 0$." },
        { text: "Nothing, because the table cannot be inverted", why: "With 41 days it can, just barely. With 40 days or fewer it cannot." },
      ],
    },
    {
      question: "What does shrinking towards the plain target do to the eigenvalues of the estimated table?",
      options: [
        { text: "It pulls all of them towards their average", correct: true, why: "Each becomes $(1-\\delta)\\ell + \\delta m$. The large ones fall, the small ones rise, and the directions stay the same." },
        { text: "It makes all of them smaller", why: "Their sum, the total variance, stays the same. Some must rise when others fall." },
        { text: "It turns the directions towards the market", why: "The plain target has no direction of its own, so the directions do not change." },
      ],
    },
    {
      question: "The luck in the table is 30 units, the squared distance between target and truth is 90. What share should you replace?",
      options: [
        { text: "33%", why: "That is 30 divided by 90. The formula divides by the sum of both." },
        { text: "75%", why: "This is the weight of the data. The share that is replaced is luck over the sum." },
        { text: "25%", correct: true, why: "$30/(30+90)$. The more luck and the closer the target, the more you replace." },
      ],
    },
    {
      question: "You have four times as many days. What happens to the best share to replace, if it was small already?",
      options: [
        { text: "It falls to about a quarter", correct: true, why: "The luck falls like $1/n$, and the distance of the target does not change. When luck is small next to it, the share is close to their ratio." },
        { text: "It falls to about a half", why: "A standard error halves. The formula counts *squared* errors, and these fall to a quarter." },
        { text: "It stays, because the target is the same", why: "The target is the same, but the estimate you mix it with has become better." },
      ],
    },
  ],
  cards: [
    { id: "3.12/count", front: "How many numbers are there in a covariance matrix of $p$ shares?", back: "$p(p+1)/2$. With 50 shares that is 1,275, and 60 days bring only 3,000 observations." },
    { id: "3.12/paper", front: "Why is the lowest-risk portfolio worse than it looks?", back: "The search uses the errors of the table. On average the variance **on paper is below** the lowest possible one, and the **real variance is above** it." },
    { id: "3.12/factors", front: "By which factors, for $p$ shares and $n$ independent normal days?", back: "On paper $\\frac{n-p}{n-1}$, in truth $\\frac{n-2}{n-p-1}$ times the lowest possible variance, on average. ($n > p+1$, averages estimated from the same days.)" },
    { id: "3.12/shrink", front: "What is shrinkage of a covariance matrix?", back: "$(1-\\delta)S + \\delta T$: mix the noisy estimate with a simple target that has no noise." },
    { id: "3.12/best", front: "What is the best share $\\delta$ to replace?", back: "$\\frac{\\text{luck}}{\\text{luck} + \\text{difference}}$, for a fixed target. Luck: average squared error of $S$. Difference: squared distance of the target from the truth." },
    { id: "3.12/own", front: "What does the plain target do to the eigenvalues?", back: "It pulls each one towards their average: $(1-\\delta)\\ell_k + \\delta m$. No direction looks free of risk any more." },
    { id: "3.12/rank", front: "What happens when there are at least as many shares as days?", back: "Some portfolios show no risk at all in the sample. The table has zero eigenvalues and cannot be inverted." },
  ],
  model: {
    title: "Shrunk covariance matrix",
    decision: "Which weights to hold when the table comes from few days.",
    equation: "\\hat\\Sigma = (1-\\delta)S + \\delta\\,m I, \\qquad \\delta^* = \\frac{\\mathbb E\\lVert S-\\Sigma\\rVert^2}{\\mathbb E\\lVert S-\\Sigma\\rVert^2 + \\lVert mI-\\Sigma\\rVert^2}",
    assumptions: "The estimate is right on average (reasonable). The days are independent draws from one table (doubtful). Normal returns, for the exact luck (false). The target is close to the truth (false, and it helps anyway).",
    check: "2,000 made-up samples give the promised and the real variance of the formulas. A search over all shares finds the same best share.",
    matters: "The number of shares against the number of days, and whether anything is replaced at all.",
    trust: "The weights from a shrunk table over those from the raw one.",
    doubt: "The risk that any table promises for a portfolio chosen with it.",
  },
};
