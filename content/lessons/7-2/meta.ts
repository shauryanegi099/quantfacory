import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "decide-then-move", title: "Decide first, then the price moves", line: "One rule for holding grain, read in the evening, halfway and in the morning. It earns minus 5, 4.5 and 14." },
    { slug: "left-middle-right", title: "Left, middle, right", line: "Thousands of thin bars under a Brownian path. Where each bar reads its height still changes the total." },
    { slug: "steps-close-in", title: "Steps that close in on a strategy", line: "A staircase of positions hugs the wish more and more tightly, and the gains follow." },
  ],
  terms: [
    { id: "ito-integral", term: "Itô integral", meaning: "The total gain from holding a changing position in something that moves like Brownian motion, with each position fixed before the move it earns." },
    { id: "simple-strategy", term: "Simple strategy", meaning: "A position that changes only at finitely many times. Between two changes it stays as it was fixed at the earlier one." },
    { id: "integrand", term: "Integrand", meaning: "What is multiplied by each small move before adding up. In this module it is the position that is held." },
    { id: "stratonovich-integral", term: "Stratonovich integral", meaning: "The limit you get when each position is the average of its values before and after the move. It follows the ordinary chain rule, and nobody can trade it." },
  ],
  formulas: [
    { name: "Gain of a simple strategy", tex: "\\int_0^T H_t\\,dB_t = \\sum_i \\xi_i\\,(B_{t_{i+1}} - B_{t_i})", says: "Position times move, added up. Each position is known when its move begins." },
    { name: "The integral of Brownian motion against itself", tex: "\\int_0^T B_t\\,dB_t = \\tfrac12\\bigl(B_T^2 - T\\bigr)", says: "Half the square, as in school, minus half the time that has passed." },
    { name: "Reading at a share λ of each move", tex: "\\sum_i \\bigl(B_{t_i} + \\lambda\\,\\Delta B_i\\bigr)\\,\\Delta B_i \\;\\to\\; \\tfrac12\\bigl(B_T^2 + (2\\lambda - 1)\\,T\\bigr)", says: "Before the move, halfway, after the move: three different limits, half the time apart." },
  ],
};
