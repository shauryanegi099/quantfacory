import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The forward is 100, the discount factor 0.98. A call with strike 90 is quoted at 9.80. What is its implied volatility?",
      options: [
        { text: "0%", why: "The price tends to 9.80 as the volatility goes to 0, but no volatility above 0 gives it. After rounding, many small volatilities would." },
        { text: "There is none", correct: true, why: "The floor is $0.98 \\times 10 = 9.80$. A volatility exists only for prices strictly above it." },
        { text: "It cannot be said without the time to expiry", why: "The floor does not depend on the volatility or on the time, given the discount factor." },
      ],
    },
    {
      question: "Why can a price between floor and cap never have two implied volatilities?",
      options: [
        { text: "Because the price rises strictly with the volatility", correct: true, why: "A curve that always rises passes each height once. The slope is vega, and it is positive." },
        { text: "Because traders agree on one volatility", why: "This is a fact about the formula. It has nothing to do with opinions." },
        { text: "It can, for strikes far from the forward", why: "There many volatilities give the same *rounded* quote. The exact price still belongs to one." },
      ],
    },
    {
      question: "Same volatility, same tick. For which put is one tick worth the most points of volatility?",
      options: [
        { text: "At the forward, 30 days left", why: "There the price reacts strongly, and a tick is worth a few thousandths of a point." },
        { text: "At the forward, 2 days left", why: "Vega is smaller, like the root of the time, but a tick is still worth less than a hundredth of a point." },
        { text: "6% below the forward, 2 days left", correct: true, why: "That is many typical moves away. Vega is nearly 0, and the fair price is far below one tick." },
      ],
    },
    {
      question: "Your forward is slightly too low. Which price gives a volatility that is badly wrong?",
      options: [
        { text: "The put far out of the money", why: "Its whole price is time value. A small shift of the forward changes its volatility only a little." },
        { text: "The call at the same strike, deep in the money", correct: true, why: "Its price is nearly all exercise value. An error of 5 points there is many times the time value." },
        { text: "Both are wrong by the same amount", why: "They would agree if the forward were right. With a wrong forward parity fails, and nearly all of the error lands on the side in the money." },
      ],
    },
    {
      question: "A solver returns `nan` for a price below the floor. How do you count this in a test?",
      options: [
        { text: "As a success", correct: true, why: "There is no volatility, and the solver said so. The worst answer would be an ordinary-looking number." },
        { text: "As a failure of the solver", why: "It would be a failure if a volatility existed. Here the quote or the forward is at fault." },
        { text: "It should be left out of the test", why: "Impossible prices are the most telling part of the test. Many solvers invent something for them." },
      ],
    },
    {
      question: "Quotes that fail are dropped, and the rest is averaged. For cheap options far from the forward, which way does the average go?",
      options: [
        { text: "It stays right, with a larger error", why: "That would need failures at random. They are not." },
        { text: "Too low", why: "The dropped ones are those whose price rounded to 0, and they had the lowest volatilities." },
        { text: "Too high", correct: true, why: "On days with low volatility the price rounds to 0 and has no answer. The days that survive are the high ones." },
      ],
    },
  ],
  cards: [
    { id: "14.2/exists", front: "When does a European option price have an implied volatility?", back: "Exactly when it lies strictly between floor and cap: $D\\max(F-K,0) < C < DF$ for a call, $D\\max(K-F,0) < P < DK$ for a put. Then there is exactly one." },
    { id: "14.2/unique", front: "Why is an implied volatility unique?", back: "The Black-Scholes price rises strictly with the volatility: its slope is $D F\\sqrt T\\varphi(d_1) > 0$." },
    { id: "14.2/error", front: "How large is the error of an implied volatility if the price is off by a small amount?", back: "The price error divided by vega. For errors as large as a tick far from the forward, use the two ends of the tick instead: the curve bends." },
    { id: "14.2/side", front: "Why read volatility from the out-of-the-money option?", back: "In the money the price is mostly exercise value. A tiny error in the forward is then larger than the time value, which is the only part that knows the volatility." },
    { id: "14.2/contract", front: "What must a volatility solver promise?", back: "Accept only prices strictly between the bounds. Return `nan` with a reason otherwise, never a default. Make the round trip to a stated accuracy. Work at the edges. Count its failures." },
    { id: "14.2/selection", front: "Why is it dangerous to drop quotes without a volatility?", back: "They are not a random sample. Cheap options fail when volatility is low, so the average of the rest is too high." },
    { id: "14.2/still", front: "Twenty quotes of a far option are all 0.05. What is the error of its volatility?", back: "Not zero. The rounding hides the movement. Add tick$/\\sqrt{12}$ to the spread, and check whether 0.05 is the lowest price that can be shown." },
  ],
  model: {
    title: "How much a price knows about volatility",
    decision: "Which quotes may be turned into a volatility, and with what error.",
    equation: "\\Delta\\sigma \\approx \\frac{\\Delta\\text{price}}{\\mathcal V}, \\qquad \\mathcal V = D\\,F\\sqrt T\\,\\varphi(d_1)",
    assumptions: "Forward and discount factor are right (doubtful, and decisive in the money). The quote is of this moment (doubtful far from the forward). Rounding is the only error (false). Exercise only at expiry (reasonable here).",
    check: "Prices run from the floor to the cap. The slope at the forward agrees with the formula, 28.44 per point with 30 days left.",
    matters: "The distance in typical moves. Three moves away vega is 90 times smaller than in the middle, four moves away 3,000 times.",
    trust: "Volatilities for which a tick is worth far less than the difference of interest.",
    doubt: "Volatilities from quotes near the lowest tick, from options in the money, and from programs that do not count their failures.",
  },
};
