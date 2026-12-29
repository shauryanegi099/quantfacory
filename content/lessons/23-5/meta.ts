import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "a-push-at-one-moment", title: "A push at one moment", line: "Push the path at one moment and see what changes: the last price, the average, the largest price. Three curves come out." },
    { slug: "a-weight-from-the-whole-path", title: "A weight from the whole path", line: "Weights from the first step explode when the grid becomes fine. Weights from the whole path do not." },
    { slug: "the-expected-derivative-is-the-hedge", title: "The expected derivative is the hedge", line: "Hold what you expect of the derivative, given today. The copy ends where the contract ends." },
  ],
  terms: [
    { id: "malliavin-derivative", term: "Malliavin derivative", meaning: "For each moment, how much a random quantity changes when the Brownian path gets a small extra push at that moment." },
    { id: "skorokhod-integral", term: "Skorokhod integral", meaning: "An extension of the Itô integral to positions that may look into the future. It is the partner of the Malliavin derivative." },
    { id: "malliavin-weight", term: "Malliavin weight", meaning: "A random number, computed from the whole path, that turns the average of a payoff into the average of its slope." },
    { id: "clark-ocone", term: "Clark-Ocone formula", meaning: "The rule that the hedge of a payoff is what you expect of its Malliavin derivative, given what is known now." },
  ],
  formulas: [
    { name: "Derivative with respect to the path", tex: "D_tF = \\sum_{i:\\,t_i \\ge t}\\partial_i f(B_{t_1},\\dots,B_{t_n})", says: "For F = f(B at the times t₁ to tₙ). A push at time t reaches only the values after t." },
    { name: "Integration by parts", tex: "\\mathbb E\\Bigl[F\\int_0^T u_t\\,dB_t\\Bigr] = \\mathbb E\\int_0^T D_tF\\,u_t\\,dt", says: "For positions u that use only the past. It moves the derivative away from F." },
    { name: "Clark-Ocone", tex: "F = \\mathbb E[F] + \\int_0^T\\mathbb E[D_tF \\mid \\mathcal F_t]\\,dB_t", says: "It gives the holding in the martingale representation, also for payoffs that depend on the whole path." },
    { name: "Delta of any payoff of the average", tex: "\\Delta = \\mathbb E\\Bigl[X\\,\\Bigl(\\frac{2}{\\sigma^2S_0}\\Bigl(\\frac{S_T - S_0}{\\int_0^TS_t\\,dt} - r\\Bigr) + \\frac1{S_0}\\Bigr)\\Bigr]", says: "X is the discounted payoff, which may jump. The weight needs only the last price and the average." },
  ],
};
