import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "An ordinary ten-year zero yields 4% and a linked one 1.5%, both continuous. When does the linked one end with more money?",
      options: [
        { text: "Never, because 1.5% is less than 4%", why: "The 1.5% comes on top of the growth of prices. The two numbers measure different things." },
        { text: "If prices rise by more than 2.5% a year on average", correct: true, why: "Both end level when 1.5% plus inflation is 4%. That is the breakeven." },
        { text: "If prices rise by more than 4% a year", why: "At 4% inflation the linked bond already earns 5.5%. The line is crossed at 2.5%." },
      ],
    },
    {
      question: "What does the fixed rate of a zero-coupon inflation swap depend on, if both kinds of bond are traded without limits and nobody defaults?",
      options: [
        { text: "On a model of how inflation moves", why: "The hedge with two bonds pays the same in every future. So no model enters." },
        { text: "On what the bank expects inflation to be", why: "The bank holds the hedge and does not care where the index ends." },
        { text: "On the prices of the two zeros", correct: true, why: "Buy the linked one, sell the ordinary one. The growth agreed is the ratio of the two prices." },
      ],
    },
    {
      question: "The ten-year breakeven is 2.5%. What do people expect inflation to be?",
      options: [
        { text: "It cannot be read off exactly. Fear of inflation and how easily each bond is sold are in the price as well", correct: true, why: "The breakeven is the price of a swap of cash. Expected inflation is one part of it." },
        { text: "Exactly 2.5%, or there would be an arbitrage", why: "If your forecast differs, you can bet on it. A bet is not an arbitrage: it can lose." },
        { text: "4%, the yield of the ordinary bond", why: "That yield holds the real rate as well. The breakeven has already taken it out." },
      ],
    },
    {
      question: "The breakeven of a bond with nine months left falls from 2.4% to 1.3% while the calendar moves on. What do you look at first?",
      options: [
        { text: "At the news, because the market has changed its forecast", why: "It may have. But a short window moves with the season even if no forecast changes." },
        { text: "At the usual price changes of the months that are left", correct: true, why: "For short windows the season is divided by a small number of years, so it moves the yearly rate a lot." },
        { text: "At the thirty-year breakeven", why: "It says little about nine months, and the season hardly shows in it." },
      ],
    },
    {
      question: "Two linked bonds of one issuer end on the same day. Both promise to pay back at least 100. The index of the first has grown by 10% since it was issued, that of the second not at all. Which one has the more valuable promise?",
      options: [
        { text: "Both the same, because they end together", why: "The promise compares the index now with the index on the day of issue, and those days differ." },
        { text: "The first, because it has more to lose", why: "What it has gained can be lost, and the promise does not protect it. Only the first 100 are covered." },
        { text: "The second", correct: true, why: "A small fall in prices already takes it below 100. The first one has 10% of room before the promise counts." },
      ],
    },
  ],
  cards: [
    { id: "22.1/fisher", front: "How do the nominal rate, the real rate and the breakeven go together, if all are continuous?", back: "$n = r + b$. Nominal is real plus breakeven." },
    { id: "22.1/swap", front: "How do you get the fixed rate $K$ of a zero-coupon inflation swap over $T$ years?", back: "$(1+K)^T = P_r(0,T)/P_n(0,T)$: the price of the linked zero over the price of the ordinary one." },
    { id: "22.1/hedge", front: "You must pay the index at the end and receive a fixed growth. What is the hedge?", back: "Buy the linked zero and sell $(1+K)^T$ ordinary zeros. It costs nothing and pays exactly what you owe." },
    { id: "22.1/safe", front: "Which bond is the safe one, the ordinary or the linked?", back: "The one in the unit of what you owe. Ordinary for debts in money, linked for goods that you must buy." },
    { id: "22.1/season", front: "Why does the breakeven of a short linked bond move with the calendar?", back: "Prices have a season. Over a short window it does not cancel, and it is divided by a small number of years." },
    { id: "22.1/expect", front: "Name two reasons why breakeven inflation is not expected inflation.", back: "People pay for protection against surprises in inflation, and linked bonds can be harder to sell than ordinary ones." },
  ],
  model: {
    title: "Breakeven inflation from two bonds",
    decision: "At which fixed growth to swap the rise of a price index, and which bond to hold against a promise in goods.",
    equation: "(1+K)^T = \\frac{P_r(0,T)}{P_n(0,T)}",
    assumptions: "Both zeros exist for the length you need (doubtful). Neither issuer nor swap partner fails (doubtful). The index in the bond and in the swap is the same, for the same month (reasonable if checked).",
    check: "In 100,000 futures from a model with shocks the two bonds pay what the swap owes, without a gap.",
    matters: "The length. A small error in a price is divided by the years, so short breakevens react most.",
    trust: "The hedge, and the rate for lengths at which both bonds trade.",
    doubt: "Reading a breakeven as a forecast, above all for less than two years.",
  },
};
