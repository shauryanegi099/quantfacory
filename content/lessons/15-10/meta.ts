import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "trip-sheet-backwards", title: "The trip sheet, read backwards", line: "Six inputs, one price. Forwards, each walk gives one slope. Backwards, one walk gives all six." },
    { slug: "which-end-first", title: "Which end first?", line: "The same product of thirteen tables, for 120 thousand multiplications or for 11 million." },
    { slug: "all-slopes-at-once", title: "All slopes at once", line: "With bumps the slopes come one by one. The walk back brings all of them for the work of about four prices." },
  ],
  terms: [
    { id: "automatic-differentiation", term: "Automatic differentiation", meaning: "Finding slopes by applying the chain rule to each small step of a program, with numbers and without a bump. Often written AD." },
    { id: "forward-mode", term: "Forward mode", meaning: "Automatic differentiation from an input towards the results. One walk gives the slopes of all results in one input." },
    { id: "reverse-mode", term: "Reverse mode", meaning: "Automatic differentiation from a result back towards the inputs. One walk gives the slopes of one result in all inputs. It needs the values of all steps." },
    { id: "dual-number", term: "Dual number", meaning: "A value and a slope that are computed together, written $a + a'\\varepsilon$ with $\\varepsilon^2 = 0$." },
  ],
  formulas: [
    { name: "Forward mode", tex: "\\dot v_j = \\sum_{i \\to j} \\frac{\\partial v_j}{\\partial v_i}\\,\\dot v_i", says: "The slope of a line comes from the slopes of its sources. One walk for each input." },
    { name: "Reverse mode", tex: "\\bar v_i = \\sum_{i \\to j} \\bar v_j\\,\\frac{\\partial v_j}{\\partial v_i}", says: "How much the result reacts to line i: add up over all lines that use it. One walk for each result." },
    { name: "Dual numbers", tex: "f(a + a'\\varepsilon) = f(a) + f'(a)\\,a'\\varepsilon, \\quad \\varepsilon^2 = 0", says: "Computing with a value and its slope at the same time, without a bump." },
  ],
};
