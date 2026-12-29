import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A claim pays 6 if the share ends at 110 and 0 if it ends at 95. How many shares are in the copy?",
      options: [
        { text: "0.4", correct: true, why: "The claim moves by 6 while the share moves by 15, and $6/15 = 0.4$." },
        { text: "0.6", why: "That would be 6 divided by 10. The share moves from 95 to 110, which is 15." },
        { text: "It depends on the chance of 110", why: "The number of shares comes from the two payoffs and the two prices. No chance is needed." },
      ],
    },
    {
      question: "In the model of this lesson, everybody learns that a rise is much more likely than they thought. The share still costs 100, and the outcomes are still 120 and 90. What happens to the price of the call?",
      options: [
        { text: "It rises, because the average payoff rises", why: "The average rises. But the copy costs the same as before and still pays the same." },
        { text: "It stays the same", correct: true, why: "The copy costs 9.59 as long as the share, the outcomes and the rate stay. In a real market the *share* would react to the news, and the call with it." },
        { text: "It falls, because the seller holds more shares", why: "The number of shares in the copy does not change either." },
      ],
    },
    {
      question: "Why is there cash of −57.07 in the copy of the call?",
      options: [
        { text: "It is the most you can lose", why: "The buyer of the call can lose 9.59, the price." },
        { text: "It is the profit of the bank", why: "The bank earns interest on the loan and nothing more." },
        { text: "Two thirds of a share are worth 60 at the lower outcome, and the call is worth nothing there", correct: true, why: "A debt of 60 at the end removes them. It is worth $60e^{-0.05} = 57.07$ today." },
      ],
    },
    {
      question: "A share at 100 will be at 120 or at 106 in a year. The bank pays 5%. What is wrong?",
      options: [
        { text: "Nothing, some shares are good", why: "In this model there would be free money, and buyers would push the price up at once." },
        { text: "Borrow 100, buy the share, and you gain in both outcomes", correct: true, why: "You owe 105.13 and hold at least 106. The bank must lie between the two outcomes." },
        { text: "The rise and the fall must be equally large", why: "They need not be. The only condition is $S_d < S_0e^{rT} < S_u$." },
      ],
    },
    {
      question: "The share can end at 90, 100 or 120. What can you say about the price of the call with strike 100?",
      options: [
        { text: "It lies between 4.88 and 9.59", correct: true, why: "One line of shares and cash covers the payoff, another stays below it. Any price strictly between their costs leaves no arbitrage." },
        { text: "It is 9.59, as before", why: "With 9.59 you can cover the call in all three outcomes, and at 100 you have something left. So the call is worth less." },
        { text: "Nothing at all", why: "Below 4.88 or above 9.59 there is an arbitrage. That is a lot less than nothing known." },
      ],
    },
  ],
  cards: [
    { id: "10.1/idea", front: "How does replication find the price of an option?", back: "Build shares and cash that end exactly like the option in every outcome. The option must cost what the copy costs, or there is an arbitrage." },
    { id: "10.1/delta", front: "Shares in the copy, in a one-period model with two outcomes?", back: "$\\Delta = \\dfrac{V_u - V_d}{S_u - S_d}$: change of the claim divided by change of the share." },
    { id: "10.1/cash", front: "Cash in the copy, in a one-period model with two outcomes?", back: "$B = e^{-rT}(V_u - \\Delta S_u)$, the same as with $V_d$ and $S_d$. Negative means a loan." },
    { id: "10.1/chance", front: "Where does the real chance of a rise enter the price by replication?", back: "Nowhere, except that both outcomes must be possible. It is already in the price of the share." },
    { id: "10.1/condition", front: "When does the market with a bank and a share with two outcomes allow no arbitrage?", back: "Exactly when $S_d < S_0e^{rT} < S_u$." },
    { id: "10.1/three", front: "What goes wrong with three outcomes?", back: "Shares and cash make straight lines, and three payoffs need not lie on one. Then only a **range** of prices is left." },
  ],
  model: {
    title: "One period, two outcomes",
    decision: "What to charge for a claim, and which shares to hold after selling it.",
    equation: "\\Delta = \\frac{V_u - V_d}{S_u - S_d}, \\qquad V_0 = \\Delta S_0 + e^{-rT}(V_u - \\Delta S_u)",
    assumptions: "Two outcomes only (false). Trading any amount without costs (doubtful). One rate for lending and borrowing (doubtful). No arbitrage (reasonable).",
    check: "The copy ends right for 1,000 random claims, a second method gives the same numbers, and put-call parity comes out.",
    matters: "How far apart the two outcomes are. The real chance of a rise does not matter at all.",
    trust: "The principle: a price is the cost of a hedge.",
    doubt: "The number itself, when the time is long. On synthetic months the copy removed about half of the spread of the result, not all of it.",
  },
};
