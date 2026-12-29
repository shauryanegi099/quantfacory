import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What does the first principal component maximise?",
      options: [
        { text: "The variance of $v^\\top X$ over all lists of weights $v$", why: "Without a limit there is no largest value: weights ten times as large give 100 times the variance. The length of $v$ must be fixed." },
        { text: "The variance of $v^\\top X$ over all $v$ of length 1", correct: true, why: "The Lagrange condition then gives $\\Sigma v = \\lambda v$, and the variance is $\\lambda$. So the largest eigenvalue wins." },
        { text: "The correlation between the first two quantities", why: "It changes nothing in the data. It only chooses the line on which the data spread out the most." },
      ],
    },
    {
      question: "A covariance matrix of four rates has the eigenvalues 40, 6, 3 and 1. What share of the variance do the first two directions explain?",
      options: [
        { text: "92%", correct: true, why: "46 of 50. The sum of all eigenvalues is the total variance." },
        { text: "80%", why: "That is the first direction alone, 40 of 50." },
        { text: "50%", why: "Two of four directions is half of the directions. They carry far more than half of the variance." },
      ],
    },
    {
      question: "Two lengths rise together. You measure one of them in millimetres and not in centimetres, and use covariances. What happens to the first direction?",
      options: [
        { text: "Nothing, a unit has no meaning", why: "The variance of that length becomes 100 times as large, and the method goes where the variance is." },
        { text: "It turns by 90 degrees", why: "It turns, but towards that length, and by an amount that depends on the numbers." },
        { text: "It turns towards that length", correct: true, why: "Large numbers mean a large variance. With correlations the choice of units would not matter." },
      ],
    },
    {
      question: "A 30-year position is hedged with the same exposure in the 2-year rate. Which move of the curve can still hurt it?",
      options: [
        { text: "All rates rise by the same amount", why: "Then the gain on one side equals the loss on the other. That is the move the hedge removes." },
        { text: "None, because the two rates are correlated", why: "In the lesson's curve their correlation is 0.60, and 92% of the risk is left." },
        { text: "Long rates rise while short rates stay", correct: true, why: "That is a slope move. In the lesson's curve it makes up 65% of the variance that is left." },
      ],
    },
    {
      question: "20 shares are independent and equally volatile. In a table estimated from 60 days, the first direction explains about 12%. What do you conclude?",
      options: [
        { text: "That there is a common factor, because 12% is more than 5%", why: "Independent shares give about 12% with 60 days. The first direction picks whatever moved together by luck." },
        { text: "Nothing yet, since luck alone gives about as much", correct: true, why: "The first eigenvalue of an estimated table is too large on average. Compare it with what unrelated data would give." },
        { text: "That the estimate has an error in the code", why: "This is what a correct estimate looks like. The largest of many noisy numbers is too large on average." },
      ],
    },
    {
      question: "Your program gives the first direction with all signs turned around, compared with yesterday. What happened to the market?",
      options: [
        { text: "Nothing: $v$ and $-v$ are the same direction", correct: true, why: "Both solve $\\Sigma v = \\lambda v$ with the same variance. Fix a rule for the sign, for example that the last entry is positive." },
        { text: "Rates now fall where they rose before", why: "The direction describes a line and not a way along it. The scores change their sign as well, so the product stays." },
        { text: "The correlations became negative", why: "That would change the shape of the direction and its eigenvalue. A turned sign alone says nothing." },
      ],
    },
  ],
  cards: [
    { id: "3.8/first", front: "What is the first principal component, and how do you find it?", back: "The direction $v$ of length 1 with the largest variance $v^\\top\\Sigma v$. It is the eigenvector of $\\Sigma$ with the **largest eigenvalue**, and the eigenvalue is the variance." },
    { id: "3.8/why", front: "Why does the search for the largest variance end at an eigenvector?", back: "Lagrange: maximise $v^\\top\\Sigma v$ with $v^\\top v = 1$. The gradients give $2\\Sigma v = 2\\lambda v$." },
    { id: "3.8/share", front: "What share of the variance do the first $K$ directions explain?", back: "The sum of the $K$ largest eigenvalues divided by the sum of all. The sum of all is the total variance." },
    { id: "3.8/curve", front: "What are the three typical moves of an interest rate curve?", back: "Level (all together), slope (short against long) and curvature (the middle against the ends)." },
    { id: "3.8/units", front: "When do you use correlations and not covariances?", back: "When the quantities have different units, or when a large variance is no sign of importance. With the same unit, covariances keep the information about size." },
    { id: "3.8/risk", front: "How do you split the variance of a position $h$ by direction?", back: "$h^\\top\\Sigma h = \\sum_k \\lambda_k (v_k^\\top h)^2$. There are no cross terms, because the scores are uncorrelated." },
    { id: "3.8/luck", front: "Why is the first eigenvalue of an estimated table too large on average?", back: "It is the largest variance over *all* directions in the sample, so at least as large as the sample variance along the true direction, which is right on average." },
  ],
  model: {
    title: "Three directions of a yield curve",
    decision: "Which hedges a position in long interest rates needs.",
    equation: "\\Sigma v_k = \\lambda_k v_k, \\qquad h^\\top\\Sigma\\,h = \\sum_k \\lambda_k\\,(v_k^\\top h)^2",
    assumptions: "The changes of the rates have variances that exist (reasonable). A few directions carry nearly everything (reasonable for a smooth curve). The shapes stay the same (doubtful). The sizes stay the same (false).",
    check: "The directions rebuild the table to rounding error. None of 200,000 random directions beats the first one. Simulated days give the same variances.",
    matters: "The size of the slope moves, and which maturity the hedge has.",
    trust: "The shapes, and the hedge built from them.",
    doubt: "The forecast of the size of the risk, and any direction whose share is close to what unrelated data would give.",
  },
};
