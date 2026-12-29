import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A share really has a volatility of 20%, with normal daily returns. You measure it over 21 days. What is a typical result?",
      options: [
        { text: "Between 19.5% and 20.5%", why: "That needs an error of half a point, and so about 800 days." },
        { text: "Somewhere between 17% and 23%", correct: true, why: "The error is $20/\\sqrt{42} = 3.1$ points, and about two thirds of the results lie within one error." },
        { text: "Exactly 20%, since the volatility is constant", why: "The volatility is constant, the 21 squares are not. Their average is itself random." },
      ],
    },
    {
      question: "What does an implied volatility of 24% tell you, with no further assumptions?",
      options: [
        { text: "The price of the option, in another unit", correct: true, why: "With strike, expiry, share price and rate, price and implied volatility can be turned into each other. No more is in it." },
        { text: "That the market expects the share to move with 24%", why: "Expects under which probabilities? The price is an average under $\\mathbb Q$, and one strike is in general not the average variance." },
        { text: "That traders believe in the Black-Scholes model", why: "The formula is used as a unit. You can state a price in it without believing that the volatility is constant." },
      ],
    },
    {
      question: "The volatility under $\\mathbb Q$ is a known function of time, with no jumps: 10% for the first half of the option's life and 30% for the second. What is the implied volatility?",
      options: [
        { text: "20%, the average of the two", why: "Variances add over time, volatilities do not." },
        { text: "It depends on the strike", why: "If the volatility is known in advance, the log price is normal, and every strike gives the same number." },
        { text: "22.4%", correct: true, why: "The average variance is $(0.01 + 0.09)/2 = 0.05$, and its root is 22.4%, at every strike." },
      ],
    },
    {
      question: "You record the gap between the quote and the volatility of the next 21 days on each of 252 days. About how many independent gaps is that worth?",
      options: [
        { text: "12", correct: true, why: "Neighbouring windows share 20 of 21 days. Only $252/21 = 12$ windows do not overlap." },
        { text: "252", why: "Then tomorrow's number would have to be new. It shares 20 of its 21 squares with today's." },
        { text: "231, since the first 21 are lost", why: "Overlap does not cost a few numbers at the edge. It makes each number almost a copy of the one before." },
      ],
    },
    {
      question: "The realised 21-day volatility of a share falls from 28% to 20% from one day to the next. What happened today?",
      options: [
        { text: "The market calmed down today", why: "One quiet day among 21 changes the average a little. It cannot take eight points away." },
        { text: "The options became cheaper", why: "Realised volatility is computed from past returns. No option price enters it." },
        { text: "Perhaps nothing. A large move 22 days ago left the window", correct: true, why: "One move of 6% keeps the number high for 21 days and then leaves at once." },
      ],
    },
    {
      question: "Over ten years, quoted volatility was on average above the volatility that followed. What can you conclude?",
      options: [
        { text: "Selling options earns money without risk", why: "The gap may be the pay for a risk, or for a crash that these ten years did not contain." },
        { text: "The average gap may be a premium for risk, a rare event that did not come, or in part the choice of the strike", correct: true, why: "The gap mixes several things. An average removes the surprise if there are enough separate months. It does not name what is left." },
        { text: "Traders are bad at forecasting", why: "A price is not a forecast. A shop that sells warranties above the breakdown rate knows the breakdown rate very well." },
      ],
    },
  ],
  cards: [
    { id: "14.1/realised", front: "How do you compute a realised volatility from $n$ daily log returns?", back: "$\\hat\\sigma = \\sqrt{\\frac{252}{n}\\sum r_i^2}$. No average is subtracted. It describes these $n$ days and no others." },
    { id: "14.1/error", front: "How large is the standard error of a realised volatility, and when does the rule hold?", back: "About $\\frac{\\sigma}{2}\\sqrt{(\\kappa-1)/n}$ for independent returns with one distribution, mean 0, finite kurtosis $\\kappa$ and large $n$. Normal returns: $\\sigma/\\sqrt{2n}$, or 3 points for 21 days at 20%." },
    { id: "14.1/implied", front: "What is an implied volatility?", back: "The volatility at which the Black-Scholes price of this contract equals its market price. A price in another unit, not a forecast by itself." },
    { id: "14.1/known", front: "The volatility is a known function of time and the price does not jump. What is the implied variance?", back: "The average variance over the life of the option, $\\frac1T\\int_0^T\\sigma(t)^2dt$, at every strike." },
    { id: "14.1/random", front: "Volatility is random, independent of the price moves under Q, no jumps. What holds for the implied volatility at the strike $Se^{rT}$?", back: "$\\sigma_{\\text{imp}} \\le \\mathbb E^{\\mathbb Q}[\\sqrt{\\bar V}] \\le \\sqrt{\\mathbb E^{\\mathbb Q}[\\bar V]}$, because the price there is concave in the volatility." },
    { id: "14.1/three-parts", front: "Implied variance minus the realised variance of the same days: which three parts?", back: "One option is not the whole Q-average of variance. The Q-average is not the P-average (the variance risk premium). And the surprise, with mean 0 under P." },
    { id: "14.1/overlap", front: "How strongly are two realised variances over $n$ days related if the windows start $k$ days apart?", back: "Correlation $1 - k/n$ for $k \\le n$, if the squared returns are uncorrelated with one variance. So $N$ daily values are worth about $N/n$ independent ones." },
  ],
  model: {
    title: "Realised volatility against a quote",
    decision: "Whether a quoted volatility differs from a measured one by more than chance, and over which days each of them speaks.",
    equation: "\\hat\\sigma^2 = \\frac{252}{n}\\sum_{i=1}^{n} r_i^2, \\qquad \\operatorname{SE}(\\hat\\sigma) \\approx \\frac{\\hat\\sigma}{\\sqrt{2n}}",
    assumptions: "The coming days are like the window (doubtful, volatility moves in waves). Kurtosis near 3 (doubtful, often much higher). Average return ignored (reasonable for days). One constant volatility (false, and not needed for the unit).",
    check: "On 20,000 simulated months the spread of the measured volatility follows the formula, a little below it for fat tails at 21 days. A year of overlapping windows is worth 12.7 independent ones, theory 12.3.",
    matters: "The number of separate windows, and how much the volatility itself moves.",
    trust: "A realised volatility as a statement about its own days, with its error.",
    doubt: "A gap between a quote and last month's record, read as a mispricing.",
  },
};
