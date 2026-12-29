import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "cafe-reserve", title: "Six hundred cafés, one good day short", line: "Reserves go up and down by one a day. A chance of 49% instead of 51% decides who is left." },
    { slug: "ask-the-neighbours", title: "Ask the neighbours", line: "Every place averages the two beside it. Repeat, and the exact chance of ruin appears." },
    { slug: "evaluation-and-size", title: "Passing the evaluation", line: "Gain 8% before you lose 5%. See how many pass by luck, and what the size of a day does." },
  ],
  terms: [
    { id: "gamblers-ruin", term: "Gambler's ruin", meaning: "The question whether a walk hits zero before it hits a goal, and how long that takes." },
    { id: "absorbing", term: "Absorbing barrier", meaning: "A level at which the walk ends for good, such as zero money." },
    { id: "first-step", term: "First-step analysis", meaning: "Find an unknown chance by looking at what the first step does, and at the same question from there." },
    { id: "survivorship", term: "Survivorship bias", meaning: "Studying only what is still there today, and forgetting what has disappeared." },
    { id: "bold-play", term: "Bold play", meaning: "Staking all you have, or only what is missing to the goal if that is less." },
  ],
  formulas: [
    { name: "Reaching the goal first", tex: "h(a) = \\frac{1 - r^a}{1 - r^N}, \\qquad r = \\frac{1-p}{p}", says: "From a, reaching N before 0. For a fair walk, p = 1/2, it is a/N." },
    { name: "Average number of steps", tex: "D(a) = a\\,(N-a) \\quad\\text{for } p = \\tfrac12, \\qquad D(a) = \\frac{N h(a) - a}{2p - 1} \\quad\\text{otherwise}", says: "Until the walk reaches 0 or N." },
    { name: "Ruin without a goal", tex: "\\mathbb P(\\text{ever at } 0) = \\Bigl(\\frac{1-p}{p}\\Bigr)^a \\quad\\text{for } p > \\tfrac12, \\qquad 1 \\quad\\text{for } p \\le \\tfrac12", says: "A fair walk with a floor and no goal ends at the floor for certain." },
    { name: "First-step equation", tex: "h(a) = p\\,h(a+1) + (1-p)\\,h(a-1), \\qquad h(0) = 0, \\quad h(N) = 1", says: "Look one step ahead, and ask the same question from there." },
  ],
};
