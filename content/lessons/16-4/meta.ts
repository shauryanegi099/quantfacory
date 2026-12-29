import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "floating-side-and-its-extra", title: "What the short cut leaves out", line: "The payments of a floating side come back to today one by one. The part that the overnight rate explains adds up to 1 minus the last discount factor. The rest does not." },
    { slug: "old-swap-two-curves", title: "New swaps agree, old swaps do not", line: "Two ways to value a swap give the same fair rate. Turn the fixed rate of the contract away from it, and they drift apart." },
    { slug: "extra-walks-away", title: "A hedge on the wrong rate", line: "Two hundred and fifty made-up days. For half of them the hedge looks perfect." },
  ],
  terms: [
    { id: "term-rate", term: "Term rate", meaning: "A rate for lending over a fixed period such as three or six months, known on the first day. It contains the risk of lending for that long." },
    { id: "discounting-curve", term: "Discounting curve", meaning: "The curve that says what a payment at a later date is worth today. For contracts with daily cash margin that earns the overnight rate, it is built from overnight rates." },
    { id: "forecasting-curve", term: "Forecasting curve", meaning: "The curve of forward rates of one floating rate, used for the size of the payments. Each kind of floating rate has a curve of its own." },
    { id: "rate-basis", term: "Basis between two rates", meaning: "The amount by which the forward rate of one floating rate lies above that of another for the same period." },
    { id: "multi-curve", term: "Multi-curve pricing", meaning: "Valuing a swap with one curve for the size of the payments and another one for their value today." },
  ],
  formulas: [
    { name: "Value of a swap with two curves", tex: "V = N\\sum_i \\tau_i\\,(L_i - K)\\,D_i", says: "To the side that pays the fixed rate K. L_i comes from the forecasting curve, D_i from the discounting curve." },
    { name: "Fair fixed rate with two curves", tex: "S = \\frac{\\sum_i \\tau_i L_i D_i}{\\sum_i \\tau_i D_i}", says: "An average of the forward rates of the floating rate, weighted with the discount factors." },
    { name: "The short cut and what it leaves out", tex: "S = \\frac{1 - D_n}{A} + \\frac{1}{A}\\sum_i \\tau_i\\,(L_i - F_i)\\,D_i, \\qquad A = \\sum_i \\tau_i D_i", says: "F_i are the forward rates of the discounting curve. The second part is zero only if one curve does both jobs." },
    { name: "Next forward rate of the forecasting curve", tex: "L_n = \\frac{K_n A_n - \\sum_{i<n} \\tau_i L_i D_i}{\\tau_n D_n}", says: "From the quoted swap rate K_n, when the discount factors are already known." },
  ],
};
