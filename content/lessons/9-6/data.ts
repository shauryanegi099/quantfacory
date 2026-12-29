import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You buy a straddle with strike 100 for 8 and hold it to the last day. For which final prices do you gain?",
      options: [
        { text: "For every price except 100", why: "Away from 100 the straddle pays something. But you paid 8, so the payoff has to be more than 8 before you gain." },
        { text: "Below 92 and above 108", correct: true, why: "It pays the distance from 100. That has to be larger than what you paid." },
        { text: "Between 92 and 108", why: "That is where the **seller** gains." },
      ],
    },
    {
      question: "A payoff is flat at 0 up to 90, rises with slope 1 up to 100, and is flat at 10 from there on. How do you build it from calls?",
      options: [
        { text: "Buy one call at 90, sell one at 100", correct: true, why: "The slope rises by 1 at 90 and falls by 1 at 100. Each change of slope is the number of calls at that strike." },
        { text: "Buy one call at 90", why: "That is right up to 100. Beyond it, the call goes on rising and the wanted payoff does not." },
        { text: "Buy ten calls at 100", why: "These pay nothing below 100 and climb steeply above. The number of calls sets a slope and not a height." },
      ],
    },
    {
      question: "A straddle is sold at its fair price. The seller wins in 58% of quarters. What follows?",
      options: [
        { text: "The seller has an edge", why: "How often you win says nothing without how much. The losing quarters are larger." },
        { text: "The price must be too high", why: "It equals the average payoff, by assumption. A fair price can win more or less often than half of the time." },
        { text: "The average win is smaller than the average loss", correct: true, why: "The two sides balance to zero: many small gains and fewer large losses." },
      ],
    },
    {
      question: "Which of these is mostly a bet on *direction*?",
      options: [
        { text: "A straddle bought with the strike at the current price", why: "It gains from a large move either way. A small push up or down hardly changes its average." },
        { text: "A call spread", correct: true, why: "It pays when the price ends higher. In the table of the lesson, its average profit changes sign with the average final price." },
        { text: "A butterfly around the current price", why: "It gains when the price stays where it is. That is a bet on calm." },
      ],
    },
    {
      question: "A collar costs nothing to set up. What does its owner pay with?",
      options: [
        { text: "Nothing, the bank pays for it", why: "The sold call has a value. It pays for the put, and the owner gave it away." },
        { text: "The part of any rise that lies above the sold strike", correct: true, why: "The gain beyond the upper strike belongs to the buyer of the call." },
        { text: "A larger loss if the share falls", why: "The put limits the loss. What is given up lies on the other side." },
      ],
    },
    {
      question: "Before a company's results, straddles are expensive. You buy one, the share moves by 5%, and you lose money the next morning. How?",
      options: [
        { text: "The move was smaller than the price had assumed, and the quotes fell", correct: true, why: "Once the news is out, less movement is expected, and both options lose value. The payoff of the move did not make up for that." },
        { text: "Straddles cannot be sold before the last day", why: "They usually can. The question is at which price." },
        { text: "The put and the call cancel each other", why: "They do not. One of them gains more than the other loses when the share moves far." },
      ],
    },
  ],
  cards: [
    { id: "9.6/recipe", front: "How do you build a continuous payoff made of straight pieces?", back: "Cash for the height at 0, shares for the first slope, and at each corner as many calls as the **slope changes** there." },
    { id: "9.6/straddle", front: "What does a straddle pay, and when does its buyer gain?", back: "$|S_T - K|$. The buyer gains when the move is larger than the price paid for both options." },
    { id: "9.6/butterfly", front: "What are the legs of a butterfly, and what does it bet on?", back: "+1 call, −2 calls, +1 call at equally spaced strikes. It bets that the price ends near the middle one." },
    { id: "9.6/collar", front: "Why is a collar at no cost not free?", back: "The put is paid for with a sold call. Every rise above the call's strike belongs to somebody else." },
    { id: "9.6/fair", front: "A strategy is sold at a fair price. How often does its buyer win?", back: "That depends on the shape. Fair means only that the **average** profit is zero. A straddle buyer in this lesson loses 58% of the time." },
    { id: "9.6/rule", front: "Rule of thumb for the price of a straddle at the current price, without interest?", back: "About $0.8\\,S\\,\\sigma\\sqrt T$. At 20% volatility and three months: 8% of the share price." },
  ],
  model: {
    title: "Profit of an option strategy at expiry",
    decision: "Which combination of options fits a view on the share, and whether it is worth its price.",
    equation: "\\text{profit}(S_T) = \\sum_i n_i\\,g_i(S_T) - \\sum_i n_i\\,c_i",
    assumptions: "Each leg can be traded at its quote (doubtful). The strategy is held to the last day (doubtful). Interest is left out (reasonable for three months). The share is lognormal with constant volatility (false).",
    check: "The V built from cash, a sold share and two calls matches the straddle, and a strategy costs the sum of its legs.",
    matters: "For the straddle, the strangle and the butterfly: how much the share really swings against what the quotes assume. For the call spread: the direction.",
    trust: "The payoff picture on the last day. It is arithmetic.",
    doubt: "The chance of a gain, and any profit seen in forty quarters. It takes at least four times as many to tell a real edge from luck.",
  },
};
