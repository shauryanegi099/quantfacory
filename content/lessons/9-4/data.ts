import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "An index stands at 2,000, the rate is 6% and the dividend yield is 2%. What is the fair price of a future that ends in half a year?",
      options: [
        { text: "2,000, because nobody knows where the index will go", why: "Nobody needs to know. The future can be replaced by buying the shares with a loan, and that has a definite cost." },
        { text: "$2{,}000\\,e^{0.03} \\approx 2{,}061$", why: "This counts the interest and forgets that the holder of the shares collects dividends." },
        { text: "$2{,}000\\,e^{(0.06-0.02)\\times 0.5} \\approx 2{,}040$", correct: true, why: "Interest costs 3% for half a year and dividends bring back 1%. The carry is 2%." },
      ],
    },
    {
      question: "The forward price of a share is above today's price. What does this tell you about where the market expects the price to go?",
      options: [
        { text: "Nothing by itself. It shows that interest is larger than the income", correct: true, why: "The formula contains only $S$, $r$, $q$ and $T$. An expected rise of 12% or a fall gives the same forward price." },
        { text: "The market expects a rise", why: "That is the most common misreading. If everybody expected more, today's price $S$ would already be higher." },
        { text: "The market expects a fall, and sellers want protection", why: "Protection is not what sets the price. The cost of holding the asset is." },
      ],
    },
    {
      question: "You bought a future and it has gone down for a week. When do you pay for the loss?",
      options: [
        { text: "On the last day, together with everything else", why: "That is how a forward works. A future is settled every day, so that no large debt can build up." },
        { text: "Every evening, out of your margin account", correct: true, why: "The day's loss leaves the account the same evening. If it falls below the minimum, you must pay in more or lose the position." },
        { text: "Never, unless you sell", why: "For a share that you own, a loss on paper costs no cash. With a future the cash moves every day." },
      ],
    },
    {
      question: "Tonight the index loses 20 points to a dividend that was announced a month ago. A future on it ends next month. What do you expect tomorrow, if nothing else happens?",
      options: [
        { text: "Both fall by 20 points", why: "The future has been pricing the index after the dividend from the day it was announced." },
        { text: "Only the future falls", why: "It is the other way round. The dividend leaves the companies tonight, so the index drops." },
        { text: "Only the index falls", correct: true, why: "The future is a price for the last day, and the dividend was already taken off." },
      ],
    },
    {
      question: "A future is quoted 7 points above its fair price. Which trade locks in the difference?",
      options: [
        { text: "Buy the future, sell the shares short", why: "That is right when the future is too cheap." },
        { text: "Sell the future, and buy the shares with a loan", correct: true, why: "Sell what is dear, and make the same thing yourself for less. On the last day the two cancel, and the 7 points remain, less costs." },
        { text: "Sell the future and wait", why: "This may gain a lot or lose a lot. Without the shares you are betting on the index." },
      ],
    },
  ],
  cards: [
    { id: "9.4/formula", front: "What is the forward price of something that costs $S$ and pays income at the rate $q$?", back: "$F = S e^{(r-q)T}$. Interest makes it dearer, income makes it cheaper." },
    { id: "9.4/argument", front: "Why must $F = S e^{(r-q)T}$ hold?", back: "Too high: borrow, buy now, sell forward. Too low: sell short, lend, buy forward. Both lock in a gain without risk." },
    { id: "9.4/expected", front: "Why does the expected price not appear in the forward price?", back: "The seller can buy now and hold. Then the future price cancels, whatever anybody expects." },
    { id: "9.4/dividends", front: "How do known dividends enter the forward price?", back: "Take their present value off today's price, then add interest: $F = (S - \\sum D_i e^{-rt_i})e^{rT}$." },
    { id: "9.4/future", front: "How does a future differ from a forward?", back: "It is standard, traded on an exchange, and its gains and losses are paid **every day** from a margin account." },
    { id: "9.4/value", front: "You agreed to buy at $K$. The forward price is now $F$, with $\\tau$ years left. What is your contract worth?", back: "$(F - K)e^{-r\\tau}$. You could sell at $F$ today for the same date and lock in the difference." },
    { id: "9.4/converge", front: "Why do a future and its index meet on the last day?", back: "The last settlement pays against the index itself. Before that, the gap is interest less the dividends still to come." },
  ],
  model: {
    title: "The price of buying later",
    decision: "At what price to agree today on a purchase in the future, and when a quoted future is too dear or too cheap.",
    equation: "F = S\\,e^{(r-q)T}",
    assumptions: "The thing can be bought now and held (true for shares and indices, false for what cannot be stored). It can be sold short (doubtful for some shares). Income is known and arrives steadily (false within a year).",
    check: "In a simulation with 200,000 years, the seller who holds the share always ends with the same gain. With no time or with r = q nothing is added.",
    matters: "The time until delivery and the gap between the interest rate and the income. Never the expected price.",
    trust: "The formula, for indices and currencies with a liquid market.",
    doubt: "One steady carry for all dates. In the synthetic data it missed by up to 12 points, because dividends come in lumps.",
  },
};
