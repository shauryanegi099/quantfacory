import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What does Dupire's formula need from the market?",
      options: [
        { text: "The past prices of the share", why: "It does not use them at all. A local volatility comes from the options of today." },
        { text: "The smile of one expiry", why: "That gives the bend, the lower half of the fraction. The upper half is the change with the expiry, and that needs other expiries." },
        { text: "Option prices for all strikes and all expiries", correct: true, why: "One derivative in the expiry and two in the strike. The market has a few quotes, and the rest comes from a fit." },
      ],
    },
    {
      question: "The volatility of the places falls in a straight line when the price rises. How does the smile of options that expire very soon compare with it, near the forward price?",
      options: [
        { text: "It has half the slope", correct: true, why: "The quote is an average over the way from the forward price to the strike. The average of a straight line is its value halfway." },
        { text: "It has the same slope", why: "Then the quote would know only the end of the way. The share must pass all places in between." },
        { text: "It has twice the slope", why: "This is the way back. The place has twice the slope of the quote." },
      ],
    },
    {
      question: "Your quotes are rounded to 0.05. You use strikes that are one apart in place of five. What happens to the local volatility from the raw quotes?",
      options: [
        { text: "It becomes more exact, since a derivative needs close points", why: "That is true for exact prices. Here the rounding is larger than the butterfly." },
        { text: "It becomes much worse", correct: true, why: "The butterfly is 25 times smaller and the rounding is the same. At many strikes no volatility exists at all." },
        { text: "Nothing, since the errors cancel", why: "They cancel in an average of many quotes. A butterfly is a small difference of large numbers, and there the errors stay." },
      ],
    },
    {
      question: "A local volatility model fits every option of today. What follows for the smile in a year?",
      options: [
        { text: "It will look as the model says", why: "In the world of the coin the model fits all options too, and its price for next year is never the right one." },
        { text: "It will look as it does today", why: "The model does not say so. In the example of this lesson its smile becomes flatter." },
        { text: "It is not settled by the fit", correct: true, why: "Two worlds can agree on all options of today and differ on next year, as the world of the coin and its local volatility model do." },
      ],
    },
    {
      question: "The true volatility is random, and the price moves without jumps. What does Dupire's formula give?",
      options: [
        { text: "The average variance of the paths that stand at that price on that date", correct: true, why: "A longer expiry earns something only on these paths, and the price adds up what they earn." },
        { text: "The variance that the share will have at that date", why: "That is random. The formula gives one number for all paths at this place." },
        { text: "Nothing useful, because its assumptions fail", why: "The number still has a clear meaning, and the model built from it gives today's option prices." },
      ],
    },
  ],
  cards: [
    { id: "14.6/local", front: "What is a local volatility?", back: "A volatility for each date and each price of the share, $\\sigma(t, K)$, with no other source of randomness." },
    { id: "14.6/dupire", front: "Write Dupire's formula for calls $c$ that are not discounted, with a forward price that is the same for all dates.", back: "$\\sigma^2(T, K) = \\dfrac{2\\,c_T}{K^2\\,c_{KK}}$" },
    { id: "14.6/words", front: "What are the top and the bottom of Dupire's formula, as trades?", back: "The top is a longer option against a shorter one with the same strike. The bottom is a butterfly." },
    { id: "14.6/half", front: "Short expiries: how does the slope of the smile compare with the slope of the local volatility?", back: "It is half as large, near the forward price. The quote is an average over the way to the strike." },
    { id: "14.6/noise", front: "Why do closer strikes make a local volatility from raw quotes worse?", back: "The butterfly shrinks with the square of the distance. The rounding of the quotes does not shrink." },
    { id: "14.6/average", front: "What does Dupire's formula give if the volatility is random and there are no jumps?", back: "$\\mathbb E[v_T^2 \\mid F_T = K]$, the average variance of the paths that stand at $K$ on date $T$." },
    { id: "14.6/future", front: "What does a perfect fit of today's options say about next year's smile?", back: "It does not settle it. A coin that decides between 10% and 30% has the same prices today as its local volatility model, and other prices in a year." },
  ],
  model: {
    title: "Local volatility",
    decision: "Whether a model that fits all options of today may price a contract that has no quote.",
    equation: "\\sigma^2(T, K) = \\frac{2\\,c_T}{K^2\\,c_{KK}}",
    assumptions: "No jumps, and the formula cannot tell (doubtful). Smooth prices for all strikes and expiries (doubtful). The volatility is a fixed function of date and price (false).",
    check: "With 20% everywhere the forward run gives 7.575 against the known 7.577. Simulated paths give the same calls as the run at five strikes.",
    matters: "The distance of the strikes against the tick, and how fast the slope of the surface fades with the date.",
    trust: "The forward run, and contracts whose risk lies in today's surface.",
    doubt: "Local volatilities from raw quotes, and any contract that depends on the way or on a smile of the future.",
  },
};
