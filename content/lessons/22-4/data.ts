import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You borrow 200,000 at 6% over 30 years with equal payments. After 15 years, how much is left?",
      options: [
        { text: "100,000, because half of the time is over", why: "The debt does not fall evenly. The first payments are nearly all interest." },
        { text: "About 142,000", correct: true, why: "The part of each payment that reduces the debt starts at 199 and grows by half a percent a month." },
        { text: "About 60,000", why: "This has the curve the wrong way round. The debt stays high at first and falls fast at the end." },
      ],
    },
    {
      question: "Rates fall by two points. An ordinary bond of the same length gains 27%. Why does the pool gain only 3%?",
      options: [
        { text: "Because mortgages are risky and lose value in a crisis", why: "Nothing here has to do with failure. All borrowers pay in full." },
        { text: "Because many borrowers pay back 100 and take a cheaper loan", correct: true, why: "The investor gets 100 for something that would be worth 127, and can lend it out only at the low rate." },
        { text: "Because its duration was short from the start", why: "If nobody left, the duration would be about 11 years. The option takes the gain away." },
      ],
    },
    {
      question: "The investor of a pool receives exactly the rate that new investments pay. Borrowers suddenly leave twice as fast. What happens to the value?",
      options: [
        { text: "It falls, because the interest is lost", why: "The money comes back at 100 and earns the same rate elsewhere. Nothing is lost." },
        { text: "It stays at 100", correct: true, why: "Price less 100 is the gap of the two rates times something. The gap is 0." },
        { text: "It rises, because money today is better than money later", why: "Later money comes with interest at the market rate, and that is exactly the balance." },
      ],
    },
    {
      question: "Which of these gains when rates rise?",
      options: [
        { text: "The right to the interest payments of a pool", correct: true, why: "Fewer borrowers leave, so the interest is paid for longer. This can outweigh the higher discount rate." },
        { text: "The whole pool", why: "It loses: its rate is now below the market, and it is stuck for longer." },
        { text: "The right to the money that is paid back", why: "It comes later and is discounted at a higher rate. Both hurt." },
      ],
    },
    {
      question: "A pool had low rates two years ago. Now rates are equally low again. What speed do you expect?",
      options: [
        { text: "The same as two years ago", why: "The same rate meets other people. The quick ones have left." },
        { text: "Lower than two years ago", correct: true, why: "This is burnout. Those who stay are the ones who did not act the first time." },
        { text: "Higher, because everybody has heard of it", why: "News spreads and may lift the speed a little. But the pool holds the ones who did not react." },
      ],
    },
  ],
  cards: [
    { id: "22.4/payment", front: "What is the equal payment on a loan $B_0$ with rate $g$ per month over $n$ months?", back: "$A = \\dfrac{g\\,B_0}{1 - (1+g)^{-n}}$: today's value of all payments equals the loan." },
    { id: "22.4/option", front: "Who holds the option in a mortgage, and what is it?", back: "The borrower: a right to buy the own loan back at what is owed, at any time." },
    { id: "22.4/convexity", front: "What is negative convexity?", back: "The price rises less when rates fall than it falls when they rise. The duration shrinks when you want it, and grows when you do not." },
    { id: "22.4/par", front: "Why do prepayments not matter for a pool that earns exactly the market rate?", back: "$P - b_0 = (i-y)\\sum_k b_{k-1}(1+y)^{-k}$. With $i = y$ the price equals what is owed, whatever people do." },
    { id: "22.4/burnout", front: "What is burnout?", back: "The quick borrowers leave in the first wave of low rates. The next wave meets slower ones, so the same rate gives a lower speed." },
    { id: "22.4/oas", front: "What is the option-adjusted spread?", back: "The extra rate, added in every simulated future, at which model price and market price agree. It is what is left of the yield after the option is paid." },
  ],
  model: {
    title: "A mortgage pool with leavers",
    decision: "What to pay for a pool of mortgages, and how much duration to hedge.",
    equation: "b_k = B_k\\prod_{j \\le k}(1 - s_j)",
    assumptions: "The speed depends only on today's gain from a new loan (wrong: pools tire). Every borrower who stays pays in full (doubtful). The short rate follows the Vasicek model, and mortgage rates follow the ten-year rate (doubtful).",
    check: "At a rate equal to the market rate the price is 100 for 500 random histories of leavers. Without leavers it meets the prices of zero-coupon bonds.",
    matters: "The luck in rates and the speed at low rates. Three times the luck makes the option three times as dear.",
    trust: "The shape: flat on one side, falling on the other.",
    doubt: "The level of the speed in a second wave, and with it every price above 100.",
  },
};
