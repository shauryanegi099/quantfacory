import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What keeps the price of a perpetual future near the price of the coin?",
      options: [
        { text: "On the last day it is exchanged for the coin", why: "There is no last day. This is how an ordinary future is tied." },
        { text: "The exchange sets both prices", why: "Both prices come from trading. The exchange sets only the rule for the payments." },
        { text: "The dearer side pays the cheaper one at fixed times", correct: true, why: "If the perpetual is too dear, being short is paid. Sellers come until the gap is small." },
      ],
    },
    {
      question: "The long side pays 11% a year, and money costs 5%. What is the usual reason?",
      options: [
        { text: "Many want to be long with little money of their own", correct: true, why: "The 6 points above the interest are the price of borrowed size. Whoever provides it, by holding coins and selling the perpetual, is paid." },
        { text: "The coin is expected to rise by 11%", why: "Expectations of a rise do not enter the payment. Whoever sells can hold the coin as a hedge." },
        { text: "The exchange earns 11%", why: "The payment goes from one side to the other. The exchange earns fees on trades." },
      ],
    },
    {
      question: "The price of a coin doubles and comes back. Fees aside, what has a lender to a pool lost against somebody who always held the same coins as the pool, traded at the market price?",
      options: [
        { text: "Nothing, the price is back", why: "This is true against plain holding. But the pool sold on the way up and bought on the way down, always at old prices." },
        { text: "Something that never comes back", correct: true, why: "Each move costs about an eighth of its square. A way up and a way down are two moves." },
        { text: "5.7%", why: "That is the gap against plain holding at the doubled price, and it closes again." },
      ],
    },
    {
      question: "Pool A shows 6% of fees a year, on a coin with 40% volatility. Pool B shows 15%, on a coin with 120%. Where do you lend?",
      options: [
        { text: "B, the fees are more than twice as high", why: "Its loss is 1.44/8 = 18% a year. The fees do not cover it." },
        { text: "A, its loss is only 2% a year", correct: true, why: "0.16/8 = 2%. About 4% is left." },
        { text: "It does not matter, all pools are fair", why: "Fees and volatility are not tied to each other by any rule. You must compare them." },
      ],
    },
    {
      question: "You sell 10 coins to a pool of 100 coins and get 9% less than the pool's price. How do you do better?",
      options: [
        { text: "Sell the coins one by one, within a minute", why: "The point slides along the same curve. In sum you get the same, unless others move the price back in between." },
        { text: "Use a pool with ten times the coins", correct: true, why: "Your trade is then 1% of the pool, and you lose about 1%." },
        { text: "Wait until the fee is lower", why: "The fee is a small part of the cost here. The size of your trade against the pool matters." },
      ],
    },
  ],
  cards: [
    { id: "22.6/funding", front: "At which price does a perpetual future trade without arbitrage, and what does the long side pay?", back: "$F = \\dfrac{\\kappa}{\\kappa - (r-q)}\\,S$. The long side pays the interest difference $r - q$ on $F$." },
    { id: "22.6/curve", front: "How does a pool with a fixed product set its price?", back: "$xy = k$ and $P = y/x$. For $q$ coins it pays $y - \\dfrac{xy}{x+q}$." },
    { id: "22.6/value", front: "What is a pool with the product $k$ worth at the price $P$?", back: "$V = 2\\sqrt{kP}$. It holds $\\sqrt{k/P}$ coins: fewer when the price is high." },
    { id: "22.6/lvr", front: "How much does a pool lose against rebalancing?", back: "$\\sigma^2/8$ of its value a year, before fees. It does not come back." },
    { id: "22.6/impermanent", front: "What is impermanent loss at a price $g$ times the first one?", back: "$\\dfrac{2\\sqrt g}{1+g} - 1$. At $g = 2$ it is −5.7%, and at $g = 1$ it is 0." },
    { id: "22.6/liquidation", front: "What have you given away when you hold a perpetual with little money of your own?", back: "The right to stay. If the price touches a level once, you are out, whatever comes later." },
  ],
  model: {
    title: "A pool with a fixed product",
    decision: "Whether to lend to a pool, and at which volatility to stop.",
    equation: "\\text{result} = \\text{fees} - \\int \\tfrac{\\sigma^2}{8}\\,V\\,dt",
    assumptions: "The price moves without jumps (false). Traders with the better price come at once and pay only the fee (doubtful). Customers trade a fixed share of the pool, whatever the price does (doubtful).",
    check: "Without fees the pool is worth the root of the price at every step. With tiny steps the loss is σ²/8 within the sampling error.",
    matters: "The volatility, since the loss goes with its square. Then how much customers trade who do not know a better price.",
    trust: "The loss. It follows from the curve and from the moves of the price alone.",
    doubt: "The fees of tomorrow. Customers can leave in a day.",
  },
};
