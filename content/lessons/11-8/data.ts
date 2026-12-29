import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You have sold a put and hold the delta of the formula. The share jumps **up** by 12%. What happens to your account at the jump?",
      options: [
        { text: "You gain, since a sold put likes a rising share", why: "Without the hedge that would be true. But against a sold put you are short of shares, and they lose more than the put gives you." },
        { text: "You lose", correct: true, why: "The value of a put is convex, so it lies above the line of the shares on both sides. Every jump costs a hedged seller." },
        { text: "Nothing, the delta takes care of moves of the share", why: "The delta takes care of small moves. A jump leaves no time to adjust it, and the gap between curve and line stays with you." },
      ],
    },
    {
      question: "Give every option its own volatility and the formula reproduces all market prices exactly. What does this say about the model?",
      options: [
        { text: "That it is right after all", why: "A model with one free number for each price fits everything, also a market that breaks all its rules." },
        { text: "That the market uses the model to find its prices", why: "The numbers were computed from the prices. The fit would be just as exact if nobody had ever heard of the formula." },
        { text: "Nothing", correct: true, why: "Each price between the two limits belongs to exactly one volatility. That is a property of the formula. Only the pattern of the numbers can tell you something." },
      ],
    },
    {
      question: "A seller hedges a call with the formula. Which of these does not appear in the ledger?",
      options: [
        { text: "The share grew by 40% and not by 8%", correct: true, why: "The growth cancels between the option and the shares held against it. That is why the seller never had to forecast it." },
        { text: "The bank charged 7% and not 5%", why: "It does: $(r_t-r)(V-S\\Delta)$. The copy of a call owes money, so a higher rate costs the seller." },
        { text: "The share moved with 25% and not with 20%", why: "This is the first line, $\\frac12S^2\\Gamma(\\sigma^2-\\sigma_t^2)$, and it is often the largest one." },
      ],
    },
    {
      question: "The share rises, and a call goes from 4.61 at a volatility of 20% to 5.56 at 19%. What has happened to the option?",
      options: [
        { text: "It has become about 20% dearer", why: "In money, yes. But the share alone would have taken it to 5.74. Compared with that, buyers now pay less." },
        { text: "It has become cheaper, compared with other options and with Monday", correct: true, why: "The volatility takes out the move of the share and the time that has passed. What is left has fallen by one point." },
        { text: "One cannot say without knowing the growth of the share", why: "The growth rate is in neither of the two numbers. The formula does not contain it." },
      ],
    },
    {
      question: "You are not sure whether 18% or 24% is right. For which use does the difference matter least?",
      options: [
        { text: "For the price of the option", why: "One point is 0.38 on the one-year call. Six points are more than 2, a fifth of the price." },
        { text: "For the number of shares in the hedge", correct: true, why: "In the test with three faults the spread of the account hardly changed between 15% and 40%. The delta of an option near the strike depends little on the volatility." },
        { text: "For the chance of a fall by a third within a month", why: "Such chances depend enormously on the volatility, and on jumps, about which the formula says nothing." },
      ],
    },
    {
      question: "A new contract pays 1 if the share ends below 90. The put at 90 is quoted at 23.5%. Is the formula with 23.5% a safe price for the new contract?",
      options: [
        { text: "Yes, it is the volatility for this strike", why: "It was chosen so that the *put* comes out right. In our example it gives 0.057 for a contract that is worth 0.037." },
        { text: "Yes, if the hedge is adjusted every day", why: "The hedge cannot repair a price that was wrong at the start." },
        { text: "No, this contract also depends on how the volatility changes from strike to strike", correct: true, why: "It is worth what a put at a slightly higher strike costs more, per unit of strike. So the slope of the smile enters, and one number does not hold a slope." },
      ],
    },
  ],
  cards: [
    { id: "11.8/ledger", front: "You sell an option at its Black-Scholes price and hold the delta. Which lines does the ledger have when the assumptions fail?", back: "Volatility $\\frac12S^2\\Gamma(\\sigma^2-\\sigma_t^2)$, interest $(r_t-r)(V-S\\Delta)$, dividends $q_tS\\Delta$, and $-G$ for each jump. Not the growth of the share." },
    { id: "11.8/jump", front: "Why does a hedged seller of a call lose at a jump up *and* at a jump down?", back: "The option value is convex and lies above its tangent. The shares follow the tangent. The gap $G = V(S')-V(S)-\\Delta(S'-S)$ is never negative." },
    { id: "11.8/unit", front: "Why can a wrong formula reproduce every quoted option price?", back: "The value of a call or put grows strictly with $\\sigma$. So each price between the no-arbitrage limits belongs to exactly one volatility." },
    { id: "11.8/meaning", front: "What does the implied volatility mean, if there are no jumps?", back: "Its square is an average, under $\\mathbb Q$, of the variances to come, weighted with $e^{-rt}S^2\\Gamma$. It is the volatility at which a hedged seller breaks even on average." },
    { id: "11.8/hedge", front: "Which needs the volatility more exactly, the price or the hedge?", back: "The **price**. In the test, any volatility from 15% to 40% in the delta left nearly the same spread. One point in the price is 0.38 on the one-year call." },
    { id: "11.8/mountain", front: "When is the Black-Scholes volatility the wrong tool?", back: "When the other side does not use the formula: contracts without a quoted neighbour, far options in their last days, and forecasts of how bad a day can get." },
  ],
  model: {
    title: "The hedge ledger",
    decision: "Which broken assumption to charge for, which to limit, and which to ignore.",
    equation: "\\frac{E_T}{M_T} = \\int_0^T\\!\\frac{\\frac12S^2\\Gamma(\\sigma^2-\\sigma_t^2) + (r_t-r)(V-S\\Delta)}{M_t}\\,dt - \\sum_{\\text{jumps}}\\frac{G}{M_t}",
    assumptions: "One trade a day at the price that is seen (reasonable). Two levels of volatility, and about one crash a year (doubtful). Faults that have nothing to do with each other (false in a crisis).",
    check: "Without a fault the spread agrees with the rule for daily hedging. With three faults the ledger leaves over no more than the time between two trades.",
    matters: "Jumps for the worst years, volatility for the ordinary ones. The volatility inside the delta matters little.",
    trust: "It for naming the cause of a loss, for comparing options and for a rough hedge.",
    doubt: "It for the size of the worst day and for contracts that nobody quotes.",
  },
};
