import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "parcel-questions", title: "Which questions can the page answer?", line: "Eight places, 256 yes-or-no questions, and a tracking page that settles only a few of them." },
    { slug: "wheel-copies", title: "A piece that cannot have a size", line: "Turned copies of one scattered piece fill a wheel. Ask for infinitely many copies, and no size fits." },
    { slug: "between-the-closes", title: "Same closes, different weeks", line: "Hundreds of weeks with identical closing prices. Some of them touched the level in between, and some did not." },
  ],
  terms: [
    { id: "sigma-algebra", term: "Sigma-algebra", meaning: "A list of events that is closed under \"not\" and under countable \"or\". Read it as all the yes-or-no questions that some information can answer." },
    { id: "atom", term: "Atom (of a sigma-algebra)", meaning: "A smallest non-empty event in a finite sigma-algebra. Outcomes in the same atom look the same to somebody with that information." },
    { id: "generated-sigma-algebra", term: "Generated sigma-algebra", meaning: "All the questions you can answer once you can answer the ones you started with." },
    { id: "borel-sets", term: "Borel sets", meaning: "All sets of numbers that can be built from intervals with countably many steps of \"not\", \"and\" and \"or\". Every set you will meet in practice is one of them." },
    { id: "countable", term: "Countable", meaning: "Small enough to be written as a list with a first, a second, a third entry and so on, even if the list never ends. The whole numbers and the fractions are countable. The points of a line are not." },
    { id: "barrier-option", term: "Barrier option", meaning: "An option that comes to life or dies when the price touches a set level before expiry." },
  ],
  formulas: [
    { name: "Sigma-algebra", tex: "\\begin{aligned} &\\Omega \\in \\mathcal F, \\qquad A \\in \\mathcal F \\Rightarrow A^c \\in \\mathcal F \\\\ &A_1, A_2, \\dots \\in \\mathcal F \\Rightarrow \\textstyle\\bigcup_n A_n \\in \\mathcal F \\end{aligned}", says: "The questions you can answer are closed under \"not\" and under countable \"or\"." },
    { name: "Counting the questions", tex: "m \\text{ atoms} \\;\\Rightarrow\\; 2^m \\text{ events}", says: "Each block is in or out. One more block doubles the number of questions." },
    { name: "Touching a level between two known prices", tex: "\\mathbb P(\\text{touch } H \\mid a, b) = e^{-2(a-H)(b-H)/(\\sigma^2 \\Delta t)}", says: "For a Brownian path that starts at a and ends at b, both above H. The drift plays no part." },
  ],
};
