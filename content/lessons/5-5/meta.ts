import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "one-grey-per-block", title: "One grey for each block", line: "Paint a picture with one grey per block. The average is the best grey, and blurring twice is blurring once." },
    { slug: "foot-on-the-plane", title: "The best guess is the foot of a perpendicular", line: "Three futures make a payoff a point in space. What you know is a plane, and the best guess lies right below the point." },
    { slug: "price-from-noise", title: "A price curve out of noise", line: "Single futures tell you nearly nothing. Their averages, group by group, are the value of the option." },
  ],
  terms: [
    { id: "projection", term: "Projection", meaning: "The point of a line, a plane or a set of allowed answers that is closest to a given point. The way to it meets the set at a right angle." },
    { id: "orthogonal", term: "Orthogonal", meaning: "At a right angle. For two random quantities it means that the average of their product is zero." },
    { id: "basis-functions", term: "Basis functions", meaning: "A few chosen functions, such as 1, x and x², from which a regression builds its answer by weighting and adding them." },
  ],
  formulas: [
    { name: "Conditional expectation, defined", tex: "\\mathbb E[Z\\,\\mathbf 1_A] = \\mathbb E[X\\,\\mathbf 1_A] \\quad \\text{for all } A \\in \\mathcal G", says: "Z is settled by the information, and has the same average as X over every event that the information can recognise." },
    { name: "Best guess", tex: "\\mathbb E[(X-g)^2] = \\mathbb E[(X-Z)^2] + \\mathbb E[(Z-g)^2]", says: "Any other guess g made from the same information is worse by its squared distance from Z." },
    { name: "Right angle", tex: "\\mathbb E[(X - Z)\\,g] = 0", says: "The error of the best guess is orthogonal to everything that the information settles." },
    { name: "Tower property", tex: "\\mathbb E\\bigl[\\mathbb E[X\\mid\\mathcal H]\\,\\big|\\,\\mathcal G\\bigr] = \\mathbb E[X\\mid\\mathcal G] \\quad (\\mathcal G \\subseteq \\mathcal H)", says: "First with much information and then with little is the same as with little at once." },
  ],
};
