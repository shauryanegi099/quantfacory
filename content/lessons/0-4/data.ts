import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A density has the height 2 at one point. What does that mean?",
      options: [
        { text: "Something is wrong, because probabilities are never above 1", why: "The height is not a probability. The area is. A density that is 2 high and half a unit wide has an area of 1." },
        { text: "Values near that point are likely: about 0.02 for a range of width 0.01", correct: true, why: "Probability is height times width for a narrow range: $2\\times0.01 = 0.02$." },
        { text: "That value happens twice as often as any other", why: "A single value has probability zero, since its strip has no width. Only ranges can be compared." },
      ],
    },
    {
      question: "Trains are 6 minutes late on average, and refunds start at 10 minutes. Why is the average refund above zero?",
      options: [
        { text: "The refund of the average is not the average of the refunds", correct: true, why: "Late trains cost money and early ones do not pay it back. So the spread around 6 minutes matters, and not only the 6." },
        { text: "The average delay must have been measured wrongly", why: "The average can be exactly right. It is the wrong question to put into a formula that treats the two sides of 10 differently." },
        { text: "Because half of all trains are later than the average", why: "Only 37% are, because a few very late trains pull the average up. And being later than 6 minutes does not cost anything yet. Only the 19% beyond 10 minutes do." },
      ],
    },
    {
      question: "What is $\\int_1^3 \\frac1u\\,du$?",
      options: [
        { text: "$\\log 3$", correct: true, why: "The slope of $\\log u$ is $1/u$, so the area is $\\log 3 - \\log 1 = \\log 3 \\approx 1.10$." },
        { text: "$\\log 2$", why: "This takes the width of the range, 2, into the logarithm. The rule is $F(b)-F(a) = \\log3-\\log1$." },
        { text: "$\\frac13 - 1$", why: "This subtracts the heights of the curve at the two ends. You need a function whose **slope** is $1/u$." },
      ],
    },
    {
      question: "You compute a smooth area with strips measured in the middle. The error is 0.008 with 100 strips. About how large is it with 200?",
      options: [
        { text: "0.004", why: "That would be right for heights taken at the left or right edge. In the middle, the first-order errors of the two halves of a strip cancel." },
        { text: "0.002", correct: true, why: "The error of the midpoint rule falls with the square of the number of strips: twice the strips, a quarter of the error." },
        { text: "0.008, because it is rounding", why: "Rounding on a computer is far smaller, around $10^{-16}$ per step. This error comes from the shape of the strips." },
      ],
    },
    {
      question: "A computer averages a payoff over prices from 0 to 130 only, for a call with strike 100. What is wrong with the answer?",
      options: [
        { text: "Nothing, prices above 130 are rare", why: "They are rare, about 12% of the outcomes, but they bring about half of the value." },
        { text: "It is too high, because low prices are included", why: "Prices below 100 pay nothing and add nothing. Including them does no harm." },
        { text: "It is far too low, because the tail is cut off", correct: true, why: "Rare times large can be large. With 20% volatility and a year to go, about 49% of the price comes from above 130." },
      ],
    },
  ],
  cards: [
    { id: "0.4/theorem", front: "State the fundamental theorem of calculus in the form you use to compute an area.", back: "If $F' = f$ and $f$ is continuous on $[a,b]$, then $\\int_a^b f(x)\\,dx = F(b)-F(a)$." },
    { id: "0.4/why", front: "Why is the slope of the area equal to the height of the curve?", back: "Move the right edge by a small $h$. The area gains a strip of width $h$ and height about $f(x)$. Gain divided by $h$ is $f(x)$." },
    { id: "0.4/log", front: "Which area is $\\log(1+x)$?", back: "The area under $1/u$ from $u=1$ to $u=1+x$." },
    { id: "0.4/density", front: "What does a probability density tell you?", back: "**Areas** under it are probabilities. The height is a probability per unit of $x$, and may be above 1." },
    { id: "0.4/expectation", front: "How do you compute $\\mathbb E[g(X)]$ when $X$ has density $p$?", back: "$\\int g(x)\\,p(x)\\,dx$: what each outcome costs, times how likely it is, added over all outcomes." },
    { id: "0.4/average", front: "Is $\\mathbb E[g(X)]$ the same as $g(\\mathbb E[X])$? Give an example.", back: "Not in general. The average train is 6 minutes late and gets no refund. The average refund is **2.27**." },
    { id: "0.4/call", front: "In one sentence: how is a call price an area?", back: "It is the area under the discounted payoff times the density of the price at expiry, under the pricing probabilities Q." },
  ],
  model: {
    title: "What late trains cost a railway",
    decision: "How much money to set aside for refunds next year.",
    equation: "\\mathbb E[\\text{refund}] = \\int_{K}^{\\infty} c\\,(x-K)\\,\\frac1m\\,e^{-x/m}\\,dx = c\\,m\\,e^{-K/m}",
    assumptions: "Delays follow an exponential distribution (doubtful). Every passenger claims the refund (doubtful). Next year is like last year (doubtful). Passengers are spread evenly over the trains (false).",
    check: "The strips agree with the closed form, twice the strips leave a quarter of the error, and the same function prices a call at 10.4506.",
    matters: "The average delay, because it sits in the exponent. The refund per minute only scales the bill.",
    trust: "The method: any payoff, any density, one area.",
    doubt: "The tail of the exponential density. A few broken days a year make very late trains more common than it says, and those are the trains that cost money.",
  },
};
