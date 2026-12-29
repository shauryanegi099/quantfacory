import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What is given in a transport problem, and what is looked for?",
      options: [
        { text: "The joint distribution is given, the two single ones are looked for", why: "It is the other way round. From the joint distribution the single ones follow by adding up." },
        { text: "The two single distributions and the cost are given, the joint distribution is looked for", correct: true, why: "The joint distribution says how much goes from each start to each goal." },
        { text: "The way is given, the cost is looked for", why: "The way is what we choose. The cost of each way is part of the question." },
      ],
    },
    {
      question: "How do you find the best pairing of two samples of numbers, if the cost is the distance?",
      options: [
        { text: "Sort both and pair the smallest with the smallest, and so on", correct: true, why: "Crossed pairs can always change partners without getting longer." },
        { text: "Give each number its nearest partner in turn", why: "The first ones get good partners, and the last ones may have to go very far." },
        { text: "Pair the smallest with the largest", why: "This gives the longest way, not the shortest." },
      ],
    },
    {
      question: "All options for two dates are quoted. What do they fix?",
      options: [
        { text: "The whole path of the share", why: "They say nothing about the days between, and nothing about how the two dates belong together." },
        { text: "The joint distribution of both prices", why: "Many joint distributions fit. In the lesson their prices for one contract go from 3.6 to 9.8." },
        { text: "The distribution at each date, taken alone", correct: true, why: "This is lesson 14.5, used once for each date." },
      ],
    },
    {
      question: "What stands behind the lowest price of a contract?",
      options: [
        { text: "A portfolio of options and shares that never pays more than the contract", correct: true, why: "Whoever buys the contract below this price and sells the portfolio cannot lose." },
        { text: "The forecast of the most careful model", why: "No forecast is used. The limit holds for every world that fits the options." },
        { text: "The price in a market without movement", why: "The options themselves say that the share moves." },
      ],
    },
    {
      question: "The returns of two years have a transport distance of 0.09%. What follows?",
      options: [
        { text: "The distribution has changed", why: "Two samples from the same distribution also have a distance above 0." },
        { text: "The mean return has changed by 0.09%", why: "The distance also sees changes of width and shape, not only of the mean." },
        { text: "Nothing yet: chance alone gives a distance as well", correct: true, why: "For two calm years of 250 days it is 0.09% on average, without any change." },
      ],
    },
  ],
  cards: [
    { id: "23.9/problem", front: "What is the transport problem?", back: "Given two distributions and a cost $c(x,y)$, find the joint distribution with the lowest average cost." },
    { id: "23.9/sort", front: "What is the best plan in one dimension?", back: "Sorted order: quantile to quantile, for every cost that is a convex function of $y - x$." },
    { id: "23.9/area", front: "How do you compute the distance $W_1$ in one dimension?", back: "It is the area between the two distribution functions." },
    { id: "23.9/dual", front: "What does duality mean here?", back: "The lowest price equals the price of the best portfolio that never pays more than the contract." },
    { id: "23.9/fair", front: "Which condition does finance add?", back: "No free money: given the first price, the second one is on average the same. $\\mathbb E[Y \\mid X] = X$." },
    { id: "23.9/square", front: "Which contract on two dates has only one possible price?", back: "The square of the move: $\\mathbb E[Y^2] - \\mathbb E[X^2]$." },
  ],
  model: {
    title: "Price limits by transport",
    decision: "How much of a price comes from the quotes, and how much from my model.",
    equation: "\\min_\\pi,\\ \\max_\\pi\\ \\mathbb E_\\pi\\bigl[c(X,Y)\\bigr]\\ \\text{ with }\\ \\mathbb E_\\pi[Y \\mid X] = X",
    assumptions: "All strikes are quoted (doubtful). Quotes are exact (false). The share can be traded in between without cost (reasonable).",
    check: "The hedge that belongs to each limit never fails on any pair of prices, and costs the same as the limit.",
    matters: "How many strikes are quoted, and which contract it is.",
    trust: "The limits themselves. They need no model.",
    doubt: "That any price inside the limits is the right one. The options cannot say it.",
  },
};
