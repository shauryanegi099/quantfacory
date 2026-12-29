import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A rating has a true IC of 0.05. In one month of 100 unlinked shares the measured IC is −0.03. What do you conclude?",
      options: [
        { text: "The rating has stopped working", why: "One month of 100 shares has a spread of 0.10. A value below zero comes in about one month in three." },
        { text: "Almost nothing", correct: true, why: "−0.03 is 0.8 spreads below 0.05. Many months are needed before the average says something." },
        { text: "The rating should be used with the opposite sign", why: "That would follow the noise of a single month." },
      ],
    },
    {
      question: "The IC doubles in one case. In another the number of independent bets doubles. What happens to the ratio of a year?",
      options: [
        { text: "It doubles in both cases", why: "The number of bets enters through its square root." },
        { text: "It doubles in the first case and grows by the factor 1.41 in the second", correct: true, why: "The ratio is IC times the root of the breadth." },
        { text: "It grows by 1.41 in the first case and doubles in the second", why: "It is the other way round." },
      ],
    },
    {
      question: "All returns are strongly linked, because the whole market moves together. The ratings of different shares have nothing to do with each other. What are 500 shares worth, for a small IC?",
      options: [
        { text: "About one share, because the market decides", why: "Among unlinked ratings, about as many shares are held long as short. The common move cancels." },
        { text: "About 500 shares", correct: true, why: "The correlation of two bets is the product of both links, and one of them is zero." },
        { text: "That cannot be said without the size of the link", why: "Zero times any link is zero." },
      ],
    },
    {
      question: "A monthly rating is applied every week, with the same ratings all month. What happens to the ratio, before costs?",
      options: [
        { text: "It doubles, because there are four times as many bets", why: "The IC of a week is only about half that of a month, since each week holds a quarter of what the rating forecasts." },
        { text: "It stays the same", correct: true, why: "The IC falls by the root of the same factor by which the number of periods grows." },
        { text: "It halves", why: "The IC per week halves, and the root of the number of periods doubles." },
      ],
    },
    {
      question: "One share jumps by 15 usual moves. The ordinary IC of the month changes from 0.44 to −0.11, the rank IC from 0.43 to 0.35. Why do the ranks move so little?",
      options: [
        { text: "They leave out extreme values", why: "Every share counts. The jump gets the highest rank." },
        { text: "The share can only become first, and first by a lot is the same as first by a little", correct: true, why: "The highest rank is the limit of its influence." },
        { text: "They use the average of many months", why: "Both numbers are for one date." },
      ],
    },
    {
      question: "Ratings and returns are scaled to a spread of 1. For 300 shares the monthly gains, each the average of rating times return, have a spread of 0.20. What does this say?",
      options: [
        { text: "The shares are worth about 25 independent ones", correct: true, why: "The spread is about $1/\\sqrt{N_{\\text{eff}}}$, and $1/0.20^2 = 25$. Unlinked shares would give 0.058." },
        { text: "The rating is excellent, because 0.20 is large", why: "This is the spread, not the average." },
        { text: "Nothing about the links between the shares", why: "It is the most direct sign of them. Unlinked shares would give a spread near 0.058." },
      ],
    },
  ],
  cards: [
    { id: "19.6/ic", front: "What is the information coefficient of one date?", back: "The correlation, across the shares, between the signal at that date and the return that comes after it." },
    { id: "19.6/noise", front: "How large is the noise in the IC of one month with $N$ unlinked shares?", back: "About $1/\\sqrt N$. With 100 shares 0.10, twice as much as a true IC of 0.05." },
    { id: "19.6/law", front: "The fundamental law, and its conditions?", back: "IR ≈ IC × √breadth. The IC is small, the bets are independent and equally good, the holdings are in proportion to the forecast, and there are no costs." },
    { id: "19.6/product", front: "What is the correlation of two bets on two shares, for a small IC?", back: "The product $q\\,c$: correlation of the two signals times correlation of the two unexplained returns." },
    { id: "19.6/ceiling", front: "What are $N$ shares worth if all pairs of bets have the correlation $x > 0$?", back: "$N/(1+(N-1)x)$ independent shares, and never more than $1/x$." },
    { id: "19.6/rank", front: "When do ordinary and rank correlation tell different stories?", back: "When single values are extreme. The ordinary one follows their size. The ranks know only the order." },
    { id: "19.6/pieces", front: "Does cutting a monthly forecast into weeks create breadth?", back: "No. The IC of a week falls by the root of the same factor. The ratio before costs stays, and trading more often can only add costs." },
  ],
  model: {
    title: "Weak forecasts on many shares",
    decision: "Where to put the work: better forecasts, more shares, or less linked bets.",
    equation: "\\text{ratio of a year} \\approx \\rho\\sqrt{T\\,N_{\\text{eff}}}, \\quad N_{\\text{eff}} = \\frac{N}{1+(N-1)\\,q\\,c}",
    assumptions: "Small and steady IC, equal for all shares (doubtful). Holdings in proportion to the forecast, no costs (doubtful). Independent bets (false, hence the correction with q and c).",
    check: "For 1, 25 and 100 unlinked shares the simulated ratio agrees with the law. For linked bets it agrees with the corrected one.",
    matters: "The link of the forecasts q. It is the only one of the two links that you choose.",
    trust: "The direction, and the ceiling 1/(qc) for the number of shares.",
    doubt: "Any ratio computed as IC times the root of the number of shares.",
  },
};
