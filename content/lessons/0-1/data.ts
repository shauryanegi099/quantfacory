import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A share falls 20%. What rise brings it back to where it was?",
      options: [
        { text: "20%", why: "A 20% rise on 80 is only 16, which gives 96. The rise is a share of the smaller number." },
        { text: "25%", correct: true, why: "From 80 back to 100 is 20 on top of 80, so 25%. In logs the two moves are equal and opposite: $\\log 0.8 = -\\log 1.25$." },
        { text: "40%", why: "That takes 80 to 112, which is further than you started. Doubling the percentage has no reason behind it." },
      ],
    },
    {
      question: "You have daily log returns for a year. How do you get the log return of the whole year?",
      options: [
        { text: "Add them", correct: true, why: "Each one is $\\log P_t - \\log P_{t-1}$. When you add them, everything between the first and the last price cancels." },
        { text: "Add 1 to each, multiply, take away 1", why: "That is the rule for simple returns. Log returns have turned the multiplying into adding already." },
        { text: "Take their average", why: "The average is the log return of a typical day. The year is the sum, 252 times larger." },
      ],
    },
    {
      question: "Half your money is in A, which doubles. Half is in B, which halves. What is the return of the portfolio?",
      options: [
        { text: "0%, because the log returns cancel", why: "Log returns of different holdings do not add up. $+0.693$ and $-0.693$ cancel for one holding over time, not for two holdings at once." },
        { text: "50%", why: "This adds up the two halves of A's gain and forgets B's loss, which takes away 25% of the money." },
        { text: "25%", correct: true, why: "50 becomes 100 and 50 becomes 25, so 100 becomes 125. Across holdings, simple returns are the ones that average: $0.5\\times 100\\% + 0.5\\times(-50\\%)$." },
      ],
    },
    {
      question: "A loan charges 18% a year, and adds the interest every month. The bank changes to adding it every day. What happens to a debt of 1,000 after a year?",
      options: [
        { text: "It grows by about 1.54 more", correct: true, why: "Monthly gives 1,195.62 and daily gives 1,197.16. Once payments are frequent, more of them add almost nothing, because the limit is $e^{0.18}$." },
        { text: "It grows about 30 times faster", why: "There are 30 times more payments, but each is 30 times smaller. Only the interest on interest changes." },
        { text: "Nothing, 18% is 18%", why: "Interest added sooner earns interest sooner. The effect is small here, but it is not zero." },
      ],
    },
    {
      question: "A model says that a jump has a log size of $-0.69$. How much of its value does the price lose?",
      options: [
        { text: "69%", why: "This reads a log return as if it were a simple one. For moves this large the two are far apart." },
        { text: "About 50%", correct: true, why: "$e^{-0.69}\\approx 0.50$, so half the value is left. Always turn a log return back with the exponential before you quote it." },
        { text: "About 31%", why: "This is $1-0.69$. The share that is left is $e^{-0.69}$, not $1 - 0.69$." },
      ],
    },
  ],
  cards: [
    { id: "0.1/definitions", front: "A price goes from $P_0$ to $P_1$. Give the simple return and the log return.", back: "Simple: $R = P_1/P_0 - 1$. Log: $r = \\log(P_1/P_0) = \\log(1+R)$." },
    { id: "0.1/add", front: "Which returns add up over time, and which add up across the holdings of a portfolio?", back: "**Log returns** over time. **Simple returns**, weighted by the money at the start, across holdings." },
    { id: "0.1/pair", front: "A price rises by $x$ and then falls by $x$. What is left, and why?", back: "$(1+x)(1-x) = 1 - x^2$. The cost grows with the **square** of the move." },
    { id: "0.1/gap", front: "How far apart are a simple return $R$ and its log return, for a small move?", back: "About $R^2/2$, and the log return is always the smaller one." },
    { id: "0.1/e", front: "What does $(1+r/n)^n$ tend to as $n$ grows, and what does it mean for money?", back: "$e^r$. It is the value of 1 after a year when interest at rate $r$ is added at every instant." },
    { id: "0.1/average", front: "A fund returns +30% and −20% in turn. Why is \"5% a year on average\" misleading?", back: "Two years multiply the money by $1.3\\times0.8 = 1.04$. That is a growth of **1.98%** a year, not 5%." },
  ],
  model: {
    title: "Steady growth of a fund",
    decision: "Which one number to quote for a fund's past growth, so that nobody expects more money than there was.",
    equation: "P_T = P_0\\,e^{\\,r_1 + r_2 + \\cdots + r_T} = P_0\\,e^{\\,\\bar r\\,T}, \\qquad r_t = \\log\\frac{P_t}{P_{t-1}}",
    assumptions: "The price stays above zero (reasonable for a fund). No money goes in or out (doubtful). The past growth goes on (doubtful). Growth is steady (false).",
    check: "The log returns rebuild the end value exactly. The plain average return overshoots it.",
    matters: "The yearly growth, then the size of the swings. Larger swings lower the end value even when the average return stays the same.",
    trust: "It as a record of what happened to the money.",
    doubt: "It as a forecast. After ten years at 30% volatility the growth rate is still uncertain by about 19 percentage points either way.",
  },
};
