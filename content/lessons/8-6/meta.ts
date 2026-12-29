import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "average-flies-back", title: "Paths fly out, their average flies back", line: "Pick a point, send paths to the end, bring back the average. Do it sixty times, and a surface appears." },
    { slug: "melt-or-steal", title: "Ice that melts, trays that are stolen", line: "In one market the sun takes a little from every tray. In the other a thief takes whole trays. The same amount of ice arrives." },
    { slug: "which-solution", title: "Two solutions, one average", line: "Two curves solve one equation and end in the same place. The paths know only one of them." },
  ],
  terms: [
    { id: "feynman-kac", term: "Feynman-Kac formula", meaning: "The link between an equation and an average: the solution at one point is the expected value of a later payment along random paths that start there, with discounting along the way." },
    { id: "killing", term: "Killing", meaning: "Reading a discount rate as a chance to disappear: a path is removed at a certain rate, and the survivors count in full. The average is the same as with discounting." },
    { id: "terminal-condition", term: "Terminal condition", meaning: "The known values of a solution at the final time, for example the payoff at expiry. The equation carries them back to earlier times." },
  ],
  formulas: [
    { name: "Feynman-Kac, the equation", tex: "v_t + a\\,v_x + \\tfrac12 b^2 v_{xx} - c\\,v = 0, \\qquad v(T,x) = g(x)", says: "Backward in time from known final values g. Push a, luck b, cost rate c." },
    { name: "Feynman-Kac, the average", tex: "v(t,x) = \\mathbb E\\Bigl[e^{-\\int_t^T c(X_s)\\,ds}\\,g(X_T)\\,\\Big|\\,X_t = x\\Bigr], \\quad dX = a\\,dt + b\\,dB", says: "The same number as the solution of the equation, if the solution does not grow too fast." },
    { name: "Feynman-Kac with running payments", tex: "v(t,x) = \\mathbb E\\Bigl[\\int_t^T D_s\\,f(X_s)\\,ds + D_T\\,g(X_T)\\,\\Big|\\,X_t = x\\Bigr], \\quad D_s = e^{-\\int_t^s c(X_u)\\,du}", says: "For the equation with + f on the left side. f is what is paid per unit of time." },
    { name: "Zero-coupon bond with a mean-reverting rate", tex: "P = \\exp\\Bigl(\\bigl(\\theta - \\tfrac{\\sigma^2}{2\\kappa^2}\\bigr)(\\beta - \\tau) - \\tfrac{\\sigma^2\\beta^2}{4\\kappa} - \\beta\\,r\\Bigr), \\quad \\beta = \\frac{1 - e^{-\\kappa\\tau}}{\\kappa}", says: "Average of exp(−∫r) under Q over the time τ that is left, when dr = κ(θ − r)dt + σ dB." },
  ],
};
