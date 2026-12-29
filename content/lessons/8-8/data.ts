import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Jumps come at a rate of $\\lambda = 2$ a year. What are the mean and the variance of their number in three years?",
      options: [
        { text: "Mean 6, variance 36", why: "36 is the square of the mean. For a Poisson count the variance equals the mean." },
        { text: "Mean 6, variance 6", correct: true, why: "Both are $\\lambda t = 6$, so the count is typically off by $\\sqrt 6 = 2.4$." },
        { text: "Mean 2, variance 6", why: "The rate is per year. In three years the mean is $2 \\times 3$." },
      ],
    },
    {
      question: "A price falls from 100 to 80 in one jump. What does Itô's lemma add for $f(S) = S^2$ at this moment?",
      options: [
        { text: "$f'(100) \\times (-20) = -4{,}000$", why: "That is only the slope. At a jump the whole change of $f$ counts." },
        { text: "$(-20)^2 = 400$", why: "That is the square of the jump, the part that the slope alone misses. The whole change is $-4{,}000 + 400$." },
        { text: "$80^2 - 100^2 = -3{,}600$", correct: true, why: "At a jump you take the difference of the values, without any approximation." },
      ],
    },
    {
      question: "A share falls by 10% on average at each jump, and there is one jump a year on average. Its price should grow by 5% a year on average. How fast does the smooth part grow?",
      options: [
        { text: "By about 15% a year", correct: true, why: "What the jumps take, $\\lambda k = -10\\%$ a year, must come back between them: $\\mu - \\lambda k = 15\\%$." },
        { text: "By 5% a year", why: "Then the jumps would pull the average growth down to about −5%." },
        { text: "By −5% a year", why: "The sign is turned round. The smooth part must make up for the falls." },
      ],
    },
    {
      question: "A hedger holds exactly the slope of the option in shares and adjusts every minute. The share jumps by 20%. What helps against the loss?",
      options: [
        { text: "Adjusting every second", why: "There is no moment inside the jump at which anybody could trade. The number of adjustments does not matter." },
        { text: "Another option that also gains from large moves", correct: true, why: "Its curve bends in the same way as that of the option sold. Shares alone form a straight line." },
        { text: "Nothing is needed, the slope covers it", why: "The slope covers small moves. At a jump the curve leaves its tangent." },
      ],
    },
    {
      question: "Why must the position in $\\int H\\,dM$ be known just *before* each jump?",
      options: [
        { text: "Because otherwise the integral has no value", why: "The sum over finitely many jumps would still have a value. It would no longer be a fair game." },
        { text: "Because prices are not known at a jump", why: "They are known right after it. The question is what the trader may use." },
        { text: "Because somebody who may choose at the moment of the jump could take only the good ones", correct: true, why: "Then every jump would be a gain, and the average of the game would not be zero." },
      ],
    },
    {
      question: "Two shares have the same yearly volatility. One has jumps, the other has not. What differs?",
      options: [
        { text: "The jumping one is quieter on most days and worse on a few", correct: true, why: "Part of its variance sits in rare large moves, so less is left for ordinary days." },
        { text: "Nothing that matters, risk is volatility", why: "In the example of the lesson the reserve for one hedged call is about five times as large with jumps." },
        { text: "The jumping one has the higher average growth", why: "The average growth is set by $\\mu$. Jumps are compensated in it." },
      ],
    },
  ],
  cards: [
    { id: "8.8/lemma", front: "Itô's lemma when the path has finitely many jumps?", back: "The usual rule for the smooth part, plus the full change $f(X_s) - f(X_{s-})$ at every jump. No slope, no half square at the jump." },
    { id: "8.8/count", front: "Mean and variance of the number of jumps up to time $t$?", back: "Both $\\lambda t$, for a Poisson process with the constant rate $\\lambda$." },
    { id: "8.8/compensated", front: "Turn a sum of random jumps $J_i$ into a martingale.", back: "Subtract $\\lambda t\\,\\mathbb E[J]$. Conditions: Poisson times, jumps with a finite mean, independent of the times." },
    { id: "8.8/drift", front: "Why does a share price with jumps carry $-\\lambda k$ in its drift?", back: "So that the average price grows by $\\mu$. $k = \\mathbb E[e^J] - 1$ is the average relative change at a jump." },
    { id: "8.8/before", front: "Which value of the position counts at a jump?", back: "The one just before it. A position chosen at the moment of the jump could pick only the good jumps." },
    { id: "8.8/distant", front: "What do jumps add to the equation for an expected value $f$?", back: "$\\lambda\\,\\mathbb E[f(x+J) - f(x)]$. It compares $f$ with its values at distant points, not only right beside $x$." },
    { id: "8.8/hedge", front: "Why does hedging more often not help against jumps?", back: "At a jump there is no moment to trade in. The curve of the option lies above its tangent, and the seller loses the difference." },
  ],
  model: {
    title: "A share that jumps",
    decision: "How large a reserve one hedged short call needs, and whether to sell it.",
    equation: "\\frac{dS}{S_-} = (\\mu - \\lambda k)\\,dt + \\sigma\\,dB + (e^J - 1)\\,dN",
    assumptions: "Jumps come at a constant rate, independent of everything else (doubtful). Log jumps are normal (doubtful). The volatility between jumps is constant (false).",
    check: "Mean and variance of the count, mean price and a known option price within three standard errors. Itô's lemma with the jump term on one path.",
    matters: "The number and the size of the jumps. The volatility alone says little about the reserve.",
    trust: "That a hedge in shares does not cover jumps, however often it is adjusted.",
    doubt: "The rate and the average size of the jumps: ten years of data contain only a few.",
  },
};
