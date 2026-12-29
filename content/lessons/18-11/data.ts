import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The average excess over a threshold grows by 5,000 when the threshold grows by 10,000, again and again. Which shape does the tail have?",
      options: [
        { text: "One half", why: "The slope is $\\xi/(1-\\xi)$. With $\\xi = 1/2$ it would be 1." },
        { text: "One third", correct: true, why: "$\\xi/(1-\\xi) = 1/2$ gives $\\xi = 1/3$, a power law with exponent 3." },
        { text: "Zero", why: "With shape 0 the average excess does not depend on the threshold at all." },
        { text: "One fifth", why: "With $\\xi = 1/5$ the slope would be 1/4." },
      ],
    },
    {
      question: "What does the theorem of Pickands, Balkema and de Haan tell you?",
      options: [
        { text: "The form of the curve beyond a high threshold", correct: true, why: "It is a generalised Pareto curve. The scale, the shape and the height of the threshold must come from data and judgement." },
        { text: "How high the threshold must be", why: "The theorem speaks about a limit. It does not say when you are close enough." },
        { text: "The largest loss that can happen", why: "Only a shape below 0 has a largest loss, and the shape must be estimated." },
      ],
    },
    {
      question: "Two teams fit a tail to the same ten years. One uses the worst 20% of the days, the other the worst 2%. What do you expect?",
      options: [
        { text: "The 20% team is right, because it has ten times as many losses", why: "More losses make the answer steadier. But the everyday losses among them pull it in the wrong direction." },
        { text: "Both get the same, because the theorem holds for every threshold", why: "It holds in the limit of a high threshold." },
        { text: "The 20% answer is steadier and too small, the 2% answer closer to the truth in the middle and very uncertain", correct: true, why: "In the test with 600 records the middle answer was 74,000 against 84,000, for a truth of 92,000, and the range was more than twice as wide for 2%." },
      ],
    },
    {
      question: "You have eight years of independent daily losses. How likely is it that the worst of them is beaten within the next two years?",
      options: [
        { text: "20%", correct: true, why: "The worst of all ten years is equally likely to be any day, and two of the ten years are new." },
        { text: "25%", why: "This is new days over old days. The worst day of all can also be one of the new ones, so divide by all ten years." },
        { text: "50%", why: "That would need as many new days as old ones." },
        { text: "It depends on how fat the tails are", why: "For independent days from one distribution it does not. Only the size of the new record depends on the tail." },
      ],
    },
    {
      question: "What does a reverse stress test start with?",
      options: [
        { text: "A crisis of the past", why: "That is the first kind of stress test, history applied to today's book." },
        { text: "The volatility of the last year", why: "It is used on the way, to compare how likely moves are. It is not the starting point." },
        { text: "The loss that would end the desk", correct: true, why: "From there you look for the most likely move that causes it, and for the story behind that move." },
      ],
    },
    {
      question: "A record of ten years shows no jump. A tail is fitted with great care. Why can the loss of one day in forty years still be far too small?",
      options: [
        { text: "The error of the fit is always in this direction", why: "It can go both ways. In the test some answers were twice the truth." },
        { text: "A danger that never showed up leaves no trace in the fit", correct: true, why: "With 0.1 jumps a year, 37% of all records of ten years hold none. The fit then describes a world without jumps." },
        { text: "The threshold was too high", why: "A high threshold widens the range. It does not hide a jump that is in the data." },
      ],
    },
  ],
  cards: [
    { id: "18.11/curve", front: "Which curve do excesses over a high threshold follow?", back: "The generalised Pareto: $\\mathbb P(L - u > y \\mid L > u) \\approx (1 + \\xi y/\\beta)^{-1/\\xi}$, and $e^{-y/\\beta}$ for $\\xi = 0$." },
    { id: "18.11/shape", front: "What does the shape $\\xi$ of a tail say?", back: "Above 0: power law with exponent $1/\\xi$. At 0: the excesses fall like an exponential, as for a bell curve. Below 0: there is a largest loss." },
    { id: "18.11/far", front: "The loss that is passed with a small chance $p$?", back: "$x_p = u + \\frac\\beta\\xi\\bigl[(p/p_u)^{-\\xi} - 1\\bigr]$, where $p_u$ is the share of days beyond the threshold $u$." },
    { id: "18.11/line", front: "How do you read the shape from average excesses?", back: "They lie on a straight line in the threshold, with slope $\\xi/(1-\\xi)$." },
    { id: "18.11/error", front: "How uncertain is the shape from $m$ excesses?", back: "Standard error about $(1+\\xi)/\\sqrt m$. With 125 losses that is 0.11, and the far loss is uncertain by a factor." },
    { id: "18.11/record", front: "How likely is it that $m$ new days beat the worst of $n$ old ones?", back: "$m/(n+m)$ for independent days from one distribution." },
    { id: "18.11/reverse", front: "The most likely move that costs a book $w$ the loss $K$?", back: "$-K\\,\\Sigma w/(w^\\top\\Sigma w)$, at $K/\\sqrt{w^\\top\\Sigma w}$ standard deviations. It is the answer of a reverse stress test." },
  ],
  model: {
    title: "Tail beyond a threshold, and reverse stress test",
    decision: "How much cash to hold for a day that no record has, and which position could end the desk.",
    equation: "x_p = u + \\frac\\beta\\xi\\Bigl[\\Bigl(\\frac p{p_u}\\Bigr)^{-\\xi} - 1\\Bigr]",
    assumptions: "Excesses follow a generalised Pareto curve (reasonable). The threshold is high enough (doubtful). Days are independent (false). The coming years are like the past ones (doubtful).",
    check: "The fit by hand equals SciPy's. The spread of the shape over many records follows (1 + ξ)/√m.",
    matters: "The share of the days that count as the tail, and whether the record has seen a bad time.",
    trust: "For losses a little beyond the record, as a range, and for the weak side of a book.",
    doubt: "A single number for one day in forty years, and any fit to a quiet record.",
  },
};
