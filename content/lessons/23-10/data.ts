import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Two paths have the same start and the same end. Which level of the signature can tell them apart first?",
      options: [
        { text: "Level 1", why: "Level 1 holds only the total moves, and these are the same." },
        { text: "Level 2", correct: true, why: "It holds the areas, and they depend on the order of the moves." },
        { text: "No level", why: "The signature fixes the path, apart from pieces that are walked back at once." },
      ],
    },
    {
      question: "Why can a rule that only adds numbers of the signature follow curved functions?",
      options: [
        { text: "Because prices move almost in straight lines", why: "They do not, and the rule would not need it." },
        { text: "Because the computer adds hidden terms", why: "Nothing is hidden. The rule is a weighted sum." },
        { text: "Because products of the numbers are already among the numbers of higher levels", correct: true, why: "This is the shuffle product. Sums of the higher levels include all products of the lower ones." },
      ],
    },
    {
      question: "You put pauses into a path. When does its signature change?",
      options: [
        { text: "Only if time is one of the coordinates", correct: true, why: "Without a clock the speed does not matter. With a clock the pauses are moves in the direction of time." },
        { text: "Always", why: "A pause has no move, so it adds nothing to any of the integrals." },
        { text: "Never", why: "If the clock is a coordinate, waiting changes the path." },
      ],
    },
    {
      question: "The average area between the paths of two shares is well above 0. What does this say?",
      options: [
        { text: "The shares are strongly correlated at the same time", why: "Moves at the same time add nothing to the area on average." },
        { text: "The first share tends to move before the second one", correct: true, why: "When the second one rises, the first one has often risen already." },
        { text: "The first share rises more than the second one", why: "The total moves are level 1. The area is about the order." },
      ],
    },
    {
      question: "You have 100 paths in 10 dimensions and compute the signature up to level 4. What is the problem?",
      options: [
        { text: "There are 11,110 numbers for each path", correct: true, why: "With far more numbers than paths a rule can fit pure chance. Use fewer levels, fewer coordinates or a penalty." },
        { text: "The signature needs at least 1,000 days", why: "It can be computed for a path with two points." },
        { text: "Level 4 is always zero", why: "It is zero only for special paths." },
      ],
    },
  ],
  cards: [
    { id: "23.10/definition", front: "What is the signature of a path?", back: "The list of all iterated integrals $\\int_{t_1<\\dots<t_k}dX^{i_1}\\cdots dX^{i_k}$, for all $k$ and all choices of coordinates." },
    { id: "23.10/levels", front: "What do level 1 and level 2 say?", back: "Level 1: the total moves. Level 2: how much one coordinate had moved when another one did, so the order." },
    { id: "23.10/product", front: "What is $S^iS^j$ as a sum?", back: "$S^{ij} + S^{ji}$. Products are sums of higher levels." },
    { id: "23.10/chen", front: "How do you join the signatures of two pieces?", back: "$S^{ij} = S^{ij}_1 + S^i_1S^j_2 + S^{ij}_2$, and in the same way on each level." },
    { id: "23.10/use", front: "What are signatures used for?", back: "To turn paths into a fixed list of numbers, so that a linear rule can learn functions of the whole path." },
    { id: "23.10/time", front: "Why add time as a coordinate?", back: "Without it the signature does not see speed or pauses. With it, two different paths never have the same signature." },
  ],
  model: {
    title: "Linear rule on the signature",
    decision: "How to describe a whole price path with a short list of numbers.",
    equation: "\\text{payoff}(X) \\approx \\sum_w \\beta_w\\,S^w(X)",
    assumptions: "New paths look like the ones we learned from (doubtful). The payoff changes only a little if the path changes a little (reasonable). A few levels are enough (check it).",
    check: "Products, joined pieces and the area of a circle agree with the laws. Tested on new paths.",
    matters: "The number of levels, compared with the number of paths.",
    trust: "That the list keeps the order of events, which averages and correlations lose.",
    doubt: "Rules with thousands of numbers and few paths. And payoffs with jumps.",
  },
};
