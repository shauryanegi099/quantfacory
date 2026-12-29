import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "In every single future, $X_n$ is 0 from some $n$ on. What do you know about $\\mathbb E[X_n]$?",
      options: [
        { text: "It tends to 0", why: "That is the step that needs a reason. A cost of $n$ with chance $1/n$ disappears in every future, and its average stays 1." },
        { text: "Nothing yet, without a further condition", correct: true, why: "With a lid $Y \\ge |X_n|$ that has a finite average, it would tend to 0. Without one, the mass can escape into ever rarer and larger values." },
        { text: "It is 0 from some n on", why: "The $n$ at which a future reaches 0 differs from future to future. At any fixed $n$ some futures may still carry a cost." },
      ],
    },
    {
      question: "$\\mathbb P(|X_n - X| > \\varepsilon) \\to 0$ for every $\\varepsilon > 0$. What does this **not** promise?",
      options: [
        { text: "That along one future the misses come to an end", correct: true, why: "The cleaning machine passes every house again and again, although the chance on each single night goes to 0. Only convergence almost surely rules that out." },
        { text: "That a miss by more than 0.01 is unlikely for large n", why: "This is what it promises. Take $\\varepsilon = 0.01$." },
        { text: "That the distributions of the X's settle", why: "Convergence in probability does give convergence in distribution." },
      ],
    },
    {
      question: "Which condition lets you move the limit inside the average in the dominated convergence theorem?",
      options: [
        { text: "Every X has a finite average", why: "In the park every $X_n$ has the average 1, and the swap still fails. The finite averages must come from **one** quantity that covers all $X_n$." },
        { text: "For each n there is a bound on the X with that number", why: "$X_n \\le n$ is such a bound, one for each $n$. The lid may not depend on $n$." },
        { text: "One Y with a finite average covers all of them", correct: true, why: "$|X_n| \\le Y$ for all $n$ at once, and $\\mathbb E[Y] < \\infty$. The finite average is used when $\\mathbb E[2Y]$ is subtracted from both sides." },
      ],
    },
    {
      question: "Fatou's lemma, for $X_n \\ge 0$, says that the average of the limit is …",
      options: [
        { text: "at most the lower limit of the averages", correct: true, why: "Mass can be lost on the way, as in the park, where $0 \\le 1$. It cannot appear out of nothing." },
        { text: "at least the lower limit of the averages", why: "The park shows the opposite: the limit is 0, and the averages are 1." },
        { text: "equal to the lower limit of the averages", why: "Equality needs more, such as a climbing sequence or a lid." },
      ],
    },
    {
      question: "Moving the start by 0.01 changes the payout of a digital option in 20 of 100,000 simulated futures. What does that say about the hedge?",
      options: [
        { text: "It is zero, up to simulation noise", why: "Each of the 20 futures changes by 1, and dividing by 0.01 makes 100. Averaged over 100,000, that is about 0.02, and not 0." },
        { text: "The simulation has a bug", why: "It works as it should. Only paths that end just below the strike can cross it." },
        { text: "It is not zero, and this estimate of it is noisy", correct: true, why: "The whole slope rests on about 20 paths, so its error is about $1/\\sqrt{20}$, or 22%. A larger raise gives a steadier answer." },
      ],
    },
    {
      question: "Costs $Y_1, Y_2, \\dots$ are never negative, and depend on each other in an unknown way. Is $\\mathbb E\\bigl[\\sum_k Y_k\\bigr] = \\sum_k \\mathbb E[Y_k]$, for infinitely many of them?",
      options: [
        { text: "Only if they are independent", why: "Averages of sums never need independence. Variances of sums do." },
        { text: "Yes, by monotone convergence", correct: true, why: "The partial sums climb because nothing is negative. Both sides may be infinite, and then they are infinite together." },
        { text: "Only if the sum on the right is finite", why: "If it is infinite, the average of the total is infinite too. The equation still holds." },
      ],
    },
  ],
  cards: [
    { id: "5.4/kinds", front: "Name the four kinds of convergence, and say what each one compares.", back: "**Almost surely:** each future settles. **On average:** the average distance goes to 0. **In probability:** the chance of a miss goes to 0. **In distribution:** only the chances of values settle." },
    { id: "5.4/arrows", front: "Which kind of convergence gives which?", back: "Almost surely gives in probability. Mean square gives on average, which gives in probability. In probability gives in distribution. Apart from combining these, no other arrow holds in general." },
    { id: "5.4/escape", front: "Give a sequence that goes to 0 in every future while its average stays 1.", back: "$X_n = n$ if $U < 1/n$, and 0 otherwise, with one $U$ strictly between 0 and 1, all values equally likely." },
    { id: "5.4/monotone", front: "State the monotone convergence theorem.", back: "If $0 \\le X_1 \\le X_2 \\le \\cdots$ almost surely and $X$ is the limit, then $\\mathbb E[X_n] \\to \\mathbb E[X]$. Both may be infinite." },
    { id: "5.4/dominated", front: "State the dominated convergence theorem.", back: "If $X_n \\to X$ almost surely (or in probability), $|X_n| \\le Y$ for all $n$, and $\\mathbb E[Y] < \\infty$, then $\\mathbb E|X_n - X| \\to 0$, and so $\\mathbb E[X_n] \\to \\mathbb E[X]$." },
    { id: "5.4/fatou", front: "What does Fatou's lemma say in words, and what does it need?", back: "In the limit an average can lose mass but not gain it: $\\mathbb E[\\liminf X_n] \\le \\liminf \\mathbb E[X_n]$. It needs $X_n \\ge 0$." },
    { id: "5.4/digital", front: "Why is the hedge of a digital option not the average of the slopes of the single paths?", back: "Each single path has slope 0. A few paths near the strike change by $1/h$, and no lid with a finite average covers that for all $h$. So the limit may not go inside." },
  ],
  model: {
    title: "The hedge of a contract from simulated futures",
    decision: "How many shares to hold against a sold call or a sold bet, and how far to raise the starting price when that number is simulated.",
    equation: "\\Delta_h = e^{-rT}\\,\\mathbb E_{\\mathbb Q}\\!\\left[\\frac{f((S+h)G) - f(SG)}{h}\\right], \\qquad S_T = S\\,G",
    assumptions: "The same random numbers before and after the raise (reasonable). Hedging without costs (doubtful). Bell-shaped log returns with one volatility (false).",
    check: "Both slopes agree with exact areas within 3 standard errors. Taking the limit on each path first works for the call and gives 0 for the bet.",
    matters: "The time left, then the volatility. For the simulation, the size of the raise.",
    trust: "The limit inside the average for payouts without a jump, because a lid with a finite average exists.",
    doubt: "Any slope of a payout that jumps, close to the end and close to the strike. It rests on very few paths and on the exact shape of the density there.",
  },
};
