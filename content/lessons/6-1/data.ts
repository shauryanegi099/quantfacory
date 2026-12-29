import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The steps of a walk become half as large, and four times as many arrive per day. What happens to the spread after a day?",
      options: [
        { text: "It doubles", why: "Four times as many steps would double it, if their size stayed the same. The halved size takes that back." },
        { text: "It halves", why: "Only the size was counted here. More steps per day add spread too." },
        { text: "It stays the same", correct: true, why: "The variance is size squared times number: $\\frac14 \\times 4 = 1$ times what it was." },
      ],
    },
    {
      question: "The steps of a walk are lopsided: usually a little down, now and then far up, with mean 0 and variance 1. What does the rescaled walk tend to?",
      options: [
        { text: "Brownian motion", correct: true, why: "Donsker's theorem asks for independent steps with one distribution, mean 0 and variance 1. The shape is forgotten." },
        { text: "A lopsided version of Brownian motion", why: "The lopsidedness fades as $n$ grows, just as in the central limit theorem." },
        { text: "Nothing, the theorem needs steps up and down 1", why: "Coin flips are one case. Any steps with a finite variance will do." },
      ],
    },
    {
      question: "A friend divides the height of a walk of $n$ steps by $n$. What do they see when $n$ is large?",
      options: [
        { text: "Brownian motion with a smaller spread", why: "The spread is $1/\\sqrt n$, which goes to 0. No fixed small spread is left over." },
        { text: "A flat line at 0", correct: true, why: "This is the law of large numbers. The average step tends to its mean, and the whole path with it." },
        { text: "Paths that grow without limit", why: "That happens when the divisor is too small, such as the cube root of $n$." },
      ],
    },
    {
      question: "You keep flipping one coin and draw $W_n$ for 100, then 10,000, then 1,000,000 flips. Do the curves settle on one curve?",
      options: [
        { text: "Yes, on a Brownian path", why: "The theorem does not say this. It speaks about chances and not about one sequence of flips." },
        { text: "Yes, but only at time 1", why: "Not even there. The value at time 1 for $n$ and for $4n$ flips has a correlation of only one half." },
        { text: "No. Only the chances settle", correct: true, why: "For large $n$, each picture looks like some Brownian path. The next picture is a different one." },
      ],
    },
    {
      question: "Why is the average price of a day less uncertain than the closing price?",
      options: [
        { text: "Because averages have no randomness", why: "The average is still random. Its variance is a third of that of the close, and not 0." },
        { text: "Because a late move changes the close fully and the average only a little", correct: true, why: "A move at time $u$ enters the average with weight $1-u$. The squares of these weights average to one third." },
        { text: "Because the average is taken over many independent prices", why: "The prices of one day are not independent. If they were, the average of 10,000 of them would hardly vary at all." },
      ],
    },
    {
      question: "Once a day, a price moves by 3 in a single trade, however finely you record the rest. Is the rescaled walk still a good road to Brownian motion?",
      options: [
        { text: "Yes, one move among thousands does not count", why: "It would not count if it shrank with the others. This one keeps its size, so the limit has a jump." },
        { text: "No. No single step may keep its size in the limit", correct: true, why: "In $W_n$ the largest step shrinks to 0. A step that does not shrink leaves a jump, and Brownian motion has none." },
        { text: "Yes, as long as the average move is 0", why: "The mean is not the problem. A path with a jump in it is not Brownian motion." },
      ],
    },
  ],
  cards: [
    { id: "6.1/scale", front: "A walk makes $n$ steps of variance 1 in one unit of time. By what must you divide its height so that a limit is left?", back: "By $\\sqrt n$. A higher power of $n$ flattens everything to 0, and a lower one leaves no limit at all." },
    { id: "6.1/donsker", front: "State Donsker's theorem in words.", back: "If the steps are independent with one distribution, **mean 0 and variance 1**, the rescaled walk tends in distribution to Brownian motion, as a whole path." },
    { id: "6.1/paths", front: "What does \"as a whole path\" buy you, compared with the central limit theorem?", back: "Answers to questions about the entire path: its average, its highest point, its largest fall. The CLT speaks only about one moment." },
    { id: "6.1/rate", front: "Prices move by $a$ per trade, up or down, with $m$ independent trades a day. What is the variance of a day?", back: "$a^2 m$. Only this product matters from far away." },
    { id: "6.1/average", front: "What is the variance of the average of a Brownian path over $[0,1]$, and why?", back: "$\\frac13$. A move at time $u$ has weight $1-u$, and $\\int_0^1 (1-u)^2\\,du = \\frac13$." },
    { id: "6.1/not", front: "Does the rescaled walk of one endless sequence of flips settle on one path?", back: "No. $W_n(1)$ and $W_{4n}(1)$ have correlation $\\frac12$ for every $n$. Only the distribution settles." },
    { id: "6.1/fails", front: "Name three things that break the road from walk to Brownian motion.", back: "Steps with infinite variance, steps that depend on each other, and single moves that do not shrink (jumps)." },
  ],
  model: {
    title: "A price as a rescaled walk of trades",
    decision: "What to ask for a claim on the average price of a day, when the price is moved by thousands of small trades.",
    equation: "P_t = 100 + m\\,W_n(t), \\qquad W_n(t) = \\frac{S_{\\lfloor nt\\rfloor}}{\\sqrt n}, \\qquad m = a\\sqrt n",
    assumptions: "Many small trades (reasonable). Independent moves with mean 0 (doubtful). Trades spread evenly over the day (false). No single large move (false on some days).",
    check: "Four shapes of trades give the same variances: 1 for the close and 0.3346 for the average, all within 3 standard errors.",
    matters: "The variance of a day, size squared times number. Then when in the day the trades arrive. The shape of a trade does not matter.",
    trust: "Answers about the close and the average price of a day with many trades.",
    doubt: "Answers about the highest point, which need many steps, and any day with news that moves the price in one trade.",
  },
};
