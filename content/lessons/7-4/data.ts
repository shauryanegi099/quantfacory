import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What is $d(B_t^3)$?",
      options: [
        { text: "$3B_t^2\\,dB_t$", why: "That is school calculus. The cube bends, so half the second derivative times $dt$ is missing." },
        { text: "$3B_t^2\\,dB_t + 6B_t\\,dt$", why: "The second derivative is $6B$, but Itô's lemma takes half of it." },
        { text: "$3B_t^2\\,dB_t + 3B_t\\,dt$", correct: true, why: "$f' = 3x^2$ and $\\frac12f'' = 3x$." },
      ],
    },
    {
      question: "$X$ has no drift: $dX = b\\,dB$ with $b \\neq 0$. For which function does $f(X)$ have no drift either?",
      options: [
        { text: "$f(x) = 5x - 3$", correct: true, why: "A straight line has $f'' = 0$. Only the noise part is left." },
        { text: "$f(x) = \\log x$", why: "The logarithm bends downwards, so $f(X)$ drifts downwards." },
        { text: "$f(x) = x^2$", why: "The square bends upwards. Its drift is $b^2$." },
      ],
    },
    {
      question: "A stock has a trend of 6% and a volatility of 30%. What is the drift of the logarithm of its price?",
      options: [
        { text: "6%", why: "That is the drift of the price itself, as a share of the price. The logarithm bends." },
        { text: "1.5%", correct: true, why: "$0.06 - \\frac12 \\times 0.3^2 = 0.06 - 0.045 = 0.015$." },
        { text: "−3%", why: "You took away the whole squared volatility, 9%. Itô's lemma takes half." },
      ],
    },
    {
      question: "The input $X$ has no drift, and $f$ bends upwards everywhere. On *one* path, what do we know about $f(X_t)$?",
      options: [
        { text: "It rises over every period", why: "The $dt$ part rises, but the $dB$ part can fall by much more. Only the average is sure to rise, as long as the $dB$ part has mean 0." },
        { text: "Nothing, because the path is random", why: "We know that its $dt$ part never falls. Only the $dB$ part is random in direction." },
        { text: "It has a part that never falls and a part that goes up and down", correct: true, why: "$\\frac12b^2f''\\,dt$ is never negative, and $b f'\\,dB$ has no direction." },
      ],
    },
    {
      question: "Why does $\\frac12f''(B)\\,(\\Delta B)^2$ turn into $\\frac12f''(B)\\,dt$ in the limit?",
      options: [
        { text: "The differences $(\\Delta B)^2 - h$ have mean 0 and cancel when many are added up", correct: true, why: "Their sum has a variance of the order of $h$, which goes to 0." },
        { text: "Each single $(\\Delta B)^2$ becomes equal to $h$ when $h$ is small", why: "A single square stays as random as before: it is $h$ times the square of a standard normal. Only the sum settles." },
        { text: "The third-order terms make up for the difference", why: "They vanish on their own and play no part here." },
      ],
    },
    {
      question: "You always keep 1,000 in a stock with a volatility of 20%. After a year the price is back where it started, without jumps on the way. What have you gained, about, before costs and interest?",
      options: [
        { text: "0", why: "That is what somebody gains who bought once and waited. You sold after rises and bought after falls." },
        { text: "40", why: "That is $1{,}000 \\times 0.2^2$. The half is missing." },
        { text: "20", correct: true, why: "$1{,}000 \\times (\\log 1 + \\frac12 \\times 0.2^2) = 20$." },
      ],
    },
  ],
  cards: [
    { id: "7.4/lemma", front: "State Itô's lemma for $f(B_t)$, with its condition.", back: "If $f$ has two continuous derivatives, $df(B_t) = f'(B_t)\\,dB_t + \\frac12f''(B_t)\\,dt$." },
    { id: "7.4/process", front: "$dX = a\\,dt + b\\,dB$. What are drift and noise of $f(X)$?", back: "Drift $a f' + \\frac12b^2f''$, noise $b f'$." },
    { id: "7.4/log", front: "$dS = \\mu S\\,dt + \\sigma S\\,dB$. What is $d\\log S$?", back: "$(\\mu - \\frac12\\sigma^2)\\,dt + \\sigma\\,dB$. The logarithm bends downwards, which costs half the squared volatility." },
    { id: "7.4/proof", front: "Name the three things that happen in the proof of Itô's lemma when the pieces shrink.", back: "The slope terms become an Itô integral. The squares may be replaced by time. The third powers vanish." },
    { id: "7.4/average", front: "How do you find $\\mathbb E[f(B_t)]$ with Itô's lemma?", back: "Take averages. The $dB$ part drops out if $\\mathbb E\\int_0^t f'(B)^2ds < \\infty$. If $\\mathbb E\\int_0^t |f''(B)|\\,ds < \\infty$ too, what is left is $f(0) + \\frac12\\int_0^t \\mathbb E[f''(B_s)]\\,ds$." },
    { id: "7.4/fixed-amount", front: "What do you gain if you always keep the amount $A$ in a stock without jumps?", back: "$A\\log(S_T/S_0) + \\frac12A\\,\\sigma^2T$, on every path, before costs and interest, for a constant volatility $\\sigma$." },
    { id: "7.4/fails", front: "Name two cases in which Itô's lemma in this form must not be used.", back: "The function has a kink where the path goes, such as $|x|$ at 0. Or the path jumps." },
  ],
  model: {
    title: "The gain of a fixed amount in a stock",
    decision: "Whether a gain of a rebalanced position shows skill, and how to read the volatility out of it.",
    equation: "\\int_0^T \\frac{A}{S_t}\\,dS_t = A\\log\\frac{S_T}{S_0} + \\frac A2\\,\\sigma^2T",
    assumptions: "The amount can be reset every day (reasonable). No trading costs, no interest (doubtful). One volatility for the whole year (doubtful). The price never jumps (false).",
    check: "In 4,000 simulated years the gap is 80.0 on average, as Itô's lemma says, and its spread halves with four times as many trades.",
    matters: "The volatility, because it enters squared, and the length of the period. The trend of the price has no effect on the gap.",
    trust: "The gap between the gain and the growth of the logarithm. It holds path by path.",
    doubt: "The volatility that is read from the gap when there was a jump. One fall of 20% made up 43% of a year's gap.",
  },
};
