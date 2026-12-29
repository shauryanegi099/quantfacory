import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What does the likelihood of a parameter value tell you?",
      options: [
        { text: "The probability that this value is the true one", why: "This is the most common mistake. The parameter is a fixed number here, not a random one. Probabilities for parameters need a prior, and lesson 3.4 is about that." },
        { text: "How large a density the model gives to the data that came, if this value holds", correct: true, why: "The data stays fixed and the parameter is varied. Values can be compared, but the likelihood need not add up to 1 over the parameters." },
        { text: "The share of the data that the model explains", why: "The likelihood has no scale from 0 to 1. It even changes when you measure in cents and not in euros." },
      ],
    },
    {
      question: "Under which idea about the misses is the least squares line the most likely line?",
      options: [
        { text: "Independent, normal, with the same spread everywhere", correct: true, why: "Then the logarithm of the density contains the squared miss, with the same factor for every point." },
        { text: "Any misses, as long as they average zero", why: "With an average of zero, least squares is still a sensible choice. But for fat-tailed misses another line is more likely, and usually more precise." },
        { text: "Misses that are as small as possible", why: "That is the aim of every method. Squares are one way to add up misses, and they belong to the bell curve." },
      ],
    },
    {
      question: "You fit a line to 30 points. The point with the *average* $x$ is recorded 60 too high. What happens to the least squares line?",
      options: [
        { text: "The slope rises and the line tilts", why: "A point tilts the line only if it stands away from the average $x$. In the formula it is multiplied by $x_i - \\bar x$, which is zero here." },
        { text: "Nothing, because one point in 30 hardly counts", why: "The average of $y$ rises by $60/30 = 2$, and the line goes through the averages." },
        { text: "The whole line moves up by 2 and keeps its slope", correct: true, why: "$\\bar y$ rises by 2 and the slope does not change, because $x_i - \\bar x = 0$ for this point." },
      ],
    },
    {
      question: "One point has a normal miss with spread 2, another one with spread 4. How do they count in the most likely line?",
      options: [
        { text: "The first counts four times as much", correct: true, why: "The weights are $1/s^2$, so $1/4$ against $1/16$." },
        { text: "The first counts twice as much", why: "That would be the weight $1/s$. The miss is divided by $s$ *before* it is squared, so $s^2$ stands below." },
        { text: "Both count the same", why: "Then a rough guess would pull the line as hard as a careful measurement." },
      ],
    },
    {
      question: "A line fitted by least squares has misses that are negative for small $x$, positive in the middle and negative for large $x$. What do you do?",
      options: [
        { text: "Nothing, because the misses add up to zero", why: "They always do for a least squares line. That says nothing about the shape." },
        { text: "Use a likelihood with fat tails", why: "That helps against single wild values. Here the misses have a **pattern**, and no choice for the misses can bend a line." },
        { text: "Change the curve, for example to a root", correct: true, why: "The pattern says that the truth bends and the line does not. The part of the model for the average is wrong." },
      ],
    },
    {
      question: "Why does a program maximise the log-likelihood and not the likelihood?",
      options: [
        { text: "The logarithm gives a better estimate", why: "The best parameters are exactly the same, because the logarithm is an increasing function." },
        { text: "It only works for normal misses otherwise", why: "Both work for every density. The reason is the arithmetic." },
        { text: "The product of many densities becomes too small or too large for the computer", correct: true, why: "A thousand factors of 0.1 give $10^{-1000}$, which a computer stores as 0. Their logarithms add up to a harmless −2,303." },
      ],
    },
  ],
  cards: [
    { id: "1.7/line", front: "What is the slope of the least squares line?", back: "$\\hat b = \\dfrac{\\sum(x_i-\\bar x)(y_i-\\bar y)}{\\sum(x_i-\\bar x)^2}$, and the line goes through the point of the averages." },
    { id: "1.7/likelihood", front: "What is a likelihood?", back: "The density that the model gives to the data that came, as a function of the parameters. It is **not** the probability of the parameters." },
    { id: "1.7/squares", front: "Why squares?", back: "For independent normal misses with one common spread, the log-likelihood is a constant minus the sum of squares divided by $2s^2$. The most likely line has the smallest squares." },
    { id: "1.7/absolute", front: "Which misses belong to the sum of *absolute* misses?", back: "Laplace misses, whose density falls like $e^{-|m|/c}$. For a single level, the best value is then the median and not the mean." },
    { id: "1.7/leverage", front: "Which strange value turns a least squares line the most?", back: "One that stands far from the average $x$. In the middle it only lifts the line." },
    { id: "1.7/weights", front: "Points have known spreads $s_i$. How do you weigh their squares?", back: "By $1/s_i^2$. Twice the spread means a quarter of the weight." },
    { id: "1.7/pattern", front: "What do you look at after every fit?", back: "The misses against $x$. A pattern means that the curve is wrong. Single wild values are a sign that the idea about the misses is wrong." },
  ],
  model: {
    title: "A line with misses",
    decision: "What the next bill, or the next large trade, will cost.",
    equation: "y_i = a + b\\,x_i + m_i, \\qquad \\ell(a,b,s) = \\sum_i \\log f_s(y_i - a - b\\,x_i)",
    assumptions: "The average is a straight line (doubtful: costs of trading bend). Misses are independent (reasonable for single visits). They are normal (false for trades). They have one spread (doubtful).",
    check: "Formula, linear algebra, downhill steps and maximum likelihood give the same line. The spread of the slope over 20,000 fresh data sets agrees with the formula.",
    matters: "One strange value far from the middle, if misses are taken as normal. With fat-tailed misses it hardly mattered in our example.",
    trust: "Predictions inside the range of the data, after a look at the misses.",
    doubt: "Predictions outside that range, and the meaning of a and b when the misses show a pattern.",
  },
};
