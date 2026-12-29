import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You solve the price equations of a finite market and find exactly one solution. One of its weights is −0.03. What does that mean?",
      options: [
        { text: "The market is complete, and all is well", why: "One solution is not enough. A Q needs every weight above zero." },
        { text: "There is an arbitrage", correct: true, why: "No Q exists, so by the first theorem there is free money. The claim that pays 1 in that outcome would have a price below zero." },
        { text: "Rounding: set the weight to zero and go on", why: "Then the prices no longer fit. And with a weight of zero, a payment in a possible outcome would be free." },
      ],
    },
    {
      question: "A market in one period has five outcomes. You can trade a bank, a share, and a call and a put on it with the same strike. Can it be complete?",
      options: [
        { text: "No", correct: true, why: "Four instruments cannot fill five dimensions. And only three are independent here: by put-call parity the put is a mixture of the others." },
        { text: "Yes, options always complete a market", why: "They help only if there are enough of them, and if they are not mixtures of what is already there." },
        { text: "It depends on the prices", why: "Prices decide whether there is free money. Completeness depends only on what the instruments pay." },
      ],
    },
    {
      question: "In a market without free money, some claim has no copy. Which statement is right?",
      options: [
        { text: "The claim has no fair price", why: "It has many. Each price inside the range is free of arbitrage." },
        { text: "Its price is its average under P, discounted", why: "P prices not even the share correctly, unless the share happens to earn the same as the bank." },
        { text: "Its prices without arbitrage fill an interval without the two ends", correct: true, why: "Each Q gives one of them. At an end the cheapest cover or the dearest floor already gives free money." },
      ],
    },
    {
      question: "The proof of the first theorem uses an arrow at a right angle to the set of all gains. What are its coordinates?",
      options: [
        { text: "The number of shares and the money in the bank", why: "Those describe one trade. The arrow has one coordinate for each outcome." },
        { text: "The weights Q, up to a common factor", correct: true, why: "A right angle means that every gain has the weighted sum 0. That is the statement that every instrument is priced correctly." },
        { text: "The real chances of the outcomes", why: "The proof uses only that each outcome is possible. How likely it is appears nowhere." },
      ],
    },
    {
      question: "You add a traded option to an incomplete market, at a price without arbitrage. What can happen to the range of another claim?",
      options: [
        { text: "It can become narrower or stay as it was", correct: true, why: "The new price can remove some Q, and it adds none. In our example the quote at 150 did not move the lower end." },
        { text: "It can become wider, if the new option is volatile", why: "One more equation can only remove weights. The range cannot grow." },
        { text: "It always closes to one price", why: "Only if the claim now has a copy. Six quotes were not enough for sixteen outcomes." },
      ],
    },
    {
      question: "Why does Q have to give **every** possible outcome a weight above zero?",
      options: [
        { text: "Because each outcome is equally likely", why: "Neither P nor Q needs equal weights." },
        { text: "Because otherwise the weights would not add up to 1", why: "They could add up to 1 with a zero among them." },
        { text: "Because a claim that pays only in that outcome would be free", correct: true, why: "It could pay and would cost nothing. That is an arbitrage. So P and Q must agree on what is possible." },
      ],
    },
  ],
  cards: [
    { id: "10.4/first", front: "State the first fundamental theorem for a finite market.", back: "Without trading costs, there is no arbitrage exactly when there are weights Q, above zero for every possible outcome, with $S_0^i = e^{-rT}\\,\\mathbb E^{\\mathbb Q}[S_T^i]$ for all traded instruments. With several steps: when discounted prices are martingales under Q." },
    { id: "10.4/second", front: "State the second fundamental theorem for a finite market.", back: "In a market without arbitrage, every claim can be copied exactly when there is only one Q." },
    { id: "10.4/count", front: "How do you test by counting whether a one-period market is complete?", back: "The number of independent instruments, with the bank, must equal the number of outcomes. Mixtures of other instruments do not count." },
    { id: "10.4/proof", front: "What is the idea of the proof that no arbitrage gives a Q?", back: "The gains of all trades form a flat set through zero. It misses all points without a loss and with a gain. So an arrow at a right angle to it exists with only positive coordinates. These are the weights." },
    { id: "10.4/range", front: "Which prices can a claim without a copy have, if there is no arbitrage?", back: "All values $e^{-rT}\\,\\mathbb E^{\\mathbb Q}[V]$ over the many Q. They fill an open interval, from the dearest floor to the cheapest cover. The ends themselves allow free money." },
    { id: "10.4/quotes", front: "What does a new quote do to the set of all Q?", back: "It adds one equation and removes every Q that disagrees. The ranges of other claims become narrower or stay. If no Q is left, the quotes contain free money." },
  ],
  model: {
    title: "A finite market and its weights",
    decision: "Is there free money in a list of prices, and how much freedom is left for the price of a new claim?",
    equation: "S_0^i = e^{-rT}\\sum_k q_k\\,S_T^i(k) \\ \\text{ for all } i, \\qquad q_k > 0",
    assumptions: "Known interest (reasonable). Trading at the listed prices in both directions, and only today (both doubtful). A complete list of outcomes (false).",
    check: "On 200 random markets the search for weights and the search for free money agree every time. Ranges from Q and from covers are the same.",
    matters: "Which options have a quote. Share and bank alone leave the 100 call 4.88 to 34.96, and six quotes leave 8.83 to 11.37.",
    trust: "The verdict on free money, for prices of the same moment, and the range as a limit for all models with these outcomes.",
    doubt: "Any single price in an incomplete market, and any outcome that is not on the list.",
  },
};
