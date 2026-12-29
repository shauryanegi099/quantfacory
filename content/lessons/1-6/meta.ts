import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "most-players-lose", title: "Four hundred players of a good game", line: "Every bet is in their favour. Two in three lose money, and the average climbs all the same." },
    { slug: "one-seed-one-list", title: "One seed, one list of coins", line: "Neighbouring seeds share nothing. The same seed gives the same luck, down to the last coin." },
    { slug: "two-questions-one-run", title: "One simulation, two questions", line: "Ten thousand players settle one question and leave the other one open." },
  ],
  terms: [
    { id: "random-number-generator", term: "Random number generator", meaning: "A rule that turns one starting number, the seed, into a long list of numbers that look random. The same start always gives the same list." },
    { id: "random-stream", term: "Random stream", meaning: "A list of random numbers of its own for one part of a program, so that the parts do not use up each other's luck." },
    { id: "common-random-numbers", term: "Common random numbers", meaning: "Testing two rules on the same random numbers, so that the difference between them comes from the rules and not from luck." },
  ],
  formulas: [
    { name: "Average and middle of a repeated bet", tex: "\\text{average} = W_0\\Bigl(\\frac{a+c}{2}\\Bigr)^{n}, \\qquad \\text{middle} = W_0\\,(a\\,c)^{n/2}", says: "Money multiplied by a or c with chance one half each, in n independent rounds. The middle holds for even n." },
    { name: "Runs a simulation needs", tex: "N = \\Bigl(\\frac{1.96\\,s}{h}\\Bigr)^{2}", says: "Independent runs whose results have the finite standard deviation s, for a 95% range of plus or minus h. N must come out large." },
  ],
};
