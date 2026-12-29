import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A machine makes 1 faulty part in 10, and parts do not affect each other. You take 5 parts. What is the chance of at least one faulty part?",
      options: [
        { text: "50%", why: "Adding 10% five times counts the cases with two or more faulty parts more than once. With 11 parts this rule would give 110%." },
        { text: "41%", correct: true, why: "All five are good with probability $0.9^5 = 59\\%$. The opposite event has the rest, 41%." },
        { text: "10%", why: "That is the chance for one named part. More parts give more chances." },
      ],
    },
    {
      question: "How many different groups of 2 can be formed from 23 people?",
      options: [
        { text: "506", why: "That counts Ana with Ben and Ben with Ana as two groups. The order does not matter in a pair, so divide by 2." },
        { text: "529", why: "$23 \\times 23$ lets a person form a pair with themselves, and counts every other pair twice." },
        { text: "253", correct: true, why: "$\\binom{23}{2} = \\frac{23 \\times 22}{2} = 253$. That is why 23 people are enough for a shared birthday." },
      ],
    },
    {
      question: "Two dice are rolled and you look at the total. Someone says: \"There are 11 possible totals, from 2 to 12, so a total of 7 has probability 1/11.\" What is wrong?",
      options: [
        { text: "The 11 totals are not equally likely", correct: true, why: "Six of the 36 ordered rolls give 7 and only one gives 2. Count outcomes that weigh the same: $6/36 = 1/6$." },
        { text: "There are 12 totals, not 11", why: "From 2 to 12 there are 11 numbers. The list of totals is complete. It is the weights that differ." },
        { text: "Nothing, 1/11 is right", why: "Dividing by the number of entries on the list works only when every entry is equally likely. A total of 7 can happen in six ways." },
      ],
    },
    {
      question: "200 students take a test. 120 pass maths, 90 pass physics and 50 pass both. How many pass at least one?",
      options: [
        { text: "210", why: "That is more students than there are. The 50 who pass both were counted twice." },
        { text: "160", correct: true, why: "$120 + 90 - 50 = 160$. The overlap is taken away once, because it was counted once too often." },
        { text: "110", why: "This takes the overlap away twice, $120 + 90 - 2 \\times 50$. That counts the students who pass exactly one." },
      ],
    },
    {
      question: "A website shows a trader who was right about the market 8 days in a row. What do you want to know first?",
      options: [
        { text: "How large the trader's profits were", why: "That matters later. A large profit in a lucky week is still luck." },
        { text: "Whether the chance of 8 in a row is below 5%", why: "It is: $1/256 = 0.4\\%$ for a named trader without skill. But this trader was picked for the record, so that is the wrong event." },
        { text: "How many traders the site could have chosen from", correct: true, why: "Among 1,000 traders who guess, about 4 are right 8 days in a row. The site only had to find one." },
      ],
    },
    {
      question: "A system names 500 files with random labels from a set of 100,000. A colleague expects no clash, because only 0.5% of the labels are used. What is the chance of a clash?",
      options: [
        { text: "About 71%", correct: true, why: "There are 124,750 pairs and each clashes with chance 1 in 100,000. $1 - e^{-1.2475} = 71\\%$. Clashes follow the pairs, not the files." },
        { text: "About 0.5%", why: "That is roughly the chance that one more file clashes with the 500 that exist. It leaves out all other pairs." },
        { text: "It is certain", why: "It is certain only with more files than labels. With 500 files it is likely, and no more than that." },
      ],
    },
  ],
  cards: [
    { id: "2.1/equal", front: "When is $\\mathbb P(A) = |A|/|\\Omega|$ allowed?", back: "When $\\Omega$ is finite and **all outcomes are equally likely**." },
    { id: "2.1/atleast", front: "How do you find the chance of \"at least one\"?", back: "Take the opposite event: $1 - \\mathbb P(\\text{none})$." },
    { id: "2.1/union", front: "What is $\\mathbb P(A \\cup B)$, and why is something taken away?", back: "$\\mathbb P(A) + \\mathbb P(B) - \\mathbb P(A\\cap B)$. The overlap was counted twice." },
    { id: "2.1/choose", front: "How many groups of $k$ can you pick from $n$ things, and why divide by $k!$?", back: "$\\binom nk = \\frac{n!}{k!(n-k)!}$. Each group was counted once for every order it can be written in." },
    { id: "2.1/birthday", front: "Why are 23 people enough for a likely shared birthday?", back: "They form 253 **pairs**, and each pair matches with chance 1/365. Matches grow with $n(n-1)/2$." },
    { id: "2.1/field", front: "One manager in 1,024 has ten good years by luck. Why is a perfect record still no surprise?", back: "In a field of 1,000, **somebody** has one with probability 62%. Ask \"out of how many?\"" },
  ],
  model: {
    title: "Luck in a field of managers",
    decision: "Whether a perfect track record is a reason to invest.",
    equation: "\\mathbb P(\\text{somebody is perfect}) = 1 - \\Bigl(1 - \\frac{1}{2^{T}}\\Bigr)^{M}",
    assumptions: "Years are good or bad (reasonable). A good year has chance one half (doubtful). Years do not affect each other (doubtful). Managers do not affect each other (false).",
    check: "Listing all 1,024 records gives the same counts as $\\binom{10}{k}$. A simulation of 4,000 fields agrees within its error.",
    matters: "The length of the record. Each extra year halves the number of lucky perfect records.",
    trust: "It as a picture of what pure luck produces in a field of a known size.",
    doubt: "It as a test of skill. Managers who hold the same shares succeed together, and that fattens both ends.",
  },
};
