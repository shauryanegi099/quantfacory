import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "jumps", title: "Jumps", line: "Drops fall onto a wandering price and throw it to another level. The tails of its monthly returns grow fat." },
    { slug: "rent-against-gifts", title: "Rent against gifts", line: "A street musician pays by the hour and is paid by surprise. One rent makes it a fair game, from every moment on." },
    { slug: "tangent-misses-the-jump", title: "The tangent misses the jump", line: "An option is hedged perfectly against small moves. Then the share jumps, and the curve leaves its tangent behind." },
  ],
  terms: [
    { id: "jump-diffusion", term: "Jump-diffusion", meaning: "A random path that wanders without gaps, as a diffusion does, and also makes sudden jumps at the times of a Poisson process." },
    { id: "compensated-process", term: "Compensated process", meaning: "A sum of jumps minus what can be expected of it in advance. What is left goes down steadily and up in jumps, or the other way round, and is a fair game." },
  ],
  formulas: [
    { name: "Itô's lemma with jumps", tex: "\\begin{aligned} f(X_t) = f(X_0) &+ \\int_0^t f'(X_{s-})\\,dX^c_s + \\frac12\\int_0^t f''(X_{s-})\\,b_s^2\\,ds \\\\ &+ \\sum_{s \\le t}\\bigl[f(X_s) - f(X_{s-})\\bigr] \\end{aligned}", says: "For finitely many jumps. The smooth part follows the usual rule. At each jump the full change of f is added." },
    { name: "Compensated jumps", tex: "M_t = \\sum_{i=1}^{N_t} J_i - \\lambda t\\,\\mathbb E[J]", says: "A martingale, if E|J| is finite. Its variance is λt E[J²]." },
    { name: "Share price with jumps", tex: "S_t = S_0\\exp\\Bigl(\\bigl(\\mu - \\lambda k - \\tfrac{\\sigma^2}{2}\\bigr)t + \\sigma B_t + \\sum_{i=1}^{N_t} J_i\\Bigr), \\quad k = \\mathbb E[e^J] - 1", says: "The term λk gives back in quiet times what the jumps take on average, so that E[S_t] = S₀e^{μt}." },
    { name: "The term that looks at distant points", tex: "\\lambda\\,\\mathbb E\\bigl[f(x + J) - f(x)\\bigr]", says: "What jumps add to the expected change of f(X) per unit of time. It uses values of f far from x." },
  ],
};
