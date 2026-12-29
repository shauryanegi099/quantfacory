import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The daily moves of two shares have a correlation of 0.95. What does this say about the gap between their prices?",
      options: [
        { text: "It will close, because the shares move together", why: "They move together day by day. What is left over each day may still add up without end." },
        { text: "It is stationary with 95% confidence", why: "A correlation is not a test, and it is not about the gap." },
        { text: "How much it changes per day, but not whether it comes back", correct: true, why: "The daily change of the gap has the spread $\\sigma\\sqrt{2(1-\\rho)}$. Whether the changes are taken back is a question for the test of lesson 3.10." },
      ],
    },
    {
      question: "You fit slope and level of a gap on a year of data and test the trading rule on the same year. Two unrelated random walks show",
      options: [
        { text: "a gain, because the fit makes the gap calm in that year", correct: true, why: "In the cell unrelated pairs earn 4.7 spreads in hindsight and lose 1.1 when the fit comes from the year before." },
        { text: "a loss of the size of the costs", why: "That is the result if the fit uses only days before the trade." },
        { text: "zero, because random walks have no pull", why: "They have none. But the slope was chosen with knowledge of the whole year, and the rule uses this knowledge." },
      ],
    },
    {
      question: "A gap follows an Ornstein-Uhlenbeck process and a round trip costs 0.3 spreads. The half-life doubles. What happens to the best entry band?",
      options: [
        { text: "It moves further out, because each trade must earn more", why: "Each trade earns the same as before at each band. It only takes longer." },
        { text: "It stays where it is, and the gain per year halves", correct: true, why: "All waiting times double at every band. The best band solves an equation without $\\kappa$." },
        { text: "It moves nearer, to trade more often", why: "At every band the number of trades halves. The order of the bands does not change." },
      ],
    },
    {
      question: "You test 300 unrelated pairs at the 5% limit. What do you expect?",
      options: [
        { text: "No finds, since no pair is real", why: "The limit lets 5% of false pairs through, by its definition." },
        { text: "One find at most", why: "That would need a limit near 0.3%." },
        { text: "About 15 finds, all of them false", correct: true, why: "$300 \\times 0.05 = 15$. The number of finds means nothing without the number of tests." },
      ],
    },
    {
      question: "The link of a pair breaks, and its gap becomes a random walk without direction. What does a stop do to the results after that, before costs?",
      options: [
        { text: "It leaves the average where it is and shortens the tail of losses", correct: true, why: "No rule changes the average gain on a random walk. The stop changes which results are possible." },
        { text: "It turns the average loss into a small gain", why: "There is no average loss to begin with, and no rule can earn on a random walk on average." },
        { text: "Nothing, because the average is the same", why: "The average is the same. The worst twentieth is not: beyond 9 spreads without a stop, about 4 with it." },
      ],
    },
    {
      question: "You entered at 1 spread and the gap is now at 3 without having been back. What has changed?",
      options: [
        { text: "Only the price: the trade is now three times as good", why: "It is a better price if the pull is there. That is less likely than before." },
        { text: "The price is better, and the chance that the pull is gone has grown", correct: true, why: "A healthy gap makes this way in 3.4% of the cases, a broken one in a third of them." },
        { text: "Nothing, since the gap has no memory", why: "The gap may have none, but you have learnt something about which kind of gap it is." },
      ],
    },
  ],
  cards: [
    { id: "19.5/correlation", front: "Why is a high correlation of daily moves no reason to bet on a gap?", back: "It measures how similar two shares move on one day. The small daily differences can still add up like a random walk. A bet needs a pull on the gap." },
    { id: "19.5/past", front: "Which days may be used to fit slope, level and width of a gap?", back: "Only days before the trade. Fitted on the traded days, the gap of two strangers looks calm and seems to pay." },
    { id: "19.5/cost", front: "What does a round trip in a pair cost, in spreads?", back: "Four trades: twice $(1+\\beta)$ units times the cost per unit, divided by the width of the gap." },
    { id: "19.5/band", front: "What decides the best entry band for an Ornstein-Uhlenbeck gap?", back: "The cost of a round trip in spreads. The speed is not in the equation. It decides how much a year earns." },
    { id: "19.5/search", front: "20 shares, all pairs tested at 5%. How many finds if no pair is real?", back: "$190 \\times 0.05 = 9.5$ on average." },
    { id: "19.5/stop", front: "What does a stop do after the link has broken without a direction?", back: "It does not change the average result before costs. It cuts the tail of large losses and sets the money free." },
    { id: "19.5/sign", front: "Why is a wider gap a better price and a worse sign?", back: "If the pull is there, the gain is larger. But a gap with a pull rarely gets that far, so the belief in a broken link grows." },
  ],
  model: {
    title: "A pair with bands",
    decision: "Where to enter a gap, and which of many gaps to trade at all.",
    equation: "\\text{gain per day} = \\frac{a-c}{C(a)}, \\quad C(a) = \\frac1\\kappa\\sqrt{\\frac{\\pi}{2}}\\int_0^a e^{x^2/2}\\,dx",
    assumptions: "One level, one width and one speed (doubtful). Both shares can be traded at once and borrowed (doubtful). Constant costs (reasonable for small orders). The link lasts (false in the long run).",
    check: "With 20 looks a day the simulation agrees with the formula for bands from 1 to 2 spreads.",
    matters: "The cost in spreads for the band. The number of pairs searched for everything else.",
    trust: "The shape: a nearer band than two spreads for small costs, and a flat top.",
    doubt: "Any pair that was found by testing many, and any result with a slope fitted on the traded days.",
  },
};
