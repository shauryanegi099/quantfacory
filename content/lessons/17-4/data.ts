import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The correlation between the loans of a pool goes from 0.1 to 0.3. Nothing else changes. What happens to the average loss of the whole pool?",
      options: [
        { text: "It goes up", why: "Each loan still fails with the same chance, and averages add up, whatever the links are." },
        { text: "It stays the same", correct: true, why: "$\\mathbb E[L] = p$ for every correlation. Only the way the loss is spread over good and bad years changes." },
        { text: "It goes down", why: "The *typical* loss goes down, because most years are better. The rare bad years make up for it, and the average stays." },
      ],
    },
    {
      question: "The same rise in correlation, in this model. Who loses on average?",
      options: [
        { text: "The holder of the low slice", why: "The low slice gains. It cannot lose more than everything, and it now has more good years." },
        { text: "The holder of the safe slice", correct: true, why: "Its losses begin only in very bad years, and these become more frequent and worse." },
        { text: "Both, because risk went up", why: "The losses of all slices add up to the loss of the pool, and its average has not changed. They cannot all lose." },
      ],
    },
    {
      question: "A pool has 100 loans with a correlation of 0.2. You make it larger, with 10,000 loans of the same kind. What is left of the risk?",
      options: [
        { text: "Nearly nothing, because of the law of large numbers", why: "The law of large numbers removes what belongs to single loans. The common factor hits all of them, and it does not average out." },
        { text: "Most of it, because the common factor stays", correct: true, why: "The standard deviation of the loss goes from 5.7% to 5.2% and no further. For independent loans it would go to zero." },
        { text: "It grows with the number of loans", why: "In money it does. As a share of the pool it falls a little and then stops." },
      ],
    },
    {
      question: "Two loans have a t link and a correlation of exactly zero. Are they independent?",
      options: [
        { text: "Yes, zero correlation means independent", why: "That holds for the joint normal. For other links it does not." },
        { text: "Yes, if the pool is large enough", why: "The size of the pool changes nothing in the link between two loans." },
        { text: "No, they share a shock that makes all bad numbers worse", correct: true, why: "All hidden numbers are divided by the same random number. When it is small, many of them are extreme at once." },
      ],
    },
    {
      question: "100 middle slices from 100 different pools are put into a new pool, and its upper part is sold as safe. What decides whether it is safe?",
      options: [
        { text: "Whether the 100 pools have good and bad years at the same time", correct: true, why: "If they share one factor, all 100 slices are hit in the same year. Then the new pool is one bet and not a hundred." },
        { text: "Whether each slice alone is safe enough", why: "This matters too, but the new safe part is about how many are hit *together*." },
        { text: "The number 100, since that is enough to spread the risk", why: "The number helps only against what belongs to single slices." },
      ],
    },
  ],
  cards: [
    { id: "17.4/factor", front: "How does the one-factor model link defaults?", back: "Loan $i$ fails if $X_i = \\sqrt\\rho\\,M + \\sqrt{1-\\rho}\\,\\varepsilon_i$ is below $\\Phi^{-1}(p)$. $M$ is shared. Once $M$ is known, the loans are independent." },
    { id: "17.4/pool", front: "What does a very large pool lose in the one-factor model, and under which conditions?", back: "$p(M) = \\Phi\\bigl(\\frac{\\Phi^{-1}(p) - \\sqrt\\rho M}{\\sqrt{1-\\rho}}\\bigr)$. It needs equal loans, one $p$, one $\\rho$, independence given $M$, and infinitely many loans." },
    { id: "17.4/slices", front: "Correlation goes up in the one-factor model. What happens to a slice $[0, b]$ and to a slice $[a, 1]$?", back: "The low slice $[0,b]$ loses **less** on average, or the same. The top slice $[a,1]$ loses **more**, or the same. A slice in the middle can go either way." },
    { id: "17.4/size", front: "Which risk of a pool goes away with more loans?", back: "Only the part that belongs to single loans. The common factor stays. With $p = 5\\%$ and $\\rho = 0.2$ the standard deviation of the loss stops at 5.2%." },
    { id: "17.4/link", front: "What does a t link change for the safe slice?", back: "It adds a shared shock, so many loans can fail together even at correlation 0. At correlation 0.1 the safe slice of the example loses 0.58% on average, 40 times as much as with a normal link." },
    { id: "17.4/2008", front: "Which two mistakes in models for pools of mortgage securities does the US inquiry report name?", back: "Assuming that putting many mortgage securities together spreads the risk, although they were much alike. And building ratings on the agencies' own earlier ratings of what was in the pool." },
  ],
  model: {
    title: "Large pool with one common factor",
    decision: "What a slice of a pool of loans has to pay, and how much money to hold against the pool.",
    equation: "L = \\Phi\\!\\left(\\frac{\\Phi^{-1}(p) - \\sqrt\\rho\\,M}{\\sqrt{1-\\rho}}\\right), \\qquad M \\sim \\mathcal N(0,1)",
    assumptions: "All loans are equal (doubtful). One factor explains why they fail together (doubtful). The correlation is the same in good and bad times (false). The link is normal (doubtful). The chance p itself is known (false).",
    check: "The average loss is p for every correlation, and pools with 100,000 simulated loans agree with the formula.",
    matters: "For the low slice the chance p. For the safe slice the correlation and the kind of link.",
    trust: "Its directions, and the message that size does not remove the common factor.",
    doubt: "The number for any slice that is hit only in years that are not in the data.",
  },
};
