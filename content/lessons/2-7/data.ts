import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Damages have a Pareto tail with exponent 2. Losses over 5 million happen in 1% of cases. How often do losses over 50 million happen?",
      options: [
        { text: "In 0.1% of cases", why: "That would be exponent 1: ten times larger and ten times rarer. The exponent says how many times you divide by ten." },
        { text: "In 0.01% of cases", correct: true, why: "Ten times larger is $10^2 = 100$ times rarer, wherever you start." },
        { text: "Practically never", why: "That is how a normal or exponential tail behaves. A power tail loses the same factor for every step of ten." },
      ],
    },
    {
      question: "Two models have the same volatility. One is normal, the other a Student t with 4 degrees of freedom. Which has more days beyond 1.5 standard deviations?",
      options: [
        { text: "The normal", correct: true, why: "The Student t puts its spread into rare huge days, so its ordinary days are calmer. In twenty years it has 255 such falls against 337." },
        { text: "The Student t, because its tails are heavier", why: "Heavier tails show far out. With the same volatility there must be less in between, or the spread would be larger." },
        { text: "Both the same, because volatility is the same", why: "Volatility is one number. It fixes the average squared move and not how the moves are shared out." },
      ],
    },
    {
      question: "A variable has a tail exponent of 3. Which of these exist?",
      options: [
        { text: "The mean only", why: "The variance needs the second power, and 2 is below 3, so it exists too." },
        { text: "The mean, the variance and the kurtosis", why: "The kurtosis needs the fourth power. Since 4 is above 3, that area never ends." },
        { text: "The mean and the variance", correct: true, why: "The $k$-th power has an average when $k < 3$. So $k = 1$ and $k = 2$ work, and $k = 4$ does not." },
      ],
    },
    {
      question: "You compute the kurtosis of 5,000 days from a Student t with 4 degrees of freedom and get 11. What does the number tell you?",
      options: [
        { text: "The true kurtosis is about 11", why: "There is no true kurtosis here. The area for the fourth power does not end." },
        { text: "Mostly how large the largest day in the sample was", correct: true, why: "Any finite sample gives a finite number. It is driven by one or two days, and it jumps when a larger one arrives." },
        { text: "That the sample is too small. More data will settle it", why: "More data makes it grow, with jumps. It has nothing to settle on." },
      ],
    },
    {
      question: "The largest claim in 40 years was 25 million. Years are independent and alike, and claims have a power tail. What is the chance that one of the next 10 years beats it?",
      options: [
        { text: "20%", correct: true, why: "Each of the 50 years is equally likely to hold the largest one, and 10 of the 50 lie ahead. The distribution does not matter." },
        { text: "Close to 0, since it has not happened in 40 years", why: "It is the largest *so far*. The next ten years are a fifth of all fifty, and the record can be in any of them." },
        { text: "It cannot be said without the exponent", why: "The exponent decides **by how much** a record is beaten. How often follows from symmetry alone." },
      ],
    },
    {
      question: "A Student t is a normal move with a random volatility. What does that suggest about daily returns?",
      options: [
        { text: "Heavy tails prove that returns have no pattern", why: "The other way round. If volatility changes slowly, large days come close together, and that is a pattern." },
        { text: "Calm and wild days mixed together look like heavy tails", correct: true, why: "A mixture of narrow and wide bells has a sharp peak and long tails, even if every single day is normal." },
        { text: "Every day must have infinite variance", why: "For $\\nu > 2$ the variance is finite, and each single day here is an ordinary normal." },
      ],
    },
  ],
  cards: [
    { id: "2.7/pareto", front: "What is the tail of a Pareto distribution, and what does it say in words?", back: "$\\mathbb P(X > x) = (x_m/x)^\\alpha$. Ten times larger is always $10^\\alpha$ times rarer." },
    { id: "2.7/exist", front: "When does the $k$-th moment exist for a tail exponent $\\alpha$ (or $\\nu$ for a Student t)?", back: "Exactly when $k < \\alpha$. With $\\alpha = 3$: mean and variance yes, kurtosis no." },
    { id: "2.7/beyond", front: "A Pareto loss with exponent $\\alpha > 1$ has passed the limit $u$. How large is it on average?", back: "$\\frac{\\alpha}{\\alpha-1}u$. For $\\alpha = 1.5$ that is three times the limit, however high the limit is." },
    { id: "2.7/student", front: "How do you build a Student t from normals?", back: "$T = Z/\\sqrt{V/\\nu}$, with $V$ a sum of $\\nu$ squared normals. It is a normal move with a random volatility." },
    { id: "2.7/scale", front: "What is the standard deviation of a Student t, and why must you remember it?", back: "$\\sqrt{\\nu/(\\nu-2)}$ for $\\nu > 2$. To compare it with a normal of the same volatility, divide by it first." },
    { id: "2.7/record", front: "You have seen $n$ independent, alike years. How likely is a new record in the next $m$?", back: "$\\frac{m}{n+m}$, for any continuous distribution." },
  ],
  model: {
    title: "Student t for daily moves",
    decision: "How much to hold, if a day that comes once in ten years may cost no more than a fixed sum.",
    equation: "\\text{position} = \\frac{\\text{limit}}{q_p\\,\\sigma}, \\qquad \\mathbb P(\\text{fall} > q_p\\,\\sigma) = p",
    assumptions: "The variance is finite (reasonable for index returns). Falls and rises have the same tail (doubtful). The tail exponent does not change (doubtful). Days are independent (false).",
    check: "A normal with random volatility gives the exact tail within three standard errors. With a million degrees of freedom the model turns into the normal.",
    matters: "Daily volatility most, then how rare the day is, then the degrees of freedom.",
    trust: "It for how large the rare days are, as long as the exponent comes from many years of data.",
    doubt: "It for when they come. Wild days arrive together, and the model spreads them out evenly.",
  },
};
