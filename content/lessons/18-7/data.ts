import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "An even bet wins with a chance of 60%. Which share of your wealth does the Kelly criterion stake?",
      options: [
        { text: "60%", why: "That is the chance to win. With a loss in 40% of the rounds, 60% at stake makes wealth shrink in the long run." },
        { text: "20%", correct: true, why: "For an even bet $f^* = p - q = 0.6 - 0.4$." },
        { text: "100%, the bet is good", why: "The first loss would take everything. The average is largest this way, and every single history ends at zero." },
        { text: "10%", why: "That is half of the Kelly share. It keeps about three quarters of the growth." },
      ],
    },
    {
      question: "What exactly does the theorem say about the Kelly share?",
      options: [
        { text: "It gives the largest average wealth at every date", why: "The largest average belongs to the largest stake. That average lives on a few very lucky histories." },
        { text: "It is ahead of every other rule after enough bets, and we can say how many", why: "It says that almost every history ends that way. It gives no date, and the wait can last centuries." },
        { text: "It protects from large losses", why: "In continuous time the chance to halve your wealth one day is one half." },
        { text: "Almost surely no other rule grows at a faster rate in the long run", correct: true, why: "For independent rounds with known chances, and for rules that look only at the past." },
      ],
    },
    {
      question: "A fund earns 4% above cash with 20% volatility. You hold twice your wealth in it. What is your typical growth above cash?",
      options: [
        { text: "0%", correct: true, why: "$x^* = 0.04/0.04 = 1$, and you hold twice that: $2 \\times 4\\% - \\frac12 \\times 4 \\times 4\\% = 0$." },
        { text: "8%", why: "That is the average return. Half the variance, $\\frac12(0.4)^2 = 8\\%$, must be taken off." },
        { text: "4%", why: "One time your wealth brings 4% − 2% = 2%. Twice that share does not bring more." },
      ],
    },
    {
      question: "Why does an error in the estimated average cost growth, although it is right on average?",
      options: [
        { text: "Estimates are always too high", why: "Here the estimate is unbiased. The cost appears all the same." },
        { text: "The volatility rises with the error", why: "The volatility of the fund stays what it is. Only your share in it varies." },
        { text: "The growth curve falls off on both sides of its top", correct: true, why: "Too much and too little both cost growth, so the two errors add up and do not cancel." },
      ],
    },
    {
      question: "An investor has the relative risk aversion $\\gamma = 2$ and a fund with constant average and volatility. Compared with full Kelly, the investor holds:",
      options: [
        { text: "The same, because Kelly grows fastest", why: "Growing fastest is the goal of $\\gamma = 1$. Others may give up growth for smaller swings." },
        { text: "Half as much", correct: true, why: "$\\mu/(\\gamma\\sigma^2)$ with $\\gamma = 2$ is one half of $\\mu/\\sigma^2$." },
        { text: "Twice as much", why: "More risk aversion means less at stake. Twice Kelly has more risk and no extra growth at all." },
      ],
    },
    {
      question: "The worst month in a record is −25%. What does the average of the logs say about holding four times your wealth?",
      options: [
        { text: "The growth is minus infinity: that month ends everything", correct: true, why: "$1 - 4 \\times 0.25 = 0$, and the logarithm of 0 is minus infinity." },
        { text: "It depends on the volatility", why: "The formula with the volatility cannot see this. A single month has taken the whole wealth." },
        { text: "It is fine if the average is high enough", why: "No average makes up for a factor of zero. Every later gain multiplies nothing." },
      ],
    },
  ],
  cards: [
    { id: "18.7/growth", front: "What is the growth rate of a repeated bet with the share $f$ at stake?", back: "$G(f) = \\mathbb E[\\ln(1 + fX)]$. For independent rounds, $\\frac1n\\ln(W_n/W_0) \\to G(f)$ almost surely." },
    { id: "18.7/share", front: "Kelly share of a bet that wins $b$ with chance $p$ or loses $a$ with chance $q$?", back: "$f^* = p/a - q/b$, and nothing if this is negative. For an even bet it is $p - q$." },
    { id: "18.7/fund", front: "Kelly share of a fund with average $\\mu$ above cash and volatility $\\sigma$?", back: "$x^* = \\mu/\\sigma^2$. It is the best share $\\mu/(\\gamma\\sigma^2)$ for $\\gamma = 1$. It needs constant $\\mu$ and $\\sigma$, no jumps and no costs." },
    { id: "18.7/half", front: "How much of the extra growth do half and twice the Kelly share keep?", back: "Half keeps three quarters, twice keeps nothing: $k - k^2/2$ against $\\frac12$. Exact for a fund in continuous time." },
    { id: "18.7/fastest", front: "What does \"Kelly grows fastest\" not mean?", back: "Not the largest average wealth, not ahead by a certain date, and not right for every taste. With $S = 0.4$ it takes 271 years to beat half Kelly with 95%." },
    { id: "18.7/below", front: "In continuous time and with $k$ times Kelly, how likely is it that wealth against cash ever falls to the part $y$?", back: "$y^{2/k - 1}$ for $0 < k < 2$. Full Kelly: halved one day with a chance of one half. Half Kelly: one in eight." },
    { id: "18.7/estimate", front: "Which part of an estimated Kelly share grows fastest on average?", back: "$k = S^2/(S^2 + 1/T)$ for $T$ years of data and a known volatility. With $S = 0.4$ and 25 years it is 80%." },
  ],
  model: {
    title: "The Kelly criterion",
    decision: "Which share of wealth to stake on a bet that can be repeated.",
    equation: "f^* = \\arg\\max_f\\,\\mathbb E[\\ln(1 + fX)]",
    assumptions: "The chances are known (false). Rounds are independent and alike (doubtful). The share can be reset at no cost (doubtful). Gains stay invested (reasonable).",
    check: "The search agrees with $p/a - q/b$ for three bets. A rival who changes the share is ever four times ahead in 21% of the runs, and the theorem allows 25%.",
    matters: "The estimated average. With $S = 0.4$ and ten years of data, full Kelly grows by 3% and not by 8% a year.",
    trust: "For the shape: a flat top, and nothing left at twice the best share when moves are small.",
    doubt: "As a target for the size, with an estimated edge or with a possible crash.",
  },
};
