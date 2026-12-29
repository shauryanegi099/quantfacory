import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A put far below the forward price costs 6 with three weeks left and 2 with one week left. Nothing else has changed. What fits best?",
      options: [
        { text: "A share that moves without gaps, at any volatility", why: "Without gaps, a far strike becomes hopeless as the time runs out. The price would fall much faster than the time." },
        { text: "A share that may jump past the strike on any day, with the same small chance", correct: true, why: "A third of the time, a third of the chance, a third of the price. The size of a jump does not depend on how long you wait." },
        { text: "An option at the forward price", why: "Such a price falls like the square root of time. One week would cost 3.5 and not 2." },
      ],
    },
    {
      question: "Under $\\mathbb Q$ a share jumps down on average, so $k < 0$. What happens to its drift between the jumps?",
      options: [
        { text: "It is larger than $r$", correct: true, why: "It is $r - \\lambda k$. The quiet days must give back what the jumps take on average, or the discounted share would not be a fair game." },
        { text: "It is $r$, as in Black-Scholes", why: "The *total* average growth is $r$. The jumps have a share in it, so the rest must be different." },
        { text: "It is smaller than $r$, because the share is riskier", why: "Under $\\mathbb Q$ no reward for risk is left in the growth. The correction goes the other way." },
      ],
    },
    {
      question: "Two banks price the same put in this model and agree on every real-world number. Their prices are 0.26 and 0.45. Who has made a mistake?",
      options: [
        { text: "The first, because protection must cost more than the average loss", why: "It often does. Nothing in the model forces it." },
        { text: "The second, because the rate of jumps can be counted in the past", why: "The past shows the real rate. The rate in prices may differ, and a count from ten years is rough anyway." },
        { text: "Perhaps nobody", correct: true, why: "The jumps cannot be copied by trading the share, so many pricing measures are free of arbitrage. The two banks have chosen different ones." },
      ],
    },
    {
      question: "A desk that sells a one-week put 20% below the forward asks which input to check first. What do you say?",
      options: [
        { text: "The volatility between jumps", why: "A quarter more of it changes this price by about 2%. Small moves do not reach the strike in a week." },
        { text: "The rate and the sizes of the jumps", correct: true, why: "They are nearly the whole price. A quarter more spread in the sizes adds about 60%." },
        { text: "The interest rate", why: "Over a week it hardly matters once the forward price is known." },
      ],
    },
    {
      question: "The chart shows log(price / time) against log(time) for a put 3% below the forward price. One week before expiry its slope is 0.4. What follows?",
      options: [
        { text: "There are no jumps, because the line is not level", why: "In the example of this lesson, a share *with* jumps has this slope there, too." },
        { text: "There are jumps, because the slope is small", why: "A share without jumps has the same slope there. The strike is less than one typical move away." },
        { text: "Nothing yet, because the strike is too close for this distance in time", correct: true, why: "The rule is about the limit. At one week and 3%, ordinary moves set the slope in both cases." },
      ],
    },
  ],
  cards: [
    { id: "14.9/drift", front: "What is the drift of a jumping share under $\\mathbb Q$, between the jumps?", back: "$r - \\lambda k$, with $k = \\mathbb E^{\\mathbb Q}[e^J] - 1$. The jumps bring $\\lambda k$ on average, so the total growth is $r$." },
    { id: "14.9/choice", front: "Why is the pricing measure a choice if a share jumps?", back: "Absence of arbitrage gives one equation for the average growth. The jump rate, the jump sizes and the reward for small moves are more than one unknown." },
    { id: "14.9/linear", front: "How does the price of a far option go to zero near expiry if jumps can reach the strike?", back: "In proportion to the time left. Price divided by time tends to the jump rate times the average payoff of one jump." },
    { id: "14.9/smooth", front: "And without jumps?", back: "Much faster, like $e^{-c/T}$. On log axes the slope is about $\\frac12 + \\frac12 d^2$ for a strike several typical moves $d$ away." },
    { id: "14.9/forward", front: "How fast does an option at the forward price fade?", back: "Like $\\sqrt T$, if there are small moves, with or without jumps at a finite rate. So this strike cannot show such jumps." },
    { id: "14.9/smile", front: "What does a jump do to the smile, and where?", back: "It lifts the side to which it goes, most of all in the last weeks. For long expiries the smile becomes flat." },
    { id: "14.9/record", front: "What can ten years of prices tell you about the jump rate that option prices contain?", back: "Little. The record shows the real rate, with a wide error. Prices contain the rate under $\\mathbb Q$." },
  ],
  model: {
    title: "A share that jumps",
    decision: "What to charge for options that only a jump can bring into the money, and how large such a position may be.",
    equation: "\\begin{aligned}S_T = S_0\\exp\\Bigl(&\\bigl(r - \\lambda k - \\tfrac{\\sigma^2}2\\bigr)T \\\\ &+ \\sigma B_T + \\sum_{i=1}^{N_T}J_i\\Bigr)\\end{aligned}",
    assumptions: "Jumps come at a constant rate, independent of everything else, with normal log sizes. The volatility between them is constant. Rate and sizes are those of a chosen pricing measure.",
    check: "A known one-year price, the average price at expiry, and the limit of price over time for a far put.",
    matters: "For far strikes and short expiries: rate and sizes of the jumps. Near the forward price and for long expiries: the volatility between them.",
    trust: "The way in which far prices fade, and the direction of the smile.",
    doubt: "The rate itself, the independence of the jumps, and the smile of long expiries, which is too flat.",
  },
};
