import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A call has a delta of 0.64. Which sentence is right?",
      options: [
        { text: "It will be exercised with a probability of 64%", why: "That would count each future by number. The delta counts it by the share price. Under Q the probability is 56% here, and in the real world it is another number again." },
        { text: "The seller holds 0.64 shares for each call to be hedged for the next small move", correct: true, why: "This is what delta means: the slope of the price, and the shares in the copy." },
        { text: "The call costs 64% of the share", why: "The price is $S\\,N(d_1)$ less the value of the strike, 10.45 for a share at 100." },
      ],
    },
    {
      question: "A claim pays 1 if the share ends above 100, and nothing otherwise. Which number do you need for its price?",
      options: [
        { text: "$N(d_1)$, discounted", why: "It counts futures by share price. This claim pays the same 1 in each of them." },
        { text: "$N(d_2)$, discounted", correct: true, why: "$e^{-0.05} \\times 0.5596 = 0.5323$. Only the number of futures counts, under Q." },
        { text: "The real chance, discounted", why: "This is the average payoff in the real world. The copy costs something else." },
      ],
    },
    {
      question: "Why is $N(d_1)$ always larger than $N(d_2)$?",
      options: [
        { text: "Because the futures above the strike have the highest share prices", correct: true, why: "Counted by share price, they get more weight than the others. For the same reason 4 of 10 ships bring 73% of the cargo." },
        { text: "Because interest makes the share grow", why: "Both numbers contain the interest. They also differ if the rate is zero." },
        { text: "Because the strike is paid later than the share is received", why: "Both happen at expiry." },
      ],
    },
    {
      question: "A 10-year call has its strike at today's share price. The volatility goes up from 20% to 40%, with $r = 5\\%$. What happens to the pricing probability that it pays?",
      options: [
        { text: "It rises, because the share can go further up", why: "It can, but fewer futures do. The price of the call rises because the payoff in them is much larger." },
        { text: "It falls, from 68% to 41%", correct: true, why: "The middle future drifts at $r - \\frac12\\sigma^2$, which goes from +3% to −3% a year. The call is still worth more." },
        { text: "It stays, because Q does not depend on the volatility", why: "Under Q the average growth is always $r$. The number of futures above the strike does depend on $\\sigma$." },
      ],
    },
    {
      question: "The share has a real growth of 12%, the bank pays 5%, and the volatility is 20%. How often does the one-year call with strike 100 pay in the real world?",
      options: [
        { text: "In 56% of the years", why: "That is $N(d_2)$, with growth $r$." },
        { text: "In 64% of the years", why: "That is $N(d_1)$. It fits a growth of $r + \\sigma^2 = 9\\%$, and only by accident could it be a real frequency." },
        { text: "In 69% of the years", correct: true, why: "Use the formula of $d_2$ with 12% in the place of $r$: $N(0.5) = 0.69$." },
      ],
    },
  ],
  cards: [
    { id: "11.5/d2", front: "What does $N(d_2)$ mean?", back: "The probability under $\\mathbb Q$ that the share ends above the strike. Discounted, it is the price of a claim that pays 1 in this case." },
    { id: "11.5/d1", front: "What does $N(d_1)$ mean?", back: "The same futures, each counted by its share price. It is also the delta: the number of shares in the hedge." },
    { id: "11.5/parts", front: "What are the two parts of $S\\,N(d_1) - Ke^{-rT}N(d_2)$ in money?", back: "What the share that you may receive is worth today, less what the strike that you may pay is worth today." },
    { id: "11.5/three", front: "Which growth rates give the three probabilities of ending above the strike?", back: "$\\mu$: how often it happens. $r$: $N(d_2)$, for prices. $r + \\sigma^2$: $N(d_1)$, for the hedge." },
    { id: "11.5/list", front: "Read the Black-Scholes formula as a shopping list.", back: "To copy one call: buy $N(d_1)$ shares, and borrow $Ke^{-rT}N(d_2)$. The difference is the price." },
    { id: "11.5/apart", front: "When do $N(d_1)$ and $N(d_2)$ lie far apart?", back: "When $\\sigma\\sqrt T$ is large, because $d_1 - d_2 = \\sigma\\sqrt T$. For 40% and 10 years: 0.85 and 0.41." },
    { id: "11.5/rule", front: "Give the rule of thumb for a call at the money.", back: "$C \\approx 0.4\\,S\\,\\sigma\\sqrt T$, if the strike is the forward price. For 100, 20% and one year: 8.00 instead of 7.97." },
  ],
  model: {
    title: "Reading the Black-Scholes formula",
    decision: "Which number to use: for a hedge, for a price of a yes-or-no claim, or for a forecast.",
    equation: "C = S\\,\\underbrace{N(d_1)}_{\\text{shares}} - \\underbrace{Ke^{-rT}N(d_2)}_{\\text{debt}}",
    assumptions: "The Black-Scholes model with one volatility for all strikes (false). No dividends (doubtful). Exercise only at expiry (reasonable, if the contract says so).",
    check: "By simulation, the count by number is 0.560 and the count by share price is 0.637. The slopes of the averaged price give the same two numbers.",
    matters: "σ√T, the distance between d₁ and d₂. For short expiries the numbers nearly agree, for long ones they do not.",
    trust: "It for the meaning of the two numbers, and for the hedge of a short option near the money.",
    doubt: "It as a forecast, always. And as a price of a digital when the volatility differs from strike to strike.",
  },
};
