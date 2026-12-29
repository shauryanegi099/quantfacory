import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A simulation with 10,000 paths has a 95% error of ±0.30. You need ±0.10. How many paths do you need?",
      options: [
        { text: "30,000", why: "This treats the error as shrinking in step with n. It shrinks with $\\sqrt n$, so three times the paths only gives ±0.17." },
        { text: "90,000", correct: true, why: "Three times less error needs $3^2 = 9$ times the paths." },
        { text: "1,000,000", why: "A hundred times the paths gives ten times less error, ±0.03. That is more than you need." },
      ],
    },
    {
      question: "A fair coin has landed heads eight times running. What does the law of large numbers say about the next flip?",
      options: [
        { text: "Tails is now more likely, to bring the average back", why: "This is the gambler's fallacy. The coin has no memory. The average recovers because the eight heads are swamped by later flips, not because they are paid back." },
        { text: "Nothing. The next flip is still 50:50", correct: true, why: "The law is about long averages. It says nothing about a single draw." },
        { text: "Heads is more likely, because the coin is on a run", why: "Flips are independent, so a run carries no information about the next one." },
      ],
    },
    {
      question: "Which condition does the law of large numbers itself need, for independent draws from one distribution?",
      options: [
        { text: "A normal distribution", why: "No shape is required. Insurance claims are nothing like a bell curve and the law still works. The bell curve appears in the central limit theorem, as an answer, not a condition." },
        { text: "A finite variance", why: "The finite variance is needed for the error size $\\sigma/\\sqrt n$ and for the Chebyshev proof. The law itself holds without it." },
        { text: "A finite mean", correct: true, why: "Without a mean there is nothing to converge to. That is what goes wrong with Cauchy draws." },
      ],
    },
    {
      question: "You have 25 years of yearly returns and want a sharper estimate of the average return. A friend offers the daily returns for the same 25 years. What do you gain?",
      options: [
        { text: "A much sharper average, because there are 252 times more numbers", why: "The daily numbers add up to the same yearly ones. For log returns, the average depends only on the first and last price, so slicing the years more finely adds nothing." },
        { text: "Nothing for the average, a lot for the volatility", correct: true, why: "The error of the average is $\\sigma/\\sqrt{\\text{years}}$, whatever the sampling. The error of the volatility falls with the number of returns." },
        { text: "Nothing at all", why: "The average gains nothing, but daily data sharpens the volatility estimate about 16 times, from ±5.5 to ±0.35 percentage points in this example." },
      ],
    },
    {
      question: "An insurer doubles from 100,000 to 200,000 policies in one city. A single hailstorm could hit them all. Why might its average claim be no more predictable than before?",
      options: [
        { text: "The policies are not independent", correct: true, why: "Shared risk does not average away. Below a certain error, extra policies in the same city add nothing." },
        { text: "100,000 is too small for the law to apply", why: "The law describes a limit, but the spread is already tiny at 100,000 independent policies. Size is not the problem here." },
        { text: "Claims are not normally distributed", why: "They are not, but that does not stop their average from settling down." },
      ],
    },
  ],
  cards: [
    { id: "2.13/statement", front: "What does the law of large numbers say, and what does it need?", back: "The average of independent draws from one distribution converges to the mean. It needs only a **finite mean**." },
    { id: "2.13/error", front: "How big is the typical error of an average of $n$ independent draws, and what extra condition does that need?", back: "$\\sigma/\\sqrt n$. It needs a **finite variance**." },
    { id: "2.13/quarter", front: "You want half the error from a simulation. How many times more paths?", back: "**Four times.** Ten times less error costs a hundred times more." },
    { id: "2.13/weak-strong", front: "Weak law against strong law, in one sentence each", back: "**Weak:** at any one large $n$, a large miss is unlikely. **Strong:** with probability 1, the whole path of averages settles on the mean and stays." },
    { id: "2.13/proof", front: "What are the three moves in the Chebyshev proof of the weak law?", back: "The average has mean $\\mu$. Independence gives it variance $\\sigma^2/n$. Chebyshev turns that into $\\mathbb P(|\\bar X_n-\\mu|\\ge\\varepsilon)\\le\\sigma^2/(n\\varepsilon^2)$." },
    { id: "2.13/history", front: "Why does daily data not sharpen an estimate of the average return?", back: "Its error is $\\sigma/\\sqrt{\\text{years}}$. Only a longer history helps. Volatility is different: more frequent data does sharpen it." },
    { id: "2.13/dependence", front: "Draws share a correlation $\\rho$. What happens to the error of the average as $n\\to\\infty$?", back: "It stops at $\\sigma\\sqrt\\rho$. You never have more than about $1/\\rho$ independent draws' worth of information." },
  ],
  model: {
    title: "Pricing a call by Monte Carlo",
    decision: "What price to quote for a one-year call, and how many paths to run before quoting it.",
    equation: "\\hat C_n = \\frac1n\\sum_{i=1}^n e^{-rT}\\max\\bigl(S_T^{(i)}-K,\\,0\\bigr) \\;\\pm\\; 1.96\\,\\frac{\\hat\\sigma_X}{\\sqrt n}",
    assumptions: "Independent draws (reasonable). A known, constant interest rate (reasonable for a year). Constant volatility and no jumps (false).",
    check: "Within its error of the exact 10.4506. The discounted stock averages back to 100. About 95% of ranges hold the exact price.",
    matters: "Volatility. Strike and expiry move the price as much, but they are written in the contract. Volatility has to be estimated.",
    trust: "The simulation error. It is known, and more paths shrink it as far as you like.",
    doubt: "The model error. A million paths of the wrong model give a precise wrong price. Real returns have more large moves than this model allows.",
  },
};
