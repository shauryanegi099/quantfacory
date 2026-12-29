import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "change-the-moves", title: "Change the moves by a rule", line: "Flip the moves of a Brownian path by a rule and it stays Brownian. Pause them, and it does not, although mean and variance still agree." },
    { slug: "double-until-the-hour", title: "Double or nothing until the hour", line: "Infinitely many fair rounds in one hour. After each round the average is 100, and when the hour is over it is 0." },
    { slug: "average-that-leaks", title: "The average that leaks away", line: "Every move is fair, and after a while a third of the average is gone. Freeze the highest paths, and you find it again." },
  ],
  terms: [
    { id: "local-martingale", term: "Local martingale", meaning: "A process that is a fair game as long as you stop it at one of a list of stopping times that grow beyond every limit. Without the stop its average may move." },
    { id: "strict-local-martingale", term: "Strict local martingale", meaning: "A local martingale that is not a martingale: fair at every instant, and not fair over a whole period." },
    { id: "localising-sequence", term: "Localising sequence", meaning: "Stopping times that grow beyond every limit, such that the process, stopped at any one of them, is a martingale." },
    { id: "price-bubble", term: "Price bubble, in this mathematical sense", meaning: "A price that is above the average of its own discounted later value under the pricing probabilities. It is a property of a model." },
  ],
  formulas: [
    { name: "Lévy's characterisation", tex: "M \\text{ continuous local martingale},\\ M_0 = 0,\\ [M]_t = t \\ \\Rightarrow\\ M \\text{ Brownian}", says: "For the information to which the local martingale belongs. The clock must be right on every path, up to probability zero, and not only on average." },
    { name: "When fair at every instant is fair", tex: "\\mathbb E\\,[M]_T < \\infty \\ \\Rightarrow\\ \\mathbb E[M_T] = \\mathbb E[M_0]", says: "For a continuous local martingale with a fixed start. Sufficient, not necessary." },
    { name: "Fair at every instant and never negative", tex: "M \\ge 0 \\ \\Rightarrow\\ \\mathbb E[M_t \\mid \\mathcal F_s] \\le M_s", says: "For a local martingale with a finite average at the start. The average can fall and cannot rise." },
    { name: "A price that leaks", tex: "dX = \\sigma X^2\\,dB,\\ X_0 = 1: \\quad \\mathbb E[X_T] = 2\\,\\Phi\\Bigl(\\frac{1}{\\sigma\\sqrt T}\\Bigr) - 1", says: "Φ is the normal distribution function. The answer is below 1 at every time T > 0." },
  ],
};
