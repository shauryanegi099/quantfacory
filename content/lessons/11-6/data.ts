import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "An index option and the index future expire on the same day and settle against the same official number. Why can the option be priced from the future?",
      options: [
        { text: "Because the future moves less than the index", why: "It moves about as much. With $r > q$ it even moves a little more, by $e^{(r-q)T}$ points for each point of the index." },
        { text: "Because on the last day the future and the index are the same number, so both options pay the same", correct: true, why: "An option that is exercised only at expiry sees its market once. On that day the two prices agree." },
        { text: "Because the future predicts where the index will be", why: "The forward price is a price for delivery later, made of today's price, interest and dividends. It is no forecast (lesson 9.4)." },
      ],
    },
    {
      question: "A share stands at 100. A dividend that nobody expected is announced for next month. The share price does not move. What happens to a call that expires in six months?",
      options: [
        { text: "It becomes cheaper", correct: true, why: "The holder of the call does not get the dividend. The forward price for the expiry falls, and the call with it." },
        { text: "Nothing, because the share price has not moved", why: "The call looks at the price at expiry. More of today's 100 will now be paid out before that day." },
        { text: "It becomes dearer, because the company is doing well", why: "Good news would show in the share price. With the price unchanged, the only effect is the money that leaves before expiry." },
      ],
    },
    {
      question: "An index call has a delta of 0.60 in shares. The interest rate is 8%, the dividend yield 2%, and the expiry is one year away. How many futures of the same expiry hedge one call?",
      options: [
        { text: "0.60", why: "One future gains $e^{0.06} = 1.062$ points for each point of the index. The same number would be too much." },
        { text: "0.64", why: "This multiplies by $e^{0.06}$. A future that moves more than the index means that you need fewer of them." },
        { text: "0.57", correct: true, why: "$0.60 \\times e^{-0.06} = 0.565$. Each future does the work of 1.062 shares." },
      ],
    },
    {
      question: "The price difference between two kinds of oil stands at 2, and last year it was negative for some weeks. Somebody wants a put with strike 0. Which model gives a sensible first price?",
      options: [
        { text: "The Bachelier model, with the moves in points", correct: true, why: "It lets the difference pass zero. Its bell curve may still be wrong far from the middle." },
        { text: "Black-76, with a very high volatility", why: "With any volatility its price at expiry stays above zero, so this put costs 0 in that model." },
        { text: "None, because an option needs a positive price", why: "The payoff and its average exist for negative prices too. Only the logarithm does not." },
      ],
    },
    {
      question: "You price an index call from the quoted future. Then you find that your interest rate was one percentage point too high. How large is the error, compared with a price that is built from the index?",
      options: [
        { text: "The same", why: "The rate would enter in the same two places only if you built the forward price from it." },
        { text: "Much smaller, because the rate now only discounts", correct: true, why: "In the example of this lesson: $-0.12$ from the future, against $+2.16$ from the index." },
        { text: "Much larger, because futures are bought on credit", why: "A future costs nothing when it is made. The rate that it contains is already in its quote." },
      ],
    },
  ],
  cards: [
    { id: "11.6/idea", front: "Which one number replaces today's price, interest and dividends in the price of an option that is exercised only at expiry?", back: "The forward price for the expiry of the option. After that, the interest rate is needed only to discount." },
    { id: "11.6/three", front: "What is $q$ in $F = S\\,e^{(r-q)T}$ for a share without dividends, an index, and a currency?", back: "0, the dividend yield, and the interest rate abroad. For an option on a future no formula is needed: $F$ is quoted." },
    { id: "11.6/why-drift", front: "Why does a future have no drift under $\\mathbb Q$, if interest rates are known?", back: "Nobody pays anything to enter it, so no money is tied up that would have to earn interest. Its average change is zero." },
    { id: "11.6/deltas", front: "How do you turn a delta in shares into a number of futures?", back: "Multiply by $e^{-(r-q)T}$, because one future gains $e^{(r-q)T}$ for each point of the index. The expiries must agree." },
    { id: "11.6/bachelier", front: "What does the Bachelier model change?", back: "The forward price moves in points and not in percent. The price at expiry has a bell curve around $F$ and may be negative." },
    { id: "11.6/points", front: "How do you compare a volatility in percent with one in points?", back: "At the forward, $\\sigma_N \\approx F\\sigma$. 20% on a price of 100 is about 20 points a year. Far from the forward the two models disagree." },
    { id: "11.6/pair", front: "Calls look cheap and puts with the same strike look dear by the same model. What do you suspect first?", back: "A wrong forward price. The volatility would push both in the same direction." },
  ],
  model: {
    title: "An option on a forward price",
    decision: "What to charge for an option on an index, a currency, a future or a price difference, and what to hedge it with.",
    equation: "C = D\\,\\mathbb E^{\\mathbb Q}\\bigl[\\max(F_T - K,\\,0)\\bigr], \\qquad \\mathbb E^{\\mathbb Q}[F_T] = F",
    assumptions: "Exercise only at expiry. Known interest rates. The future expires with the option and settles against the same number. The moves are in percent (Black-76) or in points (Bachelier), with one known volatility.",
    check: "Four known prices, call minus put against $D(F-K)$, and a simulated share that pays cash dividends.",
    matters: "The forward price and the volatility. Once the forward price comes from the market, the interest rate hardly matters.",
    trust: "The forward price as the centre of the futures, and the exchange rate between a hedge in shares and one in futures.",
    doubt: "One volatility for all strikes, and the shape of the bell curve far from the forward price.",
  },
};
