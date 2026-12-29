import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "kettle-and-candle", title: "The kettle and the candle", line: "Water that boils and a candle that goes out. One moment announces itself, the other never does." },
    { slug: "covered-in-time", title: "Covered in time, or at the same instant", line: "Decide just before the gust, and the game is fair. Decide at the gust, and you win every time." },
    { slug: "one-instant-later", title: "One instant later", line: "Zoom in on one moment. For a car at a fork your knowledge jumps just after it, at every magnification." },
  ],
  terms: [
    { id: "progressively-measurable", term: "Progressively measurable", meaning: "Said of a process whose whole path up to each moment, seen as one object, is known at that moment. Slightly stronger than adapted." },
    { id: "usual-conditions", term: "Usual conditions", meaning: "Two properties of a growing body of information: everything of probability zero counts as known, and nothing new is learned in the instant after a moment." },
    { id: "right-continuous-filtration", term: "Right-continuous filtration", meaning: "Information without a gap just after a moment: whatever is known at every later time, however close, is known now." },
    { id: "right-continuous-path", term: "Right-continuous path", meaning: "A path whose value at each moment is the limit of the values just after it. It may jump, and at the jump it already has the new value." },
    { id: "version", term: "Version of a process", meaning: "Another process that agrees with the first with probability one at each fixed time." },
    { id: "zero-one-law", term: "Zero-one law", meaning: "A theorem which says that every event of a certain kind has probability 0 or 1." },
  ],
  formulas: [
    { name: "Usual conditions", tex: "\\mathcal F_t = \\bigcap_{s > t} \\mathcal F_s, \\qquad \\{\\text{null sets}\\} \\subseteq \\mathcal F_0", says: "Nothing new in the instant after t, and what has probability zero counts as known." },
    { name: "Martingale in continuous time", tex: "\\mathbb E[M_t \\mid \\mathcal F_s] = M_s \\quad\\text{for all } s \\le t", says: "M is adapted and has finite averages." },
    { name: "A fair count", tex: "M_t = N_t - \\lambda t", says: "A martingale if N is a Poisson process with rate λ and the information does not see its events coming." },
    { name: "Fair price of protection", tex: "\\text{price per year} = \\lambda \\times \\text{payment}", says: "For an event with a constant rate λ, paid for until it happens, without interest." },
    { name: "Optional stopping in continuous time", tex: "\\mathbb E[M_{T \\wedge t}] = \\mathbb E[M_0]", says: "For a right-continuous martingale M, a stopping time T and any fixed t." },
  ],
};
